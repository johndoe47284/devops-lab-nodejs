/**
 * Single task API (DEVOPS-13, SRS BR-03 "Task planning & Kanban board").
 * Mounted on /api/tasks in src/app.js. Data: MongoDB collection `tasks`.
 *
 *   GET    /api/tasks       all tasks, every project (DEVOPS-19), ?page=&limit= optional
 *   GET    /api/tasks/:id   one task
 *   PUT    /api/tasks/:id   replace a task { title, description?, status?, assignee?, dueDate? } (DEVOPS-19)
 *   PATCH  /api/tasks/:id   update title, description, status, assignee, dueDate
 *                           (moving a card on the Kanban board = changing its status)
 *   DELETE /api/tasks/:id   delete the task and its comments (204)
 */
import express from 'express'
import { collections, findList, parseId, NO_ID } from '../data/store.js'
import { validateTaskField } from '../utils/validation.js'
import { parsePagination } from '../utils/pagination.js'
import { asyncHandler } from '../utils/asyncHandler.js'

const router = express.Router()

const EDITABLE_FIELDS = ['title', 'description', 'status', 'assignee', 'dueDate']

/** Resolve the task from :id, or send the 400/404 answer and return null. */
async function findTask (req, res) {
  const id = parseId(req.params.id)
  if (!id) {
    res.status(400).json({ error: true, message: 'Invalid task id' })
    return null
  }
  const { tasks } = await collections()
  const task = await tasks.findOne({ id }, NO_ID)
  if (!task) {
    res.status(404).json({ error: true, message: 'Task not found' })
    return null
  }
  return task
}

/** Write the changes and answer the updated task (404 if it was deleted in the meantime). */
async function saveTask (res, id, changes) {
  const { tasks } = await collections()
  const updated = await tasks.findOneAndUpdate({ id }, { $set: changes }, { returnDocument: 'after', ...NO_ID })
  if (!updated) return res.status(404).json({ error: true, message: 'Task not found' })
  res.status(200).json(updated)
}

router.get('/', asyncHandler(async (req, res) => {
  const pagination = parsePagination(req.query)
  if (pagination?.error) {
    return res.status(400).json({ error: true, message: pagination.error })
  }
  const { tasks } = await collections()
  res.status(200).json(await findList(tasks, {}, pagination))
}))

router.get('/:id', asyncHandler(async (req, res) => {
  const task = await findTask(req, res)
  if (task) res.status(200).json(task)
}))

router.patch('/:id', asyncHandler(async (req, res) => {
  const task = await findTask(req, res)
  if (!task) return

  const body = req.body ?? {}
  const fields = Object.keys(body).filter(f => EDITABLE_FIELDS.includes(f))
  if (fields.length === 0) {
    return res.status(400).json({ error: true, message: `Nothing to update. Editable fields: ${EDITABLE_FIELDS.join(', ')}` })
  }

  for (const field of fields) {
    const message = validateTaskField(field, body[field])
    if (message) return res.status(400).json({ error: true, message })
  }

  // $set only the fields sent: the others keep their value
  const changes = {}
  for (const field of fields) {
    changes[field] = typeof body[field] === 'string' && field !== 'description' ? body[field].trim() : body[field]
  }
  await saveTask(res, task.id, changes)
}))

// PUT replaces every editable field: missing ones go back to their default value
router.put('/:id', asyncHandler(async (req, res) => {
  const task = await findTask(req, res)
  if (!task) return

  const body = req.body ?? {}
  const next = {
    title: body.title,
    description: body.description ?? '',
    status: body.status ?? 'todo',
    assignee: body.assignee ?? null,
    dueDate: body.dueDate ?? null
  }
  for (const field of EDITABLE_FIELDS) {
    const message = validateTaskField(field, next[field])
    if (message) return res.status(400).json({ error: true, message })
  }

  await saveTask(res, task.id, {
    title: next.title.trim(),
    description: next.description,
    status: next.status,
    assignee: typeof next.assignee === 'string' ? next.assignee.trim() : null,
    dueDate: next.dueDate
  })
}))

router.delete('/:id', asyncHandler(async (req, res) => {
  const task = await findTask(req, res)
  if (!task) return

  // A deleted task takes its comments with it (comments first: none is left orphaned)
  const { tasks, comments } = await collections()
  await comments.deleteMany({ taskId: task.id })
  await tasks.deleteOne({ id: task.id })
  res.status(204).end()
}))

export default router
