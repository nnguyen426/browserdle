import TaskList from './components/TaskList/TaskList'
import './App.css'

const DAILY_TASKS = [
  {
    id: 'music',
    description: 'Listen to John Cage 4\'33"',
  },
  {
    id: 'fortnite',
    description: 'Play Fortnite for 5 hours.'
  },
  {
    id: 'joke',
    description: 'Search up "Left ear Chinese Bible right ear Mozart".'
  },
  {
    id: 'daily_game',
    description: 'Complete the daily Wordle.'
  },
]

function App() {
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

      <TaskList tasks={DAILY_TASKS} />
    </main>
  )
}

export default App