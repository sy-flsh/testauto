import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  defects as mockDefects,
  projects,
  testRunResults,
  testRuns,
  users,
  workspaces,
} from '../data/mockData'
import type { Defect } from '../features/defects/types'
import {
  createDefect as apiCreateDefect,
  deleteDefect as apiDeleteDefect,
  getDefect as apiGetDefect,
  listProjectDefects,
  toDefectMutationPayload,
  toDefectUpdatePayload,
  updateDefect as apiUpdateDefect,
} from '../features/defects/api'
import type { Project } from '../features/projects/types'
import {
  bulkAddTestCasesToRun as apiBulkAddTestCasesToRun,
  bulkDeleteTestRunResults as apiBulkDeleteTestRunResults,
  bulkUpdateTestRunResults as apiBulkUpdateTestRunResults,
  createTestRun as apiCreateTestRun,
  deleteTestRun as apiDeleteTestRun,
  deleteTestRunResult as apiDeleteTestRunResult,
  getTestRun,
  listProjectTestRuns,
  updateTestRun as apiUpdateTestRun,
  createTestRunResult as apiCreateTestRunResult,
  updateTestRunResult as apiUpdateTestRunResult,
} from '../features/test-runs/api'
import { mapTestRunGraphFromApi, mapTestRunResultFromApi } from '../features/test-runs/api/mappers'
import { ApiError } from '../lib/api/http'
import type {
  TestRunApiMutationPayload,
  TestRunResultApiMutationPayload,
  TestRunResultBulkUpdateApiPayload,
} from '../features/test-runs/api/types'
import type { TestRun, TestRunResult, TestRunStatus, TestResultStatus, TriageStatus } from '../features/test-runs/types'
import type { User } from '../types/common'
import type { Workspace } from '../features/workspaces/types'

type TestRunStoreMessageTone = 'warning' | 'error'

type TestRunCreateInput = {
  workspaceId: string
  projectId: string
  name: string
  description?: string
  status?: TestRunStatus
  startedAt?: string | null
  completedAt?: string | null
  createdBy?: string
  testCaseIds?: string[]
}

type TestRunWithResults = TestRun & { results: TestRunResult[] }

type TestRunResultCreateInput = {
  testRunId: string
  testCaseId: string
  status?: TestResultStatus
  result?: TestResultStatus
  executedBy?: string | null
  executedAt?: string | null
  note?: string | null
  triageStatus?: TriageStatus
  blockedReason?: string | null
}

type DataState = {
  users: User[]
  workspaces: Workspace[]
  projects: Project[]
  testRuns: TestRun[]
  testRunResults: TestRunResult[]
  defects: Defect[]
  isLoadingTestRuns: boolean
  hasLoadedTestRuns: boolean
  testRunMessage: string | null
  testRunMessageTone: TestRunStoreMessageTone | null
  testRunResultMessage: string | null
  testRunResultMessageTone: TestRunStoreMessageTone | null
  testRunResultBulkMessage: string | null
  testRunResultBulkMessageTone: TestRunStoreMessageTone | null
  isLoadingDefects: boolean
  hasLoadedDefects: boolean
  defectMessage: string | null
  defectMessageTone: TestRunStoreMessageTone | null
  updateUser: (userId: string, updater: (user: User) => User) => void
  updateWorkspace: (workspaceId: string, updater: (workspace: Workspace) => Workspace) => void
  createWorkspace: (workspace: Workspace) => void
  createProject: (project: Project) => void
  hydrateWorkspaceTestRuns: (projectIds: string[]) => Promise<void>
  hydrateTestRun: (testRunId: string) => Promise<void>
  hydrateWorkspaceDefects: (projectIds: string[]) => Promise<void>
  hydrateDefect: (defectId: string) => Promise<void>
  createTestRun: (testRun: TestRunCreateInput) => Promise<TestRunWithResults | null>
  updateTestRun: (runId: string, updater: (testRun: TestRun) => TestRun) => Promise<TestRun | null>
  deleteTestRun: (runId: string) => Promise<boolean>
  createTestRunResult: (result: TestRunResultCreateInput) => Promise<TestRunResult | null>
  bulkAddTestCasesToRun: (testRunId: string, testCaseIds: string[]) => Promise<TestRunResult[]>
  bulkCreateTestRunResults: (results: TestRunResult[]) => Promise<TestRunResult[]>
  deleteTestRunResult: (resultId: string) => Promise<boolean>
  bulkDeleteTestRunResults: (resultIds: string[]) => Promise<boolean>
  updateTestRunResult: (
    resultId: string,
    updater: (result: TestRunResult) => TestRunResult,
  ) => Promise<TestRunResult | null>
  bulkUpdateTestRunResults: (
    resultIds: string[],
    updater: (result: TestRunResult) => TestRunResult,
  ) => Promise<TestRunResult[]>
  createDefect: (defect: Defect) => Promise<Defect | null>
  updateDefect: (defectId: string, updater: (defect: Defect) => Defect) => Promise<Defect | null>
  deleteDefect: (defectId: string) => Promise<boolean>
  clearDefectMessage: () => void
  clearTestRunMessage: () => void
  clearTestRunResultMessages: () => void
}

