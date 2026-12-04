/**
 * Everything for local development in one command:
 *
 *   npm run dev:all
 *
 *   1. creates .env from .env.example if it does not exist yet
 *   2. MongoDB (npm run db:dev), unless something already listens on its port
 *      (Docker, a local install) or MONGODB_URI points elsewhere (Atlas)
 *   3. waits until MongoDB accepts connections
 *   4. the API (npm run dev, http://localhost:3000) and the React app
 *      (npm run dev:frontend, http://localhost:5173)
 *
 * Output lines are prefixed [db] / [api] / [web]. Ctrl+C stops everything;
 * if one of them crashes, the others are stopped too.
 */
import { spawn } from 'node:child_process'
import { copyFileSync, existsSync } from 'node:fs'
import net from 'node:net'
import { setTimeout as sleep } from 'node:timers/promises'
import dotenv from 'dotenv'

if (!existsSync('.env')) {
  copyFileSync('.env.example', '.env')
  console.log('[dev:all] .env created from .env.example')
}
dotenv.config({ quiet: true })

const DB_PORT = Number(process.env.DEV_DB_PORT ?? 27017)
const uri = process.env.MONGODB_URI ?? ''
const localDb = /^mongodb:\/\/(127\.0\.0\.1|localhost)(:\d+)?(\/|$)/.test(uri)

const isWindows = process.platform === 'win32'
const COLORS = { db: 33, api: 36, web: 35 } // yellow, cyan, magenta
const children = []
let stopping = false

function run (label, script) {
  const child = spawn('npm', ['run', script], {
    stdio: ['ignore', 'pipe', 'pipe'],
    shell: isWindows,
    // Own process group: stop() can then kill npm AND what it started
    // (nodemon -> node, vite, mongod). Killing npm alone leaves them running.
    detached: !isWindows,
    env: { ...process.env, FORCE_COLOR: '1' }
  })
  const prefix = `\x1b[${COLORS[label]}m[${label}]\x1b[0m `
  for (const stream of [child.stdout, child.stderr]) {
    let rest = ''
    stream.on('data', chunk => {
      const lines = (rest + chunk).split('\n')
      rest = lines.pop()
      for (const line of lines) process.stdout.write(prefix + line + '\n')
    })
  }
  child.on('exit', code => {
    if (stopping) return
    console.error(`${prefix}stopped (exit code ${code}), stopping the others`)
    stop(code || 1)
  })
  children.push(child)
  return child
}

function stop (code = 0) {
  if (stopping) return
  stopping = true
  for (const child of children) killTree(child)
  // Give them a moment to close (MongoDB keeps its data folder)
  setTimeout(() => process.exit(code), 1500)
}

/** Stop a child and everything it started. */
function killTree (child) {
  try {
    if (isWindows) spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'])
    else process.kill(-child.pid, 'SIGTERM') // minus: the whole process group
  } catch {
    // already gone
  }
}

// Last resort if dev:all itself is killed: do not leave servers behind
process.on('exit', () => { for (const child of children) killTree(child) })

function portOpen (port) {
  return new Promise(resolve => {
    const socket = net.connect(port, '127.0.0.1')
    socket.once('connect', () => { socket.end(); resolve(true) })
    socket.once('error', () => resolve(false))
  })
}

async function waitForPort (port, timeoutMs) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    if (stopping) return false
    if (await portOpen(port)) return true
    await sleep(500)
  }
  return false
}

// An old `npm run dev` / `npm run dev:frontend` still running would make the
// new one fail: say so before starting anything
const API_PORT = Number(process.env.PORT ?? 3000)
const busy = []
for (const [port, what] of [[API_PORT, 'API'], [5173, 'Vite']]) {
  if (await portOpen(port)) busy.push(`port ${port} (${what})`)
}
if (busy.length > 0) {
  console.error(`[dev:all] already in use: ${busy.join(', ')}. An old dev server is still running:`)
  console.error('[dev:all] stop it first, e.g. pkill -f nodemon; pkill -f vite')
  process.exit(1)
}

process.once('SIGINT', () => stop(0))
process.once('SIGTERM', () => stop(0))

if (!localDb) {
  console.log('[dev:all] MONGODB_URI is not a local server: using it, no local MongoDB started')
} else if (await portOpen(DB_PORT)) {
  console.log(`[dev:all] MongoDB already running on port ${DB_PORT}: using it`)
} else {
  run('db', 'db:dev')
  // The first start downloads mongod (~100 MB): allow a few minutes
  console.log('[dev:all] waiting for MongoDB...')
  if (!await waitForPort(DB_PORT, 5 * 60_000)) {
    console.error(`[dev:all] MongoDB did not start on port ${DB_PORT}`)
    stop(1)
  }
}

if (!stopping) {
  run('api', 'dev')
  run('web', 'dev:frontend')
  console.log('[dev:all] API http://localhost:3000 · app http://localhost:5173 · Ctrl+C to stop')
}
