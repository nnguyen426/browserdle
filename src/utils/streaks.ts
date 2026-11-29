import { getPreviousDateKey } from './dates'

interface Streaks {
  currentStreak: number
  bestStreak: number
}

export function calculateStreaks(
  completedDates: readonly string[],
  today: string,
): Streaks {
  const sortedDates = [...new Set(completedDates)]
    .filter(date => date <= today)
    .sort()

  let consecutiveDays = 0
  let bestStreak = 0
  let lastCompletedDate: string | null = null

  for (const date of sortedDates) {
    if (lastCompletedDate === getPreviousDateKey(date)) {
      consecutiveDays++
    } else {
      consecutiveDays = 1
    }

    bestStreak = Math.max(bestStreak, consecutiveDays)
    lastCompletedDate = date
  }

  const yesterday = getPreviousDateKey(today)

  const currentStreak = 
    lastCompletedDate === today || lastCompletedDate === yesterday 
    ? consecutiveDays 
    : 0

  return {
    currentStreak,
    bestStreak
  }
}