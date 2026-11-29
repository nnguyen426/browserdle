import { useState } from 'react'
import Countdown from '../Countdown/Countdown'
import type { DailyGame } from '../../types/dailyGame'
import './TaskList.css'

interface AnimatedCheckboxProps {
  checked: boolean
  disabled: boolean
  onChange: () => void
}

function AnimatedCheckbox({
  checked,
  disabled,
  onChange,
}: AnimatedCheckboxProps) {
  const [hasInteracted, setHasInteracted] = useState(false)

  return (
    <span
      className={`task-list-checkbox${hasInteracted ? ' is-animated' : ''}`}
    >
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={() => {
          setHasInteracted(true)
          onChange()
        }}
      />

      <span
        className="task-list-checkbox-visual"
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24">
          <path
            d="M5 12 L10 17 L19 7"
            pathLength={1}
          />
        </svg>
      </span>
    </span>
  )
}

interface TaskListProps {
  tasks: readonly DailyGame[]
  completedTaskIds: readonly number[]
  onTaskToggle: (taskId: number) => void
  disabled: boolean
  currentTime: Date
}

function TaskList({
  tasks,
  completedTaskIds,
  onTaskToggle,
  disabled,
  currentTime,
}: TaskListProps) {
  return (
    <section className="task-list">
      <div className="task-list-header">
        <h2 className="task-list-title">Today's Games</h2>
        <Countdown currentTime={currentTime} />
      </div>

      <ul className="task-list-items">
        {tasks.map(game => (
          <li key={game.id} className="task-list-item">
            <label className="task-list-label">
              <AnimatedCheckbox
                checked={completedTaskIds.includes(game.id)}
                onChange={() => onTaskToggle(game.id)}
                disabled={disabled}
              />

              <span className="task-list-details">
                <span className="task-list-name">
                  {game.name}
                </span>

                <span className="task-list-description">
                  {game.description}
                </span>
              </span>
            </label>

            <a
              className="task-list-link"
              href={game.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Play ${game.name}`}
            >
              Play
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default TaskList