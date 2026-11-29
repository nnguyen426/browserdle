import type { DailyGame } from '../../types/dailyGame'
import './TaskList.css'

interface TaskListProps {
  tasks: readonly DailyGame[]
  completedTaskIds: readonly number[]
  onTaskToggle: (taskId: number) => void
  disabled: boolean
}

function TaskList({
  tasks,
  completedTaskIds,
  onTaskToggle,
  disabled,
}: TaskListProps) {
  return (
    <section className="task-list">
      <h2 className="task-list-title">Today's Games</h2>

      <ul className="task-list-items">
        {tasks.map(game => (
          <li key={game.id} className="task-list-item">
            <label className="task-list-label">
              <input
                type="checkbox"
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