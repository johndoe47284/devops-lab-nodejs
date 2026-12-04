/**
 * Read the database directly from a test, to check what a route really wrote
 * (not only what it answered).
 */
import { collections, NO_ID } from '../../src/data/store.js'

/** Every document of a collection ('projects', 'tasks', 'comments'), by id, without _id. */
export async function readAll (name) {
  const all = await collections()
  return all[name].find({}, NO_ID).sort({ id: 1 }).toArray()
}

/** One document by its numeric id, or null. */
export async function readOne (name, id) {
  const all = await collections()
  return all[name].findOne({ id }, NO_ID)
}
