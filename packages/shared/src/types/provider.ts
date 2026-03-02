export type GitProvider = 'github' | 'gitlab'

export interface RepoConfig {
  owner: string
  repo: string
  branch: string
}

export interface JwtPayload {
  userId: string
  provider: GitProvider
  accessToken: string
  username: string
  avatarUrl?: string
  repoConfig?: RepoConfig
}

export interface UserInfo {
  userId: string
  provider: GitProvider
  username: string
  avatarUrl?: string
  repoConfig?: RepoConfig
}

export interface Repo {
  id: string | number
  name: string
  fullName: string
  private: boolean
  defaultBranch: string
  description?: string
}
