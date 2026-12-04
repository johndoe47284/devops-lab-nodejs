/**
 * Tasks of a project (DEVOPS-12, SRS BR-03 "Task planning" + BR-06 "Search & filtering").
 * Mounted on /api/projects/:projectId/tasks in src/app.js (mergeParams gives
 * access to :projectId). Data: MongoDB collection `tasks`.
 *
 *   GET  /api/projects/:projectId/tasks?status=&assignee=&q=&page=&limit=   list, filter, search
 *   POST /api/projects/:projectId/tasks                                     create a task
 */
import express from 'express'
import { collections, findList, nextId, parseId, isNonEmptyString, escapeRegex, NO_ID, TASK_STATUSES } from '../data/store.js'
import { parsePagination } from '../utils/pagination.js'
import { asyncHandler } from '../utils/asyncHandler.js'

const router = express.Router({ mergeParams: true })

/** Resolve the project from :projectId, or send the 400/404 answer and return null. */
async function findProject (req, res) {
  const projectId = parseId(req.params.projectId)
  if (!projectId) {
    res.status(400).json({ error: true, message: 'Invalid project id' })
    return null
  }
  const { projects } = await collections()
  const project = await projects.findOne({ id: projectId }, NO_ID)
  if (!project) {
    res.status(404).json({ error: true, message: 'Project not found' })
    return null
  }
  return project
}

router.get('/', asyncHandler(async (req, res) => {
  const project = await findProject(req, res)
  if (!project) return

  const { status, assignee, q } = req.query
  if (status !== undefined && !TASK_STATUSES.includes(status)) {
    return res.status(400).json({ error: true, message: `status must be one of: ${TASK_STATUSES.join(', ')}` })
  }

  const pagination = parsePagination(req.query)
  if (pagination?.error) {
    return res.status(400).json({ error: true, message: pagination.error })
  }

  // The filters become one MongoDB query. User input is escaped before it goes
  // into a $regex, so "a.b" or "(" match literally and cannot break the query.
  const filter = { projectId: project.id }
  if (status) filter.status = status
  // Exact name, ignoring case
  if (assignee) filter.assignee = { $regex: `^${escapeRegex(assignee)}$`, $options: 'i' }
  // Search in the title or the description, ignoring case
  if (q) {
    const needle = { $regex: escapeRegex(q), $options: 'i' }
    filter.$or = [{ title: needle }, { description: needle }]
  }

  const { tasks } = await collections()
  res.status(200).json(await findList(tasks, filter, pagination))
}))

router.post('/', asyncHandler(async (req, res) => {
  const project = await findProject(req, res)
  if (!project) return

  const { title, description = '', status = 'todo', assignee = null, dueDate = null } = req.body ?? {}

  if (!isNonEmptyString(title)) {
    return res.status(400).json({ error: true, message: 'Missing required field: title' })
  }
  if (!TASK_STATUSES.includes(status)) {
    return res.status(400).json({ error: true, message: `status must be one of: ${TASK_STATUSES.join(', ')}` })
  }
  if (dueDate !== null && Number.isNaN(Date.parse(dueDate))) {
    return res.status(400).json({ error: true, message: 'dueDate must be a valid date (YYYY-MM-DD)' })
  }

  const task = {
    id: await nextId('tasks'),
    projectId: project.id,
    title: title.trim(),
    description: String(description),
    status,
    assignee: isNonEmptyString(assignee) ? assignee.trim() : null,
    dueDate
  }
  const { tasks } = await collections()
  await tasks.insertOne({ ...task }) // a copy: insertOne adds _id to its argument
  res.status(201).json(task)
}))

export default router
