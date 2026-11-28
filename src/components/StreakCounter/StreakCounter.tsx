import './StreakCounter.css'

interface StreakCounterProps {
  currentStreak: number
  bestStreak: number
}

function StreakCounter({
  currentStreak,
  bestStreak,
}: StreakCounterProps) {
  return (
    <section className="streak-counter" aria-label="Streak statistics">
      <div className="streak-stat">
        <span className="streak-value">
          <span aria-hidden="true">🔥</span> {currentStreak}
        </span>
        <span className="streak-label">Current streak</span>
      </div>

      <div className="streak-stat">
        <span className="streak-value">{bestStreak}</span>
        <span className="streak-label">Highest streak</span>
      </div>
    </section>
  )
}

export default StreakCounter