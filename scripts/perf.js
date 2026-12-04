/**
 * Performance (load) test (DEVOPS-25).
 *
 * Question: under a NORMAL load, does the API stay within our latency and
 * throughput objectives? The run fails (exit 1) when an objective is missed,
 * so CI can use it as a gate.
 *
 *   npm run test:perf                        start the server and load it
 *   BASE_URL=http://localhost:3000 npm run test:perf   load a running server
 *
 * Objectives (env overrides). Defaults are deliberately generous: a laptop
 * reaches ~27k req/s with p99 ≈ 1 ms, a shared CI runner far less. Tighten
 * them once a few CI runs have shown the real numbers.
 *   PERF_P99_MS       99th percentile latency  (default 150 ms)
 *   PERF_MIN_RPS      average requests/second  (default 500)
 *   PERF_CONNECTIONS  concurrent connections   (default 20)
 *   PERF_DURATION     seconds                  (default 20)
 *
 * Only GET routes: a load of POSTs would fill the MongoDB database for the
 * whole run and measure its growing size instead of the API. The server uses
 * the local MongoDB (127.0.0.1:27017): start it first (npm run db:dev).
 */
import autocannon from 'autocannon'
import { withTarget } from './lib/target.js'

const objectives = {
  p99Ms: Number(process.env.PERF_P99_MS ?? 150),
  minRps: Number(process.env.PERF_MIN_RPS ?? 500)
}
const connections = Number(process.env.PERF_CONNECTIONS ?? 20)
const duration = Number(process.env.PERF_DURATION ?? 20)

// A realistic mix: browsing projects, a filtered task list, the dashboard
const requests = [
  { method: 'GET', path: '/api/projects' },
  { method: 'GET', path: '/api/projects/1/tasks?status=todo' },
  { method: 'GET', path: '/api/tasks/2/comments' },
  { method: 'GET', path: '/api/dashboard' }
]

const result = await withTarget(baseURL => {
  console.log(`Load test: ${connections} connections for ${duration}s on ${baseURL}`)
  return autocannon({ url: baseURL, connections, duration, requests })
})

console.log(autocannon.printResult(result))

const failures = []
if (result.latency.p99 > objectives.p99Ms) {
  failures.push(`p99 latency ${result.latency.p99} ms > ${objectives.p99Ms} ms`)
}
if (result.requests.average < objectives.minRps) {
  failures.push(`throughput ${result.requests.average} req/s < ${objectives.minRps} req/s`)
}
if (result.errors > 0 || result.timeouts > 0 || result.non2xx > 0) {
  failures.push(`${result.errors} errors, ${result.timeouts} timeouts, ${result.non2xx} non-2xx responses`)
}

const summary = `p99 ${result.latency.p99} ms (objective ≤ ${objectives.p99Ms}), ` +
  `${result.requests.average} req/s (objective ≥ ${objectives.minRps}), ` +
  `${result.requests.total} requests, ${result.errors} errors`

if (failures.length > 0) {
  console.error(`✗ Performance objectives missed:\n  - ${failures.join('\n  - ')}`)
  process.exit(1)
}
console.log(`✓ Performance objectives met: ${summary}`)
