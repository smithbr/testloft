import { Router, Request, Response } from 'express'
import { requireAuth } from '../middleware/auth'
import { GitHubService } from '../services/github.service'
import { GitLabService } from '../services/gitlab.service'
import { decrypt } from '../utils/crypto'

const router = Router()

router.get('/', requireAuth, async (req: Request, res: Response) => {
  const rawToken = decrypt(req.user.accessToken)

  if (req.user.provider === 'github') {
    const svc = new GitHubService(rawToken)
    const repos = await svc.listRepos()
    res.json(
      repos.map((r) => ({
        id: r.id,
        name: r.name,
        fullName: r.full_name,
        private: r.private,
        defaultBranch: r.default_branch,
        description: r.description,
      })),
    )
  } else {
    const svc = new GitLabService(rawToken)
    const repos = await svc.listRepos()
    res.json(
      repos.map((r) => ({
        id: r.id,
        name: r.name,
        fullName: r.path_with_namespace,
        private: r.visibility === 'private',
        defaultBranch: r.default_branch || 'main',
        description: r.description,
      })),
    )
  }
})

export default router