function sortRuns(items: TestRun[]) {
  return [...items].sort((a, b) => {
    const aUpdated = a.updatedAt ?? a.createdAt ?? ''
    const bUpdated = b.updatedAt ?? b.createdAt ?? ''
    const updated = bUpdated.localeCompare(aUpdated)
    if (updated !== 0) return updated
    return a.name.localeCompare(b.name)
  })
}

function sortResults(items: TestRunResult[]) {
  return [...items].sort((a, b) => {
    const aCreated = a.createdAt ?? a.executedAt ?? ''
    const bCreated = b.createdAt ?? b.executedAt ?? ''
    return aCreated.localeCompare(bCreated)
  })
}

function replaceProjectRuns(
  currentRuns: TestRun[],
  currentResults: TestRunResult[],
  projectIds: string[],
  incomingRuns: TestRun[],
  incomingResults: TestRunResult[],
) {
  const projectIdSet = new Set(projectIds)
  const incomingRunIdSet = new Set(incomingRuns.map((run) => run.id))
  return {
    testRuns: sortRuns([
      ...currentRuns.filter((run) => !projectIdSet.has(run.projectId)),
      ...incomingRuns,
    ]),
    testRunResults: sortResults([
      ...currentResults.filter((result) => !incomingRunIdSet.has(result.testRunId)),
      ...incomingResults,
    ]),
  }
}

function removeRunGraph(currentRuns: TestRun[], currentResults: TestRunResult[], runId: string) {
  return {
    testRuns: currentRuns.filter((run) => run.id !== runId),
    testRunResults: currentResults.filter((result) => result.testRunId !== runId),
  }
}

function toRunCreatePayload(input: TestRunCreateInput): TestRunApiMutationPayload {
  return {
    name: input.name.trim(),
    description: input.description?.trim() || undefined,
    status: input.status,
    startedAt: input.startedAt,
    completedAt: input.completedAt,
    createdBy: input.createdBy,
    testCaseIds: input.testCaseIds?.filter(Boolean),
  }
}

function toRunUpdatePayload(testRun: TestRun): TestRunApiMutationPayload {
  return {
    name: testRun.name.trim(),
    description: testRun.description?.trim() || undefined,
    status: testRun.status,
    startedAt: testRun.startedAt,
    completedAt: testRun.completedAt,
    createdBy: testRun.createdBy,
  }
}

function toResultPatchPayload(result: TestRunResult): TestRunResultApiMutationPayload {
  return {
    status: result.result,
    executedBy: result.executedBy ?? undefined,
    executedAt: result.executedAt ?? undefined,
    note: result.note ?? undefined,
    triageStatus: result.triageStatus,
    blockedReason: result.blockedReason ?? undefined,
  }
}

function createWarningMessage(action: string) {
  return `테스트 실행 ${action}에 실패해 로컬 백업을 유지했습니다.`
}

function createResultWarningMessage(action: string) {
  return `테스트 실행 결과 ${action}에 실패해 로컬 백업을 유지했습니다.`
}

function createDefectWarningMessage(action: string) {
  return `이슈 ${action}에 실패했습니다.`
}

function markLocalDefect(defect: Defect): Defect {
  return {
    ...defect,
    source: defect.source ?? 'local',
  }
}

function markApiDefect(defect: Defect): Defect {
  return {
    ...defect,
    source: 'api',
  }
}

function sortDefects(items: Defect[]) {
  return [...items].sort((a, b) => {
    const aUpdated = a.updatedAt ?? a.createdAt ?? ''
    const bUpdated = b.updatedAt ?? b.createdAt ?? ''
    const updated = bUpdated.localeCompare(aUpdated)
    if (updated !== 0) return updated
    return a.title.localeCompare(b.title)
  })
}

