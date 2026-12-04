/**
 * Unit tests for asyncHandler: errors of async routes must reach next().
 */
import { describe, it, expect, vi } from 'vitest'
import { asyncHandler } from '../../src/utils/asyncHandler.js'

describe('asyncHandler', () => {
  it('passes a rejected promise to next()', async () => {
    const error = new Error('database down')
    const next = vi.fn()
    asyncHandler(async () => { throw error })({}, {}, next)
    await vi.waitFor(() => expect(next).toHaveBeenCalledWith(error))
  })

  it('does not call next() when the handler succeeds', async () => {
    const next = vi.fn()
    const handler = vi.fn(async () => {})
    asyncHandler(handler)({ id: 'req' }, { id: 'res' }, next)
    await Promise.resolve()
    expect(handler).toHaveBeenCalledWith({ id: 'req' }, { id: 'res' }, next)
    expect(next).not.toHaveBeenCalled()
  })
})
