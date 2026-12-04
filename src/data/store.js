/**
 * TaskFlow data layer on MongoDB.
 *
 * Collections (database MONGODB_DB, default "taskflow"):
 *   projects  { id, name, description, createdAt }
 *   tasks     { id, projectId, title, description, status, assignee, dueDate }
 *   comments  { id, taskId, author, content, createdAt, updatedAt? }
 *   counters  { _id: <collection name>, seq }   last id given in each collection
 *
 * The API keeps its numeric ids (1, 2, 3...) so its contract and the React
 * frontend do not change: `id` is a field of its own with a unique index, and
 * MongoDB's `_id` is never sent to clients (see NO_ID). New ids come from the
 * `counters` collection with an atomic $inc, so two requests never get the
 * same id and an id is never reused after a delete.
 *
 * resetStore() puts the seed data back; the integration tests call it in
 * beforeEach so each test starts from the same known state.
 */
import { getDb, setOnConnect } from './db.js'

export const TASK_STATUSES = ['todo', 'in_progress', 'done']

const COLLECTIONS = ['projects', 'tasks', 'comments']

/** Find options that hide MongoDB's internal _id from API answers. */
export const NO_ID = { projection: { _id: 0 } }

/** Project names are unique ignoring case: "Marketing website" = "marketing WEBSITE". */
export const NAME_COLLATION = { locale: 'en', strength: 2 }

const seed = () => ({
  projects: [
    { id: 1, name: 'TaskFlow MVP', description: 'First release of the TaskFlow app', createdAt: '2026-10-01T09:00:00.000Z' },
    { id: 2, name: 'Marketing website', description: 'Landing page and docs', createdAt: '2026-10-05T09:00:00.000Z' }
  ],
  tasks: [
    { id: 1, projectId: 1, title: 'Set up CI pipeline', description: 'Lint, tests and coverage on every PR', status: 'done', assignee: 'Nicolas', dueDate: '2026-10-20' },
    { id: 2, projectId: 1, title: 'Implement login', description: 'Email and password authentication', status: 'in_progress', assignee: 'Matthias', dueDate: '2026-11-15' },
    { id: 3, projectId: 1, title: 'Design Kanban board', description: 'Columns To Do, In Progress, Done', status: 'todo', assignee: 'Romain', dueDate: '2026-11-30' },
    { id: 4, projectId: 2, title: 'Write landing page copy', description: '', status: 'todo', assignee: null, dueDate: null }
  ],
  comments: [
    { id: 1, taskId: 2, author: 'Mathéo', content: 'Remember the generic error message on failed login.', createdAt: '2026-11-02T10:00:00.000Z' }
  ]
})

/** The TaskFlow collections (connects to MongoDB on the first call). */
export async function collections () {
  const db = await getDb()
  return {
    projects: db.collection('projects'),
    tasks: db.collection('tasks'),
    comments: db.collection('comments'),
    counters: db.collection('counters')
  }
}

/** Next id of a collection ('projects', 'tasks' or 'comments'), atomic. */
export async function nextId (name) {
  const { counters } = await collections()
  const counter = await counters.findOneAndUpdate(
    { _id: name },
    { $inc: { seq: 1 } },
    { upsert: true, returnDocument: 'after' }
  )
  return counter.seq
}

/**
 * List the documents matching filter, sorted, without _id.
 * With pagination ({ page, limit }), answers { data, pagination } and only
 * reads one page from MongoDB (skip/limit) plus a count.
 */
export async function findList (collection, filter, pagination = null, sort = { id: 1 }) {
  if (!pagination) return collection.find(filter, NO_ID).sort(sort).toArray()

  const { page, limit } = pagination
  const [data, total] = await Promise.all([
    collection.find(filter, NO_ID).sort(sort).skip((page - 1) * limit).limit(limit).toArray(),
    collection.countDocuments(filter)
  ])
  return { data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } }
}

/** Escape a user string so it matches literally inside a MongoDB $regex. */
export function escapeRegex (value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** Parse a route id; returns a positive integer or null when the id is invalid. */
export function parseId (value) {
  const id = Number(value)
  return Number.isInteger(id) && id > 0 ? id : null
}

/** True when value is a string with at least one non-space character. */
export function isNonEmptyString (value) {
  return typeof value === 'string' && value.trim().length > 0
}

/** True for MongoDB's duplicate key error (a unique index refused the write). */
export function isDuplicateKeyError (err) {
  return err?.code === 11000
}

async function ensureIndexes (db) {
  await Promise.all([
    db.collection('projects').createIndex({ id: 1 }, { unique: true }),
    db.collection('projects').createIndex({ name: 1 }, { unique: true, collation: NAME_COLLATION }),
    db.collection('tasks').createIndex({ id: 1 }, { unique: true }),
    db.collection('tasks').createIndex({ projectId: 1, id: 1 }),
    db.collection('comments').createIndex({ id: 1 }, { unique: true }),
    db.collection('comments').createIndex({ taskId: 1, createdAt: 1 })
  ])
}

/** Insert the seed documents and move each counter past their ids. */
async function insertSeed (db) {
  const data = seed()
  for (const name of COLLECTIONS) {
    // Copies: insertMany adds an _id to the objects it receives
    await db.collection(name).insertMany(data[name].map(doc => ({ ...doc })))
    const maxId = Math.max(0, ...data[name].map(doc => doc.id))
    await db.collection('counters').updateOne({ _id: name }, { $max: { seq: maxId } }, { upsert: true })
  }
}

/**
 * Seed a brand new database once. The 'seed' counter document is the marker:
 * the upsert is atomic, so when several instances start together (Vercel)
 * only one of them inserts the seed. Deleting every project later does not
 * bring the seed back. MONGODB_SEED=false turns seeding off.
 */
async function seedNewDatabase (db) {
  if (process.env.MONGODB_SEED === 'false') return
  const marker = await db.collection('counters').updateOne(
    { _id: 'seed' },
    { $setOnInsert: { seededAt: new Date().toISOString() } },
    { upsert: true }
  )
  if (marker.upsertedCount === 1) await insertSeed(db)
}

setOnConnect(async db => {
  await ensureIndexes(db)
  await seedNewDatabase(db)
})

/**
 * Empty the collections and put the seed data back. Test-only: it wipes the
 * database, so it refuses to run outside Vitest.
 */
export async function resetStore () {
  if (!process.env.VITEST) throw new Error('resetStore() wipes the database: it only runs in the tests')
  const db = await getDb()
  await Promise.all([...COLLECTIONS, 'counters'].map(name => db.collection(name).deleteMany({})))
  await db.collection('counters').insertOne({ _id: 'seed', seededAt: new Date().toISOString() })
  await insertSeed(db)
}
