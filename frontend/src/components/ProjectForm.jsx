import { useState } from 'react'
import PropTypes from 'prop-types'

const EMPTY = { name: '', description: '' }

/** Controlled form: POST /api/projects. A taken name comes back as the API's 409 message. */
export default function ProjectForm ({ onCreate }) {
  const [values, setValues] = useState(EMPTY)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  function update (field) {
    return e => setValues(prev => ({ ...prev, [field]: e.target.value }))
  }

  async function handleSubmit (e) {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      await onCreate(values)
      setValues(EMPTY)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className='form' onSubmit={handleSubmit} aria-label='New project'>
      <div className='field field--grow'>
        <label htmlFor='project-name'>Name</label>
        <input id='project-name' className='input' value={values.name} onChange={update('name')} required />
      </div>
      <div className='field field--grow'>
        <label htmlFor='project-description'>Description</label>
        <input id='project-description' className='input' value={values.description} onChange={update('description')} placeholder='Optional' />
      </div>
      <button type='submit' className='button' disabled={saving}>{saving ? 'Creating…' : 'Create project'}</button>
      {error && <p className='form-error' role='alert'>{error}</p>}
    </form>
  )
}

ProjectForm.propTypes = {
  onCreate: PropTypes.func.isRequired
}
