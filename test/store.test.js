/**
 * Integration tests for the MongoDB data layer (src/data/store.js, db.js).
 */
import request from 'supertest'
import { describe, it, expect, beforeEach } from 'vitest'
import app from '../src/app.js'
import { resetStore, nextId, collections } from '../src/data/store.js'
import { getDb, closeDb } from '../src/data/db.js'
import { readAll } from './helpers/db.js'

beforeEach(() => resetStore())

describe('nextId', () => {
  it('continues after the seed ids and never gives the same id twice', async () => {
    const ids = await Promise.all([nextId('tasks'), nextId('tasks'), nextId('tasks')])
    expect(ids.sort()).toEqual([5, 6, 7])
  })

  it('does not reuse the id of a deleted document', async () => {
    await request(app).delete('/api/tasks/4')
    const res = await request(app).post('/api/projects/2/tasks').send({ title: 'New' })
    expect(res.body.id).toBe(5)
  })
})

describe('resetStore', () => {
  it('restores the seed data after changes', async () => {
    const { projects } = await collections()
    await projects.deleteMany({})
    await resetStore()
    expect(await readAll('projects')).toHaveLength(2)
    expect(await readAll('tasks')).toHaveLength(4)
  })
})

describe('MongoDB documents', () => {
  it('never send MongoDB _id to clients', async () => {
    const created = await request(app).post('/api/projects').send({ name: 'No _id' })
    expect(created.body).not.toHaveProperty('_id')
    const list = await request(app).get('/api/projects')
    expect(list.body.every(p => !('_id' in p))).toBe(true)
  })

  it('refuses a duplicate project name at the index level too', async () => {
    const { projects } = await collections()
    await expect(projects.insertOne({ id: 99, name: 'TASKFLOW mvp' })).rejects.toMatchObject({ code: 11000 })
  })
})

describe('connection', () => {
  it('reports a missing MONGODB_URI, then connects again once it is set', async () => {
    const uri = process.env.MONGODB_URI
    await closeDb()
    delete process.env.MONGODB_URI
    try {
      await expect(getDb()).rejects.toThrow('MONGODB_URI is not set')
    } finally {
      process.env.MONGODB_URI = uri
    }
    const db = await getDb()
    expect(db.databaseName).toBe(process.env.MONGODB_DB)
  })

  it('answers a JSON 500 when the database cannot be reached', async () => {
    const uri = process.env.MONGODB_URI
    await closeDb()
    delete process.env.MONGODB_URI
    try {
      const res = await request(app).get('/api/projects')
      expect(res.status).toBe(500)
      expect(res.body).toMatchObject({ error: true })
    } finally {
      process.env.MONGODB_URI = uri
    }
  })
})
