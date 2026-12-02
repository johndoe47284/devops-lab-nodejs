import PropTypes from 'prop-types'
import StatusTab from './StatusTab.jsx'
import TaskCard from './TaskCard.jsx'

/** A status column: its tab divider, then the drawer of cards filed behind it. */
export default function StatusColumn ({ status, label, tasks, freshId, onStatusChange, onDelete }) {
  const headingId = `column-${status}`
  return (
    <section className={`column column--${status}`} aria-labelledby={headingId}>
      <StatusTab tone={status} label={label} count={tasks.length} id={headingId} labelAs='h2' />
      <div className='drawer'>
        {tasks.length === 0
          ? <p className='drawer-empty'>No tasks</p>
          : tasks.map(task => (
            <TaskCard key={task.id} task={task} fresh={task.id === freshId} onStatusChange={onStatusChange} onDelete={onDelete} />
          ))}
      </div>
    </section>
  )
}

StatusColumn.propTypes = {
  status: PropTypes.oneOf(['todo', 'in_progress', 'done']).isRequired,
  label: PropTypes.string.isRequired,
  tasks: PropTypes.arrayOf(PropTypes.object).isRequired,
  freshId: PropTypes.number,
  onStatusChange: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired
}
