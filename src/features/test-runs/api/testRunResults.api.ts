import { requestJson } from '../../../lib/api/http'
import type {
  ApiResponse,
  TestRunBulkAddCasesApiPayload,
  TestRunResultApiMutationPayload,
  TestRunResultApiRecord,
  TestRunResultBulkDeleteApiPayload,
  TestRunResultBulkUpdateApiPayload,
} from './types'

export async function createTestRunResult(
  testRunId: string,
  payload: TestRunResultApiMutationPayload,
): Promise<TestRunResultApiRecord> {
  const response = await requestJson<ApiResponse<TestRunResultApiRecord>>(
    `/test-runs/${encodeURIComponent(testRunId)}/results`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  )
  return response.data
}

export async function bulkAddTestCasesToRun(
  testRunId: string,
  payload: TestRunBulkAddCasesApiPayload,
): Promise<TestRunResultApiRecord[]> {
  const response = await requestJson<ApiResponse<TestRunResultApiRecord[]>>(
    `/test-runs/${encodeURIComponent(testRunId)}/results/bulk`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  )
  return response.data ?? []
}

export async function updateTestRunResult(
  resultId: string,
  payload: TestRunResultApiMutationPayload,
): Promise<TestRunResultApiRecord> {
  const response = await requestJson<ApiResponse<TestRunResultApiRecord>>(
    `/test-run-results/${encodeURIComponent(resultId)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
  )
  return response.data
}

export async function bulkUpdateTestRunResults(
  payload: TestRunResultBulkUpdateApiPayload,
): Promise<TestRunResultApiRecord[]> {
  const response = await requestJson<ApiResponse<TestRunResultApiRecord[]>>(
    '/test-run-results/bulk',
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
  )
  return response.data ?? []
}

export async function deleteTestRunResult(resultId: string): Promise<void> {
  await requestJson<ApiResponse<TestRunResultApiRecord>>(
    `/test-run-results/${encodeURIComponent(resultId)}`,
    {
      method: 'DELETE',
    },
  )
}

export async function bulkDeleteTestRunResults(
  payload: TestRunResultBulkDeleteApiPayload,
): Promise<TestRunResultApiRecord[]> {
  const response = await requestJson<ApiResponse<TestRunResultApiRecord[]>>(
    '/test-run-results/bulk',
    {
      method: 'DELETE',
      body: JSON.stringify(payload),
    },
  )
  return response.data ?? []
}
