import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type AppState = {
  currentWorkspaceId: string
  currentProjectId: string
  globalQuery: string
  setWorkspace: (workspaceId: string) => void
  setProject: (projectId: string) => void
  setGlobalQuery: (query: string) => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      currentWorkspaceId: 'w-qa',
      currentProjectId: 'p-web',
      globalQuery: '',
      setWorkspace: (workspaceId) =>
        set(() => ({ currentWorkspaceId: workspaceId, globalQuery: '' })),
      setProject: (projectId) => set(() => ({ currentProjectId: projectId })),
      setGlobalQuery: (query) => set(() => ({ globalQuery: query })),
    }),
    { name: 'test-management-mvp' },
  ),
)
