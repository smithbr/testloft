import { Router, Request, Response } from 'express'
import { requireAuth, requireRepo } from '../middleware/auth'
import { BadRequestError, NotFoundError } from '../middleware/errorHandler'
import { RunService } from '../services/run.service'
import { TestResult, RunStatus } from '@testloft/shared'

const router = Router()

function getService(req: Request): RunService {
  return new RunService(req.gitService)
}

// GET /api/runs — list runs (from index)
router.get('/', requireAuth, requireRepo, async (req: Request, res: Response) => {
  const { suite, limit } = req.query as { suite?: string; limit?: string }
  const svc = getService(req)
  const runs = await svc.listRuns(suite, limit ? parseInt(limit, 10) : 50)
  res.json(runs)
})

// GET /api/runs/:id — get full run with results
router.get('/:id', requireAuth, requireRepo, async (req: Request, res: Response) => {
  const { id } = req.params
  try {
    const svc = getService(req)
    const run = await svc.getRun(id)
    res.json(run)
  } catch {
    throw new NotFoundError(`Run ${id} not found`)
  }
})

// POST /api/runs — create a new run
router.post('/', requireAuth, requireRepo, async (req: Request, res: Response) => {
  const { label, suites } = req.body as { label: string; suites: string[] }
  if (!label?.trim()) throw new BadRequestError('label is required')
  if (!Array.isArray(suites) || suites.length === 0) throw new BadRequestError('suites must be a non-empty array')

  const svc = getService(req)
  const run = await svc.createRun(label, suites, req.user.username)
  res.status(201).json(run)
})

// PATCH /api/runs/:id/results — append a result
router.patch('/:id/results', requireAuth, requireRepo, async (req: Request, res: Response) => {
  const { id } = req.params
  const result = req.body as TestResult
  if (!result.testCaseId) throw new BadRequestError('testCaseId is required')
  if (!result.status) throw new BadRequestError('status is required')
  if (!result.filePath) throw new BadRequestError('filePath is required')

  try {
    const svc = getService(req)
    const run = await svc.appendResult(id, result)
    res.json(run)
  } catch {
    throw new NotFoundError(`Run ${id} not found`)
  }
})

// PATCH /api/runs/:id/status — update run status
router.patch('/:id/status', requireAuth, requireRepo, async (req: Request, res: Response) => {
  const { id } = req.params
  const { status } = req.body as { status: RunStatus }
  const allowed: RunStatus[] = ['passed', 'failed', 'aborted']
  if (!allowed.includes(status)) throw new BadRequestError('status must be passed, failed, or aborted')

  try {
    const svc = getService(req)
    const run = await svc.updateStatus(id, status)
    res.json(run)
  } catch {
    throw new NotFoundError(`Run ${id} not found`)
  }
})

// GET /api/runs/:id/export — CSV export
router.get('/:id/export', requireAuth, requireRepo, async (req: Request, res: Response) => {
  const { id } = req.params
  let run
  try {
    const svc = getService(req)
    run = await svc.getRun(id)
  } catch {
    throw new NotFoundError(`Run ${id} not found`)
  }

  const rows = [
    ['Test Case ID', 'File Path', 'Status', 'Duration (ms)', 'Notes'],
    ...run.results.map((r) => [
      r.testCaseId,
      r.filePath,
      r.status,
      r.durationMs?.toString() ?? '',
      (r.notes ?? '').replace(/"/g, '""'),
    ]),
  ]

  const csv = rows.map((row) => row.map((cell) => `"${cell}"`).join(',')).join('\n')

  res.setHeader('Content-Type', 'text/csv')
  res.setHeader('Content-Disposition', `attachment; filename="run-${id}.csv"`)
  res.send(csv)
})

export default router
