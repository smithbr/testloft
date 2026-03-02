import { describe, it, expect, vi, beforeEach } from 'vitest'
import { TestCaseService } from '../../services/testCase.service'
import { GitService } from '../../services/git.service'
import { CreateTestCaseInput } from '@testloft/shared'
import matter from 'gray-matter'

function makeGitService(): GitService {
  return {
    listFiles: vi.fn(),
    getFile: vi.fn(),
    createFile: vi.fn(),
    updateFile: vi.fn(),
    deleteFile: vi.fn(),
    listRepos: vi.fn(),
  } as unknown as GitService
}

const baseInput: CreateTestCaseInput = {
  title: 'Login Test',
  status: 'active',
  priority: 'high',
  type: 'functional',
  automationStatus: 'manual',
  createdBy: 'alice',
  preconditions: '',
  expectedResult: '',
}

describe('TestCaseService.create', () => {
  let git: GitService
  let svc: TestCaseService

  beforeEach(() => {
    git = makeGitService()
    svc = new TestCaseService(git)
    vi.mocked(git.createFile).mockResolvedValue(undefined as any)
  })

  it('generates an id starting with tc_ with length 13', async () => {
    const tc = await svc.create('my-suite', baseInput)
    expect(tc.id).toMatch(/^tc_/)
    expect(tc.id.length).toBe(13)
  })

  it('builds path testloft/suites/{suite}/{slug}.md', async () => {
    const tc = await svc.create('my-suite', baseInput)
    expect(tc.filePath).toBe('testloft/suites/my-suite/login-test.md')
  })

  it('sets createdAt and updatedAt as ISO strings', async () => {
    const tc = await svc.create('my-suite', baseInput)
    expect(() => new Date(tc.createdAt)).not.toThrow()
    expect(() => new Date(tc.updatedAt)).not.toThrow()
    expect(tc.createdBy).toBe('alice')
  })
})

describe('TestCaseService.update', () => {
  let git: GitService
  let svc: TestCaseService

  const existingContent = matter.stringify('Existing body', {
    id: 'tc_existing001',
    title: 'Old Title',
    suite: 'my-suite',
    status: 'draft',
    priority: 'low',
    type: 'functional',
    tags: [],
    automationStatus: 'manual',
    preconditions: '',
    expectedResult: '',
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
    createdBy: 'alice',
  })

  beforeEach(() => {
    git = makeGitService()
    svc = new TestCaseService(git)
    vi.mocked(git.getFile).mockResolvedValue({
      content: existingContent,
      path: 'testloft/suites/my-suite/old-title.md',
      sha: 'abc123',
    })
    vi.mocked(git.updateFile).mockResolvedValue(undefined as any)
  })

  it('merges fields and updates updatedAt', async () => {
    const tc = await svc.update(
      'testloft/suites/my-suite/old-title.md',
      'abc123',
      { title: 'New Title', status: 'active' },
      'bob',
    )
    expect(tc.title).toBe('New Title')
    expect(tc.status).toBe('active')
    expect(tc.updatedAt).not.toBe('2024-01-01T00:00:00.000Z')
  })

  it('preserves createdBy and does not modify createdAt', async () => {
    const tc = await svc.update(
      'testloft/suites/my-suite/old-title.md',
      'abc123',
      { title: 'Another Title' },
      'bob',
    )
    expect(tc.createdBy).toBe('alice')
    expect(tc.createdAt).toBe('2024-01-01T00:00:00.000Z')
  })
})

describe('TestCaseService.list', () => {
  let git: GitService
  let svc: TestCaseService

  beforeEach(() => {
    git = makeGitService()
    svc = new TestCaseService(git)
  })

  it('returns only .md files and excludes .gitkeep', async () => {
    vi.mocked(git.listFiles).mockResolvedValue([
      { path: 'testloft/suites/s/tc1.md', sha: 'a' },
      { path: 'testloft/suites/s/.gitkeep', sha: 'b' },
      { path: 'testloft/suites/s/tc2.md', sha: 'c' },
    ])
    const content = matter.stringify('body', {
      id: 'tc_x',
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
    vi.mocked(git.getFile).mockResolvedValue({ content, path: 'x', sha: 'y' })

    const results = await svc.list('s')
    expect(results).toHaveLength(2)
  })

  it('returns partial results when some files fail', async () => {
    vi.mocked(git.listFiles).mockResolvedValue([
      { path: 'testloft/suites/s/tc1.md', sha: 'a' },
      { path: 'testloft/suites/s/tc2.md', sha: 'b' },
    ])
    const content = matter.stringify('body', {
      id: 'tc_x',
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
    vi.mocked(git.getFile)
      .mockResolvedValueOnce({ content, path: 'testloft/suites/s/tc1.md', sha: 'a' })
      .mockRejectedValueOnce(new Error('not found'))

    const results = await svc.list('s')
    expect(results).toHaveLength(1)
  })
})

describe('TestCaseService.get', () => {
  it('parses frontmatter fields and body correctly', async () => {
    const git = makeGitService()
    const svc = new TestCaseService(git)
    const content = matter.stringify('Step body', {
      id: 'tc_abc1234567',
      title: 'Login Flow',
      suite: 'auth',
      status: 'active',
      priority: 'critical',
      type: 'functional',
      tags: ['smoke'],
      automationStatus: 'automated',
      createdAt: '2024-01-01T00:00:00.000Z',
      updatedAt: '2024-01-02T00:00:00.000Z',
      createdBy: 'alice',
    })
    vi.mocked(git.getFile).mockResolvedValue({
      content,
      path: 'testloft/suites/auth/login-flow.md',
      sha: 'sha1',
    })

    const tc = await svc.get('testloft/suites/auth/login-flow.md')
    expect(tc.id).toBe('tc_abc1234567')
    expect(tc.title).toBe('Login Flow')
    expect(tc.tags).toEqual(['smoke'])
    expect(tc.body).toBe('Step body')
    expect(tc.sha).toBe('sha1')
  })
})
