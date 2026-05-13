import type { Priority } from '../../types/common'

export type TestCaseStatus = 'draft' | 'ready' | 'deprecated'

export type TestStep = {
  id: string
  order: number
  action: string
  expectedResult: string
}

export type TestCase = {
  id: string
  workspaceId: string
  projectId: string
  source?: 'api' | 'local'
  title: string
  description?: string
  preconditions?: string
  priority: Priority
  status: TestCaseStatus
  tags: string[]
  steps: TestStep[]
  createdBy: string
  createdAt?: string
  updatedAt: string
}

export type TestCaseFilter = {
  query: string
  status?: TestCaseStatus
  priority?: Priority
  tags: string[]
}
