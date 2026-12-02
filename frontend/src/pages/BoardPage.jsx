import { useState } from 'react'
import PropTypes from 'prop-types'
import { Link, useParams } from 'react-router-dom'
import useProjectBoard from '../hooks/useProjectBoard.js'
import StatusColumn from '../components/StatusColumn.jsx'
import TaskForm from '../components/TaskForm.jsx'
import Notice from '../components/Notice.jsx'
import { STATUSES } from '../status.js'

// A new key per project id: switching projects remounts the board with a clean state
export default function BoardPage () {
  const { projectId } = useParams()
  return <Board key={projectId} projectId={projectId} />
}

function Board ({ projectId }) {
  const { project, tasks, loading, error, notFound, reload, addTask, setStatus, removeTask } = useProjectBoard(projectId)
  const [actionError, setActionError] = useState('')
  // The card just created or moved: the only one that slides into its drawer
  const [freshId, setFreshId] = useState(null)

  async function createTask (input) {
    const created = await addTask(input)
    setFreshId(created.id)
  }

  async function moveTask (taskId, status) {
    await setStatus(taskId, status)
    setFreshId(taskId)
  }

  // Card actions report failures here, above the board, with the API's message
  function guarded (action) {
    return async (...args) => {
      setActionError('')
      try {
        await action(...args)
      } catch (err) {
        setActionError(err.message)
      }
    }
  }

  if (loading) return <Notice kind='loading'>Loading project…</Notice>
  if (error) {
    return (
      <>
        <Notice kind='error' onRetry={notFound ? undefined : reload}>Could not load this project: {error}</Notice>
        <p className='back-link'><Link to='/'>Back to projects</Link></p>
      </>
    )
  }

  return (
    <>
      <div className='page-head'>
        <div>
          <h1>{project.name}</h1>
          <p className='page-meta'>
            {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}
            {project.description && <> · {project.description}</>}
          </p>
        </div>
        <TaskForm onCreate={createTask} />
      </div>

      {actionError && <Notice kind='error'>{actionError}</Notice>}

      <div className='board'>
        {STATUSES.map(s => (
          <StatusColumn
            key={s.value}
            status={s.value}
            label={s.label}
            tasks={tasks.filter(t => t.status === s.value)}
            freshId={freshId}
            onStatusChange={guarded(moveTask)}
            onDelete={guarded(removeTask)}
          />
        ))}
      </div>
    </>
  )
}

Board.propTypes = {
  projectId: PropTypes.string.isRequired
}
