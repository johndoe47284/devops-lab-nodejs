/**
 * MongoDB connection (one client per process).
 *
 * No configuration: the API always uses the local MongoDB server,
 * mongodb://127.0.0.1:27017, database "taskflow". Start it with
 * `npm run db:dev` (or `npm run dev:all`, which starts everything).
 * Only the tests change these settings, with configureDb(), to use their
 * own throwaway server.
 *
 * The connection is opened lazily, on the first call to getDb(), and the
 * promise is cached: every route shares the same client and its connection
 * pool. If the connection fails, the cache is cleared so the next request
 * tries again instead of failing forever.
 *
 * On the first connection, the indexes are created and, on a brand new
 * database, the seed data is inserted (see store.js).
 */
import { MongoClient } from 'mongodb'

export const LOCAL_MONGODB_URI = 'mongodb://127.0.0.1:27017'
export const DB_NAME = 'taskflow'

const settings = {
  uri: LOCAL_MONGODB_URI,
  dbName: DB_NAME,
  // Fail in a few seconds when MongoDB is not running instead of 30 s
  serverSelectionTimeoutMS: 5000
}

let client = null
let dbPromise = null
// Called once per connection (set by store.js: indexes + seed on a new database)
let onConnect = async () => {}

/** Register what to do once connected. */
export function setOnConnect (fn) {
  onConnect = fn
}

/**
 * Tests only: use another server or database ({ uri, dbName, serverSelectionTimeoutMS }).
 * Must run before the first connection, or after closeDb().
 */
export function configureDb (options) {
  if (dbPromise) throw new Error('configureDb() must run before the first connection (call closeDb() first)')
  Object.assign(settings, options)
}

/** Where the API connects, for log and error messages. */
export function dbLocation () {
  return `${settings.uri}, database "${settings.dbName}"`
}

async function connect () {
  client = new MongoClient(settings.uri, {
    serverSelectionTimeoutMS: settings.serverSelectionTimeoutMS,
    appName: 'taskflow-api'
  })
  await client.connect()
  const db = client.db(settings.dbName)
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
