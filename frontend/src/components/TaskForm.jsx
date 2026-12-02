import { useState } from 'react'
import PropTypes from 'prop-types'

const EMPTY = { title: '', assignee: '', dueDate: '' }

/** Controlled form: POST /api/projects/:id/tasks. New tasks start in To do. */
export default function TaskForm ({ onCreate }) {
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
      await onCreate({
        title: values.title,
        assignee: values.assignee.trim() || null,
        dueDate: values.dueDate || null
      })
      setValues(EMPTY)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className='form form--task' onSubmit={handleSubmit} aria-label='New task'>
      <div className='field field--grow'>
        <label htmlFor='task-title'>Title</label>
        <input id='task-title' className='input' value={values.title} onChange={update('title')} required />
      </div>
      <div className='field'>
        <label htmlFor='task-assignee'>Assignee</label>
        <input id='task-assignee' className='input' value={values.assignee} onChange={update('assignee')} placeholder='Optional' />
      </div>
      <div className='field'>
        <label htmlFor='task-due'>Due date</label>
        <input id='task-due' className='input' value={values.dueDate} onChange={update('dueDate')} placeholder='YYYY-MM-DD' pattern='\d{4}-\d{2}-\d{2}' title='A date as YYYY-MM-DD, for example 2026-12-15' inputMode='numeric' />
      </div>
      <button type='submit' className='button' disabled={saving}>{saving ? 'Adding…' : 'Add task'}</button>
      {error && <p className='form-error' role='alert'>{error}</p>}
    </form>
  )
}

TaskForm.propTypes = {
  onCreate: PropTypes.func.isRequired
}
