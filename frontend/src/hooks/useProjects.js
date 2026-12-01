import { useEffect, useState } from 'react'
import { api } from '../api.js'

/**
 * Projects with their tasks (the tasks give each project its counts).
 * Mutations update local state from the API's answer, so the list changes
 * without a reload; they throw the API's message for the caller to show.
 */
export default function useProjects () {
  const [projects, setProjects] = useState([])
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Bumping `version` (Refresh / Try again) runs the effect again
  const [version, setVersion] = useState(0)

  useEffect(() => {
    // State only changes in the callbacks; `ignore` drops an answer that arrives after unmount
    let ignore = false
    Promise.all([api('/projects'), api('/tasks')])
      .then(([projectList, taskList]) => {
        if (ignore) return
        setProjects(projectList)
        setTasks(taskList)
        setError('')
      })
      .catch(e => { if (!ignore) setError(e.message) })
      .finally(() => { if (!ignore) setLoading(false) })
    return () => { ignore = true }
  }, [version])

  function reload () {
    setError('')
    setLoading(true)
    setVersion(v => v + 1)
  }

  async function createProject (input) {
    const created = await api('/projects', { method: 'POST', body: input })
    setProjects(prev => [...prev, created])
    return created
  }

  async function deleteProject (id) {
    await api(`/projects/${id}`, { method: 'DELETE' })
    setProjects(prev => prev.filter(p => p.id !== id))
    setTasks(prev => prev.filter(t => t.projectId !== id))
  }

  return { projects, tasks, loading, error, reload, createProject, deleteProject }
}
