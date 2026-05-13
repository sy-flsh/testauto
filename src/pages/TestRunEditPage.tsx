import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { useMemo, useState } from 'react'
import { useDataStore } from '../app/dataStore'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { PageHeader } from '../components/ui/PageHeader'
import { Select } from '../components/ui/Select'
import { Textarea } from '../components/ui/Textarea'
import { useCurrentProject } from '../hooks/useCurrentProject'
import { useCurrentWorkspace } from '../hooks/useCurrentWorkspace'
import { formatDate, toLabel, userName } from '../lib/format'
import type { TestRunStatus } from '../features/test-runs/types'

function resolveRunDates(
  startedAt: string | undefined,
  completedAt: string | undefined,
  nextStatus: TestRunStatus,
) {
  if (nextStatus === 'planned') {
    return { startedAt: undefined, completedAt: undefined }
  }

  if (nextStatus === 'in_progress') {
    return {
      startedAt: startedAt ?? new Date().toISOString(),
      completedAt: undefined,
    }
  }

  return {
    startedAt: startedAt ?? new Date().toISOString(),
    completedAt: completedAt ?? new Date().toISOString(),
  }
}

function TestRunEditForm({
  runId,
  workspaceId,
  projectId,
  runName,
  runDescription,
  runStatus,
  startedAt,
  completedAt,
}: {
  runId: string
  workspaceId: string
  projectId: string
  runName: string
  runDescription?: string
  runStatus: TestRunStatus
  startedAt?: string
  completedAt?: string
}) {
  const navigate = useNavigate()
  const updateTestRun = useDataStore((state) => state.updateTestRun)
  const deleteTestRun = useDataStore((state) => state.deleteTestRun)
  const [name, setName] = useState(runName)
  const [description, setDescription] = useState(runDescription ?? '')
  const [status, setStatus] = useState<TestRunStatus>(runStatus)
  const [formError, setFormError] = useState('')

  const summary = useMemo(
    () => ({
      statusLabel: toLabel(status),
      nameLabel: name.trim() || '-',
      memoLabel: description.trim() ? '입력됨' : '없음',
    }),
    [description, name, status],
  )

  async function handleSave() {
    const trimmedName = name.trim()
    if (!trimmedName) {
      setFormError('테스트 실행명을 입력하세요.')
      return
    }

    const nextDates = resolveRunDates(startedAt, completedAt, status)

    const updated = await updateTestRun(runId, (current) => ({
      ...current,
      name: trimmedName,
      description: description.trim() || undefined,
      status,
      startedAt: nextDates.startedAt,
      completedAt: nextDates.completedAt,
    }))

    if (!updated) {
      setFormError('테스트 실행 저장에 실패했습니다.')
      return
    }

    navigate(`/w/${workspaceId}/projects/${projectId}/test-runs/${runId}`)
  }

  async function handleDelete() {
    const confirmed = window.confirm('이 테스트 실행을 삭제할까요? 관련 실행 결과도 함께 삭제됩니다.')
    if (!confirmed) return

    const deleted = await deleteTestRun(runId)
    if (!deleted) {
      setFormError('테스트 실행 삭제에 실패했습니다.')
      return
    }

    navigate(`/w/${workspaceId}/projects/${projectId}/test-runs`, { replace: true })
  }

  return (
    <div className="workspace-panel p-5">
      <div className="grid gap-5 lg:grid-cols-[1.2fr_360px]">
        <div className="space-y-4">
          <label className="block">
            <span className="text-sm font-medium text-slate-700">테스트 실행명</span>
            <Input
              className="mt-1"
              value={name}
              onChange={(event) => {
                setName(event.target.value)
                setFormError('')
              }}
            />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-slate-700">설명/메모</span>
            <Textarea
              className="mt-1 min-h-28"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-slate-700">상태</span>
            <Select
              className="mt-1 w-full"
              value={status}
              onChange={(event) => setStatus(event.target.value as TestRunStatus)}
            >
              <option value="planned">예정</option>
              <option value="in_progress">진행 중</option>
              <option value="completed">완료</option>
            </Select>
          </label>

          {formError ? (
            <p className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700">
              {formError}
            </p>
          ) : null}
        </div>

        <div className="rounded-md border border-slate-200/70 bg-slate-50/70 p-4">
          <p className="text-sm font-semibold text-slate-800">요약</p>
          <div className="mt-3 space-y-2 text-sm text-slate-600">
            <div className="flex items-center justify-between gap-2">
              <span>상태</span>
              <span className="font-medium text-slate-950">{summary.statusLabel}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span>실행명</span>
              <span className="font-medium text-slate-950">{summary.nameLabel}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span>메모</span>
              <span className="font-medium text-slate-950">{summary.memoLabel}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-200/70 pt-4">
        <Button
          className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
          variant="ghost"
          onClick={handleDelete}
        >
          삭제
        </Button>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            onClick={() => navigate(`/w/${workspaceId}/projects/${projectId}/test-runs/${runId}`)}
          >
            취소
          </Button>
          <Button variant="primary" onClick={handleSave}>
            저장
          </Button>
        </div>
      </div>
    </div>
  )
}

export function TestRunEditPage() {
  const { runId } = useParams()
  const workspace = useCurrentWorkspace()
  const project = useCurrentProject()
  const run = useDataStore((state) => state.testRuns.find((item) => item.id === runId))
  const isLoadingTestRuns = useDataStore((state) => state.isLoadingTestRuns)
  const hasLoadedTestRuns = useDataStore((state) => state.hasLoadedTestRuns)
  const testRunMessage = useDataStore((state) => state.testRunMessage)
  const testRunMessageTone = useDataStore((state) => state.testRunMessageTone)

  if (!run && (isLoadingTestRuns || !hasLoadedTestRuns)) {
    return (
      <section className="workspace-panel p-5 text-sm text-slate-500">
        테스트 실행 정보를 불러오는 중입니다.
      </section>
    )
  }

  if (!run) {
    return <Navigate to={`/w/${workspace.id}/projects/${project?.id}/test-runs`} replace />
  }

  return (
    <section>
      <PageHeader
        title="테스트 실행 편집"
        description={`담당 ${userName(run.createdBy)} · 시작 ${formatDate(run.startedAt)}`}
      />
      {testRunMessage ? (
        <div
          className={`mb-4 rounded-md border px-4 py-3 text-sm ${
            testRunMessageTone === 'error'
              ? 'border-rose-200 bg-rose-50 text-rose-700'
              : 'border-amber-200 bg-amber-50 text-amber-800'
          }`}
        >
          {testRunMessage}
        </div>
      ) : null}
      <TestRunEditForm
        completedAt={run.completedAt}
        key={run.id}
        projectId={run.projectId}
        runDescription={run.description}
        runId={run.id}
        runName={run.name}
        runStatus={run.status}
        startedAt={run.startedAt}
        workspaceId={run.workspaceId}
      />
    </section>
  )
}
