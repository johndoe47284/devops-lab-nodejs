/**
 * App entrypoint.
 * We keep the HTTP listener separate from the Express app instance so
 * tests can import `app` without opening a real port.
 */
import app from './app.js'
import { getDb, closeDb, dbLocation } from './data/db.js'

// Connect before listening: if the local MongoDB is not running, the server
// stops at once with a clear message instead of failing on the first request
try {
  await getDb()
  console.log(`[db] connected to MongoDB (${dbLocation()})`)
} catch (err) {
  console.error(`[db] cannot connect to MongoDB (${dbLocation()}): ${err.message}`)
  console.error('[db] start it with `npm run db:dev`, or start everything with `npm run dev:all`')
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
