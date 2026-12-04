/**
 * Integration tests for the MongoDB data layer (src/data/store.js, db.js).
 */
import request from 'supertest'
import { describe, it, expect, beforeEach } from 'vitest'
import app from '../src/app.js'
import { resetStore, nextId, collections } from '../src/data/store.js'
import { getDb, closeDb, configureDb } from '../src/data/db.js'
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
  it('refuses to change the settings while connected', async () => {
    await getDb()
    expect(() => configureDb({ dbName: 'other' })).toThrow('before the first connection')
  })

  it('answers a JSON 500 when MongoDB is not running, then reconnects', async () => {
    const db = await getDb()
    const testSettings = { uri: db.client.options.hosts.map(h => `mongodb://${h}`)[0], dbName: db.databaseName }
    await closeDb()
    // Nothing listens on port 1: like a local MongoDB that was not started
    configureDb({ uri: 'mongodb://127.0.0.1:1', serverSelectionTimeoutMS: 200 })
    try {
      const res = await request(app).get('/api/projects')
      expect(res.status).toBe(500)
      expect(res.body).toMatchObject({ error: true })
    } finally {
      await closeDb()
      configureDb({ ...testSettings, serverSelectionTimeoutMS: 5000 })
    }
    expect((await request(app).get('/api/projects')).status).toBe(200)
  })
})
