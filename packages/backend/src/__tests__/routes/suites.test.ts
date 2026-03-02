import { describe, it, expect, vi, beforeEach } from 'vitest'
import request from 'supertest'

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

describe('DELETE /api/suites/:name', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockGitService.listFiles.mockResolvedValue([])
    mockGitService.deleteFile.mockResolvedValue(undefined)
  })

  it('returns 400 for invalid slug (dots/path-traversal chars)', async () => {
    const res = await request(app).delete('/api/suites/..evil')
    expect(res.status).toBe(400)
  })

  it('calls listFiles and deleteFile for a valid suite name', async () => {
    mockGitService.listFiles.mockResolvedValue([
      { path: 'testloft/suites/valid-name/.gitkeep', sha: 'abc' },
    ])
    const res = await request(app).delete('/api/suites/valid-name')
    expect(res.status).toBe(200)
    expect(mockGitService.listFiles).toHaveBeenCalled()
    expect(mockGitService.deleteFile).toHaveBeenCalled()
  })
})
