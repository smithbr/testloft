import { Router, Request, Response } from 'express'
import { requireAuth, requireRepo } from '../middleware/auth'
import { RunService } from '../services/run.service'
import { AnalyticsService } from '../services/analytics.service'

const router = Router()

// GET /api/analytics/flakiness?suite=smoke&limit=30
router.get('/flakiness', requireAuth, requireRepo, async (req: Request, res: Response) => {
  const { suite, limit } = req.query as { suite?: string; limit?: string }
  const runLimit = limit ? parseInt(limit, 10) : 30

  const runSvc = new RunService(req.gitService)
  const runs = await runSvc.getRunFiles(runLimit, suite)

  const analytics = new AnalyticsService()
  const flaky = analytics.flakiness(runs, runLimit)

  res.json(flaky)
})

// GET /api/analytics/trends?suite=smoke&limit=30
router.get('/trends', requireAuth, requireRepo, async (req: Request, res: Response) => {
  const { suite, limit } = req.query as { suite?: string; limit?: string }
  const runLimit = limit ? parseInt(limit, 10) : 30

  const runSvc = new RunService(req.gitService)
  const runs = await runSvc.getRunFiles(runLimit, suite)

  const analytics = new AnalyticsService()
  const trends = analytics.trends(runs, suite)

  res.json(trends)
})

// GET /api/analytics/test/:id?limit=30
router.get('/test/:id', requireAuth, requireRepo, async (req: Request, res: Response) => {
  const { id } = req.params
  const { limit } = req.query as { limit?: string }
  const runLimit = limit ? parseInt(limit, 10) : 30

  const runSvc = new RunService(req.gitService)
  const runs = await runSvc.getRunFiles(runLimit)

  const analytics = new AnalyticsService()
  const history = analytics.testHistory(runs, id)

  res.json(history)
})

export default router
