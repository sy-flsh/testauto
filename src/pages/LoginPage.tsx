import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAppStore } from '../app/store'
import { useDataStore } from '../app/dataStore'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { DEMO_PASSWORD } from '../features/auth/constants'

type LoginLocationState = {
  from?: string
}

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const users = useDataStore((state) => state.users)
  const workspaces = useDataStore((state) => state.workspaces)
  const currentUserId = useAppStore((state) => state.currentUserId)
  const login = useAppStore((state) => state.login)
  const [email, setEmail] = useState(users[0]?.email ?? '')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  const redirectTo = (location.state as LoginLocationState | null)?.from ?? '/workspaces'
  const primaryWorkspaceId = workspaces[0]?.id

  const selectedUser = useMemo(
    () => users.find((user) => user.email.toLowerCase() === email.trim().toLowerCase()),
    [email, users],
  )

  if (currentUserId) {
    return <Navigate to={redirectTo} replace />
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmedEmail = email.trim().toLowerCase()
    const user = users.find((item) => item.email.toLowerCase() === trimmedEmail)

    if (!trimmedEmail || !password) {
      setError('이메일과 비밀번호를 모두 입력하세요.')
      return
    }

    if (!user || password !== DEMO_PASSWORD) {
      setError('이메일 또는 비밀번호가 올바르지 않습니다.')
      return
    }

    login(user.id)
    navigate(redirectTo, { replace: true })
  }

  return (
    <main className="min-h-screen bg-[#f6f7f8] px-4 py-6 text-slate-900">
      <div className="mx-auto grid min-h-[calc(100vh-48px)] w-full max-w-6xl items-center gap-8 lg:grid-cols-[1fr_420px]">
        <section className="hidden lg:block">
          <p className="text-sm font-semibold uppercase text-slate-500">TestOps MVP</p>
          <h1 className="mt-3 max-w-2xl text-4xl font-semibold tracking-normal text-slate-950">
            품질 운영 데이터를 한곳에서 관리하세요
          </h1>
          <div className="mt-8 grid max-w-2xl gap-3">
            {users.map((user) => (
              <button
                key={user.id}
                className="workspace-panel flex items-center justify-between p-4 text-left transition hover:border-slate-300"
                onClick={() => {
                  setEmail(user.email)
                  setError('')
                }}
                type="button"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-slate-950 text-sm font-bold text-white">
                    {user.avatarLabel}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-slate-900">
                      {user.name}
                    </span>
                    <span className="block truncate text-sm text-slate-500">
                      {user.email}
                    </span>
                  </span>
                </span>
                <ArrowRight className="shrink-0 text-slate-400" size={17} />
              </button>
            ))}
          </div>
        </section>

        <section className="workspace-panel p-5 sm:p-6">
          <div>
            <p className="text-sm font-semibold uppercase text-slate-500">로그인</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">
              계정으로 계속하기
            </h2>
          </div>

          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            <label className="block">
              <span className="text-sm font-semibold text-slate-700">이메일</span>
              <span className="relative mt-2 block">
                <Mail
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  size={16}
                />
                <Input
                  autoComplete="email"
                  className="pl-9"
                  inputMode="email"
                  onChange={(event) => {
                    setEmail(event.target.value)
                    setError('')
                  }}
                  placeholder="name@example.com"
                  type="email"
                  value={email}
                />
              </span>
            </label>

            <label className="block">
              <span className="text-sm font-semibold text-slate-700">비밀번호</span>
              <span className="relative mt-2 block">
                <LockKeyhole
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  size={16}
                />
                <Input
                  autoComplete="current-password"
                  className="pl-9 pr-10"
                  onChange={(event) => {
                    setPassword(event.target.value)
                    setError('')
                  }}
                  placeholder={DEMO_PASSWORD}
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                />
                <button
                  aria-label={showPassword ? '비밀번호 숨기기' : '비밀번호 보기'}
                  className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-md text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                  onClick={() => setShowPassword((value) => !value)}
                  type="button"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </span>
            </label>

            <div className="flex items-center justify-between gap-3">
              <p className="text-sm text-slate-500">
                {selectedUser ? selectedUser.name : '등록된 사용자'} 계정
              </p>
              <Link
                className="text-sm font-semibold text-slate-700 hover:text-slate-950"
                to="/forgot-password"
              >
                비밀번호 찾기
              </Link>
            </div>

            {error ? (
              <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
                {error}
              </p>
            ) : null}

            <Button className="w-full" type="submit" variant="primary">
              로그인
            </Button>
          </form>

          {primaryWorkspaceId ? (
            <p className="mt-5 text-center text-sm text-slate-500">
              로그인 후 첫 워크스페이스로 이동합니다.
            </p>
          ) : null}
        </section>
      </div>
    </main>
  )
}
