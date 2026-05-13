import type { TestCase } from '../../test-cases/types'
import { normalizeSteps, normalizeTagList } from '../../test-cases/utils'
import type { TestRun, TestRunResult } from '../types'
import type { TestRunApiRecord, TestRunResultApiRecord } from './types'

export function mapTestRunResultFromApi(apiResult: TestRunResultApiRecord): TestRunResult {
  return {
    id: apiResult.id,
    testRunId: apiResult.testRunId,
    testCaseId: apiResult.testCaseId,
    result: apiResult.status,
    executedBy: apiResult.executedBy ?? undefined,
    executedAt: apiResult.executedAt ?? undefined,
    note: apiResult.note ?? undefined,
    triageStatus: apiResult.triageStatus ?? undefined,
    blockedReason: apiResult.blockedReason ?? undefined,
    defectIds: apiResult.defects?.map((defect) => defect.id) ?? [],
  }
}

export function mapTestRunFromApi(apiRun: TestRunApiRecord): TestRun {
  return {
    id: apiRun.id,
    workspaceId: apiRun.workspaceId,
    projectId: apiRun.projectId,
    name: apiRun.name,
    description: apiRun.description ?? undefined,
    status: apiRun.status,
    startedAt: apiRun.startedAt ?? undefined,
    completedAt: apiRun.completedAt ?? undefined,
    createdBy: apiRun.createdBy ?? 'u-1',
  }
}

export function mapTestRunGraphFromApi(apiRun: TestRunApiRecord): {
  testRun: TestRun
  testRunResults: TestRunResult[]
} {
  return {
    testRun: mapTestRunFromApi(apiRun),
    testRunResults: apiRun.results.map(mapTestRunResultFromApi),
  }
}

export function mapTestCaseFromRunResultApi(apiResult: TestRunResultApiRecord): TestCase {
  return {
    id: apiResult.testCase.id,
    workspaceId: apiResult.testCase.workspaceId,
    projectId: apiResult.testCase.projectId,
    title: apiResult.testCase.title,
    description: apiResult.testCase.description ?? undefined,
    preconditions: apiResult.testCase.preconditions ?? undefined,
    priority: apiResult.testCase.priority,
    status: apiResult.testCase.status,
    tags: normalizeTagList(apiResult.testCase.tags ?? []),
    steps: normalizeSteps(apiResult.testCase.steps),
    createdBy: apiResult.testCase.author ?? 'u-1',
    createdAt: apiResult.testCase.createdAt,
    updatedAt: apiResult.testCase.updatedAt,
  }
}
