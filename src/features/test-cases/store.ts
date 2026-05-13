import { create } from 'zustand'
import {
  loadStoredBackupTestCases,
  loadStoredTestCases,
  saveStoredBackupTestCases,
  saveStoredTestCases,
} from './storage'
import type { TestCase } from './types'
import {
  createTestCase as apiCreateTestCase,
  deleteTestCase as apiDeleteTestCase,
  listProjectTestCases,
  updateTestCase as apiUpdateTestCase,
} from './api/testCases.api'

type TestCaseStoreMessageTone = 'warning' | 'error'

type TestCaseStore = {
  testCases: TestCase[]
  isLoading: boolean
  message: string | null
  messageTone: TestCaseStoreMessageTone | null
  hydrateWorkspaceTestCases: (projectIds: string[]) => Promise<void>
  createTestCase: (testCase: TestCase) => Promise<TestCase>
  createTestCases: (testCases: TestCase[]) => Promise<TestCase[]>
  updateTestCase: (testCaseId: string, updater: (testCase: TestCase) => TestCase) => Promise<TestCase | null>
  bulkUpdateTestCases: (
    testCaseIds: string[],
    updater: (testCase: TestCase) => TestCase,
  ) => Promise<TestCase[]>
  deleteTestCase: (testCaseId: string) => Promise<boolean>
  migrateLocalTestCases: (testCases: TestCase[]) => Promise<{
    migrated: TestCase[]
    failed: Array<{ testCase: TestCase; reason: string }>
  }>
  clearMessage: () => void
}

function sortTestCases(items: TestCase[]) {
  return [...items].sort((a, b) => {
    const updated = b.updatedAt.localeCompare(a.updatedAt)
    if (updated !== 0) return updated
    return a.title.localeCompare(b.title)
  })
}

function saveSnapshot(items: TestCase[]) {
  const nextItems = sortTestCases(items)
  saveStoredTestCases(nextItems)
  return nextItems
}

function markLocalSource(testCase: TestCase): TestCase {
  return {
    ...testCase,
    source: testCase.source ?? 'local',
  }
}

function mergeById(base: TestCase[], incoming: TestCase[]) {
  const map = new Map(base.map((item) => [item.id, item]))

  for (const item of incoming) {
    map.set(item.id, item)
  }

  return sortTestCases(Array.from(map.values()))
}

function createWarningMessage(action: string) {
  return `테스트 케이스 ${action}에 실패해 로컬 백업에 반영했습니다.`
}

async function createTestCaseWithFallback(testCase: TestCase) {
  try {
    const created = await apiCreateTestCase(testCase.projectId, testCase)
    return { testCase: created, fallbackUsed: false }
  } catch {
    return { testCase: markLocalSource(testCase), fallbackUsed: true }
  }
}

async function updateTestCaseWithFallback(
  testCaseId: string,
  nextTestCase: TestCase,
) {
  try {
    const updated = await apiUpdateTestCase(testCaseId, nextTestCase)
    return { testCase: updated, fallbackUsed: false }
  } catch {
    return { testCase: markLocalSource(nextTestCase), fallbackUsed: true }
  }
}

async function deleteTestCaseWithFallback(testCaseId: string) {
  try {
    await apiDeleteTestCase(testCaseId)
    return { fallbackUsed: false }
  } catch {
    return { fallbackUsed: true }
  }
}

function saveBackupSnapshot(items: TestCase[]) {
  const nextItems = sortTestCases(items)
  saveStoredBackupTestCases(nextItems)
  return nextItems
}

