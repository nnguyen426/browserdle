import './DailyProgress.css'

interface DailyProgressProps {
  completedCount: number
  requiredCount: number
  totalCount: number
  suspiciousCompletion: boolean
}

function DailyProgress({
  completedCount,
  requiredCount,
  totalCount,
  suspiciousCompletion,
}: DailyProgressProps) {
  const progressCount = Math.min(completedCount, requiredCount)
  const isDayComplete = completedCount >= requiredCount
  const remainingCount = requiredCount - progressCount
  const progressPercentage = (progressCount / requiredCount) * 100

  return (
    <section className="daily-progress">
      <div className="daily-progress-header">
        <h2 className="daily-progress-title">Daily Progress</h2>

        <span className="daily-progress-count">
          {progressCount} / {requiredCount}
        </span>
      </div>

      <div
        className="daily-progress-bar"
        role="progressbar"
        aria-label="Daily completion progress"
        aria-valuenow={progressCount}
        aria-valuemin={0}
        aria-valuemax={requiredCount}
      >
        <div
          className={`daily-progress-fill${isDayComplete ? ' is-complete' : ''}`}
          style={{ width: `${progressPercentage}%` }}
        />
      </div>

      <p
        className={`daily-progress-message${
          isDayComplete
            ? suspiciousCompletion
              ? ' is-suspicious'
              : ' is-complete'
            : ''
        }`}
        aria-live="polite"
      >
        {isDayComplete
          ? suspiciousCompletion
            ? 'Three games in under a minute? Sure... 🤨'
            : 'Daily challenge completed!'
          : completedCount === 0
            ? `Complete any ${requiredCount} of the ${totalCount} games.`
            : `Complete ${remainingCount} more ${remainingCount === 1 ? 'game' : 'games'} to finish today's challenge.`}
      </p>
    </section>
  )
}

export default DailyProgress