function replaceProjectDefects(current: Defect[], projectIds: string[], incoming: Defect[]) {
  const projectIdSet = new Set(projectIds)
  return sortDefects([
    ...current.filter((defect) => !projectIdSet.has(defect.projectId)),
    ...incoming,
  ])
}

function syncDefectResultLinks(
  currentResults: TestRunResult[],
  previous: Defect | null,
  next: Defect,
) {
  const previousIds = new Set(previous?.linkedRunResultIds ?? [])
  const nextIds = new Set(next.linkedRunResultIds)
  const linkedIds = new Set([...previousIds, ...nextIds])
  if (!linkedIds.size) return currentResults

  return currentResults.map((result) => {
    if (!linkedIds.has(result.id)) return result
    const defectIds = new Set(result.defectIds ?? [])
    if (previous) {
      defectIds.delete(previous.id)
    }
    if (nextIds.has(result.id)) {
      defectIds.add(next.id)
    }
    return {
      ...result,
      defectIds: Array.from(defectIds),
    }
  })
}

export const useDataStore = create<DataState>()(
  persist(
    (set, get) => ({
      users,
      workspaces,
      projects,
      testRuns,
      testRunResults,
      defects: mockDefects.map(markLocalDefect),
      isLoadingTestRuns: false,
      hasLoadedTestRuns: false,
      isLoadingDefects: false,
      hasLoadedDefects: false,
      testRunMessage: null,
      testRunMessageTone: null,
      testRunResultMessage: null,
      testRunResultMessageTone: null,
      testRunResultBulkMessage: null,
      testRunResultBulkMessageTone: null,
      defectMessage: null,
      defectMessageTone: null,
      clearDefectMessage: () =>
        set({
          defectMessage: null,
          defectMessageTone: null,
        }),
      clearTestRunMessage: () =>
        set({
          testRunMessage: null,
          testRunMessageTone: null,
        }),
      clearTestRunResultMessages: () =>
        set({
          testRunResultMessage: null,
          testRunResultMessageTone: null,
          testRunResultBulkMessage: null,
          testRunResultBulkMessageTone: null,
        }),
      updateUser: (userId, updater) =>
        set((state) => ({
          users: state.users.map((user) => (user.id === userId ? updater(user) : user)),
        })),
      updateWorkspace: (workspaceId, updater) =>
        set((state) => ({
          workspaces: state.workspaces.map((workspace) =>
            workspace.id === workspaceId ? updater(workspace) : workspace,
          ),
        })),
      createWorkspace: (workspace) =>
        set((state) => ({ workspaces: [...state.workspaces, workspace] })),
      createProject: (project) =>
        set((state) => ({ projects: [...state.projects, project] })),
      hydrateWorkspaceTestRuns: async (projectIds) => {
        const uniqueProjectIds = Array.from(new Set(projectIds.filter(Boolean)))
        if (!uniqueProjectIds.length) return

        set({
          isLoadingTestRuns: true,
          hasLoadedTestRuns: false,
          testRunMessage: null,
          testRunMessageTone: null,
        })

        const responses = await Promise.allSettled(
          uniqueProjectIds.map(async (projectId) => ({
            projectId,
            testRuns: await listProjectTestRuns(projectId),
          })),
        )

        const incomingRuns: TestRun[] = []
        const incomingResults: TestRunResult[] = []
        const failedProjectIds: string[] = []

        for (const response of responses) {
          if (response.status === 'fulfilled') {
            for (const run of response.value.testRuns) {
              const graph = mapTestRunGraphFromApi(run)
              incomingRuns.push(graph.testRun)
              incomingResults.push(...graph.testRunResults)
            }
          } else {
            failedProjectIds.push('unknown')
          }
        }

        set((state) => {
          const next = replaceProjectRuns(
            state.testRuns,
            state.testRunResults,
            uniqueProjectIds,
            incomingRuns,
            incomingResults,
          )

          return {
            testRuns: next.testRuns,
            testRunResults: next.testRunResults,
            isLoadingTestRuns: false,
            hasLoadedTestRuns: true,
            testRunMessage: failedProjectIds.length
              ? '일부 테스트 실행을 백엔드에서 불러오지 못해 로컬 백업을 유지했습니다.'
              : null,
            testRunMessageTone: failedProjectIds.length ? 'warning' : null,
          }
        })
      },
      hydrateTestRun: async (testRunId) => {
        set({
          isLoadingTestRuns: true,
          hasLoadedTestRuns: false,
          testRunMessage: null,
          testRunMessageTone: null,
        })

        try {
          const apiRun = await getTestRun(testRunId)
          const graph = mapTestRunGraphFromApi(apiRun)

          set((state) => ({
            testRuns: sortRuns([
              ...state.testRuns.filter((item) => item.id !== graph.testRun.id),
              graph.testRun,
            ]),
            testRunResults: sortResults([
              ...state.testRunResults.filter((item) => item.testRunId !== graph.testRun.id),
              ...graph.testRunResults,
            ]),
            isLoadingTestRuns: false,
            hasLoadedTestRuns: true,
            testRunMessage: null,
            testRunMessageTone: null,
          }))
        } catch {
          set({
            isLoadingTestRuns: false,
            hasLoadedTestRuns: true,
            testRunMessage: '테스트 실행 정보를 백엔드에서 불러오지 못해 로컬 백업을 유지했습니다.',
            testRunMessageTone: 'warning',
          })
        }
      },
      hydrateWorkspaceDefects: async (projectIds) => {
        const uniqueProjectIds = Array.from(new Set(projectIds.filter(Boolean)))
        if (!uniqueProjectIds.length) return

        set({
          isLoadingDefects: true,
          hasLoadedDefects: false,
          defectMessage: null,
          defectMessageTone: null,
        })

        const responses = await Promise.all(
          uniqueProjectIds.map(async (projectId) => {
            try {
              const defects = await listProjectDefects(projectId)
              return {
                projectId,
                defects,
                ok: true as const,
              }
            } catch {
              return {
                projectId,
                defects: [] as Defect[],
                ok: false as const,
              }
            }
          }),
        )

        const incomingDefects: Defect[] = []
        const successfulProjectIds: string[] = []
        const failedProjectIds: string[] = []

        for (const response of responses) {
          if (response.ok) {
            successfulProjectIds.push(response.projectId)
            incomingDefects.push(
              ...response.defects.map((defect) => markApiDefect(defect)),
            )
          } else {
            failedProjectIds.push(response.projectId)
          }
        }

        set((state) => ({
          defects: replaceProjectDefects(state.defects, successfulProjectIds, incomingDefects),
          isLoadingDefects: false,
          hasLoadedDefects: true,
          defectMessage: failedProjectIds.length
            ? '일부 이슈를 백엔드에서 불러오지 못해 로컬 백업을 유지했습니다.'
            : null,
          defectMessageTone: failedProjectIds.length ? 'warning' : null,
        }))
      },
      hydrateDefect: async (defectId) => {
        set({
          isLoadingDefects: true,
          defectMessage: null,
          defectMessageTone: null,
        })

        try {
          const apiDefect = await apiGetDefect(defectId)
          const mapped = markApiDefect(apiDefect)

          set((state) => ({
            defects: sortDefects([
              ...state.defects.filter((item) => item.id !== mapped.id),
              mapped,
            ]),
            isLoadingDefects: false,
            hasLoadedDefects: true,
            defectMessage: null,
            defectMessageTone: null,
          }))
        } catch {
          set({
            isLoadingDefects: false,
            hasLoadedDefects: true,
            defectMessage: '이슈 정보를 백엔드에서 불러오지 못해 로컬 백업을 유지했습니다.',
            defectMessageTone: 'warning',
          })
        }
      },
      createTestRun: async (input) => {
        try {
          const apiRun = await apiCreateTestRun(input.projectId, toRunCreatePayload(input))
          const graph = mapTestRunGraphFromApi(apiRun)
          const requestedTestCaseIds = input.testCaseIds?.filter(Boolean) ?? []
          const resultCountMismatch = requestedTestCaseIds.length !== graph.testRunResults.length

          set((state) => ({
            testRuns: sortRuns([
              graph.testRun,
              ...state.testRuns.filter((item) => item.id !== graph.testRun.id),
            ]),
            testRunResults: sortResults([
              ...state.testRunResults.filter((item) => item.testRunId !== graph.testRun.id),
              ...graph.testRunResults,
            ]),
            testRunMessage: resultCountMismatch
              ? '선택한 테스트 케이스 수와 생성된 결과 수가 다릅니다. DB에 저장된 케이스만 테스트 실행에 포함할 수 있습니다.'
              : null,
            testRunMessageTone: resultCountMismatch ? 'warning' : null,
          }))

          return {
            ...graph.testRun,
            results: graph.testRunResults,
          }
        } catch (error) {
          if (error instanceof ApiError && error.status === 400) {
            const payload = error.payload as
              | { details?: { missingTestCaseIds?: string[] } }
              | undefined
            const missingTestCaseIds = payload?.details?.missingTestCaseIds ?? []
            if (missingTestCaseIds.length) {
              set({
                testRunMessage:
                  '선택한 테스트 케이스 중 일부는 아직 DB에 저장되지 않았습니다. 로컬 케이스 동기화 후 다시 시도하세요.',
                testRunMessageTone: 'error',
              })
              return null
            }
          }

          set({
            testRunMessage: createWarningMessage('생성'),
            testRunMessageTone: 'error',
          })
          return null
        }
      },
      updateTestRun: async (runId, updater) => {
        const current = get().testRuns.find((testRun) => testRun.id === runId)
        if (!current) {
          set({
            testRunMessage: '수정할 테스트 실행을 찾지 못했습니다.',
            testRunMessageTone: 'error',
          })
          return null
        }

        const next = updater(current)

        try {
          const apiRun = await apiUpdateTestRun(runId, toRunUpdatePayload(next))
          const graph = mapTestRunGraphFromApi(apiRun)

          set((state) => ({
            testRuns: sortRuns([
              ...state.testRuns.filter((item) => item.id !== graph.testRun.id),
              graph.testRun,
            ]),
            testRunResults: sortResults([
              ...state.testRunResults.filter((item) => item.testRunId !== graph.testRun.id),
              ...graph.testRunResults,
            ]),
            testRunMessage: null,
            testRunMessageTone: null,
          }))

          return graph.testRun
        } catch {
          set({
            testRunMessage: createWarningMessage('수정'),
            testRunMessageTone: 'error',
          })
          return null
        }
      },
      deleteTestRun: async (runId) => {
        const current = get().testRuns.find((testRun) => testRun.id === runId)
        if (!current) {
          set({
            testRunMessage: '삭제할 테스트 실행을 찾지 못했습니다.',
            testRunMessageTone: 'error',
          })
          return false
        }

        try {
          await apiDeleteTestRun(runId)
          set((state) => removeRunGraph(state.testRuns, state.testRunResults, runId))
          return true
        } catch {
          set({
            testRunMessage: createWarningMessage('삭제'),
            testRunMessageTone: 'error',
          })
          return false
        }
      },
      createTestRunResult: async (result) => {
        try {
          const apiResult = await apiCreateTestRunResult(result.testRunId, {
            testCaseId: result.testCaseId,
            status: result.result ?? result.status,
            executedBy: result.executedBy ?? undefined,
            executedAt: result.executedAt ?? undefined,
            note: result.note ?? undefined,
            triageStatus: result.triageStatus ?? undefined,
            blockedReason: result.blockedReason ?? undefined,
          })
          const mapped = mapTestRunResultFromApi(apiResult)

          set((state) => ({
            testRunResults: sortResults([
              ...state.testRunResults.filter((item) => item.id !== mapped.id),
              mapped,
            ]),
            testRunResultMessage: null,
            testRunResultMessageTone: null,
            testRunResultBulkMessage: null,
            testRunResultBulkMessageTone: null,
            testRunMessage: null,
            testRunMessageTone: null,
          }))

          return mapped
        } catch {
          set({
            testRunResultMessage: createResultWarningMessage('추가'),
            testRunResultMessageTone: 'error',
            testRunResultBulkMessage: null,
            testRunResultBulkMessageTone: null,
          })
          return null
        }
      },
      bulkAddTestCasesToRun: async (testRunId, testCaseIds) => {
        const uniqueIds = Array.from(new Set(testCaseIds.filter(Boolean)))
        if (!uniqueIds.length) return []

        try {
          const apiResults = await apiBulkAddTestCasesToRun(testRunId, { testCaseIds: uniqueIds })
          const mapped = apiResults.map(mapTestRunResultFromApi)

          set((state) => ({
            testRunResults: sortResults([
              ...state.testRunResults.filter((item) => !mapped.some((result) => result.id === item.id)),
              ...mapped,
            ]),
            testRunResultMessage: null,
            testRunResultMessageTone: null,
            testRunMessage:
              mapped.length < uniqueIds.length
                ? '일부 테스트 케이스는 이미 실행에 포함되어 건너뛰었습니다.'
                : null,
            testRunMessageTone:
              mapped.length < uniqueIds.length ? 'warning' : null,
          }))

          return mapped
        } catch {
          set({
            testRunMessage: createWarningMessage('케이스 추가'),
            testRunMessageTone: 'error',
          })
          return []
        }
      },
      bulkCreateTestRunResults: async (results) => {
        if (!results.length) return []
        const first = results[0]
        const testCaseIds = results.map((result) => result.testCaseId)
        return get().bulkAddTestCasesToRun(first.testRunId, testCaseIds)
      },
      deleteTestRunResult: async (resultId) => {
        const current = get().testRunResults.find((result) => result.id === resultId)
        if (!current) {
          set({
            testRunMessage: '삭제할 테스트 실행 결과를 찾지 못했습니다.',
            testRunMessageTone: 'error',
          })
          return false
        }

        try {
          await apiDeleteTestRunResult(resultId)
          set((state) => ({
            testRunResults: state.testRunResults.filter((result) => result.id !== resultId),
            testRunResultMessage: null,
            testRunResultMessageTone: null,
            testRunResultBulkMessage: null,
            testRunResultBulkMessageTone: null,
          }))
          return true
        } catch {
          set({
            testRunResultMessage: createResultWarningMessage('삭제'),
            testRunResultMessageTone: 'error',
            testRunResultBulkMessage: null,
            testRunResultBulkMessageTone: null,
          })
          return false
        }
      },
      bulkDeleteTestRunResults: async (resultIds) => {
        const uniqueIds = Array.from(new Set(resultIds.filter(Boolean)))
        if (!uniqueIds.length) return false

        try {
          const apiResults = await apiBulkDeleteTestRunResults({ resultIds: uniqueIds })
          const deletedIds = new Set(apiResults.map((result) => result.id))
          set((state) => ({
            testRunResults: state.testRunResults.filter((result) => !deletedIds.has(result.id)),
            testRunResultMessage: null,
            testRunResultMessageTone: null,
            testRunResultBulkMessage: null,
            testRunResultBulkMessageTone: null,
            testRunMessage:
              deletedIds.size < uniqueIds.length
                ? '일부 테스트 실행 결과는 이미 삭제되어 건너뛰었습니다.'
                : null,
            testRunMessageTone:
              deletedIds.size < uniqueIds.length ? 'warning' : null,
          }))
          return true
        } catch {
          set({
            testRunResultMessage: createResultWarningMessage('삭제'),
            testRunResultMessageTone: 'error',
            testRunResultBulkMessage: null,
            testRunResultBulkMessageTone: null,
          })
          return false
        }
      },
      updateTestRunResult: async (resultId, updater) => {
        const current = get().testRunResults.find((result) => result.id === resultId)
        if (!current) {
          set({
            testRunMessage: '수정할 테스트 실행 결과를 찾지 못했습니다.',
            testRunMessageTone: 'error',
          })
          return null
        }

        const next = updater(current)

        try {
          const apiResult = await apiUpdateTestRunResult(resultId, {
            ...toResultPatchPayload(next),
            status: next.result,
          })
          const mapped = mapTestRunResultFromApi(apiResult)

          set((state) => ({
            testRunResults: sortResults([
              ...state.testRunResults.filter((item) => item.id !== mapped.id),
              mapped,
            ]),
            testRunResultMessage: null,
            testRunResultMessageTone: null,
            testRunResultBulkMessage: null,
            testRunResultBulkMessageTone: null,
            testRunMessage: null,
            testRunMessageTone: null,
          }))

          return mapped
        } catch {
          set({
            testRunResultMessage: createResultWarningMessage('수정'),
            testRunResultMessageTone: 'error',
            testRunResultBulkMessage: null,
            testRunResultBulkMessageTone: null,
          })
          return null
        }
      },
      bulkUpdateTestRunResults: async (resultIds, updater) => {
        const selected = get().testRunResults.filter((result) => resultIds.includes(result.id))
        if (!selected.length) return []

        const next = selected.map(updater)
        const nextStatus = next[0].result
        const nextNote = next.every((item) => item.note === next[0].note) ? next[0].note : undefined
        const nextBlockedReason = next.every((item) => item.blockedReason === next[0].blockedReason)
          ? next[0].blockedReason
          : undefined
        const nextExecutedBy = next.every((item) => item.executedBy === next[0].executedBy)
          ? next[0].executedBy
          : undefined
        const nextExecutedAt = next.every((item) => item.executedAt === next[0].executedAt)
          ? next[0].executedAt
          : undefined
        const nextTriageStatus = next.every((item) => item.triageStatus === next[0].triageStatus)
          ? next[0].triageStatus
          : undefined

        try {
          const payload: TestRunResultBulkUpdateApiPayload = {
            resultIds,
            status: nextStatus,
            note: nextNote ?? undefined,
            blockedReason: nextBlockedReason ?? undefined,
            executedBy: nextExecutedBy ?? undefined,
            executedAt: nextExecutedAt ?? undefined,
            triageStatus: nextTriageStatus ?? undefined,
          }
          const apiResults = await apiBulkUpdateTestRunResults(payload)
          const mapped = apiResults.map(mapTestRunResultFromApi)

          set((state) => ({
            testRunResults: sortResults([
              ...state.testRunResults.filter((item) => !mapped.some((result) => result.id === item.id)),
              ...mapped,
            ]),
            testRunResultMessage: null,
            testRunResultMessageTone: null,
            testRunResultBulkMessage:
              mapped.length < new Set(resultIds).size
                ? '일부 테스트 실행 결과는 이미 수정되어 일부만 반영되었습니다.'
                : null,
            testRunResultBulkMessageTone:
              mapped.length < new Set(resultIds).size ? 'warning' : null,
            testRunMessage: null,
            testRunMessageTone: null,
          }))

          return mapped
        } catch {
          set({
            testRunResultMessage: null,
            testRunResultMessageTone: null,
            testRunResultBulkMessage: createResultWarningMessage('일괄 수정'),
            testRunResultBulkMessageTone: 'error',
          })
          return []
        }
      },
      createDefect: async (defect) => {
        try {
          const payload = toDefectMutationPayload(defect)
          const created = markApiDefect(
            await apiCreateDefect(defect.projectId, payload),
          )

          set((state) => ({
            defects: sortDefects([
              ...state.defects.filter((item) => item.id !== created.id),
              created,
            ]),
            testRunResults: syncDefectResultLinks(state.testRunResults, null, created),
            defectMessage: null,
            defectMessageTone: null,
          }))

          return created
        } catch {
          set({
            defectMessage: createDefectWarningMessage('생성'),
            defectMessageTone: 'error',
          })
          return null
        }
      },
      updateDefect: async (defectId, updater) => {
        const current = get().defects.find((defect) => defect.id === defectId)
        if (!current) {
          set({
            defectMessage: '수정할 이슈를 찾지 못했습니다.',
            defectMessageTone: 'error',
          })
          return null
        }

        const next = updater(current)

        try {
          const updated = markApiDefect(
            await apiUpdateDefect(defectId, toDefectUpdatePayload(next)),
          )

          set((state) => ({
            defects: sortDefects([
              ...state.defects.filter((item) => item.id !== updated.id),
              updated,
            ]),
            testRunResults: syncDefectResultLinks(state.testRunResults, current, updated),
            defectMessage: null,
            defectMessageTone: null,
          }))

          return updated
        } catch {
          set({
            defectMessage: createDefectWarningMessage('수정'),
            defectMessageTone: 'error',
          })
          return null
        }
      },
      deleteDefect: async (defectId) => {
        const current = get().defects.find((defect) => defect.id === defectId)
        if (!current) {
          set({
            defectMessage: '삭제할 이슈를 찾지 못했습니다.',
            defectMessageTone: 'error',
          })
          return false
        }

        try {
          await apiDeleteDefect(defectId)
          set((state) => ({
            defects: state.defects.filter((defect) => defect.id !== defectId),
            testRunResults: state.testRunResults.map((result) => ({
              ...result,
              defectIds: result.defectIds.filter((id) => id !== defectId),
            })),
            defectMessage: null,
            defectMessageTone: null,
          }))
          return true
        } catch {
          set({
            defectMessage: createDefectWarningMessage('삭제'),
            defectMessageTone: 'error',
          })
          return false
        }
      },
    }),
    { name: 'testops-data-store' },
  ),
)
