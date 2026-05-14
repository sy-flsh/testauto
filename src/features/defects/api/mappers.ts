import type { Defect } from '../types'
import type { DefectApiMutationPayload, DefectApiRecord } from './types'

function mapSeverityFromApi(severity: DefectApiRecord['severity']): Defect['severity'] {
  if (severity === 'low') return 'minor'
  if (severity === 'medium') return 'major'
  if (severity === 'high') return 'critical'
  return 'critical'
}

function mapSeverityToApi(severity: Defect['severity']): DefectApiMutationPayload['severity'] {
  if (severity === 'minor') return 'low'
  if (severity === 'major') return 'medium'
  if (severity === 'critical') return 'high'
  return 'critical'
}

function toLinkedIds(
  ids?: Array<{ id: string }> | string[],
): string[] {
  if (!ids) return []
  if (ids.length && typeof ids[0] === 'string') return [...new Set(ids.filter(Boolean) as string[])]
  return [...new Set((ids as Array<{ id: string }>).map((item) => item.id).filter(Boolean))]
}

export function mapDefectFromApi(apiDefect: DefectApiRecord): Defect {
  return {
    id: apiDefect.id,
    workspaceId: apiDefect.workspaceId,
    projectId: apiDefect.projectId,
    source: 'api',
    title: apiDefect.title,
    description: apiDefect.description ?? undefined,
    status: apiDefect.status,
    severity: mapSeverityFromApi(apiDefect.severity),
    priority: apiDefect.priority,
    linkedTestCaseIds: toLinkedIds(apiDefect.testCases ?? apiDefect.testCaseIds ?? []),
    linkedRunResultIds: toLinkedIds(apiDefect.runResults ?? apiDefect.runResultIds ?? []),
    assignee: apiDefect.assignee ?? undefined,
    releaseBlocking: apiDefect.releaseBlocking,
    retestStatus: apiDefect.retestStatus,
    createdAt: apiDefect.createdAt,
    updatedAt: apiDefect.updatedAt,
  }
}

export function mapDefectToMutationPayload(defect: Defect): DefectApiMutationPayload {
  const severity = mapSeverityToApi(defect.severity)
  return {
    title: defect.title.trim(),
    description: defect.description?.trim() ?? '',
    status: defect.status,
    severity: severity ?? 'medium',
    priority: defect.priority,
    assignee: defect.assignee?.trim() ?? '',
    releaseBlocking: defect.releaseBlocking,
    retestStatus: defect.retestStatus,
    testCaseIds: [...new Set(defect.linkedTestCaseIds.filter(Boolean))],
    runResultIds: [...new Set(defect.linkedRunResultIds.filter(Boolean))],
  }
}

export function mapDefectToUpdatePayload(defect: Defect): DefectApiMutationPayload {
  const payload = mapDefectToMutationPayload(defect)
  return {
    title: payload.title,
    description: payload.description,
    status: payload.status,
    severity: payload.severity,
    priority: payload.priority,
    assignee: payload.assignee,
    releaseBlocking: payload.releaseBlocking,
    retestStatus: payload.retestStatus,
    testCaseIds: payload.testCaseIds,
  }
}
