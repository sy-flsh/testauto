import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useDataStore } from '../app/dataStore'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { PageHeader } from '../components/ui/PageHeader'
import { Select } from '../components/ui/Select'
import { DefectTestCasePicker } from '../features/defects/components/DefectTestCasePicker'
import type { DefectStatus, RetestStatus } from '../features/defects/types'
import { useTestCaseStore } from '../features/test-cases/store'
import { useCurrentProject } from '../hooks/useCurrentProject'
import { useCurrentWorkspace } from '../hooks/useCurrentWorkspace'
import { formatDate, toLabel, userName } from '../lib/format'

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
  const [status, setStatus] = useState<DefectStatus>('open')
  const [retestStatus, setRetestStatus] = useState<RetestStatus>('not_ready')
  const [releaseBlocking, setReleaseBlocking] = useState(false)
  const [selectedTestCaseIds, setSelectedTestCaseIds] = useState<string[]>([])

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
                setStatus(defect.status)
                setRetestStatus(defect.retestStatus)
                setReleaseBlocking(defect.releaseBlocking)
                setSelectedTestCaseIds(defect.linkedTestCaseIds)
                setIsUpdating(true)
              }}
            >
              상태 업데이트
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
          <div className="grid gap-4">
            <div className="grid gap-3 md:grid-cols-[160px_180px_180px_auto]">
              <Select value={status} onChange={(event) => setStatus(event.target.value as DefectStatus)}>
                <option value="open">미해결</option>
                <option value="in_progress">진행 중</option>
                <option value="resolved">해결됨</option>
                <option value="closed">종료</option>
              </Select>
              <Select
                value={retestStatus}
                onChange={(event) => setRetestStatus(event.target.value as RetestStatus)}
              >
                <option value="not_ready">준비 전</option>
                <option value="ready">재테스트 대기</option>
                <option value="passed">통과</option>
                <option value="failed">실패</option>
              </Select>
              <Select
                value={releaseBlocking ? 'yes' : 'no'}
                onChange={(event) => setReleaseBlocking(event.target.value === 'yes')}
              >
                <option value="no">릴리즈 차단 아님</option>
                <option value="yes">릴리즈 차단</option>
              </Select>
              <div className="flex gap-2 self-start">
                <Button variant="secondary" onClick={() => setIsUpdating(false)}>
                  취소
                </Button>
                <Button
                  variant="primary"
                  onClick={() => {
                    void (async () => {
                      const updated = await updateDefect(defect.id, (current) => ({
                        ...current,
                        status,
                        retestStatus,
                        releaseBlocking,
                        linkedTestCaseIds: selectedTestCaseIds,
                      }))
                      if (!updated) return
                      setIsUpdating(false)
                    })()
                  }}
                >
                  저장
                </Button>
              </div>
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
