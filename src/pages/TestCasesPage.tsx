import { FileUp, Plus, Sparkles } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { PageHeader } from '../components/ui/PageHeader'
import { Select } from '../components/ui/Select'
import { useCurrentProject } from '../hooks/useCurrentProject'
import { useCurrentWorkspace } from '../hooks/useCurrentWorkspace'
import { toLabel, userName } from '../lib/format'
import { TestCaseForm } from '../features/test-cases/components/TestCaseForm'
import { TestCaseBulkEditPanel } from '../features/test-cases/components/TestCaseBulkEditPanel'
import { TestCaseQuickEditPanel } from '../features/test-cases/components/TestCaseQuickEditPanel'
import { TestCaseCsvImportPanel } from '../features/test-cases/import/TestCaseCsvImportPanel'
import { useTestCaseStore } from '../features/test-cases/store'
import { listProjectTestCases } from '../features/test-cases/api/testCases.api'
import {
  createTestCaseId,
  normalizeTagList,
  normalizeTags,
} from '../features/test-cases/utils'
import type { TestCaseStatus } from '../features/test-cases/types'
import type { Priority } from '../types/common'
import type { TestCase } from '../features/test-cases/types'

const QUICK_EDIT_WIDTH_KEY = 'testops-mvp:test-cases:quick-edit-width:v1'
const IDLE_DEFAULT_QUICK_EDIT_WIDTH = 460
const IDLE_MIN_QUICK_EDIT_WIDTH = 420
const ACTIVE_MIN_QUICK_EDIT_WIDTH = 520
const MAX_QUICK_EDIT_WIDTH = 760
function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

function normalizeMigrationKey(projectId: string, title: string) {
  return `${projectId}::${title.trim().toLowerCase()}`
}

type MigrationRow = {
  testCase: TestCase
  isAlreadyInDb: boolean
}

