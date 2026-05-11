import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  defects,
  projects,
  testRunResults,
  testRuns,
  users,
  workspaces,
} from '../data/mockData'
import type { Defect } from '../features/defects/types'
import type { Project } from '../features/projects/types'
import type { TestRun, TestRunResult } from '../features/test-runs/types'
import type { User } from '../types/common'
import type { Workspace } from '../features/workspaces/types'

type DataState = {
  users: User[]
  workspaces: Workspace[]
  projects: Project[]
  testRuns: TestRun[]
  testRunResults: TestRunResult[]
  defects: Defect[]
  updateUser: (userId: string, updater: (user: User) => User) => void
  updateWorkspace: (workspaceId: string, updater: (workspace: Workspace) => Workspace) => void
  createWorkspace: (workspace: Workspace) => void
  createProject: (project: Project) => void
  createTestRun: (testRun: TestRun) => void
  updateTestRun: (runId: string, updater: (testRun: TestRun) => TestRun) => void
  deleteTestRun: (runId: string) => void
  createTestRunResult: (result: TestRunResult) => void
  bulkCreateTestRunResults: (results: TestRunResult[]) => void
  deleteTestRunResult: (resultId: string) => void
  bulkDeleteTestRunResults: (resultIds: string[]) => void
  updateTestRunResult: (
    resultId: string,
    updater: (result: TestRunResult) => TestRunResult,
  ) => void
  bulkUpdateTestRunResults: (
    resultIds: string[],
    updater: (result: TestRunResult) => TestRunResult,
  ) => void
  createDefect: (defect: Defect) => void
  updateDefect: (defectId: string, updater: (defect: Defect) => Defect) => void
}

export const useDataStore = create<DataState>()(
  persist(
    (set) => ({
      users,
      workspaces,
      projects,
      testRuns,
      testRunResults,
      defects,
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
      createTestRun: (testRun) =>
        set((state) => ({ testRuns: [...state.testRuns, testRun] })),
      updateTestRun: (runId, updater) =>
        set((state) => ({
          testRuns: state.testRuns.map((testRun) =>
            testRun.id === runId ? updater(testRun) : testRun,
          ),
        })),
      deleteTestRun: (runId) =>
        set((state) => ({
          testRuns: state.testRuns.filter((testRun) => testRun.id !== runId),
          testRunResults: state.testRunResults.filter(
            (result) => result.testRunId !== runId,
          ),
        })),
      createTestRunResult: (result) =>
        set((state) => ({ testRunResults: [...state.testRunResults, result] })),
      bulkCreateTestRunResults: (results) =>
        set((state) => ({ testRunResults: [...state.testRunResults, ...results] })),
      deleteTestRunResult: (resultId) =>
        set((state) => ({
          testRunResults: state.testRunResults.filter((result) => result.id !== resultId),
        })),
      bulkDeleteTestRunResults: (resultIds) =>
        set((state) => {
          const selectedIds = new Set(resultIds)

          return {
            testRunResults: state.testRunResults.filter(
              (result) => !selectedIds.has(result.id),
            ),
          }
        }),
      updateTestRunResult: (resultId, updater) =>
        set((state) => ({
          testRunResults: state.testRunResults.map((result) =>
            result.id === resultId ? updater(result) : result,
          ),
        })),
      bulkUpdateTestRunResults: (resultIds, updater) =>
        set((state) => {
          const selectedIds = new Set(resultIds)

          return {
            testRunResults: state.testRunResults.map((result) =>
              selectedIds.has(result.id) ? updater(result) : result,
            ),
          }
        }),
      createDefect: (defect) =>
        set((state) => ({ defects: [...state.defects, defect] })),
      updateDefect: (defectId, updater) =>
        set((state) => ({
          defects: state.defects.map((defect) =>
            defect.id === defectId ? updater(defect) : defect,
          ),
        })),
    }),
    { name: 'testops-data-store' },
  ),
)
