import type { Defect } from '../defects/types'
import type { Project } from '../projects/types'
import type { TestCase } from '../test-cases/types'
import type { TestRun, TestRunResult } from '../test-runs/types'

export function getWorkspaceMetrics(
  workspaceId: string,
  testCases: TestCase[],
  projects: Project[],
  testRuns: TestRun[],
  testRunResults: TestRunResult[],
  defects: Defect[],
  projectId?: string,
) {
  const scopedProjects = projects.filter((project) => project.workspaceId === workspaceId)
  const scopedProjectIds = projectId ? [projectId] : scopedProjects.map((project) => project.id)
  const scopedCases = testCases.filter((item) => scopedProjectIds.includes(item.projectId))
  const scopedRuns = testRuns.filter((item) => scopedProjectIds.includes(item.projectId))
  const scopedDefects = defects.filter((item) => scopedProjectIds.includes(item.projectId))
  const scopedRunIds = scopedRuns.map((run) => run.id)
  const scopedResults = testRunResults.filter((result) => scopedRunIds.includes(result.testRunId))

  return {
    projects: scopedProjects.length,
    testCases: scopedCases.length,
    testRuns: scopedRuns.length,
    defects: scopedDefects.length,
    passRate: scopedResults.length
      ? Math.round(
          (scopedResults.filter((result) => result.result === 'passed').length /
            scopedResults.length) *
            100,
        )
      : 0,
    resultsByStatus: ['passed', 'failed', 'blocked', 'skipped', 'untested'].map((status) => ({
      name: status,
      value: scopedResults.filter((result) => result.result === status).length,
    })),
    defectsByStatus: ['open', 'in_progress', 'resolved', 'closed'].map((status) => ({
      name: status,
      value: scopedDefects.filter((defect) => defect.status === status).length,
    })),
  }
}
