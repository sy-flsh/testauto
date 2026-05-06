import { Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useState } from 'react'
import { useDataStore } from '../app/dataStore'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { PageHeader } from '../components/ui/PageHeader'
import { Select } from '../components/ui/Select'
import { useCurrentProject } from '../hooks/useCurrentProject'
import { useCurrentWorkspace } from '../hooks/useCurrentWorkspace'
import { formatDate, toLabel, userName } from '../lib/format'

export function TestRunsPage() {
  const workspace = useCurrentWorkspace()
  const project = useCurrentProject()
  const testRuns = useDataStore((state) => state.testRuns)
  const testRunResults = useDataStore((state) => state.testRunResults)
  const createTestRun = useDataStore((state) => state.createTestRun)
  const [isCreating, setIsCreating] = useState(false)
  const [name, setName] = useState('')
  const [status, setStatus] = useState('planned')
  const rows = testRuns.filter((run) => run.projectId === project?.id)

  return (
    <section>
      <PageHeader
        title="테스트 실행"
        description="릴리즈, 스프린트, 회귀 테스트 단위 실행 기록을 관리합니다."
        actions={
          <Button variant="primary" onClick={() => setIsCreating(true)}>
            <Plus size={16} />
            새 실행
          </Button>
        }
      />
      {isCreating && project ? (
        <div className="workspace-panel mb-4 p-4">
          <div className="grid gap-3 md:grid-cols-[1fr_180px_auto]">
            <Input
              placeholder="예: 5월 정기 회귀 테스트"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
            <Select value={status} onChange={(event) => setStatus(event.target.value)}>
              <option value="planned">예정</option>
              <option value="in_progress">진행 중</option>
              <option value="completed">완료</option>
            </Select>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                onClick={() => {
                  setIsCreating(false)
                  setName('')
                  setStatus('planned')
                }}
              >
                취소
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  const trimmed = name.trim()
                  if (!trimmed) return
                  createTestRun({
                    id: `tr-${Date.now()}`,
                    workspaceId: workspace.id,
                    projectId: project.id,
                    name: trimmed,
                    status: status as 'planned' | 'in_progress' | 'completed',
                    startedAt: status === 'planned' ? undefined : new Date().toISOString(),
                    completedAt: status === 'completed' ? new Date().toISOString() : undefined,
                    createdBy: 'u-1',
                  })
                  setIsCreating(false)
                  setName('')
                  setStatus('planned')
                }}
              >
                저장
              </Button>
            </div>
          </div>
        </div>
      ) : null}
      <div className="grid gap-3">
        {rows.map((run) => {
          const results = testRunResults.filter((result) => result.testRunId === run.id)
          return (
            <Link
              key={run.id}
              to={`/w/${workspace.id}/projects/${project?.id}/test-runs/${run.id}`}
              className="workspace-panel p-4 transition hover:border-slate-300 hover:shadow-[0_3px_10px_rgba(15,23,42,0.04)]"
            >
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="font-semibold text-slate-950">{run.name}</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    담당 {userName(run.createdBy)} · 시작 {formatDate(run.startedAt)}
                  </p>
                </div>
                <Badge tone={run.status === 'completed' ? 'green' : run.status === 'in_progress' ? 'blue' : 'gray'}>
                  {toLabel(run.status)}
                </Badge>
              </div>
              <div className="mt-4 grid grid-cols-4 gap-2 text-center text-sm">
                {['passed', 'failed', 'blocked', 'untested'].map((status) => (
                  <div key={status} className="rounded-md border border-slate-200/70 bg-slate-50/70 p-3">
                    <p className="font-semibold text-slate-950">
                      {results.filter((result) => result.result === status).length}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">{toLabel(status)}</p>
                  </div>
                ))}
              </div>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
