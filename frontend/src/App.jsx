import { Route, Routes } from 'react-router-dom'
import Header from './components/Header.jsx'
import ProjectsPage from './pages/ProjectsPage.jsx'
import BoardPage from './pages/BoardPage.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

export default function App () {
  return (
    <>
      <Header />
      <main className='page'>
        <Routes>
          <Route path='/' element={<ProjectsPage />} />
          <Route path='/projects/:projectId' element={<BoardPage />} />
          <Route path='/dashboard' element={<DashboardPage />} />
          <Route path='*' element={<NotFoundPage />} />
        </Routes>
      </main>
    </>
  )
}
