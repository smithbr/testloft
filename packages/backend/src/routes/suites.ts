import { Router, Request, Response } from 'express'
import { requireAuth, requireRepo } from '../middleware/auth'
import { BadRequestError } from '../middleware/errorHandler'
import { toSlug } from '@testloft/shared'

const SLUG_RE = /^[a-z0-9][a-z0-9-]*$|^[a-z0-9]$/

const router = Router()

const SUITES_PATH = 'testloft/suites'

router.get('/', requireAuth, requireRepo, async (req: Request, res: Response) => {
  const files = await req.gitService.listFiles(SUITES_PATH)

  // Get unique suite directories
  const suiteSet = new Set<string>()
  for (const f of files) {
    const parts = f.path.split('/')
    if (parts.length >= 3) {
      suiteSet.add(parts[2])
    }
  }

  // For each suite, count test cases
  const suites = await Promise.all(
    Array.from(suiteSet).map(async (name) => {
      const contents = await req.gitService.listFiles(`${SUITES_PATH}/${name}`)
      const count = contents.filter((f) => f.path.endsWith('.md') && !f.path.endsWith('.gitkeep')).length
      return { name, slug: name, testCaseCount: count }
    }),
  )

  res.json(suites)
})

router.post('/', requireAuth, requireRepo, async (req: Request, res: Response) => {
  const { name } = req.body as { name: string }
  if (!name?.trim()) throw new BadRequestError('Suite name is required')

  const slug = toSlug(name)
  if (!slug || !SLUG_RE.test(slug)) throw new BadRequestError('Suite name produces an invalid slug')
  const placeholderPath = `${SUITES_PATH}/${slug}/.gitkeep`

  await req.gitService.createFile({
    path: placeholderPath,
    content: '',
    message: `chore: create suite ${name}`,
  })

  res.status(201).json({ name, slug, testCaseCount: 0 })
})

router.delete('/:name', requireAuth, requireRepo, async (req: Request, res: Response) => {
  const { name } = req.params
  if (!SLUG_RE.test(name)) throw new BadRequestError('Invalid suite name')
  const files = await req.gitService.listFiles(`${SUITES_PATH}/${name}`)

  await Promise.all(
    files.map((f) =>
      req.gitService.deleteFile(f.path, f.sha, `chore: remove suite ${name}`),
    ),
  )

  res.json({ ok: true })
})

export default router
