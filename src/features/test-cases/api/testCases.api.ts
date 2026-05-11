import { requestJson } from '../../../lib/api/http'
import { mapTestCaseFromApi, mapTestCaseToMutationPayload } from './mappers'
import type { ApiResponse, TestCaseApiMutationPayload, TestCaseApiRecord } from './types'
import type { TestCase } from '../types'

export async function listProjectTestCases(projectId: string): Promise<TestCase[]> {
  const response = await requestJson<ApiResponse<TestCaseApiRecord[]>>(
    `/projects/${encodeURIComponent(projectId)}/test-cases`,
  )
  return (response.data ?? []).map(mapTestCaseFromApi)
}

export async function getTestCase(testCaseId: string): Promise<TestCase> {
  const response = await requestJson<ApiResponse<TestCaseApiRecord>>(
    `/test-cases/${encodeURIComponent(testCaseId)}`,
  )
  return mapTestCaseFromApi(response.data)
}

export async function createTestCase(
  projectId: string,
  testCase: TestCase,
): Promise<TestCase> {
  const payload: TestCaseApiMutationPayload = mapTestCaseToMutationPayload(testCase)
  const response = await requestJson<ApiResponse<TestCaseApiRecord>>(
    `/projects/${encodeURIComponent(projectId)}/test-cases`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  )
  return mapTestCaseFromApi(response.data)
}

export async function updateTestCase(
  testCaseId: string,
  testCase: TestCase,
): Promise<TestCase> {
  const payload: TestCaseApiMutationPayload = mapTestCaseToMutationPayload(testCase)
  const response = await requestJson<ApiResponse<TestCaseApiRecord>>(
    `/test-cases/${encodeURIComponent(testCaseId)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
  )
  return mapTestCaseFromApi(response.data)
}

export async function deleteTestCase(testCaseId: string): Promise<void> {
  await requestJson<ApiResponse<TestCaseApiRecord>>(
    `/test-cases/${encodeURIComponent(testCaseId)}`,
    {
      method: 'DELETE',
    },
  )
}
