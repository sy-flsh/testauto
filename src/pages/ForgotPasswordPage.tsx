import { ArrowLeft, MailCheck } from 'lucide-react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useDataStore } from '../app/dataStore'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'

export function ForgotPasswordPage() {
  const users = useDataStore((state) => state.users)
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmedEmail = email.trim().toLowerCase()

    if (!trimmedEmail) {
      setError('이메일을 입력하세요.')
      setMessage('')
      return
    }

    const userExists = users.some((user) => user.email.toLowerCase() === trimmedEmail)

    if (!userExists) {
      setError('등록된 이메일을 찾을 수 없습니다.')
      setMessage('')
      return
    }

    setError('')
    setMessage('비밀번호 재설정 안내를 보냈습니다. 받은 편지함을 확인하세요.')
  }

  return (
    <main className="min-h-screen bg-[#f6f7f8] px-4 py-6 text-slate-900">
      <div className="mx-auto flex min-h-[calc(100vh-48px)] w-full max-w-md items-center">
        <section className="workspace-panel w-full p-5 sm:p-6">
          <Link
            className="inline-flex h-9 items-center gap-2 rounded-md text-sm font-semibold text-slate-600 transition hover:text-slate-950"
            to="/login"
          >
            <ArrowLeft size={16} />
            로그인으로 돌아가기
          </Link>

          <div className="mt-5">
            <div className="grid h-11 w-11 place-items-center rounded-md bg-slate-950 text-white">
              <MailCheck size={20} />
            </div>
            <h1 className="mt-4 text-2xl font-semibold text-slate-950">
              비밀번호 찾기
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              가입한 이메일을 입력하면 재설정 안내를 확인할 수 있습니다.
            </p>
          </div>

          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            <label className="block">
              <span className="text-sm font-semibold text-slate-700">이메일</span>
              <Input
                autoComplete="email"
                className="mt-2"
                inputMode="email"
                onChange={(event) => {
                  setEmail(event.target.value)
                  setError('')
                  setMessage('')
                }}
                placeholder="name@example.com"
                type="email"
                value={email}
              />
            </label>

            {error ? (
              <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
                {error}
              </p>
            ) : null}

            {message ? (
              <p className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">
                {message}
              </p>
            ) : null}

            <Button className="w-full" type="submit" variant="primary">
              재설정 안내 받기
            </Button>
          </form>
        </section>
      </div>
    </main>
  )
}
