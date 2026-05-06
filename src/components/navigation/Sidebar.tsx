import {
  BarChart3,
  ClipboardCheck,
  FolderKanban,
  ListChecks,
  PlayCircle,
  Search,
  Settings,
  Siren,
} from 'lucide-react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useDataStore } from '../../app/dataStore'
import { useCurrentProject } from '../../hooks/useCurrentProject'
import { useCurrentWorkspace } from '../../hooks/useCurrentWorkspace'
import { cn } from '../../lib/cn'
import { useAppStore } from '../../app/store'

const navItems = [
  { label: 'QA 운영 보드', path: 'command-center', icon: ClipboardCheck },
  { label: '대시보드', path: 'dashboard', icon: BarChart3 },
  { label: '프로젝트', path: 'projects', icon: FolderKanban },
  { label: '테스트 케이스', path: 'test-cases', icon: ListChecks, projectScoped: true },
  { label: '테스트 실행', path: 'test-runs', icon: PlayCircle, projectScoped: true },
  { label: '이슈', path: 'defects', icon: Siren, projectScoped: true },
  { label: '검색', path: 'search', icon: Search },
]

export function Sidebar() {
  const navigate = useNavigate()
  const workspace = useCurrentWorkspace()
  const project = useCurrentProject()
  const projects = useDataStore((state) => state.projects)
  const workspaceProjects = projects.filter((item) => item.workspaceId === workspace.id)
  const setProject = useAppStore((state) => state.setProject)

  return (
    <aside className="relative hidden w-64 shrink-0 border-r border-slate-200/70 bg-white lg:block">
      <div className="border-b border-slate-200/70 px-4 py-4">
        <p className="text-xs font-semibold uppercase text-slate-400">QA 워크스페이스</p>
        <h2 className="mt-1 truncate text-lg font-semibold text-slate-950">
          {workspace.name}
        </h2>
      </div>
      <div className="border-b border-slate-200/70 p-3">
        <label className="px-2 text-xs font-semibold uppercase text-slate-400">
          프로젝트
        </label>
        <select
          className="mt-2 h-9 w-full rounded-md border border-slate-200/80 bg-slate-50 px-2 text-sm font-medium text-slate-700 outline-none transition focus:border-slate-400 focus:ring-4 focus:ring-slate-100"
          value={project?.id}
          onChange={(event) => setProject(event.target.value)}
        >
          {workspaceProjects.map((item) => (
            <option key={item.id} value={item.id}>
              {item.key} - {item.name}
            </option>
          ))}
        </select>
      </div>
      <nav className="space-y-1 p-3">
        {navItems.map((item) => {
          const Icon = item.icon
          const to = item.projectScoped
            ? `/w/${workspace.id}/projects/${project?.id}/${item.path}`
            : `/w/${workspace.id}/${item.path}`
          return (
            <NavLink
              key={item.label}
              to={to}
              end={item.path === 'projects'}
              className={({ isActive }) =>
                cn(
                  'flex h-9 items-center gap-3 rounded-md px-3 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-950',
                  isActive &&
                    'bg-slate-100 text-slate-950 shadow-[inset_3px_0_0_#111827]',
                )
              }
            >
              <Icon size={17} />
              {item.label}
            </NavLink>
          )
        })}
      </nav>
      <div className="absolute bottom-0 hidden w-full border-t border-slate-200/70 bg-white p-3 lg:block">
        <button
          className="flex h-9 w-full items-center gap-3 rounded-md px-3 text-sm font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
          onClick={() => navigate(`/w/${workspace.id}/settings`)}
          type="button"
        >
          <Settings size={17} />
          설정
        </button>
      </div>
    </aside>
  )
}
