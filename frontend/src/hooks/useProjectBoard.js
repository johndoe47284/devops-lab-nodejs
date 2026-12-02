import { useEffect, useState } from 'react'
import { api } from '../api.js'

/**
 * One project and its tasks, with the actions of the board.
 * The page mounts it with key={projectId}, so another project starts from a clean state.
 */
export default function useProjectBoard (projectId) {
  const [project, setProject] = useState(null)
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notFound, setNotFound] = useState(false)

  const [version, setVersion] = useState(0)

  useEffect(() => {
    let ignore = false
    Promise.all([api(`/projects/${projectId}`), api(`/projects/${projectId}/tasks`)])
      .then(([p, t]) => {
        if (ignore) return
        setProject(p)
        setTasks(t)
        setError('')
      })
      .catch(e => {
        if (ignore) return
        setProject(null)
        setError(e.message)
        setNotFound(e.status === 404)
      })
      .finally(() => { if (!ignore) setLoading(false) })
    return () => { ignore = true }
  }, [projectId, version])

  function reload () {
    setError('')
    setNotFound(false)
    setLoading(true)
    setVersion(v => v + 1)
  }

  async function addTask (input) {
    const created = await api(`/projects/${projectId}/tasks`, { method: 'POST', body: input })
    setTasks(prev => [...prev, created])
    return created
  }

  async function setStatus (taskId, status) {
    const updated = await api(`/tasks/${taskId}`, { method: 'PATCH', body: { status } })
    setTasks(prev => prev.map(t => (t.id === taskId ? updated : t)))
  }

  async function removeTask (taskId) {
    await api(`/tasks/${taskId}`, { method: 'DELETE' })
    setTasks(prev => prev.filter(t => t.id !== taskId))
  }

  return { project, tasks, loading, error, notFound, reload, addTask, setStatus, removeTask }
}
