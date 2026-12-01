/**
 * Express app configuration.
 * Responsibilities:
 *  - Base routes (/, /health)
 *  - Auto-mount all routers in src/routes/auto/*.route.js
 *  - Global error handler (consistent JSON for errors)
 */
import express from 'express'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { errorHandler } from './utils/errorHandler.js'
import projectsRouter from './routes/projects.route.js'
import projectTasksRouter from './routes/projectTasks.route.js'
import tasksRouter from './routes/tasks.route.js'
import commentsRouter from './routes/comments.route.js'
import dashboardRouter from './routes/dashboard.route.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()

// Parse JSON bodies before handling requests (needed by every POST/PATCH route)
app.use(express.json())

// Simple root + health endpoints
const greeting = { ok: true, message: 'Hello from CI/CD demo 👋' }
app.get('/', (_req, res) => res.json(greeting))
// Lab 8: the React app reads the greeting under /api. On Vercel, / serves the
// frontend (public/index.html) from the CDN, so /api is the greeting there.
app.get('/api', (_req, res) => res.json(greeting))
app.get('/health', (_req, res) => res.status(200).send('OK'))

// Auto-mount all routers placed under src/routes/auto
const autoDir = path.join(__dirname, 'routes', 'auto')
if (fs.existsSync(autoDir)) {
  const files = fs.readdirSync(autoDir).filter(f => f.endsWith('.route.js')).sort()
  for (const f of files) {
    const full = path.join(autoDir, f)
    // Dynamic ESM import (instead of require) so that Vitest can instrument
    // the route files for coverage and Node 18/20 can load ES modules.
    const mod = await import(pathToFileURL(full).href)
    const router = mod.default || mod
    if (router) app.use('/', router)
  }
}

// TaskFlow REST API (lab 5): each router is registered under its /api prefix
app.use('/api/projects', projectsRouter)
app.use('/api/projects/:projectId/tasks', projectTasksRouter)
app.use('/api/tasks', tasksRouter)
app.use('/api/tasks/:taskId/comments', commentsRouter)
app.use('/api/dashboard', dashboardRouter)

// Global error middleware last
app.use(errorHandler)

export default app
