import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import process from 'node:process'
import { URL } from 'node:url'

const args = process.argv.slice(2)
const offline = args.includes('--offline')
const libraryPath = resolve(
  args.find(arg => !arg.startsWith('--')) ?? 'src/data/games.json',
)
const reportPath = resolve('game-verification-report.json')
const CONCURRENCY = 5
const TIMEOUT_MS = 15000

const games = JSON.parse(await readFile(libraryPath, 'utf8'))

if (!Array.isArray(games)) {
  throw new Error('Game library must be an array')
}

if (games.length < 4) {
  throw new Error('Game library must contain at least four games')
}

const seenIds = new Set()
const seenNames = new Set()
const seenUrls = new Set()

function normalizeUrl(url) {
  const parsed = new URL(url)
  parsed.hostname = parsed.hostname.replace(/^www\./, '')
  parsed.pathname = parsed.pathname.replace(/\/$/, '') || '/'
  return parsed.href
}

function duplicate(set, value, label, issues) {
  if (set.has(value)) {
    issues.push(`Duplicate ${label}: ${value}`)
  }

  set.add(value)
}

const results = games.map((game, index) => {
  const issues = []

  if (!game || typeof game !== 'object' || Array.isArray(game)) {
    return {
      index,
      issues: ['Game must be an object'],
      status: 'invalid',
    }
  }

  if (!Number.isSafeInteger(game.id) || game.id <= 0) {
    issues.push('Invalid ID: expected a positive safe integer')
  } else {
    duplicate(seenIds, game.id, 'ID', issues)
  }

  for (const field of ['name', 'description', 'url']) {
    if (typeof game[field] !== 'string' || !game[field].trim()) {
      issues.push(`Missing or invalid ${field}`)
    }
  }

  if (typeof game.name === 'string' && game.name.trim()) {
    duplicate(
      seenNames,
      game.name.trim().toLowerCase(),
      'name',
      issues,
    )
  }

  if (typeof game.url === 'string' && game.url.trim()) {
    try {
      const url = new URL(game.url)

      if (url.protocol !== 'https:' || url.username || url.password) {
        issues.push('URL must use HTTPS without embedded credentials')
      } else {
        duplicate(seenUrls, normalizeUrl(game.url), 'URL', issues)
      }
    } catch {
      issues.push('Invalid URL')
    }
  }

  return {
    index,
    id: game.id,
    name: game.name,
    url: game.url,
    issues,
    status: issues.length ? 'invalid' : 'not-checked',
  }
})

function hostname(url) {
  return new URL(url).hostname.replace(/^www\./, '')
}

async function checkLink(result) {
  try {
    const response = await fetch(result.url, {
      redirect: 'follow',
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })

    result.httpStatus = response.status
    result.finalUrl = response.url
    result.redirected = response.redirected

    // Only inspect headers.
    if (response.body) {
      await response.body.cancel()
    }

    if (!response.ok) {
      result.issues.push(`HTTP ${response.status}`)
    }

    if (new URL(response.url).protocol !== 'https:') {
      result.issues.push('Redirected to a non-HTTPS URL')
    }

    if (hostname(result.url) !== hostname(response.url)) {
      result.issues.push(
        'Redirected to a different hostname; review destination',
      )
    }

    if (
      response.redirected &&
      normalizeUrl(result.url) !== normalizeUrl(response.url) &&
      !result.issues.some(issue => issue.startsWith('Redirected'))
    ) {
      result.issues.push('Redirect changed the URL; review destination')
    }

    const contentType = response.headers.get('content-type') ?? ''

    if (
      response.ok &&
      !/^(text\/html|application\/xhtml\+xml)(;|$)/i.test(contentType)
    ) {
      result.issues.push(
        `Unexpected content type: ${contentType || 'missing'}`,
      )
    }
  } catch (error) {
    const message = error.cause?.code ?? error.message ?? String(error)
    result.issues.push(`Request failed: ${message}`)
  }

  result.status = result.issues.length ? 'review' : 'reachable'

  console.log(
    `[${result.status}] ${result.name}: ${
      result.issues.join('; ') || result.httpStatus
    }`,
  )
}

if (!offline) {
  const queue = results.filter(
    result => result.status === 'not-checked',
  )

  let next = 0

  async function worker() {
    while (next < queue.length) {
      const result = queue[next++]
      await checkLink(result)
    }
  }

  await Promise.all(
    Array.from({ length: CONCURRENCY }, worker),
  )
}

const summary = {
  total: results.length,
  invalid: results.filter(
    result => result.status === 'invalid',
  ).length,
  reachable: results.filter(
    result => result.status === 'reachable',
  ).length,
  needsReview: results.filter(
    result => result.status === 'review',
  ).length,
  notChecked: results.filter(
    result => result.status === 'not-checked',
  ).length,
}

await writeFile(
  reportPath,
  JSON.stringify({ summary, results }, null, 2) + '\n',
)

console.table(summary)

for (const result of results.filter(
  result => result.status === 'invalid',
)) {
  console.log(
    `[invalid] ${result.name ?? `Entry ${result.index + 1}`}: ${
      result.issues.join('; ')
    }`,
  )
}

console.log(`Report written to ${reportPath}`)

if (summary.invalid || summary.needsReview) {
  process.exitCode = 1
}