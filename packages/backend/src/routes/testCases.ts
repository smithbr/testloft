import { Router, Request, Response } from 'express'
import { requireAuth, requireRepo } from '../middleware/auth'
import { BadRequestError } from '../middleware/errorHandler'
import { TestCaseService } from '../services/testCase.service'
import { CreateTestCaseInput, UpdateTestCaseInput } from '@testloft/shared'

const router = Router()

function getService(req: Request): TestCaseService {
  return new TestCaseService(req.gitService)
}

const SLUG_RE = /^[a-z0-9][a-z0-9-]*$|^[a-z0-9]$/

router.get('/', requireAuth, requireRepo, async (req: Request, res: Response) => {
  const { suite } = req.query as { suite?: string }
  if (!suite) throw new BadRequestError('suite query parameter is required')
  if (!SLUG_RE.test(suite)) throw new BadRequestError('Invalid suite parameter')

  const svc = getService(req)
  const cases = await svc.list(suite)
  res.json(cases)
})

router.get('/:id', requireAuth, requireRepo, async (req: Request, res: Response) => {
  const filePath = decodeURIComponent(req.params.id)
  if (!filePath.startsWith('testloft/suites/') || filePath.includes('..')) {
    throw new BadRequestError('Invalid test case path')
  }
  const svc = getService(req)
  const tc = await svc.get(filePath)
  res.json(tc)
})

router.post('/', requireAuth, requireRepo, async (req: Request, res: Response) => {
  const { suite, ...input } = req.body as CreateTestCaseInput & { suite: string }
  if (!suite) throw new BadRequestError('suite is required')
  if (!SLUG_RE.test(suite)) throw new BadRequestError('Invalid suite parameter')
  if (!input.title) throw new BadRequestError('title is required')

  const svc = getService(req)
  const tc = await svc.create(suite, {
    ...input,
    createdBy: req.user.username,
  })
  res.status(201).json(tc)
})

router.put('/:id', requireAuth, requireRepo, async (req: Request, res: Response) => {
  const filePath = decodeURIComponent(req.params.id)
  if (!filePath.startsWith('testloft/suites/') || filePath.includes('..')) {
    throw new BadRequestError('Invalid test case path')
  }
  const { _sha, ...input } = req.body as UpdateTestCaseInput & { _sha: string }
  if (!_sha) throw new BadRequestError('_sha is required for updates')

  const svc = getService(req)
  const tc = await svc.update(filePath, _sha, input, req.user.username)
  res.json(tc)
})

router.delete('/:id', requireAuth, requireRepo, async (req: Request, res: Response) => {
  const filePath = decodeURIComponent(req.params.id)
  if (!filePath.startsWith('testloft/suites/') || filePath.includes('..')) {
    throw new BadRequestError('Invalid test case path')
  }
  const { _sha, title } = req.body as { _sha: string; title: string }
  if (!_sha) throw new BadRequestError('_sha is required')

  const svc = getService(req)
  await svc.delete(filePath, _sha, title || filePath)
  res.json({ ok: true })
})

export default router
