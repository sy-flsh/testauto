import type { Priority } from '../../types/common'

export type QualityActionType =
  | 'triage'
  | 'retest'
  | 'investigate'
  | 'review_case'
  | 'unblock'

export type QualityActionStatus = 'open' | 'in_progress' | 'done' | 'snoozed'

export type QualityAction = {
  id: string
  workspaceId: string
  projectId: string
  type: QualityActionType
  title: string
  description?: string
  status: QualityActionStatus
  priority: Priority
  assignee?: string
  sourceType: 'test_case' | 'test_run_result' | 'defect'
  sourceId: string
  dueAt?: string
  createdAt: string
}
