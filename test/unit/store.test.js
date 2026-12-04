/**
 * Unit tests for the store helpers that do not need MongoDB.
 * nextId and resetStore use the database: see test/store.test.js.
 */
import { describe, it, expect } from 'vitest'
import { parseId, isNonEmptyString, escapeRegex, isDuplicateKeyError } from '../../src/data/store.js'

describe('parseId', () => {
  it('accepts positive integers given as strings', () => {
    expect(parseId('12')).toBe(12)
  })

  it.each(['0', '-1', '1.5', 'abc', ''])('rejects %s', value => {
    expect(parseId(value)).toBeNull()
  })
})

describe('isNonEmptyString', () => {
  it('accepts a non-empty string', () => {
    expect(isNonEmptyString('a')).toBe(true)
  })

  it.each([' ', '', 3, null, undefined])('rejects %s', value => {
    expect(isNonEmptyString(value)).toBe(false)
  })
})

describe('escapeRegex', () => {
  it('makes regex characters match literally', () => {
    const pattern = new RegExp(escapeRegex('a.b*(c)'))
    expect(pattern.test('a.b*(c)')).toBe(true)
    expect(pattern.test('axbbbc')).toBe(false)
  })

  it('leaves plain text unchanged', () => {
    expect(escapeRegex('login')).toBe('login')
  })
})

describe('isDuplicateKeyError', () => {
  it('recognises MongoDB error code 11000 only', () => {
    expect(isDuplicateKeyError({ code: 11000 })).toBe(true)
    expect(isDuplicateKeyError({ code: 121 })).toBe(false)
    expect(isDuplicateKeyError(undefined)).toBe(false)
  })
})
