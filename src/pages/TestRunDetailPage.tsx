import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { useMemo, useState } from 'react'
import { useDataStore } from '../app/dataStore'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { PageHeader } from '../components/ui/PageHeader'
import { Select } from '../components/ui/Select'
import { useTestCaseStore } from '../features/test-cases/store'
import type { TestResultStatus } from '../features/test-runs/types'
import { useCurrentProject } from '../hooks/useCurrentProject'
import { useCurrentWorkspace } from '../hooks/useCurrentWorkspace'
import { formatDate, toLabel, userName } from '../lib/format'
import type { StatusTone } from '../types/common'

function priorityTone(priority?: string): StatusTone {
  if (priority === 'critical') return 'red'
  if (priority === 'high') return 'amber'
  if (priority === 'medium') return 'blue'
  return 'gray'
}

function statusTone(status?: string): StatusTone {
  if (status === 'ready') return 'green'
  if (status === 'deprecated') return 'gray'
  return 'amber'
}

function resultTone(result: TestResultStatus): StatusTone {
  if (result === 'passed') return 'green'
  if (result === 'failed') return 'red'
  if (result === 'blocked') return 'amber'
  if (result === 'skipped') return 'blue'
  return 'gray'
}

const resultStatusOptions: TestResultStatus[] = [
  'untested',
  'passed',
  'failed',
  'blocked',
  'skipped',
]

