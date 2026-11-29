import { useState } from 'react'
import './StreakCounter.css'

interface AnimatedStreakNumberProps {
  value: number
}

function AnimatedStreakNumber({
  value,
}: AnimatedStreakNumberProps) {
  const [animation, setAnimation] = useState<{
    current: number
    previous: number | null
  }>({
    current: value,
    previous: null,
  })

  if (value !== animation.current) {
    setAnimation({
      current: value,
      previous: animation.current,
    })
  }

  const isChanging = animation.previous !== null

  return (
    <span
      key={value}
      className={`streak-number${isChanging ? ' is-changing' : ''}`}
    >
      {isChanging && (
        <span
          className="streak-number-previous"
          aria-hidden="true"
        >
          {animation.previous}
        </span>
      )}

      <span className="streak-number-current">
        {value}
      </span>
    </span>
  )
}

interface StreakCounterProps {
  currentStreak: number
  bestStreak: number
}

function StreakCounter({
  currentStreak,
  bestStreak,
}: StreakCounterProps) {
  return (
    <section
      className="streak-counter"
      aria-label="Streak statistics"
    >
      <div className="streak-stat">
        <span className="streak-value">
          <span aria-hidden="true">🔥</span>
          <AnimatedStreakNumber value={currentStreak} />
        </span>
        <span className="streak-label">Current streak</span>
      </div>

      <div className="streak-stat">
        <span className="streak-value">
          <AnimatedStreakNumber value={bestStreak} />
        </span>
        <span className="streak-label">Highest streak</span>
      </div>
    </section>
  )
}

export default StreakCounter