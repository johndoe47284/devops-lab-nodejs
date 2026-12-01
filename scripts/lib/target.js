/**
 * Shared helper for the load scripts (performance and stress tests).
 *
 * withTarget(fn) gives fn the base URL to load:
 *   - BASE_URL set   -> that URL (an app you started yourself)
 *   - BASE_URL unset -> starts `node src/index.js` in a CHILD process on
 *                       LOAD_PORT (default 3100), waits for /health, runs fn,
 *                       then stops the server.
 *
 * Why a child process: if the server ran inside this script, autocannon and
 * Express would share one event loop, and the load generator would slow down
 * the very server it measures.
 */
import { spawn } from 'node:child_process'
import { setTimeout as sleep } from 'node:timers/promises'

async function waitForHealth (baseURL, timeoutMs = 15_000) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`${baseURL}/health`)
      if (res.ok) return
    } catch {
      // not listening yet
    }
    await sleep(200)
  }
  throw new Error(`server did not answer ${baseURL}/health within ${timeoutMs} ms`)
}

export async function withTarget (fn) {
  if (process.env.BASE_URL) {
    const baseURL = process.env.BASE_URL.replace(/\/$/, '')
    await waitForHealth(baseURL)
    return fn(baseURL)
  }

  const port = process.env.LOAD_PORT || 3100
  const baseURL = `http://127.0.0.1:${port}`
  const server = spawn(process.execPath, ['src/index.js'], {
    env: { ...process.env, PORT: String(port) },
    stdio: ['ignore', 'ignore', 'inherit']
  })
  let exited = false
  server.on('exit', () => { exited = true })

  try {
    await waitForHealth(baseURL)
    return await fn(baseURL, () => !exited)
  } finally {
    server.kill()
  }
}
