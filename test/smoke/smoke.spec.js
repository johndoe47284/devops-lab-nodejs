/**
 * Smoke tests (DEVOPS-23): a handful of read-only checks on a running app.
 *
 * Read-only on purpose: the same suite runs against production after each
 * deploy, and a smoke test must never create or delete real data.
 * Each check covers one layer: the process answers, package.json is bundled,
 * auto-mounted routes are loaded, /api routers and the store work, the
 * dashboard computes, and errors come back as JSON.
 */
import { readFileSync } from 'node:fs'
import { test, expect } from '@playwright/test'

const pkg = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8'))

test.describe('smoke', () => {
  test('GET /health answers 200 OK', async ({ request }) => {
    const res = await request.get('/health')
    expect(res.status()).toBe(200)
    expect(await res.text()).toBe('OK')
  })

  test('GET /api answers the JSON greeting', async ({ request }) => {
    const res = await request.get('/api')
    expect(res.ok()).toBe(true)
    expect(await res.json()).toMatchObject({ ok: true })
  })

  test('GET /version serves the deployed package version', async ({ request }) => {
    // /version is auto-mounted from src/routes/auto: this also proves those
    // files made it into the deployment bundle
    const res = await request.get('/version')
    expect(res.status()).toBe(200)
    expect(await res.json()).toEqual({ version: pkg.version })
  })

  test('GET /info reports name, node version and uptime', async ({ request }) => {
    const res = await request.get('/info')
    expect(res.status()).toBe(200)
    const body = await res.json()
    expect(body.name).toBe(pkg.name)
    expect(typeof body.uptime).toBe('number')
  })

  test('GET /api/projects lists projects', async ({ request }) => {
    const res = await request.get('/api/projects')
    expect(res.status()).toBe(200)
    const projects = await res.json()
    expect(Array.isArray(projects)).toBe(true)
    expect(projects.length).toBeGreaterThan(0)
  })

  test('GET /api/tasks lists tasks', async ({ request }) => {
    const res = await request.get('/api/tasks')
    expect(res.status()).toBe(200)
    expect(Array.isArray(await res.json())).toBe(true)
  })

  test('GET /api/dashboard computes task statistics', async ({ request }) => {
    const res = await request.get('/api/dashboard')
    expect(res.status()).toBe(200)
    const body = await res.json()
    expect(typeof body.tasks.total).toBe('number')
    expect(Array.isArray(body.perProject)).toBe(true)
  })

  test('an invalid id comes back as a JSON 400', async ({ request }) => {
    const res = await request.get('/api/projects/not-a-number')
    expect(res.status()).toBe(400)
    expect(await res.json()).toMatchObject({ error: true })
  })

  test('GET /boom goes through the global error handler', async ({ request }) => {
    const res = await request.get('/boom')
    expect(res.status()).toBe(500)
    expect(await res.json()).toMatchObject({ error: true })
  })
})

// The React frontend (frontend/, built into public/) is served by Vercel's CDN,
// not by `npm start`, so these checks only run against a deployed https target.
test.describe('frontend', () => {
  test.skip(!process.env.BASE_URL?.startsWith('https://'), 'the frontend is only served on a Vercel deployment')

  test('GET / serves the React app', async ({ request }) => {
    const res = await request.get('/')
    expect(res.status()).toBe(200)
    expect(res.headers()['content-type']).toContain('text/html')
    expect(await res.text()).toContain('<div id="root"></div>')
  })

  test('a client-side route (/dashboard) is rewritten to the React app', async ({ request }) => {
    const res = await request.get('/dashboard')
    expect(res.status()).toBe(200)
    expect(await res.text()).toContain('<div id="root"></div>')
  })
})
