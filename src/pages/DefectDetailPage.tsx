import { Navigate, useParams } from 'react-router-dom'
import { useState } from 'react'
import { useDataStore } from '../app/dataStore'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { PageHeader } from '../components/ui/PageHeader'
import { Select } from '../components/ui/Select'
import type { DefectStatus, RetestStatus } from '../features/defects/types'
import { useTestCaseStore } from '../features/test-cases/store'
import { useCurrentProject } from '../hooks/useCurrentProject'
import { useCurrentWorkspace } from '../hooks/useCurrentWorkspace'
import { formatDate, toLabel, userName } from '../lib/format'

export function DefectDetailPage() {
  const { defectId } = useParams()
  const workspace = useCurrentWorkspace()
  const project = useCurrentProject()
  const defects = useDataStore((state) => state.defects)
  const updateDefect = useDataStore((state) => state.updateDefect)
  const testCases = useTestCaseStore((state) => state.testCases)
  const [isUpdating, setIsUpdating] = useState(false)
  const defect = defects.find((item) => item.id === defectId)
  const [status, setStatus] = useState<DefectStatus>('open')
  const [retestStatus, setRetestStatus] = useState<RetestStatus>('not_ready')
  const [releaseBlocking, setReleaseBlocking] = useState(false)

  if (!defect) {
    return <Navigate to={`/w/${workspace.id}/projects/${project?.id}/defects`} replace />
  }

  const linkedCases = testCases.filter((item) => defect.linkedTestCaseIds.includes(item.id))

  return (
    <section>
      <PageHeader
        title={defect.title}
        description={defect.description}
        actions={
          <Button
            variant="primary"
            onClick={() => {
              setStatus(defect.status)
              setRetestStatus(defect.retestStatus)
              setReleaseBlocking(defect.releaseBlocking)
              setIsUpdating(true)
            }}
          >
            상태 업데이트
          </Button>
        }
      />
      {isUpdating ? (
        <div className="workspace-panel mb-4 p-4">
          <div className="grid gap-3 md:grid-cols-[160px_180px_180px_auto]">
            <Select
              value={status}
              onChange={(event) => setStatus(event.target.value as DefectStatus)}
            >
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
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => setIsUpdating(false)}>
                취소
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  updateDefect(defect.id, (current) => ({
                    ...current,
                    status,
                    retestStatus,
                    releaseBlocking,
                  }))
                  setIsUpdating(false)
                }}
              >
                저장
              </Button>
            </div>
          </div>
        </div>
      ) : null}
      <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
        <div className="workspace-panel p-5">
          <h2 className="text-base font-semibold text-slate-950">연결된 테스트 케이스</h2>
          <div className="mt-4 space-y-3">
            {linkedCases.map((testCase) => (
              <div key={testCase.id} className="workspace-panel-muted p-3">
                <p className="font-medium text-slate-950">{testCase.title}</p>
                <p className="mt-1 text-sm text-slate-500">{testCase.description}</p>
              </div>
            ))}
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
