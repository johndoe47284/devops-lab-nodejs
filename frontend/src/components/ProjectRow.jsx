import { useState } from 'react'
import PropTypes from 'prop-types'
import { Link } from 'react-router-dom'
import { STATUSES } from '../status.js'

/**
 * One project in the list, with its task counts per status.
 * Deleting a project also deletes its tasks, so it asks for a second click.
 */
export default function ProjectRow ({ project, counts, onDelete }) {
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const total = STATUSES.reduce((sum, s) => sum + counts[s.value], 0)

  async function handleDelete () {
    setBusy(true)
    setError('')
    try {
      await onDelete(project.id)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <li className='project'>
      <div className='project-main'>
        <h2 className='project-name'><Link to={`/projects/${project.id}`}>{project.name}</Link></h2>
        {project.description && <p className='project-description'>{project.description}</p>}
      </div>
      <dl className='project-counts' aria-label={`${total} tasks`}>
        {STATUSES.map(s => (
          <div key={s.value} className={`count count--${s.value}`}>
            <dt>{s.label}</dt>
            <dd>{counts[s.value]}</dd>
          </div>
        ))}
      </dl>
      <div className='project-actions'>
        {confirming
          ? <button type='button' className='link-button' onClick={() => setConfirming(false)} disabled={busy}>Cancel</button>
          : (
            <button type='button' className='link-button' onClick={() => setConfirming(true)}>
              Delete<span className='sr-only'> {project.name}</span>
            </button>
            )}
      </div>
      {confirming && (
        <div className='project-confirm'>
          <span>Delete {project.name} and its {total} {total === 1 ? 'task' : 'tasks'}?</span>
          <button type='button' className='button button--danger' onClick={handleDelete} disabled={busy}>
            {busy ? 'Deleting…' : 'Delete project'}
          </button>
        </div>
      )}
      {error && <p className='form-error' role='alert'>{error}</p>}
    </li>
  )
}

ProjectRow.propTypes = {
  project: PropTypes.shape({
    id: PropTypes.number.isRequired,
    name: PropTypes.string.isRequired,
    description: PropTypes.string
  }).isRequired,
  counts: PropTypes.shape({
    todo: PropTypes.number.isRequired,
    in_progress: PropTypes.number.isRequired,
    done: PropTypes.number.isRequired
  }).isRequired,
  onDelete: PropTypes.func.isRequired
}