export function TestCasesPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const splitContainerRef = useRef<HTMLDivElement | null>(null)
  const resizeStateRef = useRef(false)
  const workspace = useCurrentWorkspace()
  const project = useCurrentProject()
  const testCases = useTestCaseStore((state) => state.testCases)
  const isLoadingTestCases = useTestCaseStore((state) => state.isLoading)
  const testCaseMessage = useTestCaseStore((state) => state.message)
  const testCaseMessageTone = useTestCaseStore((state) => state.messageTone)
  const clearTestCaseMessage = useTestCaseStore((state) => state.clearMessage)
  const createTestCase = useTestCaseStore((state) => state.createTestCase)
  const createTestCases = useTestCaseStore((state) => state.createTestCases)
  const updateTestCase = useTestCaseStore((state) => state.updateTestCase)
  const bulkUpdateTestCases = useTestCaseStore((state) => state.bulkUpdateTestCases)
  const migrateLocalTestCases = useTestCaseStore(
    (state) => state.migrateLocalTestCases,
  )
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [priority, setPriority] = useState('all')
  const [quickEditCaseId, setQuickEditCaseId] = useState<string | null>(null)
  const [selectedTestCaseIds, setSelectedTestCaseIds] = useState<string[]>([])
  const [quickEditWidth, setQuickEditWidth] = useState(() => {
    if (typeof window === 'undefined') return IDLE_DEFAULT_QUICK_EDIT_WIDTH
    const stored = window.localStorage.getItem(QUICK_EDIT_WIDTH_KEY)
    const parsed = Number(stored)
    if (!Number.isFinite(parsed)) return IDLE_DEFAULT_QUICK_EDIT_WIDTH
    return clamp(parsed, IDLE_MIN_QUICK_EDIT_WIDTH, MAX_QUICK_EDIT_WIDTH)
  })
  const [isCreatingManually, setIsCreatingManually] = useState(false)
  const [isImportingCsv, setIsImportingCsv] = useState(false)
  const [isSyncingLocalCases, setIsSyncingLocalCases] = useState(false)
  const [projectApiCases, setProjectApiCases] = useState<TestCase[]>([])
  const [syncQuery, setSyncQuery] = useState('')
  const [syncStatusFilter, setSyncStatusFilter] = useState<'all' | 'local' | 'db'>(
    'all',
  )
  const [selectedSyncIds, setSelectedSyncIds] = useState<string[]>([])
  const [isSyncPanelOpen, setIsSyncPanelOpen] = useState(false)
  const [syncError, setSyncError] = useState('')
  const isCreating = isCreatingManually || searchParams.get('create') === 'case'
  const quickEditTestCase = useMemo(
    () => testCases.find((item) => item.id === quickEditCaseId && item.projectId === project?.id),
    [project?.id, quickEditCaseId, testCases],
  )
  const selectedTestCaseIdSet = useMemo(
    () => new Set(selectedTestCaseIds),
    [selectedTestCaseIds],
  )
  const selectedTestCases = useMemo(
    () =>
      testCases.filter(
        (item) => item.projectId === project?.id && selectedTestCaseIdSet.has(item.id),
      ),
    [project?.id, selectedTestCaseIdSet, testCases],
  )
  const isBulkEditing = selectedTestCases.length >= 2
  const quickEditMinWidth =
    quickEditTestCase || isBulkEditing
      ? ACTIVE_MIN_QUICK_EDIT_WIDTH
      : IDLE_MIN_QUICK_EDIT_WIDTH
  const [splitContainerWidth, setSplitContainerWidth] = useState(0)

  const rows = useMemo(
    () =>
      testCases.filter((item) => {
        const inProject = item.projectId === project?.id
        const matchesQuery = item.title.toLowerCase().includes(query.toLowerCase())
        const matchesStatus = status === 'all' || item.status === status
        const matchesPriority = priority === 'all' || item.priority === priority
        return inProject && matchesQuery && matchesStatus && matchesPriority
      }),
    [priority, project?.id, query, status, testCases],
  )
  const migrationRows = useMemo<MigrationRow[]>(() => {
    if (!project) return []
    const apiKeys = new Set(
      projectApiCases.map((item) =>
        normalizeMigrationKey(item.projectId, item.title),
      ),
    )

    return testCases
      .filter((item) => item.projectId === project.id)
      .map((testCase) => ({
        testCase,
        isAlreadyInDb: apiKeys.has(
          normalizeMigrationKey(testCase.projectId, testCase.title),
        ),
      }))
      .filter((row) => {
        const matchesQuery = row.testCase.title
          .toLowerCase()
          .includes(syncQuery.toLowerCase())
        const matchesStatus =
          syncStatusFilter === 'all' ||
          (syncStatusFilter === 'local' && !row.isAlreadyInDb) ||
          (syncStatusFilter === 'db' && row.isAlreadyInDb)
        return matchesQuery && matchesStatus
      })
  }, [project, projectApiCases, syncQuery, syncStatusFilter, testCases])
  const localMigrationRows = useMemo(
    () => migrationRows.filter((row) => !row.isAlreadyInDb),
    [migrationRows],
  )
  const dbOnlyMigrationRows = useMemo(
    () => migrationRows.filter((row) => row.isAlreadyInDb),
    [migrationRows],
  )
  const selectedMigrationRows = useMemo(
    () =>
      localMigrationRows.filter((row) => selectedSyncIds.includes(row.testCase.id)),
    [localMigrationRows, selectedSyncIds],
  )

  useEffect(() => {
    window.localStorage.setItem(QUICK_EDIT_WIDTH_KEY, String(quickEditWidth))
  }, [quickEditWidth])

  useEffect(() => {
    if (!isSyncPanelOpen || !project) return

    let cancelled = false

    void listProjectTestCases(project.id)
      .then((cases) => {
        if (cancelled) return
        setProjectApiCases(cases)
        setSelectedSyncIds(
          testCases
            .filter((item) => item.projectId === project.id)
            .filter(
              (item) =>
                !cases.some(
                  (apiCase) =>
                    normalizeMigrationKey(apiCase.projectId, apiCase.title) ===
                    normalizeMigrationKey(item.projectId, item.title),
                ),
            )
            .map((item) => item.id),
        )
      })
      .catch((error: unknown) => {
        if (cancelled) return
        setSyncError(
          error instanceof Error
            ? error.message
            : '로컬 케이스 목록을 불러오지 못했습니다.',
        )
      })
      .finally(() => {
        if (cancelled) return
        setIsSyncingLocalCases(false)
      })

    return () => {
      cancelled = true
    }
  }, [isSyncPanelOpen, project, testCases])

  useEffect(() => {
    if (!isSyncPanelOpen) return

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsSyncPanelOpen(false)
      }
    }

    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [isSyncPanelOpen])

  useEffect(() => {
    if (!splitContainerRef.current) return
    const element = splitContainerRef.current

    function updateContainerWidth() {
      setSplitContainerWidth(element.getBoundingClientRect().width)
    }

    updateContainerWidth()

    const observer = new ResizeObserver(updateContainerWidth)
    observer.observe(element)

    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    function handlePointerMove(event: PointerEvent) {
      if (!resizeStateRef.current || !splitContainerRef.current) return
      const containerRect = splitContainerRef.current.getBoundingClientRect()
      const nextWidth = clamp(
        containerRect.right - event.clientX,
        quickEditMinWidth,
        Math.min(
          MAX_QUICK_EDIT_WIDTH,
          Math.max(quickEditMinWidth, containerRect.width - 360),
        ),
      )
      setQuickEditWidth(nextWidth)
    }

    function handlePointerUp() {
      resizeStateRef.current = false
      document.body.style.userSelect = ''
      document.body.style.cursor = ''
    }

    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerup', handlePointerUp)

    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', handlePointerUp)
    }
  }, [quickEditMinWidth])

  function handleResizePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (!splitContainerRef.current) return
    resizeStateRef.current = true
    document.body.style.userSelect = 'none'
    document.body.style.cursor = 'col-resize'
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const resolvedQuickEditWidth = clamp(
    quickEditWidth,
    quickEditMinWidth,
    MAX_QUICK_EDIT_WIDTH,
  )
  const listAreaWidth =
    splitContainerWidth > 0 ? Math.max(0, splitContainerWidth - resolvedQuickEditWidth - 12) : Number.POSITIVE_INFINITY
  const showStatus = listAreaWidth >= 700
  const showPriority = listAreaWidth >= 800
  const showCreatedBy = listAreaWidth >= 900

  function toggleSelectedTestCaseId(testCaseId: string) {
    setSelectedTestCaseIds((current) =>
      current.includes(testCaseId)
        ? current.filter((id) => id !== testCaseId)
        : [...current, testCaseId],
    )
  }

  function selectVisibleTestCases() {
    setSelectedTestCaseIds(rows.map((testCase) => testCase.id))
  }

  function clearSelectedTestCases() {
    setSelectedTestCaseIds([])
  }

  function toggleSelectedMigrationId(testCaseId: string) {
    setSelectedSyncIds((current) =>
      current.includes(testCaseId)
        ? current.filter((id) => id !== testCaseId)
        : [...current, testCaseId],
    )
  }

  function clearSyncSelection() {
    setSelectedSyncIds([])
  }

  async function handleSyncSelectedCases() {
    if (!selectedMigrationRows.length) return

    await migrateLocalTestCases(selectedMigrationRows.map((row) => row.testCase))
    setIsSyncPanelOpen(false)
    clearSyncSelection()
    setSyncQuery('')
    setSyncStatusFilter('all')
  }

  return (
    <section>
      <PageHeader
        title="테스트 케이스"
        description="사전조건, 절차, 기대결과, 우선순위를 관리합니다."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              onClick={() => {
                setIsSyncPanelOpen(true)
                setIsSyncingLocalCases(true)
                setSyncError('')
                setProjectApiCases([])
                setSyncQuery('')
                setSyncStatusFilter('all')
              }}
            >
              로컬 케이스 동기화
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                setIsImportingCsv(true)
                setIsCreatingManually(false)
                setSearchParams({})
              }}
            >
              <FileUp size={16} />
              CSV 가져오기
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                if (!project) return
                setIsImportingCsv(false)
                navigate(`/w/${workspace.id}/projects/${project.id}/test-cases/generator`)
              }}
            >
              <Sparkles size={16} />
              AI 초안 생성
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                setIsImportingCsv(false)
                setIsCreatingManually(true)
                setSearchParams({ create: 'case' })
              }}
            >
              <Plus size={16} />
              새 케이스
            </Button>
          </div>
        }
      />
      {isImportingCsv && project ? (
        <TestCaseCsvImportPanel
          workspaceId={workspace.id}
          projectId={project.id}
          onCancel={() => setIsImportingCsv(false)}
          onImport={async (importedCases) => {
            await createTestCases(importedCases)
            setIsImportingCsv(false)
          }}
        />
      ) : null}
      {isCreating && project ? (
        <div className="mb-4">
          <TestCaseForm
            mode="create"
            onCancel={() => {
              setIsCreatingManually(false)
              setSearchParams({})
            }}
            onSubmit={async (values) => {
              const id = createTestCaseId()
              const created = await createTestCase({
                id,
                workspaceId: workspace.id,
                projectId: project.id,
                title: values.title,
                description: values.description || undefined,
                preconditions: values.preconditions || undefined,
                priority: values.priority,
                status: values.status,
                tags: values.tags,
                steps: values.steps,
                createdBy: 'u-1',
                updatedAt: new Date().toISOString(),
              })
              setIsCreatingManually(false)
              setSearchParams({})
              navigate(
                `/w/${workspace.id}/projects/${project.id}/test-cases/${created.id}`,
              )
            }}
          />
        </div>
      ) : null}
      {testCaseMessage ? (
        <div
          className={`mb-3 rounded-lg border px-3 py-2 text-sm shadow-[0_1px_1px_rgba(15,23,42,0.025)] ${
            testCaseMessageTone === 'error'
              ? 'border-rose-200 bg-rose-50 text-rose-700'
              : 'border-amber-200 bg-amber-50 text-amber-800'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <p>{testCaseMessage}</p>
            <Button variant="ghost" onClick={clearTestCaseMessage}>
              닫기
            </Button>
          </div>
        </div>
      ) : null}
      {isLoadingTestCases ? (
        <div className="mb-3 rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-sm text-sky-700 shadow-[0_1px_1px_rgba(15,23,42,0.025)]">
          백엔드에서 테스트 케이스를 불러오는 중입니다.
        </div>
      ) : null}
      {isSyncPanelOpen ? (
        <div
          aria-modal="true"
          className="fixed inset-0 z-40 bg-slate-950/25"
          role="dialog"
          onMouseDown={() => setIsSyncPanelOpen(false)}
        >
          <div
            className="ml-auto flex h-full w-full max-w-[560px] flex-col border-l border-slate-200 bg-white shadow-[0_20px_60px_rgba(15,23,42,0.18)]"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  로컬 백업 확인
                </p>
                <h2 className="mt-1 text-lg font-semibold text-slate-950">
                  로컬 케이스 동기화
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  브라우저 localStorage에만 남아 있는 테스트 케이스를 선택해서 DB로
                  이관합니다.
                </p>
              </div>
              <Button
                aria-label="패널 닫기"
                className="shrink-0"
                variant="ghost"
                onClick={() => setIsSyncPanelOpen(false)}
              >
                닫기
              </Button>
            </div>

            <div className="flex-1 overflow-auto px-5 py-4">
              {syncError ? (
                <div className="mb-3 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                  {syncError}
                </div>
              ) : null}

              {isSyncingLocalCases ? (
                <div className="mb-3 rounded-md border border-sky-200 bg-sky-50 px-3 py-2 text-sm text-sky-700">
                  로컬 케이스와 DB 목록을 비교하는 중입니다.
                </div>
              ) : null}

              <div className="mb-4 flex flex-col gap-2 rounded-lg border border-slate-200/70 bg-slate-50/80 p-3 md:flex-row">
                <Input
                  placeholder="제목 검색"
                  value={syncQuery}
                  onChange={(event) => setSyncQuery(event.target.value)}
                />
                <Select
                  value={syncStatusFilter}
                  onChange={(event) =>
                    setSyncStatusFilter(event.target.value as 'all' | 'local' | 'db')
                  }
                >
                  <option value="all">전체</option>
                  <option value="local">동기화 가능</option>
                  <option value="db">이미 DB에 있음</option>
                </Select>
              </div>

              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-500">
                <p>
                  동기화 가능{' '}
                  <span className="font-semibold text-slate-900">
                    {localMigrationRows.length}개
                  </span>
                  {dbOnlyMigrationRows.length ? (
                    <>
                      {' '}
                      · 이미 DB에 있음{' '}
                      <span className="font-semibold text-slate-900">
                        {dbOnlyMigrationRows.length}개
                      </span>
                    </>
                  ) : null}
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="secondary"
                    onClick={() =>
                      setSelectedSyncIds(localMigrationRows.map((row) => row.testCase.id))
                    }
                    type="button"
                  >
                    동기화 가능 전체 선택
                  </Button>
                  <Button variant="secondary" onClick={clearSyncSelection} type="button">
                    선택 해제
                  </Button>
                </div>
              </div>

              {migrationRows.length ? (
                <div className="overflow-hidden rounded-lg border border-slate-200/70">
                  <table className="workspace-table">
                    <thead>
                      <tr>
                        <th>선택</th>
                        <th>제목</th>
                        <th>상태</th>
                        <th>우선순위</th>
                        <th>DB 상태</th>
                      </tr>
                    </thead>
                    <tbody>
                      {migrationRows.map((row) => {
                        const isSelected = selectedSyncIds.includes(row.testCase.id)
                        return (
                          <tr
                            key={row.testCase.id}
                            className={
                              isSelected
                                ? 'bg-sky-50 ring-1 ring-inset ring-sky-200'
                                : undefined
                            }
                          >
                            <td className="w-10 px-2 text-center align-middle">
                              {row.isAlreadyInDb ? (
                                <input
                                  checked={false}
                                  className="h-3.5 w-3.5 rounded border-slate-300/80 text-slate-500 opacity-50"
                                  disabled
                                  type="checkbox"
                                />
                              ) : (
                                <input
                                  checked={isSelected}
                                  className="h-3.5 w-3.5 rounded border-slate-300/80 text-slate-500"
                                  type="checkbox"
                                  onChange={() => toggleSelectedMigrationId(row.testCase.id)}
                                />
                              )}
                            </td>
                            <td className="font-medium text-slate-950">
                              {row.testCase.title}
                            </td>
                            <td>
                              <Badge tone={row.testCase.status === 'ready' ? 'green' : 'amber'}>
                                {toLabel(row.testCase.status)}
                              </Badge>
                            </td>
                            <td>
                              <Badge
                                tone={row.testCase.priority === 'critical' ? 'red' : 'blue'}
                              >
                                {toLabel(row.testCase.priority)}
                              </Badge>
                            </td>
                            <td>
                              {row.isAlreadyInDb ? (
                                <Badge tone="gray">이미 DB에 있음</Badge>
                              ) : (
                                <Badge tone="green">동기화 가능</Badge>
                              )}
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-sm text-slate-500">
                  {isSyncingLocalCases
                    ? '동기화할 로컬 케이스를 찾는 중입니다.'
                    : '추가로 동기화할 로컬 케이스가 없습니다.'}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-slate-200 px-5 py-4">
              <p className="text-sm text-slate-500">
                선택한 케이스 {selectedMigrationRows.length}개를 DB로 저장합니다.
              </p>
              <div className="flex gap-2">
                <Button variant="secondary" onClick={() => setIsSyncPanelOpen(false)}>
                  닫기
                </Button>
                <Button
                  variant="primary"
                  disabled={!selectedMigrationRows.length || isSyncingLocalCases}
                  onClick={() => {
                    void handleSyncSelectedCases()
                  }}
                >
                  선택한 케이스 동기화
                </Button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
      <div className="mb-3 rounded-lg border border-slate-200/70 bg-white px-3 py-2 text-sm text-slate-500 shadow-[0_1px_1px_rgba(15,23,42,0.025)]">
        목록의 행을 클릭하면 오른쪽에서 바로 수정할 수 있습니다. 제목은 상세 페이지로
        이동합니다.
      </div>
      <div className="mb-3 flex flex-col gap-2 rounded-lg border border-slate-200/70 bg-white p-3 shadow-[0_1px_1px_rgba(15,23,42,0.025)] md:flex-row">
        <Input placeholder="케이스 검색" value={query} onChange={(event) => setQuery(event.target.value)} />
        <Select value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="all">전체 상태</option>
          <option value="draft">초안</option>
          <option value="ready">활성</option>
          <option value="deprecated">비활성</option>
        </Select>
        <Select value={priority} onChange={(event) => setPriority(event.target.value)}>
          <option value="all">전체 우선순위</option>
          <option value="critical">긴급</option>
          <option value="high">높음</option>
          <option value="medium">보통</option>
          <option value="low">낮음</option>
        </Select>
      </div>
      {selectedTestCases.length ? (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-sm text-sky-700 shadow-[0_1px_1px_rgba(15,23,42,0.025)]">
          <p>
            <span className="font-semibold">{selectedTestCases.length}개</span> 선택됨
            {isBulkEditing ? ' · 오른쪽에서 일괄 편집 중' : ' · 2개 이상 선택하면 일괄 편집 패널이 열립니다.'}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={selectVisibleTestCases} type="button">
              전체 선택
            </Button>
            <Button variant="secondary" onClick={clearSelectedTestCases} type="button">
              선택 해제
            </Button>
          </div>
        </div>
      ) : null}
      <div
        ref={splitContainerRef}
        className="grid gap-4 xl:flex xl:items-stretch xl:gap-0"
      >
        <div className="workspace-panel min-w-0 flex-1 overflow-hidden">
          <table className="workspace-table">
            <thead>
              <tr>
                <th>선택</th>
                <th>케이스</th>
                {showStatus ? <th>상태</th> : null}
                {showPriority ? <th>우선순위</th> : null}
                {showCreatedBy ? <th>작성자</th> : null}
              </tr>
            </thead>
            <tbody>
              {rows.map((testCase) => {
                const isSelected = quickEditCaseId === testCase.id
                const isBulkSelected = selectedTestCaseIdSet.has(testCase.id)
                return (
                  <tr
                    key={testCase.id}
                    className={
                      isSelected || isBulkSelected
                        ? 'cursor-pointer bg-sky-50 ring-1 ring-inset ring-sky-200 hover:bg-sky-50'
                        : 'cursor-pointer hover:bg-slate-50'
                    }
                    onClick={() => setQuickEditCaseId(testCase.id)}
                    tabIndex={0}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault()
                        setQuickEditCaseId(testCase.id)
                      }
                    }}
                  >
                    <td className="w-10 px-2 text-center align-middle">
                      <div className="flex justify-center">
                        <input
                          checked={isBulkSelected}
                          className="h-3.5 w-3.5 rounded border-slate-300/80 text-slate-500 opacity-80 transition hover:opacity-100"
                          type="checkbox"
                          onClick={(event) => event.stopPropagation()}
                          onChange={() => toggleSelectedTestCaseId(testCase.id)}
                        />
                      </div>
                    </td>
                    <td className={isSelected ? 'border-l-2 border-sky-500' : undefined}>
                      <Link
                        to={`/w/${workspace.id}/projects/${project?.id}/test-cases/${testCase.id}`}
                        className="font-medium text-slate-950 hover:underline"
                        onClick={(event) => event.stopPropagation()}
                      >
                        {testCase.title}
                      </Link>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {testCase.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-500"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </td>
                    {showStatus ? (
                      <td>
                        <Badge tone={testCase.status === 'ready' ? 'green' : 'amber'}>
                          {toLabel(testCase.status)}
                        </Badge>
                      </td>
                    ) : null}
                    {showPriority ? (
                      <td>
                        <Badge tone={testCase.priority === 'critical' ? 'red' : 'blue'}>
                          {toLabel(testCase.priority)}
                        </Badge>
                      </td>
                    ) : null}
                    {showCreatedBy ? <td className="text-slate-600">{userName(testCase.createdBy)}</td> : null}
                  </tr>
                )
              })}
            </tbody>
          </table>
          {!rows.length ? (
            <p className="p-6 text-sm text-slate-500">
              조건에 맞는 테스트 케이스가 없습니다.
            </p>
          ) : null}
        </div>

        <div
          role="separator"
          aria-orientation="vertical"
          className="hidden w-3 shrink-0 cursor-col-resize items-stretch justify-center xl:flex"
          onPointerDown={handleResizePointerDown}
        >
          <div className="w-px bg-slate-200 transition" />
        </div>

        <div
          className="min-w-0 w-full xl:flex-none xl:w-[var(--quick-edit-width)]"
          style={
            {
              '--quick-edit-width': `${resolvedQuickEditWidth}px`,
            } as CSSProperties
          }
        >
          {isBulkEditing ? (
          <TestCaseBulkEditPanel
            key={selectedTestCaseIds.join('-')}
            selectedTestCases={selectedTestCases}
            onClearSelection={clearSelectedTestCases}
            onApply={(values) => {
                const hasStatus = Boolean(values.status)
                const hasPriority = Boolean(values.priority)
                const inputTags = normalizeTags(values.tagsText)

                void bulkUpdateTestCases(selectedTestCaseIds, (current) => ({
                  ...current,
                  ...(hasStatus ? { status: values.status as TestCaseStatus } : {}),
                  ...(hasPriority ? { priority: values.priority as Priority } : {}),
                  ...(values.tagMode === 'add' && inputTags.length
                    ? {
                        tags: normalizeTagList([...current.tags, ...inputTags]),
                      }
                    : {}),
                  ...(values.tagMode === 'remove' && inputTags.length
                    ? {
                        tags: current.tags.filter(
                          (tag) => !inputTags.includes(tag.trim()),
                        ),
                      }
                    : {}),
                  ...(values.tagMode === 'replace' && inputTags.length
                    ? { tags: inputTags }
                    : {}),
                  updatedAt: new Date().toISOString(),
                }))
                clearSelectedTestCases()
              }}
          />
          ) : (
            <TestCaseQuickEditPanel
              key={quickEditTestCase ? `${quickEditTestCase.id}-${quickEditTestCase.updatedAt}` : 'empty'}
              testCase={quickEditTestCase}
              onClose={() => setQuickEditCaseId(null)}
              onSave={(testCase) => {
                void updateTestCase(testCase.id, () => testCase)
              }}
            />
          )}
        </div>
      </div>
    </section>
  )
}
