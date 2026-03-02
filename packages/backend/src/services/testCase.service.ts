import matter from 'gray-matter'
import { nanoid } from 'nanoid'
import { toSlug } from '@testloft/shared'
import { TestCase, CreateTestCaseInput, UpdateTestCaseInput } from '@testloft/shared'
import { GitService } from './git.service'

const SUITES_PATH = 'testloft/suites'

function buildPath(suite: string, slug: string): string {
  return `${SUITES_PATH}/${suite}/${slug}.md`
}

function parseTestCase(raw: string, filePath: string, sha: string): TestCase {
  const { data, content } = matter(raw)
  return {
    id: data.id as string,
    title: data.title as string,
    suite: data.suite as string,
    status: data.status as TestCase['status'],
    priority: data.priority as TestCase['priority'],
    type: data.type as TestCase['type'],
    tags: (data.tags as string[]) ?? [],
    automationStatus: data.automationStatus as TestCase['automationStatus'],
    preconditions: (data.preconditions as string | undefined) ?? undefined,
    expectedResult: (data.expectedResult as string | undefined) ?? undefined,
    body: content.trim(),
    filePath,
    sha,
    createdAt: data.createdAt as string,
    updatedAt: data.updatedAt as string,
    createdBy: data.createdBy as string,
  }
}

function serializeTestCase(tc: Omit<TestCase, 'body' | 'filePath' | 'sha'>, body: string): string {
  const frontmatter: Record<string, unknown> = {
    id: tc.id,
    title: tc.title,
    suite: tc.suite,
    status: tc.status,
    priority: tc.priority,
    type: tc.type,
    tags: tc.tags,
    automationStatus: tc.automationStatus,
    preconditions: tc.preconditions,
    expectedResult: tc.expectedResult,
    createdAt: tc.createdAt,
    updatedAt: tc.updatedAt,
    createdBy: tc.createdBy,
  }
  return matter.stringify(body || '', frontmatter)
}

export class TestCaseService {
  constructor(private git: GitService) {}

  async list(suite: string): Promise<TestCase[]> {
    const files = await this.git.listFiles(`${SUITES_PATH}/${suite}`)
    const mdFiles = files.filter((f) => f.path.endsWith('.md') && !f.path.endsWith('.gitkeep'))

    const results = await Promise.allSettled(
      mdFiles.map((f) => this.git.getFile(f.path)),
    )

    return results
      .filter((r): r is PromiseFulfilledResult<Awaited<ReturnType<GitService['getFile']>>> => r.status === 'fulfilled')
      .map((r) => parseTestCase(r.value.content, r.value.path, r.value.sha))
  }

  async get(filePath: string): Promise<TestCase> {
    const file = await this.git.getFile(filePath)
    return parseTestCase(file.content, file.path, file.sha)
  }

  async create(suite: string, input: CreateTestCaseInput): Promise<TestCase> {
    const id = `tc_${nanoid(10)}`
    const slug = toSlug(input.title)
    const filePath = buildPath(suite, slug)
    const now = new Date().toISOString()

    const tc: Omit<TestCase, 'body' | 'filePath' | 'sha'> = {
      id,
      title: input.title,
      suite,
      status: input.status,
      priority: input.priority,
      type: input.type,
      tags: input.tags ?? [],
      automationStatus: input.automationStatus,
      preconditions: input.preconditions,
      expectedResult: input.expectedResult,
      createdAt: now,
      updatedAt: now,
      createdBy: input.createdBy,
    }

    const content = serializeTestCase(tc, input.body ?? '')
    await this.git.createFile({
      path: filePath,
      content,
      message: `test: add ${input.title}`,
    })

    return { ...tc, body: input.body ?? '', filePath, sha: '' }
  }

  async update(filePath: string, sha: string, input: UpdateTestCaseInput, updatedBy: string): Promise<TestCase> {
    const existing = await this.get(filePath)
    const now = new Date().toISOString()

    const updated: Omit<TestCase, 'body' | 'filePath' | 'sha'> = {
      ...existing,
      ...input,
      tags: input.tags ?? existing.tags,
      updatedAt: now,
    }

    const body = input.body !== undefined ? input.body : existing.body
    const content = serializeTestCase(updated, body)

    await this.git.updateFile({
      path: filePath,
      content,
      sha,
      message: `test: update ${updated.title}`,
    })

    return { ...updated, body, filePath, sha }
  }

  async delete(filePath: string, sha: string, title: string): Promise<void> {
    await this.git.deleteFile(filePath, sha, `test: remove ${title}`)
  }
}
