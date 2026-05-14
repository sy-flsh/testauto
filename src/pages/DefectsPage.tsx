import { Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useDataStore } from '../app/dataStore'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { PageHeader } from '../components/ui/PageHeader'
import { Select } from '../components/ui/Select'
import { DefectTestCasePicker } from '../features/defects/components/DefectTestCasePicker'
import { useCurrentProject } from '../hooks/useCurrentProject'
import { useCurrentWorkspace } from '../hooks/useCurrentWorkspace'
import { formatDate, toLabel, userName } from '../lib/format'
import { useMemo, useState } from 'react'

export function DefectsPage() {
  const workspace = useCurrentWorkspace()
  const project = useCurrentProject()
  const defects = useDataStore((state) => state.defects)
  const isLoadingDefects = useDataStore((state) => state.isLoadingDefects)
  const hasLoadedDefects = useDataStore((state) => state.hasLoadedDefects)
  const defectMessage = useDataStore((state) => state.defectMessage)
  const defectMessageTone = useDataStore((state) => state.defectMessageTone)
  const clearDefectMessage = useDataStore((state) => state.clearDefectMessage)
  const createDefect = useDataStore((state) => state.createDefect)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [isCreating, setIsCreating] = useState(false)
  const [title, setTitle] = useState('')
  const [severity, setSeverity] = useState('major')
  const [selectedTestCaseIds, setSelectedTestCaseIds] = useState<string[]>([])

  const rows = useMemo(
    () =>
      defects.filter((defect) => {
        const matchesProject = defect.projectId === project?.id
        const matchesQuery = defect.title.toLowerCase().includes(query.toLowerCase())
        const matchesStatus = status === 'all' || defect.status === status
        return matchesProject && matchesQuery && matchesStatus
      }),
    [defects, project?.id, query, status],
  )

  return (
    <section>
      <PageHeader
        title="이슈"
        description="실패한 실행 결과와 연결된 이슈를 추적합니다."
        actions={
          <Button
            variant="primary"
            onClick={() => {
              setSelectedTestCaseIds([])
              setIsCreating(true)
            }}
          >
            <Plus size={16} />
            새 이슈
          </Button>
        }
      />
      {defectMessage ? (
        <div
          className={`mb-4 rounded-md border px-4 py-3 text-sm ${
            defectMessageTone === 'error'
              ? 'border-rose-200 bg-rose-50 text-rose-700'
              : 'border-amber-200 bg-amber-50 text-amber-800'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <p>{defectMessage}</p>
            <button
              className="text-xs font-medium text-slate-500 transition hover:text-slate-700"
              type="button"
              onClick={clearDefectMessage}
            >
              닫기
            </button>
          </div>
        </div>
      ) : null}
      {isLoadingDefects && !hasLoadedDefects ? (
        <div className="mb-4 rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
          이슈 정보를 불러오는 중입니다.
        </div>
      ) : null}
      {isCreating && project ? (
        <div className="workspace-panel mb-4 p-4">
          <div className="grid gap-3 md:grid-cols-[1fr_160px_auto]">
            <Input
              placeholder="예: 결제 완료 후 영수증 버튼이 보이지 않음"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
            <Select value={severity} onChange={(event) => setSeverity(event.target.value)}>
              <option value="minor">경미</option>
              <option value="major">중요</option>
              <option value="critical">긴급</option>
              <option value="blocker">차단</option>
            </Select>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                onClick={() => {
                  setIsCreating(false)
                  setTitle('')
                  setSeverity('major')
                  setSelectedTestCaseIds([])
                }}
              >
                취소
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  void (async () => {
                    const trimmed = title.trim()
                    if (!trimmed) return
                    const created = await createDefect({
                      id: `df-${Date.now()}`,
                      workspaceId: workspace.id,
                      projectId: project.id,
                      title: trimmed,
                      status: 'open',
                      severity: severity as 'minor' | 'major' | 'critical' | 'blocker',
                      priority: severity === 'minor' ? 'medium' : 'high',
                      linkedTestCaseIds: selectedTestCaseIds,
                      linkedRunResultIds: [],
                      assignee: 'u-1',
                      releaseBlocking: severity === 'critical' || severity === 'blocker',
                      retestStatus: 'not_ready',
                      createdAt: new Date().toISOString(),
                      updatedAt: new Date().toISOString(),
                      source: 'local',
                    })
                    if (!created) return
                    setIsCreating(false)
                    setTitle('')
                    setSeverity('major')
                    setSelectedTestCaseIds([])
                  })()
                }}
              >
                저장
              </Button>
            </div>
          </div>
          <DefectTestCasePicker
            className="mt-4 border-t border-slate-100 pt-4"
            projectId={project.id}
            selectedIds={selectedTestCaseIds}
            onChange={setSelectedTestCaseIds}
            compact
          />
        </div>
      ) : null}
      <div className="mb-3 flex flex-col gap-2 rounded-lg border border-slate-200/70 bg-white p-3 shadow-[0_1px_1px_rgba(15,23,42,0.025)] md:flex-row">
        <Input placeholder="이슈 검색" value={query} onChange={(event) => setQuery(event.target.value)} />
        <Select value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="all">전체 상태</option>
          <option value="open">미해결</option>
          <option value="in_progress">진행 중</option>
          <option value="resolved">해결됨</option>
          <option value="closed">종료</option>
        </Select>
      </div>
      <div className="grid gap-3">
        {rows.map((defect) => (
          <Link
            key={defect.id}
            to={`/w/${workspace.id}/projects/${project?.id}/defects/${defect.id}`}
            className="workspace-panel p-4 transition hover:border-slate-300 hover:shadow-[0_3px_10px_rgba(15,23,42,0.04)]"
          >
            <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
              <div>
                <h2 className="font-semibold text-slate-950">{defect.title}</h2>
                <p className="mt-1 text-sm text-slate-500">{defect.description}</p>
                <p className="mt-3 text-xs text-slate-500">
                  담당 {userName(defect.assignee)} · 생성 {formatDate(defect.createdAt)}
                </p>
              </div>
              <div className="flex gap-2">
                <Badge tone={defect.status === 'open' ? 'red' : 'blue'}>{toLabel(defect.status)}</Badge>
                <Badge tone={defect.severity === 'critical' || defect.severity === 'blocker' ? 'red' : 'amber'}>
                  {toLabel(defect.severity)}
                </Badge>
                <Badge tone={defect.linkedTestCaseIds.length > 0 ? 'blue' : 'gray'}>
                  {defect.linkedTestCaseIds.length > 0
                    ? `테스트 케이스 ${defect.linkedTestCaseIds.length}개`
                    : '연결 없음'}
                </Badge>
              </div>
            </div>
          </Link>
        ))}
        {!rows.length ? <p className="workspace-panel p-6 text-sm text-slate-500">조건에 맞는 이슈가 없습니다.</p> : null}
      </div>
    </section>
  )
}
