export interface GitFile {
  path: string
  sha: string
}

export interface GitFileContent extends GitFile {
  content: string
}

export interface CreateFilePayload {
  path: string
  content: string
  message: string
}

export interface UpdateFilePayload {
  path: string
  content: string
  sha: string
  message: string
}

export interface GitService {
  listFiles(dirPath: string): Promise<GitFile[]>
  getFile(filePath: string): Promise<GitFileContent>
  createFile(payload: CreateFilePayload): Promise<void>
  updateFile(payload: UpdateFilePayload): Promise<void>
  deleteFile(path: string, sha: string, message: string): Promise<void>
}
