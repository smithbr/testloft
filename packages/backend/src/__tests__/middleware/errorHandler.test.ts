import { describe, it, expect, vi } from 'vitest'
import { Request, Response, NextFunction } from 'express'
import {
  BadRequestError,
  UnauthorizedError,
  NotFoundError,
  errorHandler,
} from '../../middleware/errorHandler'

function mockRes() {
  const res = {
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis(),
  } as unknown as Response
  return res
}

describe('HttpError subclasses', () => {
  it('BadRequestError has statusCode 400 and code BAD_REQUEST', () => {
    const err = new BadRequestError('bad input')
    expect(err.statusCode).toBe(400)
    expect(err.code).toBe('BAD_REQUEST')
    expect(err.message).toBe('bad input')
  })

  it('UnauthorizedError has statusCode 401 and code UNAUTHORIZED', () => {
    const err = new UnauthorizedError()
    expect(err.statusCode).toBe(401)
    expect(err.code).toBe('UNAUTHORIZED')
  })

  it('NotFoundError has statusCode 404 and code NOT_FOUND', () => {
    const err = new NotFoundError()
    expect(err.statusCode).toBe(404)
    expect(err.code).toBe('NOT_FOUND')
  })
})

describe('errorHandler middleware', () => {
  const req = {} as Request
  const next = vi.fn() as unknown as NextFunction

  it('returns JSON with correct status for HttpError', () => {
    const res = mockRes()
    errorHandler(new BadRequestError('oops'), req, res, next)
    expect(res.status).toHaveBeenCalledWith(400)
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ message: 'oops', code: 'BAD_REQUEST' }),
    )
  })

  it('returns 500 with INTERNAL_ERROR for unexpected errors', () => {
    const res = mockRes()
    errorHandler(new Error('boom'), req, res, next)
    expect(res.status).toHaveBeenCalledWith(500)
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ code: 'INTERNAL_ERROR' }),
    )
  })
})
