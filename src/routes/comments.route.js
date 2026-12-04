/**
 * Comments on a task (DEVOPS-14, SRS BR-04 "Collaboration on tasks").
 * Mounted on /api/tasks/:taskId/comments in src/app.js (mergeParams gives
 * access to :taskId). Data: MongoDB collection `comments`.
 *
 *   GET  /api/tasks/:taskId/comments   comments of the task, oldest first
 *   POST /api/tasks/:taskId/comments   add a comment { author, content }
 *   GET    /api/tasks/:taskId/comments/:id   one comment (DEVOPS-20)
 *   PUT    /api/tasks/:taskId/comments/:id   replace { author, content } (DEVOPS-20)
 *   DELETE /api/tasks/:taskId/comments/:id   delete a comment (DEVOPS-20)
 */
import express from 'express'
import { collections, findList, nextId, parseId, NO_ID } from '../data/store.js'
import { validateComment } from '../utils/validation.js'
import { asyncHandler } from '../utils/asyncHandler.js'

const router = express.Router({ mergeParams: true })

/** Resolve the task from :taskId, or send the 400/404 answer and return null. */
async function findTask (req, res) {
  const taskId = parseId(req.params.taskId)
  if (!taskId) {
    res.status(400).json({ error: true, message: 'Invalid task id' })
    return null
  }
  const { tasks } = await collections()
  const task = await tasks.findOne({ id: taskId }, NO_ID)
  if (!task) {
    res.status(404).json({ error: true, message: 'Task not found' })
    return null
  }
  return task
}

/** Resolve the comment :id of the task, or send the 400/404 answer and return null. */
async function findComment (req, res) {
  const task = await findTask(req, res)
  if (!task) return null
  const id = parseId(req.params.id)
  if (!id) {
    res.status(400).json({ error: true, message: 'Invalid comment id' })
    return null
  }
  const { comments } = await collections()
  const comment = await comments.findOne({ id, taskId: task.id }, NO_ID)
  if (!comment) {
    res.status(404).json({ error: true, message: 'Comment not found' })
    return null
  }
  return comment
}

router.get('/', asyncHandler(async (req, res) => {
  const task = await findTask(req, res)
  if (!task) return

  const { comments } = await collections()
  res.status(200).json(await findList(comments, { taskId: task.id }, null, { createdAt: 1, id: 1 }))
}))

router.post('/', asyncHandler(async (req, res) => {
  const task = await findTask(req, res)
  if (!task) return

  const { author, content } = req.body ?? {}
  const message = validateComment({ author, content })
  if (message) return res.status(400).json({ error: true, message })

  const comment = {
    id: await nextId('comments'),
    taskId: task.id,
    author: author.trim(),
    content: content.trim(),
    createdAt: new Date().toISOString()
  }
  const { comments } = await collections()
  await comments.insertOne({ ...comment }) // a copy: insertOne adds _id to its argument
  res.status(201).json(comment)
}))

router.get('/:id', asyncHandler(async (req, res) => {
  const comment = await findComment(req, res)
  if (comment) res.status(200).json(comment)
}))

router.put('/:id', asyncHandler(async (req, res) => {
  const comment = await findComment(req, res)
  if (!comment) return

  const { author, content } = req.body ?? {}
  const message = validateComment({ author, content })
  if (message) return res.status(400).json({ error: true, message })

  const { comments } = await collections()
  const updated = await comments.findOneAndUpdate(
    { id: comment.id },
    { $set: { author: author.trim(), content: content.trim(), updatedAt: new Date().toISOString() } },
    { returnDocument: 'after', ...NO_ID }
  )
  if (!updated) return res.status(404).json({ error: true, message: 'Comment not found' })
  res.status(200).json(updated)
}))

router.delete('/:id', asyncHandler(async (req, res) => {
  const comment = await findComment(req, res)
  if (!comment) return

  const { comments } = await collections()
  await comments.deleteOne({ id: comment.id })
  res.status(204).end()
}))

export default router
