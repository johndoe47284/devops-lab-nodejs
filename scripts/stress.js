/**
 * Stress test (DEVOPS-26).
 *
 * Question: WHERE does the API break, and does it recover afterwards?
 * The load goes up in stages, beyond a normal load, until a stage "breaks"
 * (error rate or p99 latency over the limit). The run only fails (exit 1)
 * when the server crashes or does not answer /health again after the load:
 * finding the breaking point is the expected outcome, not a failure.
 *
 *   npm run test:stress                     read mix (GET routes)
 *   STRESS_MODE=write npm run test:stress   creates tasks (POST)
 *
 * The write mode loads MongoDB: every POST takes a new id from the `counters`
 * collection and inserts a task, so it measures the database writes. The
 * server uses the local MongoDB (127.0.0.1:27017): the tasks it creates stay
 * there, delete .mongo-data/ afterwards to start again from the seed.
 *
 * Env: STRESS_STAGES (default "10,50,100,250,500,1000" connections),
 *      STRESS_STAGE_SECONDS (10), STRESS_MAX_P99_MS (1000),
 *      STRESS_MAX_ERROR_RATE (0.01), BASE_URL (see scripts/lib/target.js).
 */
import autocannon from 'autocannon'
import { setTimeout as sleep } from 'node:timers/promises'
import { withTarget } from './lib/target.js'

const mode = process.env.STRESS_MODE ?? 'read'
const stages = (process.env.STRESS_STAGES ?? '10,50,100,250,500,1000').split(',').map(Number)
const stageSeconds = Number(process.env.STRESS_STAGE_SECONDS ?? 10)
const maxP99 = Number(process.env.STRESS_MAX_P99_MS ?? 1000)
const maxErrorRate = Number(process.env.STRESS_MAX_ERROR_RATE ?? 0.01)

const REQUESTS = {
  read: [
    { method: 'GET', path: '/api/projects' },
    { method: 'GET', path: '/api/projects/1/tasks?q=login' },
    { method: 'GET', path: '/api/dashboard' }
  ],
  write: [
    {
      method: 'POST',
      path: '/api/projects/1/tasks',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ title: 'Stress test task', status: 'todo' })
    }
  ]
}
if (!REQUESTS[mode]) {
  console.error(`Unknown STRESS_MODE "${mode}" (expected: ${Object.keys(REQUESTS).join(', ')})`)
  process.exit(2)
}

async function getJson (url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(5000) })
  return res.ok ? res.json() : null
}

/** After the load: /health must answer 200 again within a few seconds. */
async function recovers (baseURL, attempts = 10) {
  for (let i = 0; i < attempts; i++) {
    try {
      const res = await fetch(`${baseURL}/health`, { signal: AbortSignal.timeout(2000) })
      if (res.ok) return true
    } catch {
      // still saturated or down
    }
    await sleep(500)
  }
  return false
}

const outcome = await withTarget(async (baseURL, isAlive = () => true) => {
  console.log(`Stress test (${mode}) on ${baseURL}: stages ${stages.join(' → ')} connections, ${stageSeconds}s each\n`)
  const rows = []
  let breakingPoint = null

  for (const connections of stages) {
    const r = await autocannon({ url: baseURL, connections, duration: stageSeconds, requests: REQUESTS[mode] })
    const failed = r.errors + r.timeouts + r.non2xx
    const errorRate = r.requests.total === 0 ? 1 : failed / r.requests.total
    rows.push({
      connections,
      'req/s': Math.round(r.requests.average),
      'p50 ms': r.latency.p50,
      'p99 ms': r.latency.p99,
      'max ms': r.latency.max,
      'error %': +(errorRate * 100).toFixed(2)
    })
    console.log(`stage ${connections} connections: ${Math.round(r.requests.average)} req/s, p99 ${r.latency.p99} ms, ${(errorRate * 100).toFixed(2)} % errors`)

    if (!isAlive()) {
      breakingPoint = { connections, reason: 'server process crashed' }
      break
    }
    if (errorRate > maxErrorRate || r.latency.p99 > maxP99) {
      breakingPoint = {
        connections,
        reason: errorRate > maxErrorRate
          ? `error rate ${(errorRate * 100).toFixed(2)} % > ${maxErrorRate * 100} %`
          : `p99 ${r.latency.p99} ms > ${maxP99} ms`
      }
      break
    }
  }

  console.log()
  console.table(rows)

  const recovered = isAlive() && await recovers(baseURL)
  const dashboard = recovered ? await getJson(`${baseURL}/api/dashboard`) : null
  return { breakingPoint, recovered, totalTasks: dashboard?.tasks?.total }
})

if (outcome.breakingPoint) {
  console.log(`Breaking point: ${outcome.breakingPoint.connections} connections (${outcome.breakingPoint.reason})`)
} else {
  console.log(`No breaking point up to ${stages.at(-1)} connections`)
}
if (outcome.totalTasks !== undefined) console.log(`Tasks in the store after the run: ${outcome.totalTasks}`)

if (!outcome.recovered) {
  console.error('✗ The server did not recover: /health does not answer after the load')
  process.exit(1)
}
console.log('✓ The server recovered: /health answers 200 after the load')
