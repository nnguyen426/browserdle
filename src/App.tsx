import { useState } from 'react'
import TaskList from './components/TaskList/TaskList'
import StreakCounter from './components/StreakCounter/StreakCounter'
import { getLocalDateKey } from './utils/dates'
import { calculateStreak } from './utils/streaks'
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
const PREVIOUS_COMPLETED_DATES: readonly string[] = []

function App() {
  const [completedTaskIds, setCompletedTaskIds] = useState<number[]>([])
  const [today] = useState(() => getLocalDateKey(new Date()))

  const completedCount = completedTaskIds.length
  const isDayComplete = completedCount >= REQUIRED_TASK_COUNT
  const completedDates = isDayComplete
    ? [...PREVIOUS_COMPLETED_DATES, today]
    : PREVIOUS_COMPLETED_DATES

  const { currentStreak, bestStreak } = calculateStreak(
    completedDates,
    today,
  )

  function handleTaskToggle(taskId: number) {
    setCompletedTaskIds(previousIds =>
      previousIds.includes(taskId)
      ? previousIds.filter(id => id !== taskId)
      : [...previousIds, taskId]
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
      />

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
    </main>
  )
}

export default App