import { Link } from 'react-router-dom'
import useDashboard from '../hooks/useDashboard.js'
import StatusTab from '../components/StatusTab.jsx'
import Notice from '../components/Notice.jsx'
import { STATUSES } from '../status.js'

function plural (count, word) {
  return `${count} ${count === 1 ? word : word + 's'}`
}

export default function DashboardPage () {
  const { stats, loading, error, reload } = useDashboard()

  return (
    <>
      <div className='page-head'>
        <div>
          <h1>Dashboard</h1>
          {stats && (
            <p className='page-meta'>
              {plural(stats.projects, 'project')} · {plural(stats.tasks.total, 'task')}
            </p>
          )}
        </div>
        <button type='button' className='button button--quiet' onClick={reload} disabled={loading}>
          {loading ? 'Refreshing…' : 'Refresh'}
        </button>
      </div>

      {loading && !stats && <Notice kind='loading'>Loading statistics…</Notice>}
      {error && <Notice kind='error' onRetry={reload}>Could not load the dashboard: {error}</Notice>}

      {stats && (
        <>
          <section className='figures' aria-label='All projects'>
            {STATUSES.map(s => (
              <StatusTab key={s.value} tone={s.value} label={s.label} count={stats.tasks.byStatus[s.value]} size='figure' />
            ))}
            <StatusTab tone='overdue' label='Overdue' count={stats.tasks.overdue} size='figure' />
            <StatusTab tone='ink' label='Completed' count={`${stats.tasks.completionRate}%`} size='figure' />
          </section>

          <section aria-labelledby='per-project'>
            <h2 id='per-project' className='section-title'>By project</h2>
            {stats.perProject.length === 0
              ? <Notice kind='empty'>No projects yet.</Notice>
              : (
                <div className='table-wrap'>
                  <table className='table'>
                    <thead>
                      <tr>
                        <th scope='col'>Project</th>
                        {STATUSES.map(s => (
                          <th scope='col' key={s.value} className={`num key key--${s.value}`}>{s.label}</th>
                        ))}
                        <th scope='col' className='num'>Overdue</th>
                        <th scope='col' className='num'>Completed</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.perProject.map(p => (
                        <tr key={p.id}>
                          <th scope='row'><Link to={`/projects/${p.id}`}>{p.name}</Link></th>
                          {STATUSES.map(s => <td key={s.value} className='num' data-label={s.label}>{p.byStatus[s.value]}</td>)}
                          <td className={p.overdue > 0 ? 'num late' : 'num'} data-label='Overdue'>{p.overdue}</td>
                          <td className='num' data-label='Completed'>{p.completionRate}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                )}
          </section>
        </>
      )}
    </>
  )
}