export const useTestCaseStore = create<TestCaseStore>((set, get) => ({
  testCases: sortTestCases(loadStoredTestCases()),
  isLoading: false,
  message: null,
  messageTone: null,
  clearMessage: () => set({ message: null, messageTone: null }),
  hydrateWorkspaceTestCases: async (projectIds) => {
    const uniqueProjectIds = Array.from(new Set(projectIds.filter(Boolean)))
    if (!uniqueProjectIds.length) return

    set({ isLoading: true, message: null, messageTone: null })

    const responses = await Promise.allSettled(
      uniqueProjectIds.map(async (projectId) => ({
        projectId,
        testCases: await listProjectTestCases(projectId),
      })),
    )

    const nextCases: TestCase[] = []
    const failedProjectIds: string[] = []

    responses.forEach((response) => {
      if (response.status === 'fulfilled') {
        nextCases.push(
          ...response.value.testCases.map((testCase) => ({ ...testCase, source: 'api' as const })),
        )
      } else {
        failedProjectIds.push('unknown')
      }
    })

    set((state) => {
      const merged = mergeById(state.testCases, nextCases)
      const snapshot = saveSnapshot(merged)

      return {
        testCases: snapshot,
        isLoading: false,
        message: failedProjectIds.length
          ? '일부 테스트 케이스를 백엔드에서 불러오지 못해 로컬 백업을 유지했습니다.'
          : null,
        messageTone: failedProjectIds.length ? 'warning' : null,
      }
    })
  },
  createTestCase: async (testCase) => {
    const result = await createTestCaseWithFallback(testCase)
    set((state) => ({
      testCases: saveSnapshot(mergeById(state.testCases, [result.testCase])),
      message: result.fallbackUsed ? createWarningMessage('생성') : null,
      messageTone: result.fallbackUsed ? 'warning' : null,
    }))
    return result.testCase
  },
  createTestCases: async (testCases) => {
    const createdCases: TestCase[] = []
    let fallbackUsed = false

    for (const testCase of testCases) {
      const result = await createTestCaseWithFallback(testCase)
      createdCases.push(result.testCase)
      fallbackUsed = fallbackUsed || result.fallbackUsed
      set((state) => ({
        testCases: saveSnapshot(mergeById(state.testCases, [result.testCase])),
      }))
    }

    set((state) => ({
      testCases: state.testCases,
      message: fallbackUsed ? createWarningMessage('생성') : null,
      messageTone: fallbackUsed ? 'warning' : null,
    }))

    return createdCases
  },
  updateTestCase: async (testCaseId, updater) => {
    const current = get().testCases.find((testCase) => testCase.id === testCaseId)
    if (!current) {
      set({
        message: '수정할 테스트 케이스를 찾지 못했습니다.',
        messageTone: 'error',
      })
      return null
    }

    const next = updater(current)

    const result = await updateTestCaseWithFallback(testCaseId, next)
    if (!result.testCase) return null

    set((state) => ({
      testCases: saveSnapshot(
        mergeById(
          state.testCases.filter((testCase) => testCase.id !== testCaseId),
          [result.testCase],
        ),
      ),
      message: result.fallbackUsed ? createWarningMessage('수정') : null,
      messageTone: result.fallbackUsed ? 'warning' : null,
    }))
    return result.testCase
  },
  bulkUpdateTestCases: async (testCaseIds, updater) => {
    const results: TestCase[] = []
    let fallbackUsed = false

    for (const testCaseId of testCaseIds) {
      const current = get().testCases.find((testCase) => testCase.id === testCaseId)
      if (!current) continue

      const next = updater(current)
      const result = await updateTestCaseWithFallback(testCaseId, next)
      if (!result.testCase) continue

      results.push(result.testCase)
      fallbackUsed = fallbackUsed || result.fallbackUsed
      set((state) => ({
        testCases: saveSnapshot(
          mergeById(
            state.testCases.filter((testCase) => testCase.id !== testCaseId),
            [result.testCase],
          ),
        ),
      }))
    }

    set((state) => ({
      testCases: state.testCases,
      message: fallbackUsed ? createWarningMessage('수정') : null,
      messageTone: fallbackUsed ? 'warning' : null,
    }))

    return results
  },
  deleteTestCase: async (testCaseId) => {
    const current = get().testCases.find((testCase) => testCase.id === testCaseId)
    if (!current) {
      set({
        message: '삭제할 테스트 케이스를 찾지 못했습니다.',
        messageTone: 'error',
      })
      return false
    }

    const result = await deleteTestCaseWithFallback(testCaseId)
    set((state) => ({
      testCases: saveSnapshot(
        state.testCases.filter((testCase) => testCase.id !== testCaseId),
      ),
      message: result.fallbackUsed ? createWarningMessage('삭제') : null,
      messageTone: result.fallbackUsed ? 'warning' : null,
    }))
    return true
  },
  migrateLocalTestCases: async (testCases) => {
    const migrated: TestCase[] = []
    const failed: Array<{ testCase: TestCase; reason: string }> = []

    for (const testCase of testCases) {
      try {
        const created = await apiCreateTestCase(testCase.projectId, testCase)
        migrated.push({ ...created, source: 'api' })

        set((state) => {
          const remaining = state.testCases.filter((item) => item.id !== testCase.id)
          const nextActive = saveSnapshot(mergeById(remaining, [{ ...created, source: 'api' }]))
          saveBackupSnapshot(mergeById(loadStoredBackupTestCases(), [testCase]))

          return {
            testCases: nextActive,
            message: null,
            messageTone: null,
          }
        })
      } catch (error) {
        failed.push({
          testCase,
          reason: error instanceof Error ? error.message : '백엔드 저장에 실패했습니다.',
        })
      }
    }

    if (migrated.length) {
      set((state) => ({
        testCases: state.testCases,
        message: failed.length
          ? `로컬 케이스 ${migrated.length}개를 DB로 이관했고 ${failed.length}개는 실패했습니다.`
          : `로컬 케이스 ${migrated.length}개를 DB로 이관했습니다.`,
        messageTone: failed.length ? 'warning' : null,
      }))
    } else if (failed.length) {
      set({
        message: '로컬 케이스 이관에 실패했습니다.',
        messageTone: 'error',
      })
    }

    return { migrated, failed }
  },
}))
