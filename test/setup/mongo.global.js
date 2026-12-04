/**
 * Vitest global setup of the integration tests: starts ONE throwaway MongoDB
 * server (mongodb-memory-server, no Docker or install needed) for the whole
 * run and gives its URI to the test workers. Its data lives in a temporary
 * folder that is deleted when the run ends.
 *
 * The first run downloads the mongod binary once (~100 MB, cached in
 * ~/.cache/mongodb-binaries).
 */
import { MongoMemoryServer } from 'mongodb-memory-server'

export default async function setup (project) {
  const server = await MongoMemoryServer.create()
  project.provide('mongoUri', server.getUri())
  return async () => {
    await server.stop()
  }
}
