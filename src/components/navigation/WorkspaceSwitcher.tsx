import { Building2, Plus } from 'lucide-react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useDataStore } from '../../app/dataStore'
import { useAppStore } from '../../app/store'
import { cn } from '../../lib/cn'

function workspaceLabel(workspace: { name: string; slug: string }) {
  if (workspace.slug === 'qa-platform') return 'QA'
  if (workspace.slug === 'commerce-lab') return 'CL'

  const englishWords = workspace.name.match(/[A-Za-z]+/g)
  if (englishWords?.length) {
    return englishWords
      .map((word) => word[0])
      .join('')
      .slice(0, 2)
      .toUpperCase()
  }

  return workspace.name.replace(/\s/g, '').slice(0, 2)
}

export function WorkspaceSwitcher() {
  const navigate = useNavigate()
  const workspaces = useDataStore((state) => state.workspaces)
  const currentWorkspaceId = useAppStore((state) => state.currentWorkspaceId)
  const setWorkspace = useAppStore((state) => state.setWorkspace)

  return (
    <aside className="hidden w-16 shrink-0 flex-col items-center gap-3 border-r border-slate-900 bg-[#19171d] py-4 text-white md:flex">
      {workspaces.map((workspace) => (
        <NavLink
          key={workspace.id}
          to={`/w/${workspace.id}/dashboard`}
          onClick={() => setWorkspace(workspace.id)}
          className={cn(
            'grid h-10 w-10 place-items-center rounded-md border border-white/10 bg-white/10 text-sm font-bold transition hover:bg-white/20',
            currentWorkspaceId === workspace.id &&
              'border-white bg-white text-[#19171d] shadow-sm',
          )}
          title={workspace.name}
        >
          {workspaceLabel(workspace)}
        </NavLink>
      ))}
      <NavLink
        to="/workspaces"
        className="mt-auto grid h-10 w-10 place-items-center rounded-md border border-white/10 bg-white/10 text-white transition hover:bg-white/20"
        title="워크스페이스 관리"
      >
        <Building2 size={18} />
      </NavLink>
      <button
        className="grid h-10 w-10 place-items-center rounded-md border border-white/10 bg-white/10 text-white transition hover:bg-white/20"
        title="워크스페이스 생성"
        onClick={() => navigate('/workspaces?create=workspace')}
        type="button"
      >
        <Plus size={18} />
      </button>
    </aside>
  )
}
