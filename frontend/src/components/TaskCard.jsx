import { useState } from 'react'
import PropTypes from 'prop-types'
import { STATUSES, isOverdue } from '../status.js'

/** One task as an index card: title above the red rule, details on the ruled lines. */
export default function TaskCard ({ task, fresh = false, onStatusChange, onDelete }) {
  const [busy, setBusy] = useState(false)
  const late = isOverdue(task)
  const statusId = `status-${task.id}`

  async function run (action) {
    setBusy(true)
    try {
      await action()
    } finally {
      setBusy(false)
    }
  }

  return (
    <article className={fresh ? 'card card--fresh' : 'card'} aria-labelledby={`task-${task.id}`} aria-busy={busy}>
      <h3 id={`task-${task.id}`} className='card-title'>{task.title}</h3>
      <div className='card-lines'>
        {task.description && <p className='card-description'>{task.description}</p>}
        <p className='card-row'>
          <span>{task.assignee ?? 'Unassigned'}</span>
          <span className={late ? 'card-due late' : 'card-due'}>
            {task.dueDate ? `due ${task.dueDate}` : 'no due date'}{late && ' · overdue'}
          </span>
        </p>
        <div className='card-row'>
          <span className='card-id'>T-{String(task.id).padStart(4, '0')}</span>
          <span className='card-actions'>
            <label className='sr-only' htmlFor={statusId}>Status of {task.title}</label>
            <select
              id={statusId}
              className='select'
              value={task.status}
              disabled={busy}
              onChange={e => run(() => onStatusChange(task.id, e.target.value))}
            >
              {STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
            <button
              type='button'
              className='link-button'
              disabled={busy}
              onClick={() => run(() => onDelete(task.id))}
            >
              Delete<span className='sr-only'> {task.title}</span>
            </button>
          </span>
        </div>
      </div>
    </article>
  )
}

TaskCard.propTypes = {
  task: PropTypes.shape({
    id: PropTypes.number.isRequired,
    title: PropTypes.string.isRequired,
    description: PropTypes.string,
    status: PropTypes.oneOf(['todo', 'in_progress', 'done']).isRequired,
    assignee: PropTypes.string,
    dueDate: PropTypes.string
  }).isRequired,
  fresh: PropTypes.bool,
  onStatusChange: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired
}
