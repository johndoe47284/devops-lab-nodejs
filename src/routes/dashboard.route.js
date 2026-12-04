/**
 * Progress dashboard (DEVOPS-15, SRS BR-07 "Progress dashboards & reporting").
 * Mounted on /api/dashboard in src/app.js. It plays the role of /api/metrics
 * from the lab handout, applied to TaskFlow.
 *
 *   GET /api/dashboard               stats for all projects + one line per project
 *   GET /api/dashboard?projectId=1   stats for one project
 *
 * The statistics stay computed in JavaScript by computeTaskStats (a pure,
 * unit-tested function); MongoDB only returns the fields it needs.
 */
import express from 'express'
import { collections, parseId, NO_ID } from '../data/store.js'
import { computeTaskStats } from '../utils/stats.js'
import { asyncHandler } from '../utils/asyncHandler.js'

const router = express.Router()

// The only task fields the statistics read
const STATS_FIELDS = { projection: { _id: 0, projectId: 1, status: 1, dueDate: 1 } }

router.get('/', asyncHandler(async (req, res) => {
  const now = new Date()
  const { projectId } = req.query
  const { projects, tasks, comments } = await collections()

  if (projectId !== undefined) {
    const id = parseId(projectId)
    if (!id) return res.status(400).json({ error: true, message: 'Invalid projectId' })
    const project = await projects.findOne({ id }, NO_ID)
    if (!project) return res.status(404).json({ error: true, message: 'Project not found' })

    const projectTasks = await tasks.find({ projectId: id }, STATS_FIELDS).toArray()
    return res.status(200).json({ project: { id: project.id, name: project.name }, ...computeTaskStats(projectTasks, now) })
  }

  const [projectList, allTasks, commentCount] = await Promise.all([
    projects.find({}, { projection: { _id: 0, id: 1, name: 1 } }).sort({ id: 1 }).toArray(),
    tasks.find({}, STATS_FIELDS).toArray(),
    comments.countDocuments()
  ])

  // Group the tasks by project in one pass (faster than one filter per project, see the benchmarks)
  const byProject = new Map()
  for (const task of allTasks) {
    if (!byProject.has(task.projectId)) byProject.set(task.projectId, [])
    byProject.get(task.projectId).push(task)
  }

  res.status(200).json({
    generatedAt: now.toISOString(),
    projects: projectList.length,
    comments: commentCount,
    tasks: computeTaskStats(allTasks, now),
    perProject: projectList.map(p => ({
      id: p.id,
      name: p.name,
      ...computeTaskStats(byProject.get(p.id) ?? [], now)
    }))
  })
}))

export default router
