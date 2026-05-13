import type { TestCaseApiRecord } from '../../test-cases/api/types'
import type { TestResultStatus, TestRunStatus, TriageStatus } from '../types'

export type ApiResponse<T> = {
  data: T
}

export type TestRunApiRecord = {
  id: string
  workspaceId: string
  projectId: string
  name: string
  description?: string | null
  status: TestRunStatus
  startedAt?: string | null
  completedAt?: string | null
  createdBy?: string | null
  createdAt: string
  updatedAt: string
  results: TestRunResultApiRecord[]
}

export type TestRunApiMutationPayload = {
  name: string
  description?: string
  status?: TestRunStatus
  startedAt?: string | null
  completedAt?: string | null
  createdBy?: string
  testCaseIds?: string[]
}

export type TestRunResultApiRecord = {
  id: string
  testRunId: string
  testCaseId: string
  status: TestResultStatus
  executedBy?: string | null
  executedAt?: string | null
  note?: string | null
  triageStatus?: TriageStatus | null
  blockedReason?: string | null
  createdAt: string
  updatedAt: string
  testCase: TestCaseApiRecord
  defects?: Array<{ id: string }>
}

export type TestRunResultApiMutationPayload = {
  testCaseId?: string
  status?: TestResultStatus
  executedBy?: string | null
  executedAt?: string | null
  note?: string | null
  triageStatus?: TriageStatus | null
  blockedReason?: string | null
}

export type TestRunResultBulkUpdateApiPayload = {
  resultIds: string[]
  status?: TestResultStatus
  executedBy?: string | null
  executedAt?: string | null
  note?: string | null
  triageStatus?: TriageStatus | null
  blockedReason?: string | null
}

export type TestRunResultBulkDeleteApiPayload = {
  resultIds: string[]
}

export type TestRunBulkAddCasesApiPayload = {
  testCaseIds: string[]
}
