import type { DailyGame } from '../types/dailyGame'

export interface DailyProgressRecord {
  readonly games: readonly DailyGame[]
  readonly completedTaskIds: readonly number[]
  readonly firstOpenedAt?: number
  readonly suspiciousCompletion?: boolean
}

export type ProgressHistory = Record<string, DailyProgressRecord>

const STORAGE_PREFIX = 'dailyProgress:'

function isRecord(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value)
  )
}

function isValidDateKey(date: string): boolean {
  const parsedDate = new Date(`${date}T00:00:00Z`)

  return (
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    !Number.isNaN(parsedDate.getTime()) &&
    parsedDate.toISOString().slice(0, 10) === date
  )
}

function isDailyGame(value: unknown): value is DailyGame {
  if (!isRecord(value)) {
    return false
  }

  if (
    typeof value.id !== 'number' ||
    !Number.isSafeInteger(value.id) ||
    value.id <= 0 ||
    typeof value.name !== 'string' ||
    typeof value.description !== 'string' ||
    typeof value.url !== 'string'
  ) {
    return false
  }

  try {
    return new URL(value.url).protocol === 'https:'
  } catch {
    return false
  }
}

function isDailyProgress(
  value: unknown,
): value is DailyProgressRecord {
  if (
    !isRecord(value) ||
    !Array.isArray(value.games) ||
    !Array.isArray(value.completedTaskIds) ||
    value.games.length !== 4 ||
    !value.games.every(isDailyGame)
  ) {
    return false
  }

  const { firstOpenedAt, suspiciousCompletion } =
  value as Record<string, unknown>

  if (
    firstOpenedAt !== undefined &&
    (
      typeof firstOpenedAt !== 'number' ||
      !Number.isSafeInteger(firstOpenedAt) ||
      firstOpenedAt <= 0
    )
  ) {
    return false
  }

  if (
    suspiciousCompletion !== undefined &&
    typeof suspiciousCompletion !== 'boolean'
  ) {
    return false
  }

  const gameIds = new Set(value.games.map(game => game.id))

  return (
    gameIds.size === value.games.length &&
    new Set(value.completedTaskIds).size ===
      value.completedTaskIds.length &&
    value.completedTaskIds.every(
      (id: unknown) => typeof id === 'number' && gameIds.has(id),
    )
  )
}

export async function loadProgressHistory(): Promise<ProgressHistory> {
  const { default: browser } = await import('webextension-polyfill')
  const storedValues = await browser.storage.local.get(null)

  const history: ProgressHistory = {}

  for (const [key, value] of Object.entries(storedValues)) {
    if (!key.startsWith(STORAGE_PREFIX)) {
      continue
    }

    const date = key.slice(STORAGE_PREFIX.length)

    if (!isValidDateKey(date) || !isDailyProgress(value)) {
      throw new Error(`Invalid daily progress: ${date}`)
    }

    history[date] = value
  }

  return history
}

export async function saveDailyProgress(
  date: string,
  progress: DailyProgressRecord,
): Promise<void> {
  if (!isValidDateKey(date) || !isDailyProgress(progress)) {
    throw new Error('Cannot save invalid daily progress')
  }

  const { default: browser } = await import('webextension-polyfill')

  await browser.storage.local.set({
    [`${STORAGE_PREFIX}${date}`]: progress,
  })
}