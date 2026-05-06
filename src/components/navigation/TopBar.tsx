import { Command, LogOut, Plus, Search } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useDataStore } from '../../app/dataStore'
import { useAppStore } from '../../app/store'
import { useCurrentProject } from '../../hooks/useCurrentProject'
import { useCurrentWorkspace } from '../../hooks/useCurrentWorkspace'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'

export function TopBar() {
  const navigate = useNavigate()
  const workspace = useCurrentWorkspace()
  const project = useCurrentProject()
  const query = useAppStore((state) => state.globalQuery)
  const setGlobalQuery = useAppStore((state) => state.setGlobalQuery)
  const currentUserId = useAppStore((state) => state.currentUserId)
  const logout = useAppStore((state) => state.logout)
  const users = useDataStore((state) => state.users)
  const currentUser = users.find((user) => user.id === currentUserId) ?? users[0]

  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b border-slate-200/70 bg-white/95 px-4 backdrop-blur">
      <div className="relative max-w-2xl flex-1">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          size={16}
        />
        <Input
          className="pl-9"
          placeholder="테스트 케이스, 실행, 이슈 검색"
          value={query}
          onChange={(event) => {
            setGlobalQuery(event.target.value)
            if (event.target.value.trim()) {
              navigate(`/w/${workspace.id}/search`)
            }
          }}
        />
      </div>
      <Button
        variant="secondary"
        className="hidden md:inline-flex"
        onClick={() => {
          if (!project) return
          navigate(`/w/${workspace.id}/projects/${project.id}/test-cases?create=case`)
        }}
      >
        <Command size={15} />
        빠른 추가
      </Button>
      <Button
        variant="primary"
        onClick={() => {
          if (!project) return
          navigate(`/w/${workspace.id}/projects/${project.id}/test-cases?create=case`)
        }}
      >
        <Plus size={16} />
        새로 만들기
      </Button>
      <div className="hidden min-w-0 items-center gap-2 md:flex">
        <div className="grid h-9 w-9 place-items-center rounded-md bg-slate-900 text-xs font-bold text-white shadow-sm">
          {currentUser?.avatarLabel ?? 'U'}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-slate-800">
            {currentUser?.name ?? '사용자'}
          </p>
          <p className="truncate text-xs text-slate-500">{currentUser?.email}</p>
        </div>
      </div>
      <Button
        aria-label="로그아웃"
        className="px-2"
        onClick={() => {
          logout()
          navigate('/login', { replace: true })
        }}
      >
        <LogOut size={16} />
      </Button>
    </header>
  )
}
