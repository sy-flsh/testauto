import { Building2, Plus } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useAppStore } from '../../app/store'
import { workspaces } from '../../data/mockData'
import { cn } from '../../lib/cn'

export function WorkspaceSwitcher() {
  const currentWorkspaceId = useAppStore((state) => state.currentWorkspaceId)
  const setWorkspace = useAppStore((state) => state.setWorkspace)

  return (
    <aside className="hidden w-16 shrink-0 flex-col items-center gap-3 border-r border-slate-200 bg-slate-950 py-4 text-white md:flex">
      {workspaces.map((workspace) => (
        <NavLink
          key={workspace.id}
          to={`/w/${workspace.id}/dashboard`}
          onClick={() => setWorkspace(workspace.id)}
          className={cn(
            'grid h-10 w-10 place-items-center rounded-lg bg-white/10 text-sm font-bold transition hover:bg-white/20',
            currentWorkspaceId === workspace.id && 'bg-white text-slate-950',
          )}
          title={workspace.name}
        >
          {workspace.name
            .split(' ')
            .map((word) => word[0])
            .join('')}
        </NavLink>
      ))}
      <NavLink
        to="/workspaces"
        className="mt-auto grid h-10 w-10 place-items-center rounded-lg bg-white/10 text-white transition hover:bg-white/20"
        title="워크스페이스 관리"
      >
        <Building2 size={18} />
      </NavLink>
      <button
        className="grid h-10 w-10 place-items-center rounded-lg bg-white/10 text-white transition hover:bg-white/20"
        title="워크스페이스 생성"
        type="button"
      >
        <Plus size={18} />
      </button>
    </aside>
  )
}
