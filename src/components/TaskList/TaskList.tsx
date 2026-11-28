import './TaskList.css'

interface Task {
  id: number
  description: string
}

interface TaskListProps {
  tasks: readonly Task[]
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
      <h2 className="task-list-title">Today's Tasks</h2>

      <ul className="task-list-items">
        {tasks.map(task => (
          <li key={task.id}>
            <label className="task-list-item">
              <input
                type="checkbox"
                checked={completedTaskIds.includes(task.id)}
                onChange={() => onTaskToggle(task.id)}
                disabled={disabled}
              />
              <span>{task.description}</span>
            </label>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default TaskList