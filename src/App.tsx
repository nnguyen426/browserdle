import { useEffect, useState } from 'react'
import TaskList from './components/TaskList/TaskList'
import StreakCounter from './components/StreakCounter/StreakCounter'
import {
  loadProgressHistory,
  saveProgressHistory,
} from './services/progressStorage'
import Countdown from './components/Countdown/Countdown'
import { useCurrentTime } from './hooks/useCurrentTime'
import { getLocalDateKey } from './utils/dates'
import { calculateStreaks } from './utils/streaks'
import type { ProgressHistory } from './services/progressStorage'
import './App.css'

const REQUIRED_TASK_COUNT = 3
const DAILY_TASKS = [
  {
    id: 1,
    description: 'Listen to John Cage 4\'33"',
  },
  {
    id: 2,
    description: 'Play Fortnite for 5 hours.'
  },
  {
    id: 3,
    description: 'Search up "Left ear Chinese Bible right ear Mozart".'
  },
  {
    id: 4,
    description: 'Complete the daily Wordle.'
  },
]

function App() {
  const currentTime = useCurrentTime()
  const today = getLocalDateKey(currentTime)
  const [progressHistory, setProgressHistory] = useState<ProgressHistory | null>(null)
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
  const isDayComplete = completedCount >= REQUIRED_TASK_COUNT

  const completedDates = Object.entries(progressHistory ?? {})
    .filter(([, ids]) => ids.length >= REQUIRED_TASK_COUNT)
    .map(([date]) => date)

  const { currentStreak, bestStreak } = calculateStreaks(
    completedDates,
    today,
  )

  async function handleTaskToggle(taskId: number) {
    if (progressHistory === null || isSaving) {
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

  if (progressHistory === null) {
    return (
      <main className="app">
        <p role={storageError ? 'alert' : 'status'}>
          {storageError ?? 'Loading your progress...'}
        </p>
      </main>
    )
  }

  return (
    <main className="app">
      <header className="app-header">
        <h1 className="app-title">
          Browserdle
        </h1>
        <p className="app-description">
          Take a break and play the daily browse game.
        </p>
      </header>

      <TaskList
        tasks={DAILY_TASKS}
        completedTaskIds={completedTaskIds}
        onTaskToggle={handleTaskToggle}
        disabled={isSaving}
      />

      {storageError && (
        <p role="alert">{storageError}</p>
      )}

      <section className="daily-progress">
        <div className="daily-progress-header">
          <h2 className="daily-progress-title">Daily progress</h2>
          <span>
            {Math.min(completedCount, REQUIRED_TASK_COUNT)} / {REQUIRED_TASK_COUNT}
          </span>
        </div>

        <progress
          className="daily-progress-bar"
          value={Math.min(completedCount, REQUIRED_TASK_COUNT)}
          max={REQUIRED_TASK_COUNT}
          aria-label="Daily completion progress"
        />

        <p
          className={`daily-progress-message${isDayComplete ? ' is-complete' : ''}`}
          aria-live="polite"
        >
          {isDayComplete
            ? 'Daily challenge completed!'
            : `Complete any ${REQUIRED_TASK_COUNT} of the ${DAILY_TASKS.length} tasks.`}
        </p>
      </section>
      <StreakCounter
        currentStreak={currentStreak}
        bestStreak={bestStreak}
      />
      <Countdown currentTime={currentTime} />
    </main>
  )
}

export default App