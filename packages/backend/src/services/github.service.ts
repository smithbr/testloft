import { Octokit } from '@octokit/rest'
import { RepoConfig } from '@testloft/shared'
import { GitService, GitFile, GitFileContent, CreateFilePayload, UpdateFilePayload } from './git.service'
import { NotFoundError } from '../middleware/errorHandler'

export class GitHubService implements GitService {
  private octokit: Octokit
  private owner: string
  private repo: string
  private branch: string

  constructor(accessToken: string, repoConfig?: RepoConfig) {
    this.octokit = new Octokit({ auth: accessToken })
    this.owner = repoConfig?.owner ?? ''
    this.repo = repoConfig?.repo ?? ''
    this.branch = repoConfig?.branch ?? 'main'
  }

  async listFiles(dirPath: string): Promise<GitFile[]> {
    try {
      const { data } = await this.octokit.repos.getContent({
        owner: this.owner,
        repo: this.repo,
        path: dirPath,
        ref: this.branch,
      })

      if (!Array.isArray(data)) return []

      return data
        .filter((item) => item.type === 'file' || item.type === 'dir')
        .map((item) => ({ path: item.path, sha: item.sha }))
    } catch (err: unknown) {
      if ((err as { status?: number }).status === 404) return []
      throw err
    }
  }

  async getFile(filePath: string): Promise<GitFileContent> {
    try {
      const { data } = await this.octokit.repos.getContent({
        owner: this.owner,
        repo: this.repo,
        path: filePath,
        ref: this.branch,
      })

      if (Array.isArray(data) || data.type !== 'file') {
        throw new NotFoundError(`${filePath} is not a file`)
      }

      const content = Buffer.from(data.content, 'base64').toString('utf8')
      return { path: data.path, sha: data.sha, content }
    } catch (err: unknown) {
      if ((err as { status?: number }).status === 404) throw new NotFoundError(filePath)
      throw err
    }
  }

  async createFile(payload: CreateFilePayload): Promise<void> {
    await this.octokit.repos.createOrUpdateFileContents({
      owner: this.owner,
      repo: this.repo,
      path: payload.path,
      message: payload.message,
      content: Buffer.from(payload.content, 'utf8').toString('base64'),
      branch: this.branch,
    })
  }

  async updateFile(payload: UpdateFilePayload): Promise<void> {
    await this.octokit.repos.createOrUpdateFileContents({
      owner: this.owner,
      repo: this.repo,
      path: payload.path,
      message: payload.message,
      content: Buffer.from(payload.content, 'utf8').toString('base64'),
      sha: payload.sha,
      branch: this.branch,
    })
  }

  async deleteFile(path: string, sha: string, message: string): Promise<void> {
    await this.octokit.repos.deleteFile({
      owner: this.owner,
      repo: this.repo,
      path,
      message,
      sha,
      branch: this.branch,
    })
  }

  async listRepos(): Promise<{ id: number; name: string; full_name: string; private: boolean; default_branch: string; description: string | null }[]> {
    const { data } = await this.octokit.repos.listForAuthenticatedUser({
      per_page: 100,
      sort: 'updated',
    })
    return data.map((r) => ({
      id: r.id,
      name: r.name,
      full_name: r.full_name,
      private: r.private,
      default_branch: r.default_branch,
      description: r.description ?? null,
    }))
  }
}
