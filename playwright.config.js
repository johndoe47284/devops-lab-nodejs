/**
 * Playwright configuration for the smoke tests (DEVOPS-23).
 *
 * Smoke tests answer one question: "is the started app alive and wired up?"
 * They only use Playwright's `request` fixture (HTTP), so no browser is
 * downloaded or launched.
 *
 * Target:
 *   - BASE_URL unset  -> Playwright starts the real entrypoint (`npm start`,
 *                        i.e. src/index.js) on port 3000 and tests it
 *   - BASE_URL=<url>  -> tests an app that is already running: a local
 *                        server, a Vercel preview or production
 *
 * Vercel previews are protected by Vercel Authentication. When
 * VERCEL_AUTOMATION_BYPASS_SECRET is set, every request sends the
 * x-vercel-protection-bypass header so the smoke tests can get through.
 */
import { defineConfig } from '@playwright/test'

const PORT = process.env.PORT || 3000
const externalTarget = Boolean(process.env.BASE_URL)
const baseURL = process.env.BASE_URL || `http://localhost:${PORT}`
const bypassSecret = process.env.VERCEL_AUTOMATION_BYPASS_SECRET

export default defineConfig({
  testDir: 'test/smoke',
  testMatch: '**/*.spec.js',
  // A smoke test must be quick: fail fast rather than hang a deploy
  timeout: 10_000,
  // Serverless cold starts can make the very first request slow or flaky
  retries: externalTarget ? 2 : 0,
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI
    ? [['github'], ['list'], ['html', { open: 'never' }]]
    : 'list',
  use: {
    baseURL,
    extraHTTPHeaders: bypassSecret ? { 'x-vercel-protection-bypass': bypassSecret } : {}
  },
  webServer: externalTarget
    ? undefined
    : {
        command: 'npm start',
        url: `${baseURL}/health`,
        reuseExistingServer: !process.env.CI,
        timeout: 30_000
      }
})
