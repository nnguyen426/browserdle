import Countdown from './components/Countdown/Countdown'
import DailyProgress from './components/DailyProgress/DailyProgress'
import StreakCounter from './components/StreakCounter/StreakCounter'
import TaskList from './components/TaskList/TaskList'
import { useCurrentTime } from './hooks/useCurrentTime'
import { useDailyProgress } from './hooks/useDailyProgress'
import { getLocalDateKey } from './utils/dates'
import { calculateStreaks } from './utils/streaks'
import type { Task } from './types/task'
import './App.css'

const REQUIRED_TASK_COUNT = 3

const DAILY_TASKS: readonly Task[] = [
  {
    id: 1,
    description: 'Listen to John Cage 4\'33"',
  },
  {
    id: 2,
    description: 'Play Fortnite for 5 hours.',
  },
  {
    id: 3,
    description: 'Search up "Left ear Chinese Bible right ear Mozart".',
  },
  {
    id: 4,
    description: 'Complete the daily Wordle.',
  },
]

function App() {
  const currentTime = useCurrentTime()
  const today = getLocalDateKey(currentTime)

  const {
    completedTaskIds,
    completedCount,
    completedDates,
    isLoading,
    isReady,
    isSaving,
    storageError,
    toggleTask,
  } = useDailyProgress(today, REQUIRED_TASK_COUNT)

  const { currentStreak, bestStreak } = calculateStreaks(
    completedDates,
    today,
  )

  if (!isReady) {
    return (
      <main className="app">
        {isLoading ? (
          <p role="status">Loading your progress...</p>
        ) : (
          <p role="alert">{storageError}</p>
        )}
      </main>
    )
  }

  return (
    <main className="app">
      <header className="app-header">
        <h1 className="app-title">Browserdle</h1>
        <p className="app-description">
          Take a break and play the daily browse game.
        </p>
      </header>

      <TaskList
        tasks={DAILY_TASKS}
        completedTaskIds={completedTaskIds}
        onTaskToggle={toggleTask}
        disabled={isSaving}
      />

      {storageError && (
        <p role="alert">{storageError}</p>
      )}

      <DailyProgress
        completedCount={completedCount}
        requiredCount={REQUIRED_TASK_COUNT}
        totalCount={DAILY_TASKS.length}
      />

      <StreakCounter
        currentStreak={currentStreak}
        bestStreak={bestStreak}
      />

      <Countdown currentTime={currentTime} />
    </main>
  )
}

export default App