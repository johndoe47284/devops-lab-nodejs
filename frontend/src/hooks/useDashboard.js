import { useEffect, useState } from 'react'
import { api } from '../api.js'

/** Statistics computed by the API (GET /api/dashboard). */
export default function useDashboard () {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [version, setVersion] = useState(0)

  useEffect(() => {
    let ignore = false
    api('/dashboard')
      .then(data => {
        if (ignore) return
        setStats(data)
        setError('')
      })
      .catch(e => { if (!ignore) setError(e.message) })
      .finally(() => { if (!ignore) setLoading(false) })
    return () => { ignore = true }
  }, [version])

  function reload () {
    setLoading(true)
    setVersion(v => v + 1)
  }

  return { stats, loading, error, reload }
}
