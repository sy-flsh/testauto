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
import { NavLink } from 'react-router-dom'
import { projects } from '../../data/mockData'
import { useCurrentProject } from '../../hooks/useCurrentProject'
import { useCurrentWorkspace } from '../../hooks/useCurrentWorkspace'
import { cn } from '../../lib/cn'
import { useAppStore } from '../../app/store'

const navItems = [
  { label: 'Command Center', path: 'command-center', icon: ClipboardCheck },
  { label: 'Dashboard', path: 'dashboard', icon: BarChart3 },
  { label: 'Projects', path: 'projects', icon: FolderKanban },
  { label: 'Test Cases', path: 'test-cases', icon: ListChecks, projectScoped: true },
  { label: 'Test Runs', path: 'test-runs', icon: PlayCircle, projectScoped: true },
  { label: 'Defects', path: 'defects', icon: Siren, projectScoped: true },
  { label: 'Search', path: 'search', icon: Search },
]

export function Sidebar() {
  const workspace = useCurrentWorkspace()
  const project = useCurrentProject()
  const workspaceProjects = projects.filter((item) => item.workspaceId === workspace.id)
  const setProject = useAppStore((state) => state.setProject)

  return (
    <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:block">
      <div className="border-b border-slate-200 p-4">
        <p className="text-xs font-semibold uppercase text-slate-400">Workspace</p>
        <h2 className="mt-1 truncate text-lg font-semibold text-slate-950">
          {workspace.name}
        </h2>
      </div>
      <div className="border-b border-slate-200 p-3">
        <label className="px-2 text-xs font-semibold uppercase text-slate-400">
          Project
        </label>
        <select
          className="mt-2 h-9 w-full rounded-md border border-slate-200 bg-slate-50 px-2 text-sm text-slate-700"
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
              className={({ isActive }) =>
                cn(
                  'flex h-9 items-center gap-3 rounded-md px-3 text-sm font-medium text-slate-600 hover:bg-slate-100',
                  isActive && 'bg-slate-100 text-slate-950',
                )
              }
            >
              <Icon size={17} />
              {item.label}
            </NavLink>
          )
        })}
      </nav>
      <div className="absolute bottom-0 hidden w-64 border-r border-slate-200 p-3 lg:block">
        <button className="flex h-9 w-full items-center gap-3 rounded-md px-3 text-sm font-medium text-slate-500 hover:bg-slate-100">
          <Settings size={17} />
          Settings
        </button>
      </div>
    </aside>
  )
}
