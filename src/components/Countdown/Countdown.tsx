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
    <footer className="countdown">
      New tasks in{' '}
      <span className="countdown-time">{formattedTime}</span>
    </footer>
  )
}

export default Countdown