export type ProgressHistory = Record<string, number[]>

const STORAGE_KEY = 'progressHistory'

function isProgressHistory(value: unknown): value is ProgressHistory {
  if (
    typeof value !== 'object' ||
    value === null ||
    Array.isArray(value)
  ) {
    return false
  }

  return Object.entries(value).every(([date, ids]) => {
    const parsedDate = new Date(`${date}T00:00:00Z`)

    return (
      /^\d{4}-\d{2}-\d{2}$/.test(date) &&
      !Number.isNaN(parsedDate.getTime()) &&
      parsedDate.toISOString().slice(0, 10) === date &&
      Array.isArray(ids) &&
      ids.every(id => Number.isSafeInteger(id) && id > 0) &&
      new Set(ids).size === ids.length
    )
  })
}

export async function loadProgressHistory(): Promise<ProgressHistory> {
  const { default: browser } = await import('webextension-polyfill')
  const result = await browser.storage.local.get(STORAGE_KEY)
  const history: unknown = result[STORAGE_KEY]

  if (history === undefined) {
    return {}
  }

  if (!isProgressHistory(history)) {
    throw new Error('Invalid progress history')
  }

  return history
}

export async function saveProgressHistory(
  history: ProgressHistory,
): Promise<void> {
  if (!isProgressHistory(history)) {
    throw new Error('Cannot save invalid progress history')
  }

  const { default: browser } = await import('webextension-polyfill')

  await browser.storage.local.set({
    [STORAGE_KEY]: history,
  })
}