export function TestRunDetailPage() {
  const { runId } = useParams()
  const navigate = useNavigate()
  const workspace = useCurrentWorkspace()
  const project = useCurrentProject()
  const testRuns = useDataStore((state) => state.testRuns)
  const testRunResults = useDataStore((state) => state.testRunResults)
  const createTestRunResult = useDataStore((state) => state.createTestRunResult)
  const updateTestRunResult = useDataStore((state) => state.updateTestRunResult)
  const testCases = useTestCaseStore((state) => state.testCases)
  const [isAddingResult, setIsAddingResult] = useState(false)
  const [selectedCaseId, setSelectedCaseId] = useState('')
  const [selectedResultId, setSelectedResultId] = useState('')
  const [statusMenuResultId, setStatusMenuResultId] = useState('')
  const [resultStatus, setResultStatus] = useState<TestResultStatus>('passed')
  const [note, setNote] = useState('')
  const run = testRuns.find((item) => item.id === runId)
  const projectCases = testCases.filter((testCase) => testCase.projectId === run?.projectId)
  const results = testRunResults.filter((result) => result.testRunId === run?.id)
  const defaultCaseId = selectedCaseId || projectCases[0]?.id
  const existingResultCaseIds = useMemo(
    () => new Set(results.map((result) => result.testCaseId)),
    [results],
  )
  const selectedResult = useMemo(
    () => results.find((result) => result.id === selectedResultId) ?? results[0],
    [results, selectedResultId],
  )
  const selectedTestCase = selectedResult
    ? testCases.find((item) => item.id === selectedResult.testCaseId)
    : undefined
  const resultSummary = useMemo(
    () => ({
      total: results.length,
      passed: results.filter((result) => result.result === 'passed').length,
      failed: results.filter((result) => result.result === 'failed').length,
      blocked: results.filter((result) => result.result === 'blocked').length,
      skipped: results.filter((result) => result.result === 'skipped').length,
      untested: results.filter((result) => result.result === 'untested').length,
    }),
    [results],
  )
  const summaryCards: Array<{
    key: string
    label: string
    value: number
    tone: StatusTone
  }> = [
    { key: 'total', label: '전체', value: resultSummary.total, tone: 'blue' },
    { key: 'passed', label: '통과', value: resultSummary.passed, tone: 'green' },
    { key: 'failed', label: '실패', value: resultSummary.failed, tone: 'red' },
    { key: 'blocked', label: '차단', value: resultSummary.blocked, tone: 'amber' },
    { key: 'skipped', label: '건너뜀', value: resultSummary.skipped, tone: 'blue' },
    { key: 'untested', label: '미실행', value: resultSummary.untested, tone: 'gray' },
  ]

  function handleResultStatusChange(
    resultId: string,
    nextStatus: TestResultStatus,
  ) {
    updateTestRunResult(resultId, (current) => {
      if (nextStatus === 'untested') {
        return {
          ...current,
          result: nextStatus,
          executedAt: undefined,
          executedBy: undefined,
          triageStatus: 'none',
        }
      }

      return {
        ...current,
        result: nextStatus,
        executedAt: new Date().toISOString(),
        executedBy: current.executedBy ?? 'u-1',
        triageStatus: nextStatus === 'failed' ? 'needs_triage' : 'none',
      }
    })
    setStatusMenuResultId('')
  }

  if (!run) {
    return <Navigate to={`/w/${workspace.id}/projects/${project?.id}/test-runs`} replace />
  }

  return (
    <section>
      <PageHeader
        title={run.name}
        description={`담당 ${userName(run.createdBy)} · 시작 ${formatDate(run.startedAt)}`}
        actions={
          <Button variant="primary" onClick={() => setIsAddingResult(true)}>
            결과 추가
          </Button>
        }
      />
      <div className="workspace-panel mb-4 p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase text-slate-400">
              실행 요약
            </p>
            <h2 className="mt-1 text-lg font-semibold text-slate-950">
              {run.name}
            </h2>
            {run.description ? (
              <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">
                {run.description}
              </p>
            ) : null}
          </div>
          <Badge
            tone={
              run.status === 'completed'
                ? 'green'
                : run.status === 'in_progress'
                  ? 'blue'
                  : 'gray'
            }
          >
            {toLabel(run.status)}
          </Badge>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-6">
          {summaryCards.map((item) => (
            <div
              key={item.key}
              className="rounded-md border border-slate-200/70 bg-slate-50/70 p-3"
            >
              <Badge tone={item.tone}>{item.label}</Badge>
              <p className="mt-3 text-2xl font-semibold text-slate-950">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </div>
      {isAddingResult ? (
        <div className="workspace-panel mb-4 p-4">
          <div className="grid gap-3 lg:grid-cols-[1.2fr_160px_1fr_auto]">
            <Select
              value={defaultCaseId}
              onChange={(event) => setSelectedCaseId(event.target.value)}
            >
              {projectCases.map((testCase) => (
                <option key={testCase.id} value={testCase.id}>
                  {existingResultCaseIds.has(testCase.id) ? '기존 결과 있음 · ' : ''}
                  {testCase.title}
                </option>
              ))}
            </Select>
            <Select
              value={resultStatus}
              onChange={(event) => setResultStatus(event.target.value as TestResultStatus)}
            >
              <option value="passed">통과</option>
              <option value="failed">실패</option>
              <option value="blocked">차단</option>
              <option value="skipped">건너뜀</option>
              <option value="untested">미실행</option>
            </Select>
            <Input
              placeholder="메모"
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
            <div className="flex gap-2">
              <Button
                variant="secondary"
                onClick={() => {
                  setIsAddingResult(false)
                  setSelectedCaseId('')
                  setResultStatus('passed')
                  setNote('')
                }}
              >
                취소
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  if (!defaultCaseId) return
                  createTestRunResult({
                    id: `rr-${Date.now()}`,
                    testRunId: run.id,
                    testCaseId: defaultCaseId,
                    result: resultStatus,
                    executedBy: resultStatus === 'untested' ? undefined : 'u-1',
                    executedAt:
                      resultStatus === 'untested' ? undefined : new Date().toISOString(),
                    note: note.trim() || undefined,
                    triageStatus: resultStatus === 'failed' ? 'needs_triage' : 'none',
                    defectIds: [],
                  })
                  setIsAddingResult(false)
                  setSelectedCaseId('')
                  setResultStatus('passed')
                  setNote('')
                }}
                disabled={!defaultCaseId}
              >
                저장
              </Button>
            </div>
          </div>
          {!projectCases.length ? (
            <p className="mt-3 text-sm text-slate-500">추가할 테스트 케이스가 없습니다.</p>
          ) : null}
        </div>
      ) : null}
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_420px]">
        <div className="workspace-panel overflow-hidden">
          <table className="workspace-table">
            <thead>
              <tr>
                <th>테스트 케이스</th>
                <th>결과</th>
                <th>실행자</th>
                <th>실행일</th>
                <th>메모</th>
              </tr>
            </thead>
            <tbody>
              {results.map((result) => {
                const testCase = testCases.find((item) => item.id === result.testCaseId)
                const isSelected = selectedResult?.id === result.id
                return (
                  <tr
                    key={result.id}
                    className={`cursor-pointer transition-colors hover:bg-slate-50 ${
                      isSelected ? 'bg-slate-50' : ''
                    }`}
                    onClick={() => setSelectedResultId(result.id)}
                  >
                    <td className="font-medium text-slate-950">
                      {testCase ? (
                        <Link
                          className="hover:text-slate-700 hover:underline"
                          onClick={(event) => event.stopPropagation()}
                          to={`/w/${workspace.id}/projects/${run.projectId}/test-cases/${testCase.id}`}
                        >
                          {testCase.title}
                        </Link>
                      ) : (
                        <span className="text-slate-500">삭제된 테스트 케이스</span>
                      )}
                    </td>
                    <td>
                      <div
                        className="relative inline-flex"
                        onClick={(event) => event.stopPropagation()}
                      >
                        <button
                          className="inline-flex items-center rounded-md transition hover:opacity-80 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-200"
                          type="button"
                          onClick={() =>
                            setStatusMenuResultId((current) =>
                              current === result.id ? '' : result.id,
                            )
                          }
                        >
                          <Badge tone={resultTone(result.result)}>
                            {toLabel(result.result)} ▾
                          </Badge>
                        </button>
                        {statusMenuResultId === result.id ? (
                          <div className="absolute left-0 top-8 z-20 w-32 rounded-md border border-slate-200 bg-white p-1 shadow-lg">
                            {resultStatusOptions.map((status) => (
                              <button
                                key={status}
                                className={`flex w-full items-center justify-between rounded px-2 py-1.5 text-left text-sm transition hover:bg-slate-50 ${
                                  status === result.result
                                    ? 'font-semibold text-slate-950'
                                    : 'text-slate-600'
                                }`}
                                type="button"
                                onClick={() => handleResultStatusChange(result.id, status)}
                              >
                                <span>{toLabel(status)}</span>
                                {status === result.result ? <span>✓</span> : null}
                              </button>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    </td>
                    <td className="text-slate-600">{userName(result.executedBy)}</td>
                    <td className="text-slate-500">{formatDate(result.executedAt)}</td>
                    <td className="text-slate-600">{result.note ?? '-'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {!results.length ? (
            <div className="p-6 text-sm text-slate-500">
              아직 등록된 실행 결과가 없습니다.
            </div>
          ) : null}
        </div>

        <aside className="workspace-panel p-5">
          <div className="mb-4">
            <p className="text-xs font-semibold uppercase text-slate-400">검증 기준</p>
            <h2 className="mt-1 text-lg font-semibold text-slate-950">
              테스트 케이스 미리보기
            </h2>
          </div>

          {!selectedResult || !selectedTestCase ? (
            <div className="rounded-md border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
              연결된 테스트 케이스를 찾을 수 없습니다.
            </div>
          ) : (
            <div className="space-y-5">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={statusTone(selectedTestCase.status)}>
                    {toLabel(selectedTestCase.status)}
                  </Badge>
                  <Badge tone={priorityTone(selectedTestCase.priority)}>
                    {toLabel(selectedTestCase.priority)}
                  </Badge>
                </div>
                <h3 className="mt-3 text-base font-semibold leading-6 text-slate-950">
                  {selectedTestCase.title}
                </h3>
                {selectedTestCase.description ? (
                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    {selectedTestCase.description}
                  </p>
                ) : null}
              </div>

              {selectedTestCase.tags.length ? (
                <div className="flex flex-wrap gap-1">
                  {selectedTestCase.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-500"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              ) : null}

              <div>
                <h4 className="text-sm font-semibold text-slate-800">사전조건</h4>
                <p className="mt-2 rounded-md bg-slate-50 px-3 py-2 text-sm leading-6 text-slate-600">
                  {selectedTestCase.preconditions ?? '사전조건이 없습니다.'}
                </p>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-slate-800">테스트 절차</h4>
                {selectedTestCase.steps.length ? (
                  <div className="mt-2 space-y-2">
                    {selectedTestCase.steps.map((step) => (
                      <div
                        key={step.id}
                        className="rounded-md border border-slate-200 bg-white p-3"
                      >
                        <p className="text-xs font-semibold text-slate-400">
                          {step.order}단계
                        </p>
                        <p className="mt-2 text-sm font-medium text-slate-800">
                          {step.action}
                        </p>
                        <p className="mt-2 text-sm leading-6 text-slate-500">
                          기대 결과: {step.expectedResult}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 rounded-md bg-slate-50 px-3 py-2 text-sm text-slate-500">
                    등록된 테스트 절차가 없습니다.
                  </p>
                )}
              </div>

              <Button
                variant="secondary"
                onClick={() => {
                  navigate(
                    `/w/${workspace.id}/projects/${run.projectId}/test-cases/${selectedTestCase.id}`,
                  )
                }}
              >
                테스트 케이스 상세 보기
              </Button>
            </div>
          )}
        </aside>
      </div>
    </section>
  )
}
