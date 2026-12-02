import useProjects from '../hooks/useProjects.js'
import ProjectForm from '../components/ProjectForm.jsx'
import ProjectRow from '../components/ProjectRow.jsx'
import Notice from '../components/Notice.jsx'
import { countByStatus } from '../status.js'

export default function ProjectsPage () {
  const { projects, tasks, loading, error, reload, createProject, deleteProject } = useProjects()

  return (
    <>
      <div className='page-head'>
        <div>
          <h1>Projects</h1>
          {!loading && !error && (
            <p className='page-meta'>{projects.length} {projects.length === 1 ? 'project' : 'projects'} · {tasks.length} tasks</p>
          )}
        </div>
        <ProjectForm onCreate={createProject} />
      </div>

      {loading && <Notice kind='loading'>Loading projects…</Notice>}
      {error && <Notice kind='error' onRetry={reload}>Could not load projects: {error}</Notice>}
      {!loading && !error && projects.length === 0 && (
        <Notice kind='empty'>No projects yet. Create the first one above.</Notice>
      )}
      {!loading && !error && projects.length > 0 && (
        <ul className='project-list'>
          {projects.map(project => (
            <ProjectRow
              key={project.id}
              project={project}
              counts={countByStatus(tasks.filter(t => t.projectId === project.id))}
              onDelete={deleteProject}
            />
          ))}
        </ul>
      )}
    </>
  )
}
