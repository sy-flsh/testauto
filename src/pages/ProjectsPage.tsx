import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useDataStore } from '../app/dataStore'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { PageHeader } from '../components/ui/PageHeader'
import { useTestCaseStore } from '../features/test-cases/store'
import { useCurrentWorkspace } from '../hooks/useCurrentWorkspace'

export function ProjectsPage() {
  const workspace = useCurrentWorkspace()
  const projects = useDataStore((state) => state.projects)
  const testRuns = useDataStore((state) => state.testRuns)
  const createProject = useDataStore((state) => state.createProject)
  const testCases = useTestCaseStore((state) => state.testCases)
  const [isCreating, setIsCreating] = useState(false)
  const [name, setName] = useState('')
  const [key, setKey] = useState('')
  const rows = projects.filter((project) => project.workspaceId === workspace.id)

  return (
    <section>
      <PageHeader
        title="프로젝트"
        description="워크스페이스 내부의 제품, 플랫폼, 릴리즈 단위 테스트 자산을 분리합니다."
        actions={
          <Button variant="primary" onClick={() => setIsCreating(true)}>
            <Plus size={16} />
            새 프로젝트
          </Button>
        }
      />
      {isCreating ? (
        <div className="workspace-panel mb-4 p-4">
          <div className="grid gap-3 md:grid-cols-[1fr_140px_auto]">
            <Input
              placeholder="예: 관리자 콘솔"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
            <Input
              placeholder="키"
              value={key}
              onChange={(event) => setKey(event.target.value.toUpperCase())}
            />
            <div className="flex gap-2">
              <Button
                variant="secondary"
                onClick={() => {
                  setIsCreating(false)
                  setName('')
                  setKey('')
                }}
              >
                취소
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  const trimmedName = name.trim()
                  const trimmedKey = key.trim()
                  if (!trimmedName || !trimmedKey) return
                  createProject({
                    id: `p-${Date.now()}`,
                    workspaceId: workspace.id,
                    name: trimmedName,
                    key: trimmedKey,
                    description: `${trimmedName} 테스트 자산`,
                    status: 'active',
                    createdAt: new Date().toISOString(),
                  })
                  setIsCreating(false)
                  setName('')
                  setKey('')
                }}
              >
                저장
              </Button>
            </div>
          </div>
        </div>
      ) : null}
      <div className="workspace-panel overflow-hidden">
        <table className="workspace-table">
          <thead>
            <tr>
              <th>프로젝트</th>
              <th>키</th>
              <th>상태</th>
              <th>케이스</th>
              <th>실행</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((project) => (
              <tr key={project.id}>
                <td>
                  <p className="font-medium text-slate-950">{project.name}</p>
                  <p className="text-slate-500">{project.description}</p>
                </td>
                <td className="font-mono text-slate-600">{project.key}</td>
                <td>
                  <Badge tone="green">{project.status === 'active' ? '운영 중' : project.status}</Badge>
                </td>
                <td className="text-slate-700">
                  {testCases.filter((item) => item.projectId === project.id).length}
                </td>
                <td className="text-slate-700">
                  {testRuns.filter((item) => item.projectId === project.id).length}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
