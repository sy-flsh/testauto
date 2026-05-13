import { requestJson } from '../../../lib/api/http'
import type { ApiResponse, TestRunApiMutationPayload, TestRunApiRecord } from './types'

export async function listProjectTestRuns(projectId: string): Promise<TestRunApiRecord[]> {
  const response = await requestJson<ApiResponse<TestRunApiRecord[]>>(
    `/projects/${encodeURIComponent(projectId)}/test-runs`,
  )
  return response.data ?? []
}

export async function getTestRun(testRunId: string): Promise<TestRunApiRecord> {
  const response = await requestJson<ApiResponse<TestRunApiRecord>>(
    `/test-runs/${encodeURIComponent(testRunId)}`,
  )
  return response.data
}

export async function createTestRun(
  projectId: string,
  payload: TestRunApiMutationPayload,
): Promise<TestRunApiRecord> {
  const response = await requestJson<ApiResponse<TestRunApiRecord>>(
    `/projects/${encodeURIComponent(projectId)}/test-runs`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  )
  return response.data
}

export async function updateTestRun(
  testRunId: string,
  payload: Partial<TestRunApiMutationPayload>,
): Promise<TestRunApiRecord> {
  const response = await requestJson<ApiResponse<TestRunApiRecord>>(
    `/test-runs/${encodeURIComponent(testRunId)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
  )
  return response.data
}

export async function deleteTestRun(testRunId: string): Promise<void> {
  await requestJson<ApiResponse<TestRunApiRecord>>(
    `/test-runs/${encodeURIComponent(testRunId)}`,
    {
      method: 'DELETE',
    },
  )
}
