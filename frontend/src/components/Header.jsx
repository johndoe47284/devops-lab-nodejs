import { Link, NavLink, useLocation } from 'react-router-dom'

export default function Header () {
  const { pathname } = useLocation()
  const onProjects = pathname === '/' || pathname.startsWith('/projects/')

  return (
    <header className='topbar'>
      <Link to='/' className='wordmark'>TaskFlow</Link>
      <nav aria-label='Main'>
        <Link to='/' className={onProjects ? 'nav-link active' : 'nav-link'} aria-current={onProjects ? 'page' : undefined}>
          Projects
        </Link>
        <NavLink to='/dashboard' className='nav-link'>Dashboard</NavLink>
      </nav>
    </header>
  )
}
