import axios, { AxiosInstance } from 'axios'
import { RepoConfig } from '@testloft/shared'
import { GitService, GitFile, GitFileContent, CreateFilePayload, UpdateFilePayload } from './git.service'
import { NotFoundError } from '../middleware/errorHandler'

interface GitLabProject {
  id: number
  name: string
  path_with_namespace: string
  visibility: string
  default_branch: string | null
  description: string | null
}

export class GitLabService implements GitService {
  private client: AxiosInstance
  private projectId: string
  private branch: string

  constructor(accessToken: string, repoConfig?: RepoConfig) {
    this.client = axios.create({
      baseURL: 'https://gitlab.com/api/v4',
      headers: { Authorization: `Bearer ${accessToken}` },
    })
    // GitLab uses "namespace/project" as projectId
    this.projectId = repoConfig ? encodeURIComponent(`${repoConfig.owner}/${repoConfig.repo}`) : ''
    this.branch = repoConfig?.branch ?? 'main'
  }

  async listFiles(dirPath: string): Promise<GitFile[]> {
    try {
      const { data } = await this.client.get<{ id: string; path: string; type: string }[]>(
        `/projects/${this.projectId}/repository/tree`,
        { params: { path: dirPath, ref: this.branch, per_page: 100 } },
      )
      return data.map((item) => ({ path: item.path, sha: item.id }))
    } catch (err: unknown) {
      if ((err as { response?: { status?: number } }).response?.status === 404) return []
      throw err
    }
  }

  async getFile(filePath: string): Promise<GitFileContent> {
    try {
      const encodedPath = encodeURIComponent(filePath)
      const { data } = await this.client.get<{ file_path: string; blob_id: string; content: string }>(
        `/projects/${this.projectId}/repository/files/${encodedPath}`,
        { params: { ref: this.branch } },
      )
      const content = Buffer.from(data.content, 'base64').toString('utf8')
      return { path: data.file_path, sha: data.blob_id, content }
    } catch (err: unknown) {
      if ((err as { response?: { status?: number } }).response?.status === 404) {
        throw new NotFoundError(filePath)
      }
      throw err
    }
  }

  async createFile(payload: CreateFilePayload): Promise<void> {
    const encodedPath = encodeURIComponent(payload.path)
    await this.client.post(`/projects/${this.projectId}/repository/files/${encodedPath}`, {
      branch: this.branch,
      content: payload.content,
      commit_message: payload.message,
    })
  }

  async updateFile(payload: UpdateFilePayload): Promise<void> {
    const encodedPath = encodeURIComponent(payload.path)
    await this.client.put(`/projects/${this.projectId}/repository/files/${encodedPath}`, {
      branch: this.branch,
      content: payload.content,
      commit_message: payload.message,
    })
  }

  async deleteFile(path: string, _sha: string, message: string): Promise<void> {
    const encodedPath = encodeURIComponent(path)
    await this.client.delete(`/projects/${this.projectId}/repository/files/${encodedPath}`, {
      data: { branch: this.branch, commit_message: message },
    })
  }

  async listRepos(): Promise<GitLabProject[]> {
    const baseParams = {
      per_page: 100,
      order_by: 'last_activity_at',
      archived: false,
      simple: true,
    }

    const [ownedRes, memberRes] = await Promise.all([
      this.client.get<GitLabProject[]>('/projects', {
        params: { ...baseParams, owned: true },
      }),
      this.client.get<GitLabProject[]>('/projects', {
        params: { ...baseParams, membership: true },
      }),
    ])

    const projectById = new Map<number, GitLabProject>()
    for (const project of [...ownedRes.data, ...memberRes.data]) {
      projectById.set(project.id, project)
    }

    return Array.from(projectById.values())
  }
}
