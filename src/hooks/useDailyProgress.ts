import { useEffect, useRef, useState } from 'react'
import {
  loadProgressHistory,
  saveDailyProgress,
} from '../services/progressStorage'
import { getLocalDateKey } from '../utils/dates'
import type { ProgressHistory } from '../services/progressStorage'
import type { DailyGame } from '../types/dailyGame'

export function useDailyProgress(
  today: string,
  requiredTaskCount: number,
  generatedGames: readonly DailyGame[],
) {
  const [progressHistory, setProgressHistory] =
    useState<ProgressHistory | null>(null)

  const [storageError, setStorageError] =
    useState<string | null>(null)

  const [isSaving, setIsSaving] = useState(false)

  const saveInProgress = useRef(false)

  useEffect(() => {
    let ignore = false

    loadProgressHistory()
      .then(history => {
        if (!ignore) {
          setProgressHistory(history)
        }
      })
      .catch(error => {
        console.error(error)

        if (!ignore) {
          setStorageError('Unable to load your progress.')
        }
      })

    return () => {
      ignore = true
    }
  }, [])

  const todayProgress = progressHistory?.[today]

  const dailyGames = todayProgress?.games ?? generatedGames

  const completedTaskIds = todayProgress?.completedTaskIds ?? []
  const completedCount = completedTaskIds.length

  const isLoading = progressHistory === null && storageError === null
  const isReady = progressHistory !== null

  const completedDates = Object.entries(progressHistory ?? {})
    .filter(
      ([, progress]) =>
        progress.completedTaskIds.length >= requiredTaskCount,
    )
    .map(([date]) => date)

  async function toggleTask(taskId: number) {
    if (progressHistory === null || saveInProgress.current) {
      return
    }

    if (getLocalDateKey(new Date()) !== today) {
      return
    }

    if (!dailyGames.some(game => game.id === taskId)) {
      return
    }

    const nextCompletedIds = completedTaskIds.includes(taskId)
      ? completedTaskIds.filter(id => id !== taskId)
      : [...completedTaskIds, taskId]

    const nextProgress = {
      games: dailyGames,
      completedTaskIds: nextCompletedIds,
    }

    saveInProgress.current = true
    setIsSaving(true)
    setStorageError(null)

    try {
      await saveDailyProgress(today, nextProgress)

      setProgressHistory(history =>
        history === null
          ? history
          : {
              ...history,
              [today]: nextProgress,
            },
      )
    } catch (error) {
      console.error(error)
      setStorageError('Unable to save your progress.')
    } finally {
      saveInProgress.current = false
      setIsSaving(false)
    }
  }

  return {
    dailyGames,
    completedTaskIds,
    completedCount,
    completedDates,
    isLoading,
    isReady,
    isSaving,
    storageError,
    toggleTask,
  }
}