import { ArrowRight, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { workspaces, projects } from '../data/mockData'
import { useAppStore } from '../app/store'

export function WorkspaceSelectPage() {
  const setWorkspace = useAppStore((state) => state.setWorkspace)

  return (
    <main className="min-h-screen bg-slate-100 p-6">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold uppercase text-slate-500">TestOps MVP</p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-950">
              워크스페이스 선택
            </h1>
          </div>
          <Button variant="primary">
            <Plus size={16} />
            New workspace
          </Button>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {workspaces.map((workspace) => {
            const count = projects.filter(
              (project) => project.workspaceId === workspace.id,
            ).length
            return (
              <Link
                key={workspace.id}
                to={`/w/${workspace.id}/dashboard`}
                onClick={() => setWorkspace(workspace.id)}
                className="rounded-lg border border-slate-200 bg-white p-5 transition hover:border-slate-300 hover:shadow-sm"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="grid h-11 w-11 place-items-center rounded-lg bg-slate-950 text-sm font-bold text-white">
                      {workspace.name
                        .split(' ')
                        .map((word) => word[0])
                        .join('')}
                    </div>
                    <h2 className="mt-4 text-xl font-semibold text-slate-950">
                      {workspace.name}
                    </h2>
                    <p className="mt-2 text-sm text-slate-500">
                      {workspace.description}
                    </p>
                    <p className="mt-4 text-sm font-medium text-slate-600">
                      {count} projects
                    </p>
                  </div>
                  <ArrowRight className="text-slate-400" size={18} />
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </main>
  )
}
