import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { signJwt, verifyJwt } from '../../utils/jwt'
import { JwtPayload } from '@testloft/shared'

const basePayload: JwtPayload = {
  userId: 'u1',
  provider: 'github',
  username: 'testuser',
  accessToken: 'enc-token',
}

describe('signJwt / verifyJwt', () => {
  it('round-trip returns original payload fields', () => {
    const token = signJwt(basePayload)
    const verified = verifyJwt(token)
    expect(verified.userId).toBe(basePayload.userId)
    expect(verified.provider).toBe(basePayload.provider)
    expect(verified.username).toBe(basePayload.username)
  })

  it('throws JsonWebTokenError on tampered token', () => {
    const token = signJwt(basePayload)
    const parts = token.split('.')
    parts[2] = parts[2].slice(0, -4) + 'AAAA'
    expect(() => verifyJwt(parts.join('.'))).toThrow()
  })

  it('throws TokenExpiredError when token is expired', () => {
    vi.useFakeTimers()
    const token = signJwt(basePayload)
    // Advance time by 8 days (token expires in 7d)
    vi.advanceTimersByTime(8 * 24 * 60 * 60 * 1000)
    expect(() => verifyJwt(token)).toThrow()
    vi.useRealTimers()
  })

  describe('when JWT_SECRET is unset', () => {
    let saved: string | undefined

    beforeEach(() => {
      saved = process.env.JWT_SECRET
      delete process.env.JWT_SECRET
    })

    afterEach(() => {
      process.env.JWT_SECRET = saved
    })

    it('throws when JWT_SECRET is missing', () => {
      expect(() => signJwt(basePayload)).toThrow('JWT_SECRET')
    })
  })
})
