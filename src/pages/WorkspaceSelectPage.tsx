import { ArrowRight, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useDataStore } from '../app/dataStore'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { useAppStore } from '../app/store'

export function WorkspaceSelectPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const workspaces = useDataStore((state) => state.workspaces)
  const projects = useDataStore((state) => state.projects)
  const createWorkspace = useDataStore((state) => state.createWorkspace)
  const setWorkspace = useAppStore((state) => state.setWorkspace)
  const [isCreating, setIsCreating] = useState(() => searchParams.get('create') === 'workspace')
  const [name, setName] = useState('')

  return (
    <main className="min-h-screen bg-[#f6f7f8] p-6">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex items-center justify-between border-b border-slate-200/70 pb-6">
          <div>
            <p className="text-sm font-semibold uppercase text-slate-500">TestOps MVP</p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-950">
              워크스페이스 선택
            </h1>
          </div>
          <Button
            variant="primary"
            onClick={() => {
              setIsCreating(true)
              setSearchParams({ create: 'workspace' })
            }}
          >
            <Plus size={16} />
            새 워크스페이스
          </Button>
        </div>
        {isCreating ? (
          <div className="workspace-panel mb-4 p-4">
            <div className="grid gap-3 md:grid-cols-[1fr_auto]">
              <Input
                placeholder="예: 플랫폼 QA"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  onClick={() => {
                    setIsCreating(false)
                    setSearchParams({})
                    setName('')
                  }}
                >
                  취소
                </Button>
                <Button
                  variant="primary"
                  onClick={() => {
                    const trimmed = name.trim()
                    if (!trimmed) return
                    createWorkspace({
                      id: `w-${Date.now()}`,
                      name: trimmed,
                      slug: trimmed.toLowerCase().replaceAll(' ', '-'),
                      description: `${trimmed} 워크스페이스`,
                      createdAt: new Date().toISOString(),
                    })
                    setIsCreating(false)
                    setSearchParams({})
                    setName('')
                  }}
                >
                  저장
                </Button>
              </div>
            </div>
          </div>
        ) : null}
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
                className="workspace-panel p-5 transition hover:border-slate-300 hover:shadow-[0_3px_10px_rgba(15,23,42,0.04)]"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="grid h-11 w-11 place-items-center rounded-md bg-slate-950 text-sm font-bold text-white shadow-sm">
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
                      프로젝트 {count}개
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
