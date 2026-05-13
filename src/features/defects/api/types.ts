import type { Priority } from '../../../types/common'
import type { DefectStatus, RetestStatus, Severity } from '../types'

export type ApiResponse<T> = {
  data: T
}

export type DefectApiRecord = {
  id: string
  workspaceId: string
  projectId: string
  title: string
  description?: string | null
  status: DefectStatus
  severity: Severity | 'low' | 'medium' | 'high' | 'critical'
  priority: Priority
  assignee?: string | null
  releaseBlocking: boolean
  retestStatus: RetestStatus
  createdAt: string
  updatedAt: string
  testCases?: Array<{ id: string }>
  runResults?: Array<{ id: string }>
  testCaseIds?: string[]
  runResultIds?: string[]
}

export type DefectApiMutationPayload = {
  title: string
  description?: string
  status?: DefectStatus
  severity?: 'low' | 'medium' | 'high' | 'critical'
  priority?: Priority
  assignee?: string
  releaseBlocking?: boolean
  retestStatus?: RetestStatus
  testCaseIds?: string[]
  runResultIds?: string[]
}
