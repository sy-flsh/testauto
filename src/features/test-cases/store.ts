import { create } from 'zustand'
import type { TestCase } from './types'
import { loadStoredTestCases, saveStoredTestCases } from './storage'

type TestCaseStore = {
  testCases: TestCase[]
  createTestCase: (testCase: TestCase) => void
  createTestCases: (testCases: TestCase[]) => void
  updateTestCase: (testCaseId: string, updater: (testCase: TestCase) => TestCase) => void
  bulkUpdateTestCases: (
    testCaseIds: string[],
    updater: (testCase: TestCase) => TestCase,
  ) => void
  deleteTestCase: (testCaseId: string) => void
}

function persist(items: TestCase[]) {
  saveStoredTestCases(items)
  return items
}

export const useTestCaseStore = create<TestCaseStore>((set) => ({
  testCases: loadStoredTestCases(),
  createTestCase: (testCase) =>
    set((state) => ({
      testCases: persist([...state.testCases, testCase]),
    })),
  createTestCases: (testCases) =>
    set((state) => ({
      testCases: persist([...state.testCases, ...testCases]),
    })),
  updateTestCase: (testCaseId, updater) =>
    set((state) => ({
      testCases: persist(
        state.testCases.map((testCase) =>
          testCase.id === testCaseId ? updater(testCase) : testCase,
        ),
      ),
    })),
  bulkUpdateTestCases: (testCaseIds, updater) =>
    set((state) => {
      const selectedIds = new Set(testCaseIds)

      return {
        testCases: persist(
          state.testCases.map((testCase) =>
            selectedIds.has(testCase.id) ? updater(testCase) : testCase,
          ),
        ),
      }
    }),
  deleteTestCase: (testCaseId) =>
    set((state) => ({
      testCases: persist(
        state.testCases.filter((testCase) => testCase.id !== testCaseId),
      ),
    })),
}))
