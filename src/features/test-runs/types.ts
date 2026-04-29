export type TestRunStatus = 'planned' | 'in_progress' | 'completed'
export type TestResultStatus = 'untested' | 'passed' | 'failed' | 'blocked'

export type TestRun = {
  id: string
  workspaceId: string
  projectId: string
  name: string
  status: TestRunStatus
  startedAt?: string
  completedAt?: string
  createdBy: string
}

export type TestRunResult = {
  id: string
  testRunId: string
  testCaseId: string
  result: TestResultStatus
  executedBy?: string
  executedAt?: string
  note?: string
  defectIds: string[]
}
