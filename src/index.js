/**
 * App entrypoint.
 * We keep the HTTP listener separate from the Express app instance so
 * tests can import `app` without opening a real port.
 *
 * Here only (not in app.js): .env is loaded, so the tests never pick up a
 * developer's real MONGODB_URI, and Vercel reads its own environment variables.
 */
import dotenv from 'dotenv'
import app from './app.js'
import { getDb, closeDb } from './data/db.js'

dotenv.config({ quiet: true })

// Connect before listening: a wrong MONGODB_URI stops the server at once with
// a clear message, instead of failing on the first request
try {
  const db = await getDb()
  console.log(`[db] connected to MongoDB, database "${db.databaseName}"`)
} catch (err) {
  console.error(`[db] cannot connect to MongoDB: ${err.message}`)
  process.exit(1)
}

const PORT = process.env.PORT || 3000
const server = app.listen(PORT, () => {
  console.log(`[server] listening on http://localhost:${PORT}`)
})

// Ctrl+C or `kill`: stop accepting requests, then close the MongoDB pool
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => {
    server.close(() => closeDb().finally(() => process.exit(0)))
  })
}
