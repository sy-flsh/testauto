import { requestJson } from '../../../lib/api/http'
import type { ApiResponse, DefectApiMutationPayload, DefectApiRecord } from './types'
import { mapDefectFromApi, mapDefectToMutationPayload, mapDefectToUpdatePayload } from './mappers'
import type { Defect } from '../types'

export async function listProjectDefects(projectId: string): Promise<Defect[]> {
  const response = await requestJson<ApiResponse<DefectApiRecord[]>>(
    `/projects/${encodeURIComponent(projectId)}/defects`,
  )
  return (response.data ?? []).map(mapDefectFromApi)
}

export async function getDefect(defectId: string): Promise<Defect> {
  const response = await requestJson<ApiResponse<DefectApiRecord>>(
    `/defects/${encodeURIComponent(defectId)}`,
  )
  return mapDefectFromApi(response.data)
}

export async function createDefect(
  projectId: string,
  payload: DefectApiMutationPayload,
): Promise<Defect> {
  const response = await requestJson<ApiResponse<DefectApiRecord>>(
    `/projects/${encodeURIComponent(projectId)}/defects`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  )
  return mapDefectFromApi(response.data)
}

export async function updateDefect(
  defectId: string,
  payload: Partial<DefectApiMutationPayload>,
): Promise<Defect> {
  const response = await requestJson<ApiResponse<DefectApiRecord>>(
    `/defects/${encodeURIComponent(defectId)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
  )
  return mapDefectFromApi(response.data)
}

export async function deleteDefect(defectId: string): Promise<void> {
  await requestJson<ApiResponse<DefectApiRecord>>(
    `/defects/${encodeURIComponent(defectId)}`,
    {
      method: 'DELETE',
    },
  )
}

export function toDefectMutationPayload(defect: Defect): DefectApiMutationPayload {
  return mapDefectToMutationPayload(defect)
}

export function toDefectUpdatePayload(defect: Defect): DefectApiMutationPayload {
  return mapDefectToUpdatePayload(defect)
}
