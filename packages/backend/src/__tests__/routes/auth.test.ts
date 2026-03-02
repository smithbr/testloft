import { describe, it, expect, vi, beforeEach } from 'vitest'
import request from 'supertest'
import app from '../../app'

vi.mock('axios')

describe('GET /auth/github', () => {
  beforeEach(() => {
    process.env.GITHUB_CLIENT_ID = 'test-client-id'
    process.env.BACKEND_URL = 'http://localhost:3001'
  })

  it('redirects to github.com OAuth URL (302)', async () => {
    const res = await request(app).get('/auth/github')
    expect(res.status).toBe(302)
    expect(res.headers.location).toContain('github.com/login/oauth/authorize')
  })

  it('sets oauth_state httpOnly cookie', async () => {
    const res = await request(app).get('/auth/github')
    const cookies = res.headers['set-cookie'] as string[] | string
    const cookieArr = Array.isArray(cookies) ? cookies : [cookies]
    const stateCookie = cookieArr.find((c) => c.startsWith('oauth_state='))
    expect(stateCookie).toBeDefined()
    expect(stateCookie).toContain('HttpOnly')
  })
})

describe('GET /auth/github/callback', () => {
  it('returns 400 when no state query param', async () => {
    const res = await request(app).get('/auth/github/callback')
    expect(res.status).toBe(400)
  })

  it('returns 400 when state does not match cookie', async () => {
    const res = await request(app)
      .get('/auth/github/callback?code=somecode&state=wrong-state')
      .set('Cookie', 'oauth_state=correct-state')
    expect(res.status).toBe(400)
  })
})

describe('POST /auth/logout', () => {
  it('returns 200 and clears token cookie', async () => {
    const res = await request(app).post('/auth/logout')
    expect(res.status).toBe(200)
    const cookies = res.headers['set-cookie'] as string[] | string
    const cookieArr = Array.isArray(cookies) ? cookies : cookies ? [cookies] : []
    const tokenCookie = cookieArr.find((c) => c.startsWith('token='))
    expect(tokenCookie).toBeDefined()
  })
})

describe('GET /auth/me', () => {
  it('returns 401 when no token cookie is present', async () => {
    const res = await request(app).get('/auth/me')
    expect(res.status).toBe(401)
  })
})
