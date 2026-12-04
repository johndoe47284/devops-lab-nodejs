/**
 * Projects API (DEVOPS-11, SRS BR-02 "Projects & teams").
 * Mounted on /api/projects in src/app.js. Data: MongoDB collection `projects`.
 *
 *   GET  /api/projects       list all projects
 *   GET  /api/projects/:id   one project, 404 if it does not exist
 *   POST /api/projects       create a project { name, description? }
 *   PUT  /api/projects/:id   replace a project { name, description? } (DEVOPS-18)
 *   DELETE /api/projects/:id delete a project, its tasks and their comments (DEVOPS-18)
 */
import express from 'express'
import { collections, findList, nextId, parseId, isDuplicateKeyError, NO_ID, NAME_COLLATION } from '../data/store.js'
import { validateProjectFields } from '../utils/validation.js'
import { asyncHandler } from '../utils/asyncHandler.js'

const router = express.Router()

const NAME_TAKEN = 'A project with this name already exists'

router.get('/', asyncHandler(async (_req, res) => {
  const { projects } = await collections()
  res.status(200).json(await findList(projects, {}))
}))

/** Resolve the project from :id, or send the 400/404 answer and return null. */
async function findProject (req, res) {
  const id = parseId(req.params.id)
  if (!id) {
    res.status(400).json({ error: true, message: 'Invalid project id' })
    return null
  }
  const { projects } = await collections()
  const project = await projects.findOne({ id }, NO_ID)
  if (!project) {
    res.status(404).json({ error: true, message: 'Project not found' })
    return null
  }
  return project
}

/**
 * Validate a project body (POST and PUT). Returns { status, message } when the
 * body is rejected, or null when it is valid. excludeId lets PUT keep its own name.
 * The unique index on name also refuses a duplicate written in the meantime
 * (two requests at once): that case is caught below as a 409 too.
 */
async function validateProject ({ name, description }, excludeId = null) {
  const message = validateProjectFields({ name, description })
  if (message) return { status: 400, message }
  const { projects } = await collections()
  const taken = await projects.findOne(
    { name: name.trim(), id: { $ne: excludeId } },
    { collation: NAME_COLLATION, projection: { _id: 1 } }
  )
  if (taken) return { status: 409, message: NAME_TAKEN }
  return null
}

router.get('/:id', asyncHandler(async (req, res) => {
  const project = await findProject(req, res)
  if (project) res.status(200).json(project)
}))

router.post('/', asyncHandler(async (req, res) => {
  const { name, description = '' } = req.body ?? {}

  const invalid = await validateProject({ name, description })
  if (invalid) return res.status(invalid.status).json({ error: true, message: invalid.message })

  const project = {
    id: await nextId('projects'),
    name: name.trim(),
    description: description.trim(),
    createdAt: new Date().toISOString()
  }
  const { projects } = await collections()
  try {
    await projects.insertOne({ ...project }) // a copy: insertOne adds _id to its argument
  } catch (err) {
    if (isDuplicateKeyError(err)) return res.status(409).json({ error: true, message: NAME_TAKEN })
    throw err
  }
  res.status(201).json(project)
}))

// PUT replaces the editable fields: a missing description becomes ''
router.put('/:id', asyncHandler(async (req, res) => {
  const project = await findProject(req, res)
  if (!project) return

  const { name, description = '' } = req.body ?? {}
  const invalid = await validateProject({ name, description }, project.id)
  if (invalid) return res.status(invalid.status).json({ error: true, message: invalid.message })

  const { projects } = await collections()
  try {
    const updated = await projects.findOneAndUpdate(
      { id: project.id },
      { $set: { name: name.trim(), description: description.trim() } },
      { returnDocument: 'after', ...NO_ID }
    )
    if (!updated) return res.status(404).json({ error: true, message: 'Project not found' })
    res.status(200).json(updated)
  } catch (err) {
    if (isDuplicateKeyError(err)) return res.status(409).json({ error: true, message: NAME_TAKEN })
    throw err
  }
}))

router.delete('/:id', asyncHandler(async (req, res) => {
  const project = await findProject(req, res)
  if (!project) return

  // A deleted project takes its tasks, and their comments, with it.
  // Children first: if a step fails, no task or comment is left without its parent.
  const { projects, tasks, comments } = await collections()
  const taskIds = await tasks.distinct('id', { projectId: project.id })
  await comments.deleteMany({ taskId: { $in: taskIds } })
  await tasks.deleteMany({ projectId: project.id })
  await projects.deleteOne({ id: project.id })
  res.status(204).end()
}))

export default router
