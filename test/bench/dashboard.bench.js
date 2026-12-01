/**
 * Benchmarks (DEVOPS-24): how fast are the hot functions, and how does
 * the current code compare with an alternative?
 *
 * Run with `npm run bench`. Numbers depend on the machine: compare runs made
 * on the same machine (`npm run bench -- --outputJson base.json`, then
 * `npm run bench -- --compare base.json`), never across machines.
 *
 * Datasets are built once, outside the measured functions, so only the work
 * under test is timed.
 */
import { bench, describe } from 'vitest'
import { computeTaskStats } from '../../src/utils/stats.js'
import { nextId, TASK_STATUSES } from '../../src/data/store.js'

const now = new Date('2026-11-10T12:00:00Z')

function makeTasks (count, projectCount) {
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    projectId: (i % projectCount) + 1,
    title: `Task ${i + 1}`,
    description: i % 4 === 0 ? 'needs review' : '',
    status: TASK_STATUSES[i % TASK_STATUSES.length],
    assignee: i % 5 === 0 ? null : `user${i % 7}`,
    dueDate: i % 2 === 0 ? '2026-01-01' : null
  }))
}

// Small = the seed data size order; large = what a real team would reach
const SIZES = [
  { tasks: 100, projects: 5 },
  { tasks: 10_000, projects: 50 }
]

for (const size of SIZES) {
  const tasks = makeTasks(size.tasks, size.projects)
  const projects = Array.from({ length: size.projects }, (_, i) => ({ id: i + 1 }))

  describe(`dashboard per-project stats: ${size.tasks} tasks / ${size.projects} projects`, () => {
    // What GET /api/dashboard does today: one full scan of the tasks per project
    bench('current: filter all tasks for each project', () => {
      projects.map(p => computeTaskStats(tasks.filter(t => t.projectId === p.id), now))
    })

    // Alternative: group the tasks by project in a single pass first
    bench('alternative: group by project in one pass', () => {
      const byProject = new Map()
      for (const t of tasks) {
        if (!byProject.has(t.projectId)) byProject.set(t.projectId, [])
        byProject.get(t.projectId).push(t)
      }
      projects.map(p => computeTaskStats(byProject.get(p.id) ?? [], now))
    })
  })

  describe(`store helpers: ${size.tasks} tasks`, () => {
    // Called on every POST: scans the whole collection to find the max id
    bench('nextId', () => {
      nextId(tasks)
    })

    bench('computeTaskStats (all tasks)', () => {
      computeTaskStats(tasks, now)
    })

    // GET /api/projects/:id/tasks?q= : full-text search over title + description
    bench('search tasks with ?q=', () => {
      tasks.filter(t => `${t.title} ${t.description}`.toLowerCase().includes('review'))
    })
  })
}
