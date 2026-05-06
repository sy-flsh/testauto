import { useState } from 'react'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { PageHeader } from '../components/ui/PageHeader'
import { Textarea } from '../components/ui/Textarea'
import { useDataStore } from '../app/dataStore'
import { useCurrentWorkspace } from '../hooks/useCurrentWorkspace'
import { formatDate } from '../lib/format'

export function SettingsPage() {
  const workspace = useCurrentWorkspace()
  const users = useDataStore((state) => state.users)
  const projects = useDataStore((state) => state.projects)
  const updateUser = useDataStore((state) => state.updateUser)
  const updateWorkspace = useDataStore((state) => state.updateWorkspace)
  const workspaceProjects = projects.filter((project) => project.workspaceId === workspace.id)
  const currentUser = users[0]
  const [profileName, setProfileName] = useState(currentUser?.name ?? '')
  const [profileEmail, setProfileEmail] = useState(currentUser?.email ?? '')
  const [profileAvatar, setProfileAvatar] = useState(currentUser?.avatarLabel ?? '')
  const [workspaceName, setWorkspaceName] = useState(workspace.name)
  const [workspaceDescription, setWorkspaceDescription] = useState(workspace.description ?? '')
  const [savedMessage, setSavedMessage] = useState('')

  function showSavedMessage(message: string) {
    setSavedMessage(message)
    window.setTimeout(() => setSavedMessage(''), 1800)
  }

  return (
    <section>
      <PageHeader
        title="설정"
        description="프로필과 워크스페이스 기본 정보를 관리합니다."
      />

      <div className="grid gap-4 xl:grid-cols-[1fr_360px]">
        <div className="grid gap-4">
          <div className="workspace-panel p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-slate-950">내 프로필</h2>
                <p className="mt-1 text-sm text-slate-500">
                  상단바와 담당자 정보에 표시되는 기본 정보를 수정합니다.
                </p>
              </div>
              <div className="grid h-10 w-10 place-items-center rounded-md bg-slate-900 text-sm font-bold text-white">
                {profileAvatar || 'U'}
              </div>
            </div>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              <label>
                <span className="text-sm font-medium text-slate-700">이름</span>
                <Input
                  className="mt-1"
                  value={profileName}
                  onChange={(event) => setProfileName(event.target.value)}
                />
              </label>
              <label>
                <span className="text-sm font-medium text-slate-700">이메일</span>
                <Input
                  className="mt-1"
                  value={profileEmail}
                  onChange={(event) => setProfileEmail(event.target.value)}
                />
              </label>
              <label>
                <span className="text-sm font-medium text-slate-700">아바타 표시</span>
                <Input
                  className="mt-1"
                  maxLength={2}
                  value={profileAvatar}
                  onChange={(event) => setProfileAvatar(event.target.value.slice(0, 2))}
                />
              </label>
            </div>
            <div className="mt-4 flex items-center gap-2">
              <Button
                variant="primary"
                onClick={() => {
                  if (!currentUser || !profileName.trim() || !profileEmail.trim()) return
                  updateUser(currentUser.id, (user) => ({
                    ...user,
                    name: profileName.trim(),
                    email: profileEmail.trim(),
                    avatarLabel: profileAvatar.trim() || profileName.trim()[0],
                  }))
                  showSavedMessage('프로필을 저장했습니다.')
                }}
              >
                프로필 저장
              </Button>
              {savedMessage ? <p className="text-sm text-emerald-600">{savedMessage}</p> : null}
            </div>
          </div>

          <div className="workspace-panel p-5">
            <h2 className="text-base font-semibold text-slate-950">워크스페이스 정보</h2>
            <div className="mt-4 grid gap-3">
              <label>
                <span className="text-sm font-medium text-slate-700">워크스페이스 이름</span>
                <Input
                  className="mt-1"
                  value={workspaceName}
                  onChange={(event) => setWorkspaceName(event.target.value)}
                />
              </label>
              <label>
                <span className="text-sm font-medium text-slate-700">설명</span>
                <Textarea
                  className="mt-1 min-h-20"
                  value={workspaceDescription}
                  onChange={(event) => setWorkspaceDescription(event.target.value)}
                />
              </label>
              <div className="grid gap-3 text-sm md:grid-cols-2">
                <div>
                  <p className="text-slate-400">식별자</p>
                  <p className="mt-1 font-mono text-slate-700">{workspace.slug}</p>
                </div>
                <div>
                  <p className="text-slate-400">생성일</p>
                  <p className="mt-1 text-slate-700">{formatDate(workspace.createdAt)}</p>
                </div>
              </div>
              <div>
                <Button
                  variant="primary"
                  onClick={() => {
                    if (!workspaceName.trim()) return
                    updateWorkspace(workspace.id, (current) => ({
                      ...current,
                      name: workspaceName.trim(),
                      description: workspaceDescription.trim() || undefined,
                    }))
                    showSavedMessage('워크스페이스 정보를 저장했습니다.')
                  }}
                >
                  워크스페이스 저장
                </Button>
              </div>
            </div>
          </div>
        </div>

        <aside className="workspace-panel p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-slate-950">프로젝트</h2>
            <Badge tone="gray">{workspaceProjects.length}개</Badge>
          </div>
          <div className="mt-4 space-y-3">
            {workspaceProjects.map((project) => (
              <div key={project.id} className="workspace-panel-muted p-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium text-slate-950">{project.name}</p>
                  <Badge tone="green">{project.status === 'active' ? '운영 중' : project.status}</Badge>
                </div>
                <p className="mt-1 text-xs text-slate-500">{project.key}</p>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </section>
  )
}
