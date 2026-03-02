import { describe, it, expect, vi, beforeEach } from 'vitest'
import request from 'supertest'
import matter from 'gray-matter'

const mockGitService = vi.hoisted(() => ({
  listFiles: vi.fn(),
  getFile: vi.fn(),
  createFile: vi.fn(),
  updateFile: vi.fn(),
  deleteFile: vi.fn(),
}))

vi.mock('../../middleware/auth', () => ({
  requireAuth: (req: any, _res: any, next: any) => {
    req.user = {
      userId: 'u1',
      provider: 'github',
      username: 'alice',
      accessToken: 'enc',
      repoConfig: { owner: 'o', repo: 'r', branch: 'main' },
    }
    req.gitService = mockGitService
    next()
  },
  requireRepo: (_req: any, _res: any, next: any) => next(),
}))

import app from '../../app'

const validContent = matter.stringify('body', {
  id: 'tc_abc1234567',
  title: 'T',
  suite: 's',
  status: 'active',
  priority: 'low',
  type: 'functional',
  tags: [],
  automationStatus: 'manual',
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
  createdBy: 'alice',
})

describe('GET /api/test-cases', () => {
  beforeEach(() => vi.clearAllMocks())

  it('returns 400 for path-traversal suite param', async () => {
    const res = await request(app).get('/api/test-cases?suite=../../')
    expect(res.status).toBe(400)
  })

  it('calls service for valid suite param', async () => {
    mockGitService.listFiles.mockResolvedValue([])
    const res = await request(app).get('/api/test-cases?suite=valid-suite')
    expect(res.status).toBe(200)
    expect(mockGitService.listFiles).toHaveBeenCalled()
  })
})

describe('GET /api/test-cases/:id', () => {
  beforeEach(() => vi.clearAllMocks())

  it('returns 400 for path-traversal id', async () => {
    const res = await request(app).get('/api/test-cases/..%2F..%2Fpackage.json')
    expect(res.status).toBe(400)
  })

  it('passes validation for a proper testloft path', async () => {
    mockGitService.getFile.mockResolvedValue({
      content: validContent,
      path: 'testloft/suites/suite/tc.md',
      sha: 'abc',
    })
    const id = encodeURIComponent('testloft/suites/suite/tc.md')
    const res = await request(app).get(`/api/test-cases/${id}`)
    expect(res.status).toBe(200)
  })
})

describe('PUT /api/test-cases/:id', () => {
  it('returns 400 for path-traversal id', async () => {
    const res = await request(app)
      .put('/api/test-cases/..%2Fevil')
      .send({ _sha: 'abc', title: 'x' })
    expect(res.status).toBe(400)
  })
})

describe('DELETE /api/test-cases/:id', () => {
  it('returns 400 for path-traversal id', async () => {
    const res = await request(app)
      .delete('/api/test-cases/..%2Fevil')
      .send({ _sha: 'abc' })
    expect(res.status).toBe(400)
  })
})
