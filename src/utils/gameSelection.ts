import type { DailyGame } from '../types/dailyGame'
import { createSeededRandom } from './random'

export function selectDailyGames(
  games: readonly DailyGame[],
  dateKey: string,
  count: number,
): DailyGame[] {
  if (!Number.isInteger(count) || count < 0 || count > games.length) {
    throw new Error('Invalid daily game count')
  }

  const seed = Number(dateKey.replaceAll('-', ''))
  const random = createSeededRandom(seed)

  const availableGames = [...games].sort((a, b) => a.id - b.id)
  const selectedGames: DailyGame[] = []

  for (let i = 0; i < count; i++) {
    const index = Math.floor(random() * availableGames.length)
    const [game] = availableGames.splice(index, 1)

    if (game === undefined) {
      throw new Error('Unable to select daily game')
    }

    selectedGames.push(game)
  }

  return selectedGames
}