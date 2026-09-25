export type RunStatus = 'in-progress' | 'passed' | 'failed' | 'aborted'
export type ResultStatus = 'passed' | 'failed' | 'skipped' | 'blocked'

export interface TestResult {
  testCaseId: string
  filePath: string
  status: ResultStatus
  durationMs?: number
  notes?: string
}

export interface TestRun {
  id: string
  label: string
  startedAt: string
  completedAt?: string
  triggeredBy: string
  status: RunStatus
  suites: string[]
  results: TestResult[]
}

export interface RunSummary {
  id: string
  label: string
  startedAt: string
  status: RunStatus
  suites: string[]
  triggeredBy: string
  totals: {
    passed: number
    failed: number
    skipped: number
    blocked: number
  }
}

export interface RunIndex {
  runs: RunSummary[]
}

export interface FlakyTest {
  testCaseId: string
  filePath: string
  runCount: number
  failRate: number
  flakinessScore: number
}

export interface TrendPoint {
  runId: string
  startedAt: string
  passRate: number
  total: number
}
