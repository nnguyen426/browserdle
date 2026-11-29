import { useEffect, useRef, useState } from 'react'
import {
  loadProgressHistory,
  saveDailyProgress,
} from '../services/progressStorage'
import { getLocalDateKey } from '../utils/dates'
import type { DailyProgressRecord, ProgressHistory } from '../services/progressStorage'
import type { DailyGame } from '../types/dailyGame'

const MIN_COMPLETION_TIME_MS = 60_000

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

  useEffect(() => {
    if (
      progressHistory === null ||
      progressHistory[today] !== undefined ||
      isSaving
    ) {
      return
    }

    let ignore = false

    const initialProgress: DailyProgressRecord = {
      games: generatedGames,
      completedTaskIds: [],
      firstOpenedAt: Date.now(),
      suspiciousCompletion: false,
    }

    saveDailyProgress(today, initialProgress)
      .then(() => {
        if (!ignore) {
          setProgressHistory(history => ({
            ...history,
            [today]: initialProgress,
          }))
          setStorageError(null)
        }
      })
      .catch(error => {
        console.error(error)

        if (!ignore) {
          setStorageError('Unable to initialize daily progress.')
        }
      })

    return () => {
      ignore = true
    }
  }, [today, generatedGames, progressHistory, isSaving])

  const todayProgress = progressHistory?.[today]

  const dailyGames = todayProgress?.games ?? generatedGames

  const completedTaskIds = todayProgress?.completedTaskIds ?? []
  const completedCount = completedTaskIds.length

  const isReady =
    progressHistory !== null &&
    todayProgress !== undefined
  const isLoading = !isReady && storageError === null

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

    if (todayProgress === undefined) {
      return
    }

    const nextCompletedIds = completedTaskIds.includes(taskId)
      ? completedTaskIds.filter(id => id !== taskId)
      : [...completedTaskIds, taskId]

    const isNewlyCompleted =
      completedTaskIds.length < requiredTaskCount &&
      nextCompletedIds.length >= requiredTaskCount

    const elapsedTime =
      todayProgress.firstOpenedAt === undefined
        ? null
        : Date.now() - todayProgress.firstOpenedAt

    const isSuspicious =
      isNewlyCompleted &&
      elapsedTime !== null &&
      elapsedTime >= 0 &&
      elapsedTime < MIN_COMPLETION_TIME_MS

    const nextProgress: DailyProgressRecord = {
      ...todayProgress,
      completedTaskIds: nextCompletedIds,
      suspiciousCompletion:
        todayProgress.suspiciousCompletion === true ||
        isSuspicious,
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
    suspiciousCompletion:
      todayProgress?.suspiciousCompletion === true,
  }
}