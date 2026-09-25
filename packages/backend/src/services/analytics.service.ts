import { TestRun, FlakyTest, TrendPoint } from '@testloft/shared'

export class AnalyticsService {
  flakiness(runs: TestRun[], limit = 30): FlakyTest[] {
    const recentRuns = runs.slice(0, limit)

    // Group results by testCaseId
    const byTest = new Map<string, { filePath: string; statuses: string[] }>()

    for (const run of recentRuns) {
      for (const result of run.results) {
        if (!byTest.has(result.testCaseId)) {
          byTest.set(result.testCaseId, { filePath: result.filePath, statuses: [] })
        }
        byTest.get(result.testCaseId)!.statuses.push(result.status)
      }
    }

    const flaky: FlakyTest[] = []

    for (const [testCaseId, { filePath, statuses }] of byTest) {
      const runCount = statuses.length
      if (runCount < 2) continue

      const failCount = statuses.filter((s) => s === 'failed').length
      const failRate = failCount / runCount

      // Check that status changed at least once (not consistently failing)
      const hasVariation = new Set(statuses).size > 1

      // isFlaky: failRate between 10-90% AND has variation
      if (failRate >= 0.1 && failRate <= 0.9 && hasVariation) {
        // flakinessScore: 1 = perfectly alternating, 0 = always same
        const flakinessScore = 1 - Math.abs(0.5 - failRate) * 2

        flaky.push({ testCaseId, filePath, runCount, failRate, flakinessScore })
      }
    }

    return flaky.sort((a, b) => b.flakinessScore - a.flakinessScore)
  }

  trends(runs: TestRun[], suite?: string): TrendPoint[] {
    const filtered = suite ? runs.filter((r) => r.suites.includes(suite)) : runs

    return filtered
      .filter((r) => r.status !== 'in-progress')
      .map((r) => {
        const total = r.results.length
        const passed = r.results.filter((res) => res.status === 'passed').length
        return {
          runId: r.id,
          startedAt: r.startedAt,
          passRate: total > 0 ? passed / total : 0,
          total,
        }
      })
      .sort((a, b) => a.startedAt.localeCompare(b.startedAt))
  }

  testHistory(
    runs: TestRun[],
    testCaseId: string,
  ): Array<{ runId: string; startedAt: string; status: string; durationMs?: number; notes?: string }> {
    const history: Array<{ runId: string; startedAt: string; status: string; durationMs?: number; notes?: string }> = []

    for (const run of runs) {
      const result = run.results.find((r) => r.testCaseId === testCaseId)
      if (result) {
        history.push({
          runId: run.id,
          startedAt: run.startedAt,
          status: result.status,
          durationMs: result.durationMs,
          notes: result.notes,
        })
      }
    }

    return history.sort((a, b) => b.startedAt.localeCompare(a.startedAt))
  }
}
