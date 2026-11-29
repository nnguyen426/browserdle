import { useEffect, useState } from 'react'
import type { DailyGame } from '../../types/dailyGame'
import './ShareButton.css'

interface ShareButtonProps {
  date: string
  games: readonly DailyGame[]
  completedTaskIds: readonly number[]
  currentStreak: number
}

function ShareButton({
  date,
  games,
  completedTaskIds,
  currentStreak,
}: ShareButtonProps) {
  const [status, setStatus] =
    useState<'idle' | 'copied' | 'error'>('idle')

  useEffect(() => {
    if (status === 'idle') {
      return
    }

    const timeout = window.setTimeout(() => {
      setStatus('idle')
    }, 2000)

    return () => window.clearTimeout(timeout)
  }, [status])

  async function handleShare() {
    const gameLines = games.map(game => {
      const isCompleted = completedTaskIds.includes(game.id)
      return `${isCompleted ? '✅' : '⬜'} ${game.name}`
    })

    const streakUnit = currentStreak === 1 ? 'day' : 'days'

    const shareText = [
      `Browserdle | ${date}`,
      '',
      ...gameLines,
      '',
      `Games completed: ${completedTaskIds.length}/${games.length}`,
      `🔥 Current streak: ${currentStreak} ${streakUnit}`,
    ].join('\n')

    try {
      await navigator.clipboard.writeText(shareText)
      setStatus('copied')
    } catch (error) {
      console.error(error)
      setStatus('error')
    }
  }

  return (
    <button
      type="button"
      className={`share-button is-${status}`}
      onClick={handleShare}
      aria-live="polite"
    >
      {status === 'copied'
        ? '✓ Copied!'
        : status === 'error'
          ? 'Copy failed'
          : 'Copy Results'}
    </button>
  )
}

export default ShareButton