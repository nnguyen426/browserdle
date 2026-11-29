import { useEffect, useState } from 'react'
import {
  loadProgressHistory,
  saveProgressHistory,
} from '../services/progressStorage'
import { getLocalDateKey } from '../utils/dates'
import type { ProgressHistory } from '../services/progressStorage'

export function useDailyProgress(
  today: string,
  requiredTaskCount: number,
) {
  const [progressHistory, setProgressHistory] =
    useState<ProgressHistory | null>(null)
  const [storageError, setStorageError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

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

  const completedTaskIds = progressHistory?.[today] ?? []
  const completedCount = completedTaskIds.length
  const isLoading = progressHistory === null && storageError === null
  const isReady = progressHistory !== null

  const completedDates = Object.entries(progressHistory ?? {})
    .filter(([, ids]) => ids.length >= requiredTaskCount)
    .map(([date]) => date)

  async function toggleTask(taskId: number) {
    if (progressHistory === null || isSaving) {
      return
    }

    if (getLocalDateKey(new Date()) !== today) {
      return
    }

    const nextCompletedIds = completedTaskIds.includes(taskId)
      ? completedTaskIds.filter(id => id !== taskId)
      : [...completedTaskIds, taskId]

    const nextHistory = {
      ...progressHistory,
      [today]: nextCompletedIds,
    }

    setIsSaving(true)
    setStorageError(null)

    try {
      await saveProgressHistory(nextHistory)
      setProgressHistory(nextHistory)
    } catch (error) {
      console.error(error)
      setStorageError('Unable to save your progress.')
    } finally {
      setIsSaving(false)
    }
  }

  return {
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