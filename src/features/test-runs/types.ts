export type TestRunStatus = 'planned' | 'in_progress' | 'completed'
export type TestResultStatus =
  | 'untested'
  | 'passed'
  | 'failed'
  | 'blocked'
  | 'skipped'
export type TriageStatus =
  | 'none'
  | 'needs_triage'
  | 'bug_confirmed'
  | 'env_issue'
  | 'retest_needed'

export type TestRun = {
  id: string
  workspaceId: string
  projectId: string
  name: string
  description?: string
  status: TestRunStatus
  startedAt?: string
  completedAt?: string
  createdBy: string
  createdAt?: string
  updatedAt?: string
}

export type TestRunResult = {
  id: string
  testRunId: string
  testCaseId: string
  result: TestResultStatus
  executedBy?: string
  executedAt?: string
  note?: string
  triageStatus?: TriageStatus
  blockedReason?: string
  defectIds: string[]
  createdAt?: string
  updatedAt?: string
}
