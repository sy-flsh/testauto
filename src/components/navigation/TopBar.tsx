import { Command, Plus, Search } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAppStore } from '../../app/store'
import { users } from '../../data/mockData'
import { useCurrentWorkspace } from '../../hooks/useCurrentWorkspace'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'

export function TopBar() {
  const navigate = useNavigate()
  const workspace = useCurrentWorkspace()
  const query = useAppStore((state) => state.globalQuery)
  const setGlobalQuery = useAppStore((state) => state.setGlobalQuery)
  const currentUser = users[0]

  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b border-slate-200 bg-white px-4">
      <div className="relative max-w-xl flex-1">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          size={16}
        />
        <Input
          className="pl-9"
          placeholder="Search test cases, runs, defects"
          value={query}
          onChange={(event) => {
            setGlobalQuery(event.target.value)
            if (event.target.value.trim()) {
              navigate(`/w/${workspace.id}/search`)
            }
          }}
        />
      </div>
      <Button variant="secondary" className="hidden md:inline-flex">
        <Command size={15} />
        Quick add
      </Button>
      <Button variant="primary">
        <Plus size={16} />
        New
      </Button>
      <div className="grid h-9 w-9 place-items-center rounded-full bg-slate-900 text-xs font-bold text-white">
        {currentUser.avatarLabel}
      </div>
    </header>
  )
}
