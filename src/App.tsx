import { useMemo } from 'react'
import DailyProgress from './components/DailyProgress/DailyProgress'
import StreakCounter from './components/StreakCounter/StreakCounter'
import TaskList from './components/TaskList/TaskList'
import ShareButton from './components/ShareButton/ShareButton'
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

  const generatedGames = useMemo(
    () => selectDailyGames(
      GAME_LIBRARY,
      today,
      DAILY_GAME_COUNT,
    ),
    [today],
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
    suspiciousCompletion,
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
        <div className="app-brand">
          <img
            className="app-logo"
            src={`${import.meta.env.BASE_URL}icons/browserdle.svg`}
            alt=""
          />
          <h1 className="app-title">Browserdle</h1>
        </div>

        <p className="app-description">
          The daily game of daily games.
        </p>
      </header>

      <TaskList
        tasks={dailyGames}
        completedTaskIds={completedTaskIds}
        onTaskToggle={toggleTask}
        disabled={isSaving}
        currentTime={currentTime}
      />

      {storageError && (
        <p role="alert">{storageError}</p>
      )}

      <DailyProgress
        completedCount={completedCount}
        requiredCount={REQUIRED_TASK_COUNT}
        totalCount={dailyGames.length}
        suspiciousCompletion={suspiciousCompletion}
      />

      <StreakCounter
        currentStreak={currentStreak}
        bestStreak={bestStreak}
      />

      <footer className="app-footer">
        <ShareButton
          date={today}
          games={dailyGames}
          completedTaskIds={completedTaskIds}
          currentStreak={currentStreak}
        />

        <span>
          Enjoying Browserdle?{' '}
          <a
            className="app-support-link"
            href="https://ko-fi.com/gogglescat"
            target="_blank"
            rel="noopener noreferrer"
          >
            Support me on Ko-fi
          </a>
        </span>
      </footer>
    </main>
  )
}

export default App