/**
 * Vitest configuration.
 * NOTE: Vitest does NOT read a "vitest" key in package.json, so the coverage
 * thresholds must live here to be enforced (CI fails if they are not met).
 *
 * Two projects (DEVOPS-22) so each level can run on its own:
 *   npm run test:unit         -> test/unit/**  (pure functions, no HTTP)
 *   npm run test:integration  -> test/*.test.js (Supertest against the app)
 *   npm test                  -> both, with one merged coverage report
 *   npm run bench             -> test/bench/** (DEVOPS-24, `bench` project)
 * Playwright smoke tests (test/smoke) are not Vitest tests and are never
 * picked up here.
 *
 * The integration tests run against a real MongoDB: test/setup/mongo.global.js
 * starts a throwaway server (mongodb-memory-server) and test/setup/mongo.setup.js
 * gives each worker its own database. Unit tests never touch MongoDB.
 */
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    projects: [
      { extends: true, test: { name: 'unit', include: ['test/unit/**/*.test.js'], benchmark: { include: [] } } },
      {
        extends: true,
        test: {
          name: 'integration',
          include: ['test/*.test.js'],
          benchmark: { include: [] },
          globalSetup: ['test/setup/mongo.global.js'],
          setupFiles: ['test/setup/mongo.setup.js'],
          // The first run downloads mongod: give the hooks more time than the default 10 s
          hookTimeout: 120_000
        }
      },
      // Benchmarks only (npm run bench); without this project every project
      // above would pick up the *.bench.js files and run them twice
      { extends: true, test: { name: 'bench', include: [], benchmark: { include: ['test/bench/**/*.bench.js'] } } }
    ],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.js'],
      reporter: ['text', 'html', 'json-summary', 'lcov'],
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 70,
        statements: 80
      }
    }
  }
})
