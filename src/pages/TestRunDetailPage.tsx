import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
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

const DRAWER_WIDTH_KEY = 'testops-mvp:test-runs:runner-drawer-width:v1'
const DEFAULT_DRAWER_WIDTH = 640
const MIN_DRAWER_WIDTH = 420
const MAX_DRAWER_WIDTH = 1120

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

export function TestRunDetailPage() {
  const { runId } = useParams()
  const workspace = useCurrentWorkspace()
  const project = useCurrentProject()
  const testRuns = useDataStore((state) => state.testRuns)
  const testRunResults = useDataStore((state) => state.testRunResults)
  const createTestRunResult = useDataStore((state) => state.createTestRunResult)
  const updateTestRunResult = useDataStore((state) => state.updateTestRunResult)
  const testCases = useTestCaseStore((state) => state.testCases)
  const [isAddingResult, setIsAddingResult] = useState(false)
  const [selectedCaseId, setSelectedCaseId] = useState('')
  const [activeResultId, setActiveResultId] = useState('')
  const [selectedResultIds, setSelectedResultIds] = useState<string[]>([])
  const [resultStatus, setResultStatus] = useState<TestResultStatus>('passed')
  const [bulkResultStatus, setBulkResultStatus] = useState<TestResultStatus | ''>('')
  const [note, setNote] = useState('')
  const [drawerNotice, setDrawerNotice] = useState('')
  const [drawerWidth, setDrawerWidth] = useState(() => {
    if (typeof window === 'undefined') return DEFAULT_DRAWER_WIDTH
    const stored = window.sessionStorage.getItem(DRAWER_WIDTH_KEY)
    const parsed = Number(stored)
    return Number.isFinite(parsed) ? parsed : DEFAULT_DRAWER_WIDTH
  })
  const [viewportWidth, setViewportWidth] = useState(() => {
    if (typeof window === 'undefined') return 0
    return window.innerWidth
  })
  const resizeStateRef = useRef({
    active: false,
    startX: 0,
    startWidth: DEFAULT_DRAWER_WIDTH,
  })
  const run = testRuns.find((item) => item.id === runId)
  const projectCases = testCases.filter((testCase) => testCase.projectId === run?.projectId)
  const results = testRunResults.filter((result) => result.testRunId === run?.id)
  const defaultCaseId = selectedCaseId || projectCases[0]?.id
  const selectedResultIdSet = useMemo(
    () => new Set(selectedResultIds),
    [selectedResultIds],
  )
  const selectedResults = useMemo(
    () => results.filter((result) => selectedResultIdSet.has(result.id)),
    [results, selectedResultIdSet],
  )
  const existingResultCaseIds = useMemo(
    () => new Set(results.map((result) => result.testCaseId)),
    [results],
  )
  const activeResultIndex = useMemo(
    () => results.findIndex((result) => result.id === activeResultId),
    [activeResultId, results],
  )
  const activeResult = activeResultIndex >= 0 ? results[activeResultIndex] : undefined
  const activeTestCase = activeResult
    ? testCases.find((item) => item.id === activeResult.testCaseId)
    : undefined
  const previousResult = activeResultIndex > 0 ? results[activeResultIndex - 1] : undefined
  const nextResult =
    activeResultIndex >= 0 && activeResultIndex < results.length - 1
      ? results[activeResultIndex + 1]
      : undefined
  const isDrawerOpen = Boolean(activeResult)
  const isCompactViewport = viewportWidth > 0 && viewportWidth < 768
  const maxAllowedDrawerWidth = viewportWidth
    ? Math.min(MAX_DRAWER_WIDTH, Math.floor(viewportWidth * 0.8))
    : MAX_DRAWER_WIDTH
  const resolvedDrawerWidth = isCompactViewport
    ? viewportWidth
    : clamp(drawerWidth, MIN_DRAWER_WIDTH, maxAllowedDrawerWidth)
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

  function applyResultStatusChange(
    resultId: string,
    nextStatus: TestResultStatus,
    options?: { advance?: boolean },
  ) {
    const currentIndex = results.findIndex((result) => result.id === resultId)
    const nextStep = currentIndex >= 0 ? results[currentIndex + 1] : undefined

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

    if (options?.advance) {
      if (nextStep) {
        setActiveResultId(nextStep.id)
        setDrawerNotice('')
      } else {
        setDrawerNotice('마지막 테스트 케이스입니다. 테스트 실행 완료입니다.')
      }
    }
  }

  function handleResultStatusChange(
    resultId: string,
    nextStatus: TestResultStatus,
    options?: { advance?: boolean },
  ) {
    applyResultStatusChange(resultId, nextStatus, options)
  }

  function openResultDrawer(resultId: string) {
    setActiveResultId(resultId)
    setDrawerNotice('')
  }

  function closeResultDrawer() {
    setActiveResultId('')
    setDrawerNotice('')
  }

  function toggleSelectedResultId(resultId: string) {
    setSelectedResultIds((current) =>
      current.includes(resultId)
        ? current.filter((id) => id !== resultId)
        : [...current, resultId],
    )
  }

  function clearSelectedResults() {
    setSelectedResultIds([])
    setBulkResultStatus('')
  }

  function applyBulkResultStatus(nextStatus: TestResultStatus) {
    const selectedIds = selectedResults.map((result) => result.id)
    if (!selectedIds.length) return

    useDataStore.getState().bulkUpdateTestRunResults(selectedIds, (current) => {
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

    clearSelectedResults()
  }

  useEffect(() => {
    if (!isDrawerOpen) return undefined

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setActiveResultId('')
        setDrawerNotice('')
      }
    }

    function handlePointerMove(event: PointerEvent) {
      if (!resizeStateRef.current.active || isCompactViewport) return

      const nextWidth = clamp(
        resizeStateRef.current.startWidth + (resizeStateRef.current.startX - event.clientX),
        MIN_DRAWER_WIDTH,
        maxAllowedDrawerWidth,
      )
      setDrawerWidth(nextWidth)
    }

    function handlePointerUp() {
      if (!resizeStateRef.current.active) return
      resizeStateRef.current.active = false
      document.body.style.userSelect = ''
      document.body.style.cursor = ''
    }

    document.addEventListener('keydown', handleKeyDown)
    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerup', handlePointerUp)
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', handlePointerUp)
      document.body.style.overflow = ''
    }
  }, [isDrawerOpen, isCompactViewport, maxAllowedDrawerWidth])

  useEffect(() => {
    if (typeof window === 'undefined') return undefined

    function handleResize() {
      setViewportWidth(window.innerWidth)
    }

    handleResize()
    window.addEventListener('resize', handleResize)

    return () => window.removeEventListener('resize', handleResize)
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined') return
    window.sessionStorage.setItem(DRAWER_WIDTH_KEY, String(drawerWidth))
  }, [drawerWidth])

  useEffect(() => {
    if (!isDrawerOpen) {
      resizeStateRef.current.active = false
      document.body.style.userSelect = ''
      document.body.style.cursor = ''
    }
  }, [isDrawerOpen])

  function handleDrawerResizePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (isCompactViewport) return
    resizeStateRef.current = {
      active: true,
      startX: event.clientX,
      startWidth: resolvedDrawerWidth,
    }
    document.body.style.userSelect = 'none'
    document.body.style.cursor = 'col-resize'
    event.currentTarget.setPointerCapture(event.pointerId)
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
      {selectedResults.length ? (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-md border border-slate-200/70 bg-slate-50/80 px-3 py-2 text-sm text-slate-600">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="blue">{selectedResults.length}개 선택</Badge>
            <Select
              className="h-8 w-32"
              value={bulkResultStatus}
              onChange={(event) => setBulkResultStatus(event.target.value as TestResultStatus | '')}
            >
              <option value="">결과 선택</option>
              <option value="untested">미실행</option>
              <option value="passed">통과</option>
              <option value="failed">실패</option>
              <option value="blocked">차단</option>
              <option value="skipped">건너뜀</option>
            </Select>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              className="h-8 px-2 text-xs font-medium"
              disabled={!bulkResultStatus}
              variant="secondary"
              onClick={() => {
                if (!bulkResultStatus) return
                applyBulkResultStatus(bulkResultStatus)
              }}
            >
              적용
            </Button>
            <Button className="h-8 px-2 text-xs font-medium" variant="ghost" onClick={clearSelectedResults}>
              선택 해제
            </Button>
          </div>
        </div>
      ) : null}
      <div className="workspace-panel overflow-hidden">
        <table className="workspace-table">
          <thead>
            <tr>
              <th className="w-10 px-2">선택</th>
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
              const isSelected = isDrawerOpen && activeResult?.id === result.id
              const isBulkSelected = selectedResultIdSet.has(result.id)
              return (
                <tr
                  key={result.id}
                  className={`cursor-pointer transition-colors hover:bg-slate-50 ${
                    isSelected || isBulkSelected ? 'bg-sky-50' : ''
                  }`}
                  onClick={() => openResultDrawer(result.id)}
                >
                  <td className="w-10 px-2 align-middle">
                    <div className="flex justify-center">
                      <input
                        checked={isBulkSelected}
                        className="h-3.5 w-3.5 rounded border-slate-300/80 text-slate-500 opacity-80 transition hover:opacity-100"
                        type="checkbox"
                        onClick={(event) => event.stopPropagation()}
                        onChange={() => toggleSelectedResultId(result.id)}
                      />
                    </div>
                  </td>
                  <td
                    className={`font-medium text-slate-950 ${
                      isSelected ? 'border-l-2 border-sky-500' : ''
                    }`}
                  >
                    {testCase ? (
                      <button
                        className="text-left font-medium text-slate-950 hover:text-slate-700 hover:underline"
                        type="button"
                        onClick={() => openResultDrawer(result.id)}
                      >
                        {testCase.title}
                      </button>
                    ) : (
                      <span className="text-slate-500">삭제된 테스트 케이스</span>
                    )}
                  </td>
                  <td>
                    <button
                      className="inline-flex items-center rounded-md transition hover:opacity-85 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-200"
                      type="button"
                      onClick={() => openResultDrawer(result.id)}
                    >
                      <Badge tone={resultTone(result.result)}>{toLabel(result.result)}</Badge>
                    </button>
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

      {isDrawerOpen ? (
        <div className="fixed inset-0 z-40">
          <button
            aria-label="drawer 닫기"
            className="absolute inset-0 z-0 cursor-default bg-slate-950/30 backdrop-blur-[1px]"
            type="button"
            onClick={closeResultDrawer}
          />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 flex w-full justify-end">
            <aside
              className="pointer-events-auto relative flex h-full w-full flex-col overflow-hidden border border-slate-200 bg-white shadow-[0_24px_80px_rgba(15,23,42,0.18)] sm:rounded-l-xl"
              style={
                isCompactViewport
                  ? { width: '100vw', maxWidth: '100vw' }
                  : {
                      width: `${resolvedDrawerWidth}px`,
                      maxWidth: `${maxAllowedDrawerWidth}px`,
                    }
              }
              onClick={(event) => event.stopPropagation()}
            >
              <div
                aria-hidden="true"
                className="absolute left-0 top-0 z-20 hidden h-full w-3 cursor-col-resize items-stretch sm:flex"
                onPointerDown={handleDrawerResizePointerDown}
              >
                <div className="ml-1 h-full w-px bg-slate-200/90 transition" />
              </div>

              <div className="grid grid-cols-[minmax(0,1fr)_36px] items-start gap-3 border-b border-slate-200/70 p-4">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase text-slate-400">실행 패널</p>
                  <div className="mt-1 grid grid-cols-[28px_minmax(0,1fr)_28px] items-center gap-1.5">
                    <Button
                      aria-label="이전 테스트 케이스"
                      className="h-6 w-6 shrink-0 rounded-full bg-transparent p-0 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-25"
                      disabled={!previousResult}
                      variant="ghost"
                      onClick={() => {
                        if (!previousResult) return
                        setActiveResultId(previousResult.id)
                        setDrawerNotice('')
                      }}
                    >
                      <ChevronLeft size={11} />
                    </Button>
                    <h2 className="truncate text-lg font-semibold text-slate-950">
                      {activeTestCase?.title ?? '삭제된 테스트 케이스'}
                    </h2>
                    <Button
                      aria-label="다음 테스트 케이스"
                      className="h-6 w-6 shrink-0 rounded-full bg-transparent p-0 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-25"
                      disabled={!nextResult}
                      variant="ghost"
                      onClick={() => {
                        if (!nextResult) return
                        setActiveResultId(nextResult.id)
                        setDrawerNotice('')
                      }}
                    >
                      <ChevronRight size={11} />
                    </Button>
                  </div>
                </div>
                <Button
                  aria-label="패널 닫기"
                  className="h-8 w-8 shrink-0 justify-self-end rounded-full border border-transparent p-0 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                  variant="ghost"
                  onClick={closeResultDrawer}
                >
                  <X size={14} />
                </Button>
              </div>

              <div className="border-b border-slate-200/70 p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={activeResult ? resultTone(activeResult.result) : 'gray'}>
                    {activeResult ? toLabel(activeResult.result) : '결과 없음'}
                  </Badge>
                  <Badge tone="blue">{activeResultIndex + 1 || 0}/{results.length || 0}</Badge>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {resultStatusOptions.map((status) => (
                    <button
                      key={status}
                      className={`inline-flex h-8 items-center rounded-md border px-3 text-xs font-medium transition ${
                        activeResult?.result === status
                          ? 'border-slate-950 bg-slate-950 text-white'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                      type="button"
                      onClick={() =>
                        activeResult && handleResultStatusChange(activeResult.id, status, { advance: true })
                      }
                    >
                      {toLabel(status)}
                    </button>
                  ))}
                </div>
                {drawerNotice ? (
                  <div className="mt-3 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                    {drawerNotice}
                  </div>
                ) : null}
              </div>

              <div className="flex-1 overflow-y-auto p-5">
                {!activeResult || !activeTestCase ? (
                  <div className="rounded-md border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                    연결된 테스트 케이스를 찾을 수 없습니다.
                  </div>
                ) : (
                  <div className="space-y-5">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone={statusTone(activeTestCase.status)}>
                          {toLabel(activeTestCase.status)}
                        </Badge>
                        <Badge tone={priorityTone(activeTestCase.priority)}>
                          {toLabel(activeTestCase.priority)}
                        </Badge>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-1">
                        {activeTestCase.tags.length ? (
                          activeTestCase.tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-500"
                            >
                              {tag}
                            </span>
                          ))
                        ) : (
                          <span className="text-sm text-slate-500">태그 없음</span>
                        )}
                      </div>
                      <h3 className="mt-3 text-base font-semibold leading-6 text-slate-950">
                        {activeTestCase.title}
                      </h3>
                      {activeTestCase.description ? (
                        <p className="mt-2 text-sm leading-6 text-slate-500">
                          {activeTestCase.description}
                        </p>
                      ) : null}
                    </div>

                    <div>
                      <h4 className="text-sm font-semibold text-slate-800">사전조건</h4>
                      <p className="mt-2 rounded-md bg-slate-50 px-3 py-2 text-sm leading-6 text-slate-600">
                        {activeTestCase.preconditions ?? '사전조건이 없습니다.'}
                      </p>
                    </div>

                    <div>
                      <h4 className="text-sm font-semibold text-slate-800">테스트 절차</h4>
                      {activeTestCase.steps.length ? (
                        <div className="mt-2 space-y-2">
                          {activeTestCase.steps.map((step) => (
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

                    <div>
                      <h4 className="text-sm font-semibold text-slate-800">메모</h4>
                      <p className="mt-2 rounded-md bg-slate-50 px-3 py-2 text-sm leading-6 text-slate-600">
                        {activeResult.note ?? '메모가 없습니다.'}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-slate-200/70 p-4">
                <p className="text-xs text-slate-500">
                  ESC 또는 바깥 영역 클릭으로 닫을 수 있습니다.
                </p>
                {activeTestCase ? (
                  <Link
                    className="inline-flex h-8 items-center rounded-md border border-slate-200/80 px-2 text-xs font-medium text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-700"
                    to={`/w/${workspace.id}/projects/${run.projectId}/test-cases/${activeTestCase.id}`}
                  >
                    테스트 케이스 상세보기
                  </Link>
                ) : (
                  <span className="inline-flex h-8 items-center rounded-md border border-slate-200/80 px-2 text-xs font-medium text-slate-400">
                    테스트 케이스 상세보기
                  </span>
                )}
              </div>
            </aside>
          </div>
        </div>
      ) : null}
    </section>
  )
}
