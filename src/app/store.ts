import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type AppState = {
  currentWorkspaceId: string
  currentProjectId: string
  currentUserId: string | null
  globalQuery: string
  login: (userId: string) => void
  logout: () => void
  setWorkspace: (workspaceId: string) => void
  setProject: (projectId: string) => void
  setGlobalQuery: (query: string) => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      currentWorkspaceId: 'w-qa',
      currentProjectId: 'p-web',
      currentUserId: null,
      globalQuery: '',
      login: (userId) => set(() => ({ currentUserId: userId, globalQuery: '' })),
      logout: () => set(() => ({ currentUserId: null, globalQuery: '' })),
      setWorkspace: (workspaceId) =>
        set(() => ({ currentWorkspaceId: workspaceId, globalQuery: '' })),
      setProject: (projectId) => set(() => ({ currentProjectId: projectId })),
      setGlobalQuery: (query) => set(() => ({ globalQuery: query })),
    }),
    { name: 'test-management-mvp' },
  ),
)
