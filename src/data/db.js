/**
 * MongoDB connection (one client per process).
 *
 * Configuration (environment variables, see .env.example):
 *   MONGODB_URI  connection string, e.g. mongodb://localhost:27017 or an Atlas
 *                mongodb+srv://... URI. Required.
 *   MONGODB_DB   database name (default: taskflow)
 *
 * The connection is opened lazily, on the first call to getDb(), and the
 * promise is cached: every route shares the same client and its connection
 * pool. That matters on Vercel, where one function instance serves many
 * requests: reconnecting on each request would be slow and exhaust Atlas
 * connections. If the connection fails, the cache is cleared so the next
 * request tries again instead of failing forever.
 *
 * On the first connection, the indexes are created and, on a brand new
 * database, the seed data is inserted (see store.js).
 */
import { MongoClient } from 'mongodb'

export const DEFAULT_DB_NAME = 'taskflow'

let client = null
let dbPromise = null
// Called once per connection, after the indexes exist (set by store.js)
let onConnect = async () => {}

/** Register what to do once connected (store.js: indexes + seed on a new database). */
export function setOnConnect (fn) {
  onConnect = fn
}

async function connect () {
  const uri = process.env.MONGODB_URI
  if (!uri) throw new Error('MONGODB_URI is not set: copy .env.example to .env (README > MongoDB)')

  client = new MongoClient(uri, {
    // Fail in a few seconds when the server is unreachable instead of 30 s
    serverSelectionTimeoutMS: 5000,
    appName: 'taskflow-api'
  })
  await client.connect()
  const db = client.db(process.env.MONGODB_DB || DEFAULT_DB_NAME)
  await onConnect(db)
  return db
}

/** The connected database (connects on the first call). */
export function getDb () {
  if (!dbPromise) {
    dbPromise = connect().catch(async err => {
      dbPromise = null
      await client?.close().catch(() => {})
      client = null
      throw err
    })
  }
  return dbPromise
}

/** Close the connection (end of the tests, server shutdown). */
export async function closeDb () {
  const current = client
  client = null
  dbPromise = null
  if (current) await current.close()
}
