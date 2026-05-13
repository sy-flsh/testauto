import type { TestCase } from '../types'
import { normalizeSteps, normalizeTagList } from '../utils'
import type { TestCaseApiMutationPayload, TestCaseApiRecord } from './types'

export function mapTestCaseFromApi(apiTestCase: TestCaseApiRecord): TestCase {
  return {
    id: apiTestCase.id,
    workspaceId: apiTestCase.workspaceId,
    projectId: apiTestCase.projectId,
    source: 'api',
    title: apiTestCase.title,
    description: apiTestCase.description ?? undefined,
    preconditions: apiTestCase.preconditions ?? undefined,
    priority: apiTestCase.priority,
    status: apiTestCase.status,
    tags: normalizeTagList(apiTestCase.tags ?? []),
    steps: normalizeSteps(apiTestCase.steps),
    createdBy: apiTestCase.author ?? 'u-1',
    createdAt: apiTestCase.createdAt,
    updatedAt: apiTestCase.updatedAt,
  }
}

function normalizeText(value?: string | null) {
  const next = value?.trim()
  return next ? next : undefined
}

export function mapTestCaseToMutationPayload(testCase: TestCase): TestCaseApiMutationPayload {
  return {
    title: testCase.title.trim(),
    description: normalizeText(testCase.description),
    preconditions: normalizeText(testCase.preconditions),
    priority: testCase.priority,
    status: testCase.status,
    tags: normalizeTagList(testCase.tags),
    author: testCase.createdBy,
    steps: normalizeSteps(testCase.steps).map((step) => ({
      order: step.order,
      action: step.action,
      expectedResult: step.expectedResult,
    })),
  }
}
