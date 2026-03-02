import { Request, Response, NextFunction } from 'express'
import { verifyJwt } from '../utils/jwt'
import { decrypt } from '../utils/crypto'
import { UnauthorizedError } from './errorHandler'
import { GitHubService } from '../services/github.service'
import { GitLabService } from '../services/gitlab.service'
import { GitService } from '../services/git.service'
import { JwtPayload, RepoConfig } from '@testloft/shared'

declare global {
  namespace Express {
    interface Request {
      user: JwtPayload
      gitService: GitService
    }
  }
}

export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  const token = req.cookies?.token
  if (!token) throw new UnauthorizedError()

  let payload: JwtPayload
  try {
    payload = verifyJwt(token)
  } catch {
    throw new UnauthorizedError('Invalid or expired session')
  }

  const rawToken = decrypt(payload.accessToken)
  const repoConfig = payload.repoConfig as RepoConfig | undefined

  let gitService: GitService
  if (payload.provider === 'github') {
    gitService = new GitHubService(rawToken, repoConfig)
  } else if (payload.provider === 'gitlab') {
    gitService = new GitLabService(rawToken, repoConfig)
  } else {
    throw new UnauthorizedError('Unknown provider')
  }

  req.user = payload
  req.gitService = gitService
  next()
}

export function requireRepo(req: Request, _res: Response, next: NextFunction): void {
  if (!req.user.repoConfig) {
    throw new UnauthorizedError('No repository configured. Please complete setup.')
  }
  next()
}
