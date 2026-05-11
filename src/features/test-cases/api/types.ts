import type { Priority } from '../../../types/common'
import type { TestCaseStatus } from '../types'

export type ApiResponse<T> = {
  data: T
}

export type TestCaseApiStep = {
  id: string
  order: number
  action: string
  expectedResult: string
}

export type TestCaseApiRecord = {
  id: string
  workspaceId: string
  projectId: string
  title: string
  description?: string | null
  preconditions?: string | null
  priority: Priority
  status: TestCaseStatus
  tags: string[]
  author?: string | null
  createdAt: string
  updatedAt: string
  steps: TestCaseApiStep[]
}

export type TestCaseApiStepInput = {
  order?: number
  action: string
  expectedResult: string
}

export type TestCaseApiMutationPayload = {
  title: string
  description?: string
  preconditions?: string
  priority?: Priority
  status?: TestCaseStatus
  tags?: string[]
  author?: string
  steps: TestCaseApiStepInput[]
}
