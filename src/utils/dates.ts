export function getLocalDateKey(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

export function getPreviousDateKey(dateKey: string): string {
  const date = new Date(`${dateKey}T00:00:00Z`)

  date.setUTCDate(date.getUTCDate() - 1)

  return date.toISOString().slice(0, 10)
}

export function getMillisecondsUntilMidnight(date: Date): number {
  const midnight = new Date(date.getTime())

  midnight.setHours(24, 0, 0, 0)

  return midnight.getTime() - date.getTime()
}

export function formatCountdown(milliseconds: number): string {
  const totalSeconds = Math.ceil(Math.max(0, milliseconds) / 1000)

  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  return [hours, minutes, seconds]
    .map(value => String(value).padStart(2, '0'))
    .join(':')
}