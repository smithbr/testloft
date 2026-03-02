export type TestCaseStatus = 'draft' | 'active' | 'deprecated'
export type TestCasePriority = 'critical' | 'high' | 'medium' | 'low'
export type TestCaseType = 'functional' | 'regression' | 'smoke' | 'e2e' | 'unit' | 'performance'
export type AutomationStatus = 'manual' | 'automated' | 'to-be-automated'

export interface TestCase {
  id: string
  title: string
  suite: string
  status: TestCaseStatus
  priority: TestCasePriority
  type: TestCaseType
  tags: string[]
  automationStatus: AutomationStatus
  preconditions?: string
  expectedResult?: string
  body: string
  filePath: string
  sha: string
  createdAt: string
  updatedAt: string
  createdBy: string
}

export interface CreateTestCaseInput {
  title: string
  status: TestCaseStatus
  priority: TestCasePriority
  type: TestCaseType
  tags?: string[]
  automationStatus: AutomationStatus
  preconditions?: string
  expectedResult?: string
  body?: string
  createdBy: string
}

export interface UpdateTestCaseInput {
  title?: string
  status?: TestCaseStatus
  priority?: TestCasePriority
  type?: TestCaseType
  tags?: string[]
  automationStatus?: AutomationStatus
  preconditions?: string
  expectedResult?: string
  body?: string
}

export interface Suite {
  name: string
  slug: string
  testCaseCount: number
}

export interface ApiError {
  message: string
  code?: string
}
