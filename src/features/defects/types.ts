import type { Priority } from '../../types/common'

export type DefectStatus = 'open' | 'in_progress' | 'resolved' | 'closed'
export type Severity = 'minor' | 'major' | 'critical' | 'blocker'
export type RetestStatus = 'not_ready' | 'ready' | 'passed' | 'failed'

export type Defect = {
  id: string
  workspaceId: string
  projectId: string
  title: string
  description?: string
  status: DefectStatus
  severity: Severity
  priority: Priority
  linkedTestCaseIds: string[]
  linkedRunResultIds: string[]
  assignee?: string
  releaseBlocking: boolean
  retestStatus: RetestStatus
  createdAt: string
  updatedAt?: string
  source?: 'api' | 'local'
}

export type DefectFilter = {
  query: string
  status?: DefectStatus
  severity?: Severity
}
