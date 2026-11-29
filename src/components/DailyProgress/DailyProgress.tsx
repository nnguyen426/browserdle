import './DailyProgress.css'

interface DailyProgressProps {
  completedCount: number
  requiredCount: number
  totalCount: number
}

function DailyProgress({
  completedCount,
  requiredCount,
  totalCount,
}: DailyProgressProps) {
  const progressCount = Math.min(completedCount, requiredCount)
  const isDayComplete = completedCount >= requiredCount

  return (
    <section className="daily-progress">
      <div className="daily-progress-header">
        <h2 className="daily-progress-title">Daily progress</h2>
        <span>
          {progressCount} / {requiredCount}
        </span>
      </div>

      <progress
        className="daily-progress-bar"
        value={progressCount}
        max={requiredCount}
        aria-label="Daily completion progress"
      />

      <p
        className={`daily-progress-message${isDayComplete ? ' is-complete' : ''}`}
        aria-live="polite"
      >
        {isDayComplete
          ? 'Daily challenge completed!'
          : `Complete any ${requiredCount} of the ${totalCount} tasks.`}
      </p>
    </section>
  )
}

export default DailyProgress