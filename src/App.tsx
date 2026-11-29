import Countdown from './components/Countdown/Countdown'
import DailyProgress from './components/DailyProgress/DailyProgress'
import StreakCounter from './components/StreakCounter/StreakCounter'
import TaskList from './components/TaskList/TaskList'
import { useCurrentTime } from './hooks/useCurrentTime'
import { useDailyProgress } from './hooks/useDailyProgress'
import { getLocalDateKey } from './utils/dates'
import { calculateStreaks } from './utils/streaks'
import { selectDailyGames } from './utils/gameSelection'
import games from './data/games.json'
import type { DailyGame } from './types/dailyGame'
import './App.css'

const REQUIRED_TASK_COUNT = 3
const DAILY_GAME_COUNT = 4 

const GAME_LIBRARY: readonly DailyGame[] = games

function App() {
  const currentTime = useCurrentTime()
  const today = getLocalDateKey(currentTime)

  const generatedGames = selectDailyGames(
    GAME_LIBRARY,
    today,
    DAILY_GAME_COUNT,
  )

  const {
    dailyGames,
    completedTaskIds,
    completedCount,
    completedDates,
    isLoading,
    isReady,
    isSaving,
    storageError,
    toggleTask,
  } = useDailyProgress(
    today,
    REQUIRED_TASK_COUNT,
    generatedGames,
  )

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
          The daily game of daily games.
        </p>
      </header>

      <TaskList
        tasks={dailyGames}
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
        totalCount={dailyGames.length}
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