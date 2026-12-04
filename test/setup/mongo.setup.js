/**
 * Runs in each integration test worker, before the test file.
 * Every worker gets its own database on the shared test server, so test files
 * running in parallel never see (or reset) each other's data.
 */
import { inject, afterAll } from 'vitest'
import { closeDb } from '../../src/data/db.js'

process.env.MONGODB_URI = inject('mongoUri')
process.env.MONGODB_DB = `taskflow_test_${process.env.VITEST_POOL_ID ?? '1'}`

afterAll(() => closeDb())
