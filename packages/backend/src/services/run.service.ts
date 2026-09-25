import yaml from 'js-yaml'
import { nanoid } from 'nanoid'
import { TestRun, RunIndex, RunSummary, TestResult, RunStatus } from '@testloft/shared'
import { GitService } from './git.service'

const RUNS_PATH = 'testloft/runs'
const INDEX_PATH = 'testloft/runs-index.yaml'

function runDateDir(isoDate: string): string {
  return isoDate.slice(0, 10)
}

function runFilePath(id: string, startedAt: string): string {
  return `${RUNS_PATH}/${runDateDir(startedAt)}/${id}.yaml`
}

function computeTotals(results: TestResult[]) {
  return results.reduce(
    (acc, r) => {
      acc[r.status] = (acc[r.status] ?? 0) + 1
      return acc
    },
    { passed: 0, failed: 0, skipped: 0, blocked: 0 } as RunSummary['totals'],
  )
}

export class RunService {
  constructor(private git: GitService) {}

  async listRuns(suite?: string, limit = 50): Promise<RunSummary[]> {
    let index: RunIndex
    try {
      const file = await this.git.getFile(INDEX_PATH)
      index = yaml.load(file.content) as RunIndex
    } catch {
      return []
    }

    let runs = index.runs ?? []
    if (suite) {
      runs = runs.filter((r) => r.suites.includes(suite))
    }
    return runs.slice(0, limit)
  }

  async getRun(id: string): Promise<TestRun> {
    // Search for the run file — we need startedAt from the index to know the date dir
    let startedAt: string | undefined
    try {
      const file = await this.git.getFile(INDEX_PATH)
      const index = yaml.load(file.content) as RunIndex
      startedAt = index.runs?.find((r) => r.id === id)?.startedAt
    } catch {
      // proceed without index
    }

    if (startedAt) {
      const filePath = runFilePath(id, startedAt)
      const file = await this.git.getFile(filePath)
      return yaml.load(file.content) as TestRun
    }

    // Fallback: try listing runs directory (slower)
    const files = await this.git.listFiles(RUNS_PATH)
    const match = files.find((f) => f.path.endsWith(`/${id}.yaml`))
    if (!match) throw new Error(`Run ${id} not found`)
    const file = await this.git.getFile(match.path)
    return yaml.load(file.content) as TestRun
  }

  async createRun(label: string, suites: string[], triggeredBy: string): Promise<TestRun> {
    const id = `run-${nanoid(8)}`
    const startedAt = new Date().toISOString()

    const run: TestRun = {
      id,
      label,
      startedAt,
      triggeredBy,
      status: 'in-progress',
      suites,
      results: [],
    }

    const filePath = runFilePath(id, startedAt)
    await this.git.createFile({
      path: filePath,
      content: yaml.dump(run),
      message: `run: start "${label}"`,
    })

    await this._appendToIndex({
      id,
      label,
      startedAt,
      status: 'in-progress',
      suites,
      triggeredBy,
      totals: { passed: 0, failed: 0, skipped: 0, blocked: 0 },
    })

    return run
  }

  async appendResult(id: string, result: TestResult): Promise<TestRun> {
    const run = await this.getRun(id)
    const file = await this.git.getFile(runFilePath(id, run.startedAt))

    run.results.push(result)

    await this.git.updateFile({
      path: file.path,
      content: yaml.dump(run),
      sha: file.sha,
      message: `run: record result for ${result.testCaseId}`,
    })

    return run
  }

  async updateStatus(id: string, status: RunStatus): Promise<TestRun> {
    const run = await this.getRun(id)
    const file = await this.git.getFile(runFilePath(id, run.startedAt))

    run.status = status
    if (status !== 'in-progress') {
      run.completedAt = new Date().toISOString()
    }

    await this.git.updateFile({
      path: file.path,
      content: yaml.dump(run),
      sha: file.sha,
      message: `run: mark ${id} as ${status}`,
    })

    await this._updateIndexEntry(id, run)

    return run
  }

  async getRunFiles(limit: number, suite?: string): Promise<TestRun[]> {
    const summaries = await this.listRuns(suite, limit)
    const runs = await Promise.allSettled(summaries.map((s) => this.getRun(s.id)))
    return runs
      .filter((r): r is PromiseFulfilledResult<TestRun> => r.status === 'fulfilled')
      .map((r) => r.value)
  }

  private async _appendToIndex(summary: RunSummary): Promise<void> {
    let index: RunIndex = { runs: [] }
    let sha: string | undefined

    try {
      const file = await this.git.getFile(INDEX_PATH)
      index = (yaml.load(file.content) as RunIndex) ?? { runs: [] }
      index.runs = index.runs ?? []
      sha = file.sha
    } catch {
      // file doesn't exist yet
    }

    index.runs.unshift(summary)

    if (sha) {
      await this.git.updateFile({
        path: INDEX_PATH,
        content: yaml.dump(index),
        sha,
        message: `run: update index`,
      })
    } else {
      await this.git.createFile({
        path: INDEX_PATH,
        content: yaml.dump(index),
        message: `run: create index`,
      })
    }
  }

  private async _updateIndexEntry(id: string, run: TestRun): Promise<void> {
    let index: RunIndex = { runs: [] }
    let sha: string | undefined

    try {
      const file = await this.git.getFile(INDEX_PATH)
      index = (yaml.load(file.content) as RunIndex) ?? { runs: [] }
      index.runs = index.runs ?? []
      sha = file.sha
    } catch {
      return
    }

    const idx = index.runs.findIndex((r) => r.id === id)
    if (idx !== -1) {
      index.runs[idx] = {
        ...index.runs[idx],
        status: run.status,
        totals: computeTotals(run.results),
      }
    }

    if (sha) {
      await this.git.updateFile({
        path: INDEX_PATH,
        content: yaml.dump(index),
        sha,
        message: `run: update index for ${id}`,
      })
    }
  }
}
