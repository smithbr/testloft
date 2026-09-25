import crypto from 'crypto'
import { Router, Request, Response } from 'express'
import axios from 'axios'
import { signJwt, verifyJwt } from '../utils/jwt'
import { encrypt } from '../utils/crypto'
import { requireAuth } from '../middleware/auth'
import { BadRequestError, UnauthorizedError } from '../middleware/errorHandler'
import { JwtPayload, RepoConfig } from '@testloft/shared'

const STATE_COOKIE_OPTS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  maxAge: 10 * 60 * 1000, // 10 minutes
}

const router = Router()

const COOKIE_OPTS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
}

function setAuthCookie(res: Response, payload: JwtPayload): void {
  const token = signJwt(payload)
  res.cookie('token', token, COOKIE_OPTS)
}

// ─── GitHub OAuth ─────────────────────────────────────────────────────────────

router.get('/github', (_req, res) => {
  const clientId = process.env.GITHUB_CLIENT_ID
  if (!clientId) throw new Error('GITHUB_CLIENT_ID not set')
  const state = crypto.randomBytes(32).toString('hex')
  res.cookie('oauth_state', state, STATE_COOKIE_OPTS)
  const params = new URLSearchParams({
    client_id: clientId,
    scope: 'repo read:user',
    redirect_uri: `${process.env.BACKEND_URL}/auth/github/callback`,
    state,
  })
  res.redirect(`https://github.com/login/oauth/authorize?${params}`)
})

router.get('/github/callback', async (req: Request, res: Response) => {
  const { code, state } = req.query as { code: string; state: string }
  const storedState = req.cookies?.oauth_state
  res.clearCookie('oauth_state', STATE_COOKIE_OPTS)
  if (!storedState || !state || state !== storedState) {
    throw new BadRequestError('Invalid OAuth state')
  }
  if (!code) throw new BadRequestError('Missing OAuth code')

  const tokenRes = await axios.post<{ access_token: string }>(
    'https://github.com/login/oauth/access_token',
    {
      client_id: process.env.GITHUB_CLIENT_ID,
      client_secret: process.env.GITHUB_CLIENT_SECRET,
      code,
    },
    { headers: { Accept: 'application/json' } },
  )

  const accessToken = tokenRes.data.access_token
  if (!accessToken) throw new UnauthorizedError('GitHub OAuth failed')

  const userRes = await axios.get<{ id: number; login: string; avatar_url: string }>(
    'https://api.github.com/user',
    { headers: { Authorization: `Bearer ${accessToken}` } },
  )

  const payload: JwtPayload = {
    userId: String(userRes.data.id),
    provider: 'github',
    username: userRes.data.login,
    avatarUrl: userRes.data.avatar_url,
    accessToken: encrypt(accessToken),
  }

  setAuthCookie(res, payload)
  res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}/setup`)
})

// ─── GitLab OAuth ─────────────────────────────────────────────────────────────

router.get('/gitlab', (_req, res) => {
  const clientId = process.env.GITLAB_CLIENT_ID
  if (!clientId) throw new Error('GITLAB_CLIENT_ID not set')
  const state = crypto.randomBytes(32).toString('hex')
  res.cookie('oauth_state', state, STATE_COOKIE_OPTS)
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: `${process.env.BACKEND_URL}/auth/gitlab/callback`,
    response_type: 'code',
    scope: 'api read_user',
    state,
  })
  res.redirect(`https://gitlab.com/oauth/authorize?${params}`)
})

router.get('/gitlab/callback', async (req: Request, res: Response) => {
  const { code, state } = req.query as { code: string; state: string }
  const storedState = req.cookies?.oauth_state
  res.clearCookie('oauth_state', STATE_COOKIE_OPTS)
  if (!storedState || !state || state !== storedState) {
    throw new BadRequestError('Invalid OAuth state')
  }
  if (!code) throw new BadRequestError('Missing OAuth code')

  const tokenRes = await axios.post<{ access_token: string }>(
    'https://gitlab.com/oauth/token',
    {
      client_id: process.env.GITLAB_CLIENT_ID,
      client_secret: process.env.GITLAB_CLIENT_SECRET,
      code,
      grant_type: 'authorization_code',
      redirect_uri: `${process.env.BACKEND_URL}/auth/gitlab/callback`,
    },
  )

  const accessToken = tokenRes.data.access_token
  if (!accessToken) throw new UnauthorizedError('GitLab OAuth failed')

  const userRes = await axios.get<{ id: number; username: string; avatar_url: string }>(
    'https://gitlab.com/api/v4/user',
    { headers: { Authorization: `Bearer ${accessToken}` } },
  )

  const payload: JwtPayload = {
    userId: String(userRes.data.id),
    provider: 'gitlab',
    username: userRes.data.username,
    avatarUrl: userRes.data.avatar_url,
    accessToken: encrypt(accessToken),
  }

  setAuthCookie(res, payload)
  res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}/setup`)
})

// ─── Me / Logout / Repo ───────────────────────────────────────────────────────

router.get('/me', requireAuth, (req: Request, res: Response) => {
  const { userId, provider, username, avatarUrl, repoConfig } = req.user
  res.json({ userId, provider, username, avatarUrl, repoConfig })
})

router.post('/logout', (_req, res) => {
  res.clearCookie('token', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax' })
  res.json({ ok: true })
})

const REPO_FIELD_RE = /^[^\s/\\]{1,100}$/

router.post('/repo', requireAuth, (req: Request, res: Response) => {
  const { owner, repo, branch } = req.body as RepoConfig
  if (!owner || !repo || !branch) {
    throw new BadRequestError('owner, repo, and branch are required')
  }
  if (!REPO_FIELD_RE.test(owner) || !REPO_FIELD_RE.test(repo) || !REPO_FIELD_RE.test(branch)) {
    throw new BadRequestError('Invalid owner, repo, or branch format')
  }

  const payload: JwtPayload = {
    ...req.user,
    accessToken: req.user.accessToken,
    repoConfig: { owner, repo, branch },
  }

  setAuthCookie(res, payload)
  res.json({ ok: true, repoConfig: { owner, repo, branch } })
})

export default router
