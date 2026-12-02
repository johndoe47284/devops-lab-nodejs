import { Link } from 'react-router-dom'

export default function NotFoundPage () {
  return (
    <>
      <h1>Page not found</h1>
      <p className='page-meta'>This address does not match any page. <Link to='/'>Go to the projects</Link>.</p>
    </>
  )
}
