import {
  formatCountdown,
  getMillisecondsUntilMidnight,
} from '../../utils/dates'
import './Countdown.css'

interface CountdownProps {
  currentTime: Date
}

function Countdown({ currentTime }: CountdownProps) {
  const remainingTime = getMillisecondsUntilMidnight(currentTime)
  const formattedTime = formatCountdown(remainingTime)

  return (
    <span className="countdown">
      New games in{' '}
      <span className="countdown-time">{formattedTime}</span>
    </span>
  )
}

export default Countdown