import { Navigate, Outlet, useParams } from 'react-router-dom'
import { useEffect } from 'react'
import { useDataStore } from '../app/dataStore'
import { WorkspaceSwitcher } from '../components/navigation/WorkspaceSwitcher'
import { Sidebar } from '../components/navigation/Sidebar'
import { TopBar } from '../components/navigation/TopBar'
import { useAppStore } from '../app/store'

export function AppLayout() {
  const { workspaceId } = useParams()
  const workspaces = useDataStore((state) => state.workspaces)
  const projects = useDataStore((state) => state.projects)
  const setWorkspace = useAppStore((state) => state.setWorkspace)
  const setProject = useAppStore((state) => state.setProject)
  const workspace = workspaces.find((item) => item.id === workspaceId)
  const firstProject = projects.find((item) => item.workspaceId === workspaceId)

  useEffect(() => {
    if (workspaceId && workspace) {
      setWorkspace(workspaceId)
      if (firstProject) setProject(firstProject.id)
    }
  }, [firstProject, setProject, setWorkspace, workspace, workspaceId])

  if (!workspace) return <Navigate to="/workspaces" replace />

  return (
    <div className="flex h-screen overflow-hidden bg-[#f6f7f8] text-slate-900">
      <WorkspaceSwitcher />
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar />
        <main className="min-h-0 flex-1 overflow-auto bg-[#f6f7f8]">
          <div className="mx-auto w-full max-w-[1440px] px-4 py-5 lg:px-7 lg:py-7">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
