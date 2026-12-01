/**
 * Unit tests for the request validators (DEVOPS-22).
 * The HTTP tests check that routes answer 400; these check every rule directly.
 */
import { describe, it, expect } from 'vitest'
import {
  validateTaskField,
  validateProjectFields,
  validateComment,
  MAX_COMMENT_LENGTH
} from '../../src/utils/validation.js'

describe('validateTaskField', () => {
  it.each([
    ['title', 'Write tests'],
    ['description', ''],
    ['status', 'todo'],
    ['status', 'in_progress'],
    ['status', 'done'],
    ['assignee', 'Nicolas'],
    ['assignee', null],
    ['dueDate', '2026-12-24'],
    ['dueDate', null]
  ])('accepts %s = %j', (field, value) => {
    expect(validateTaskField(field, value)).toBeNull()
  })

  it.each([
    ['title', '', 'title must be a non-empty string'],
    ['title', '   ', 'title must be a non-empty string'],
    ['title', 42, 'title must be a non-empty string'],
    ['description', null, 'description must be a string'],
    ['status', 'blocked', 'status must be one of: todo, in_progress, done'],
    ['assignee', '', 'assignee must be a non-empty string or null'],
    ['assignee', 7, 'assignee must be a non-empty string or null'],
    ['dueDate', 'not-a-date', 'dueDate must be a valid date or null']
  ])('rejects %s = %j', (field, value, message) => {
    expect(validateTaskField(field, value)).toBe(message)
  })

  it('rejects a field that is not editable', () => {
    expect(validateTaskField('projectId', 2)).toBe('projectId is not an editable field')
  })
})

describe('validateProjectFields', () => {
  it('accepts a name with a description', () => {
    expect(validateProjectFields({ name: 'TaskFlow', description: '' })).toBeNull()
  })

  it.each([undefined, '', '  ', 3])('rejects name %j', name => {
    expect(validateProjectFields({ name, description: '' })).toBe('Missing required field: name')
  })

  it('rejects a description that is not a string', () => {
    expect(validateProjectFields({ name: 'TaskFlow', description: 12 })).toBe('description must be a string')
  })
})

describe('validateComment', () => {
  it('accepts an author and a content', () => {
    expect(validateComment({ author: 'Romain', content: 'LGTM' })).toBeNull()
  })

  it.each([
    [{ content: 'Hi' }],
    [{ author: 'Romain' }],
    [{ author: ' ', content: 'Hi' }],
    [{ author: 'Romain', content: '' }]
  ])('rejects %j', body => {
    expect(validateComment(body)).toBe('Missing required fields: author, content')
  })

  it('accepts a content of exactly the maximum length', () => {
    expect(validateComment({ author: 'Romain', content: 'a'.repeat(MAX_COMMENT_LENGTH) })).toBeNull()
  })

  it('rejects a content one character over the maximum length', () => {
    expect(validateComment({ author: 'Romain', content: 'a'.repeat(MAX_COMMENT_LENGTH + 1) }))
      .toBe(`content must be at most ${MAX_COMMENT_LENGTH} characters`)
  })
})
