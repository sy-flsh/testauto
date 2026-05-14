import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useDataStore } from '../app/dataStore'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { PageHeader } from '../components/ui/PageHeader'
import { Select } from '../components/ui/Select'
import { Textarea } from '../components/ui/Textarea'
import { users } from '../data/mockData'
import { DefectTestCasePicker } from '../features/defects/components/DefectTestCasePicker'
import type { DefectStatus, RetestStatus, Severity } from '../features/defects/types'
import { useTestCaseStore } from '../features/test-cases/store'
import { useCurrentProject } from '../hooks/useCurrentProject'
import { useCurrentWorkspace } from '../hooks/useCurrentWorkspace'
import { formatDate, toLabel, userName } from '../lib/format'
import type { Priority } from '../types/common'

const defectStatuses: DefectStatus[] = ['open', 'in_progress', 'resolved', 'closed']
const severities: Severity[] = ['minor', 'major', 'critical', 'blocker']
const priorities: Priority[] = ['low', 'medium', 'high', 'critical']
const retestStatuses: RetestStatus[] = ['not_ready', 'ready', 'passed', 'failed']

export function DefectDetailPage() {
  const { defectId } = useParams()
  const navigate = useNavigate()
  const workspace = useCurrentWorkspace()
  const project = useCurrentProject()
  const defects = useDataStore((state) => state.defects)
  const isLoadingDefects = useDataStore((state) => state.isLoadingDefects)
  const hasLoadedDefects = useDataStore((state) => state.hasLoadedDefects)
  const defectMessage = useDataStore((state) => state.defectMessage)
  const defectMessageTone = useDataStore((state) => state.defectMessageTone)
  const clearDefectMessage = useDataStore((state) => state.clearDefectMessage)
  const hydrateDefect = useDataStore((state) => state.hydrateDefect)
  const updateDefect = useDataStore((state) => state.updateDefect)
  const deleteDefect = useDataStore((state) => state.deleteDefect)
  const testCases = useTestCaseStore((state) => state.testCases)
  const [isUpdating, setIsUpdating] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const defect = defects.find((item) => item.id === defectId)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState<DefectStatus>('open')
  const [severity, setSeverity] = useState<Severity>('major')
  const [priority, setPriority] = useState<Priority>('medium')
  const [assignee, setAssignee] = useState('')
  const [retestStatus, setRetestStatus] = useState<RetestStatus>('not_ready')
  const [releaseBlocking, setReleaseBlocking] = useState(false)
  const [selectedTestCaseIds, setSelectedTestCaseIds] = useState<string[]>([])
  const [formError, setFormError] = useState('')

  useEffect(() => {
    if (!defectId) return
    void hydrateDefect(defectId)
  }, [defectId, hydrateDefect])

  if (!defect && (isLoadingDefects || !hasLoadedDefects)) {
    return (
      <section className="workspace-panel p-5 text-sm text-slate-500">
        이슈 정보를 불러오는 중입니다.
      </section>
    )
  }

  if (!defect) {
    return <Navigate to={`/w/${workspace.id}/projects/${project?.id}/defects`} replace />
  }

  const linkedCases = defect
    ? testCases.filter((item) => defect.linkedTestCaseIds.includes(item.id))
    : []

  return (
    <section>
      <PageHeader
        title={defect.title}
        description={defect.description}
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              onClick={() => {
                if (!window.confirm('이 이슈를 삭제할까요?')) return
                void (async () => {
                  setIsDeleting(true)
                  const deleted = await deleteDefect(defect.id)
                  setIsDeleting(false)
                  if (!deleted) return
                  navigate(`/w/${workspace.id}/projects/${project?.id}/defects`)
                })()
              }}
              disabled={isDeleting}
            >
              삭제
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                setTitle(defect.title)
                setDescription(defect.description ?? '')
                setStatus(defect.status)
                setSeverity(defect.severity)
                setPriority(defect.priority)
                setAssignee(defect.assignee ?? '')
                setRetestStatus(defect.retestStatus)
                setReleaseBlocking(defect.releaseBlocking)
                setSelectedTestCaseIds(defect.linkedTestCaseIds)
                setFormError('')
                setIsUpdating(true)
              }}
            >
              결함 수정
            </Button>
          </div>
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
      {isUpdating ? (
        <div className="workspace-panel mb-4 p-4">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-950">결함 수정</h2>
              <p className="mt-1 text-sm text-slate-500">기본 정보, 상태, 재테스트 정보, 연결 테스트 케이스를 저장합니다.</p>
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => setIsUpdating(false)}>
                취소
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  void (async () => {
                    const trimmedTitle = title.trim()
                    if (!trimmedTitle) {
                      setFormError('제목을 입력하세요.')
                      return
                    }
                    if (
                      !defectStatuses.includes(status) ||
                      !severities.includes(severity) ||
                      !priorities.includes(priority) ||
                      !retestStatuses.includes(retestStatus)
                    ) {
                      setFormError('상태, 심각도, 우선순위를 허용된 값으로 선택하세요.')
                      return
                    }

                    const updated = await updateDefect(defect.id, (current) => ({
                      ...current,
                      title: trimmedTitle,
                      description: description.trim() || undefined,
                      status,
                      severity,
                      priority,
                      assignee: assignee || undefined,
                      releaseBlocking,
                      retestStatus,
                      linkedTestCaseIds: selectedTestCaseIds,
                    }))
                    if (!updated) return
                    setFormError('')
                    setIsUpdating(false)
                  })()
                }}
              >
                변경사항 저장
              </Button>
            </div>
          </div>
          {formError ? (
            <p className="mb-3 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{formError}</p>
          ) : null}
          <div className="grid gap-4">
            <div className="grid gap-3">
              <label className="grid gap-1 text-sm font-medium text-slate-700">
                제목
                <Input value={title} onChange={(event) => setTitle(event.target.value)} />
              </label>
              <label className="grid gap-1 text-sm font-medium text-slate-700">
                설명
                <Textarea value={description} onChange={(event) => setDescription(event.target.value)} />
              </label>
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              <label className="grid gap-1 text-sm font-medium text-slate-700">
                상태
                <Select value={status} onChange={(event) => setStatus(event.target.value as DefectStatus)}>
                  <option value="open">미해결</option>
                  <option value="in_progress">진행 중</option>
                  <option value="resolved">해결됨</option>
                  <option value="closed">종료</option>
                </Select>
              </label>
              <label className="grid gap-1 text-sm font-medium text-slate-700">
                심각도
                <Select value={severity} onChange={(event) => setSeverity(event.target.value as Severity)}>
                  <option value="minor">경미</option>
                  <option value="major">중요</option>
                  <option value="critical">긴급</option>
                  <option value="blocker">차단</option>
                </Select>
              </label>
              <label className="grid gap-1 text-sm font-medium text-slate-700">
                우선순위
                <Select value={priority} onChange={(event) => setPriority(event.target.value as Priority)}>
                  <option value="low">낮음</option>
                  <option value="medium">보통</option>
                  <option value="high">높음</option>
                  <option value="critical">긴급</option>
                </Select>
              </label>
              <label className="grid gap-1 text-sm font-medium text-slate-700">
                담당자
                <Input
                  list="defect-assignee-options"
                  placeholder="담당자 ID 또는 이름"
                  value={assignee}
                  onChange={(event) => setAssignee(event.target.value)}
                />
                <datalist id="defect-assignee-options">
                  {users.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.name}
                    </option>
                  ))}
                </datalist>
              </label>
              <label className="grid gap-1 text-sm font-medium text-slate-700">
                릴리즈 차단 여부
                <Select
                  value={releaseBlocking ? 'yes' : 'no'}
                  onChange={(event) => setReleaseBlocking(event.target.value === 'yes')}
                >
                  <option value="no">릴리즈 차단 아님</option>
                  <option value="yes">릴리즈 차단</option>
                </Select>
              </label>
              <label className="grid gap-1 text-sm font-medium text-slate-700">
                재테스트 상태
                <Select
                  value={retestStatus}
                  onChange={(event) => setRetestStatus(event.target.value as RetestStatus)}
                >
                  <option value="not_ready">준비 전</option>
                  <option value="ready">재테스트 대기</option>
                  <option value="passed">통과</option>
                  <option value="failed">실패</option>
                </Select>
              </label>
            </div>
            <DefectTestCasePicker
              className="border-t border-slate-100 pt-4"
              projectId={project?.id}
              selectedIds={selectedTestCaseIds}
              onChange={setSelectedTestCaseIds}
              compact
            />
          </div>
        </div>
      ) : null}
      <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
        <div className="workspace-panel p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-slate-950">연결된 테스트 케이스</h2>
            <Badge tone={linkedCases.length > 0 ? 'blue' : 'gray'}>
              {linkedCases.length > 0 ? `테스트 케이스 ${linkedCases.length}개` : '연결 없음'}
            </Badge>
          </div>
          <div className="mt-4 space-y-3">
            {linkedCases.length > 0 ? (
              linkedCases.map((testCase) => (
                <Link
                  key={testCase.id}
                  to={`/w/${workspace.id}/projects/${project?.id}/test-cases/${testCase.id}`}
                  className="workspace-panel-muted block p-3 transition hover:border-slate-300 hover:bg-slate-50"
                >
                  <p className="font-medium text-slate-950">{testCase.title}</p>
                  <p className="mt-1 text-sm text-slate-500">{testCase.description}</p>
                </Link>
              ))
            ) : (
              <p className="text-sm text-slate-500">연결된 테스트 케이스가 없습니다.</p>
            )}
          </div>
        </div>
        <aside className="workspace-panel p-5">
          <h2 className="text-base font-semibold text-slate-950">속성</h2>
          <dl className="mt-4 space-y-4 text-sm">
            <div>
              <dt className="text-slate-400">상태</dt>
              <dd className="mt-1"><Badge tone="red">{toLabel(defect.status)}</Badge></dd>
            </div>
            <div>
              <dt className="text-slate-400">심각도</dt>
              <dd className="mt-1"><Badge tone="amber">{toLabel(defect.severity)}</Badge></dd>
            </div>
            <div>
              <dt className="text-slate-400">우선순위</dt>
              <dd className="mt-1"><Badge tone="blue">{toLabel(defect.priority)}</Badge></dd>
            </div>
            <div>
              <dt className="text-slate-400">담당자</dt>
              <dd className="mt-1 text-slate-700">{userName(defect.assignee)}</dd>
            </div>
            <div>
              <dt className="text-slate-400">생성일</dt>
              <dd className="mt-1 text-slate-700">{formatDate(defect.createdAt)}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </section>
  )
}
