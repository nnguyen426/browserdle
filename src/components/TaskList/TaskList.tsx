import './TaskList.css'

interface Task {
  id: string
  description: string
}

interface TaskListProps {
  tasks: readonly Task[]
}

function TaskList ({ tasks }: TaskListProps) {
  return (
    <section className="task-list">
      <h2 className="task-list-title">Today's Tasks</h2>

      <ul className="task-list-items">
        {tasks.map(task => (
          <li key={task.id}>
            <label className="task-list-item">
              <input type="checkbox" />
              <span>{task.description}</span>
            </label>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default TaskList