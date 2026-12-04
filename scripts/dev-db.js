/**
 * Local MongoDB for development, without Docker or a MongoDB install:
 *
 *   npm run db:dev        (terminal 1, leave it running)
 *   npm run dev           (terminal 2)
 * or simply `npm run dev:all`, which starts both and the frontend.
 *
 * Starts a real mongod (downloaded once by mongodb-memory-server) on
 * 127.0.0.1:27017, where the API looks for it (src/data/db.js). Data is kept
 * in .mongo-data/ (git-ignored), so it survives a restart; delete that folder
 * to start again from the seed. If MongoDB already runs on port 27017
 * (Docker, a local install), you do not need this script.
 */
import { mkdirSync } from 'node:fs'
import { MongoMemoryServer } from 'mongodb-memory-server'

const port = 27017
const dbPath = new URL('../.mongo-data/', import.meta.url).pathname
mkdirSync(dbPath, { recursive: true })

const server = await MongoMemoryServer.create({
  instance: { port, dbPath, storageEngine: 'wiredTiger' }
})
console.log(`[db:dev] MongoDB ready on ${server.getUri()} (data in .mongo-data/). Ctrl+C to stop.`)

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, async () => {
    // doCleanup false: keep the data folder for the next start
    await server.stop({ doCleanup: false })
    process.exit(0)
  })
}
