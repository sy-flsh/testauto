import {
  qualityActions,
  users,
} from '../../data/mockData'
import type { Defect } from '../defects/types'
import type { Project } from '../projects/types'
import type { TestCase } from '../test-cases/types'
import type { TestRun, TestRunResult } from '../test-runs/types'

export function getCommandCenterData(
  workspaceId: string,
  testCases: TestCase[],
  projects: Project[],
  testRuns: TestRun[],
  testRunResults: TestRunResult[],
  defects: Defect[],
  projectId?: string,
) {
  const scopedProjectIds = projects
    .filter((project) => project.workspaceId === workspaceId)
    .map((project) => project.id)
  const projectIds = projectId ? [projectId] : scopedProjectIds
  const scopedRunIds = testRuns
    .filter((run) => projectIds.includes(run.projectId))
    .map((run) => run.id)

  const actions = qualityActions
    .filter((action) => projectIds.includes(action.projectId))
    .sort((a, b) => {
      const aDue = a.dueAt ?? a.createdAt
      const bDue = b.dueAt ?? b.createdAt
      return aDue.localeCompare(bDue)
    })

  const activeActions = actions.filter((action) => action.status !== 'done')
  const failedOrBlockedResults = testRunResults
    .filter(
      (result) =>
        scopedRunIds.includes(result.testRunId) &&
        (result.result === 'failed' || result.result === 'blocked'),
    )
    .map((result) => {
      const run = testRuns.find((item) => item.id === result.testRunId)
      const testCase = testCases.find((item) => item.id === result.testCaseId)
      return { result, run, testCase }
    })

  const retestDefects = defects.filter(
    (defect) =>
      projectIds.includes(defect.projectId) &&
      (defect.retestStatus === 'ready' || defect.retestStatus === 'failed'),
  )

  const releaseRisks = defects
    .filter((defect) => projectIds.includes(defect.projectId) && defect.releaseBlocking)
    .map((defect) => ({
      defect,
      linkedCases: testCases.filter((testCase) =>
        defect.linkedTestCaseIds.includes(testCase.id),
      ),
    }))

  const actionSummaryByUser = users.map((user) => {
    const assigned = activeActions.filter((action) => action.assignee === user.id)
    return {
      user,
      total: assigned.length,
      critical: assigned.filter((action) => action.priority === 'critical').length,
      high: assigned.filter((action) => action.priority === 'high').length,
      inProgress: assigned.filter((action) => action.status === 'in_progress').length,
    }
  })

  return {
    actions,
    activeActions,
    failedOrBlockedResults,
    retestDefects,
    releaseRisks,
    actionSummaryByUser,
    counts: {
      openActions: activeActions.length,
      needsTriage: activeActions.filter((action) => action.type === 'triage').length,
      blocked: failedOrBlockedResults.filter((item) => item.result.result === 'blocked')
        .length,
      releaseBlocking: releaseRisks.length,
    },
  }
}
