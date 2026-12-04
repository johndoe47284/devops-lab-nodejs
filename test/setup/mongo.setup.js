/**
 * Runs in each integration test worker, before the test file.
 * Points the API at the throwaway test server instead of the local MongoDB,
 * and gives every worker its own database, so test files running in parallel
 * never see (or reset) each other's data, and never touch your real data.
 */
import { inject, afterAll } from 'vitest'
import { configureDb, closeDb } from '../../src/data/db.js'

configureDb({
  uri: inject('mongoUri'),
  dbName: `taskflow_test_${process.env.VITEST_POOL_ID ?? '1'}`
})

afterAll(() => closeDb())
