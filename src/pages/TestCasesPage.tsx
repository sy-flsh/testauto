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
import {
  createTestCaseId,
  normalizeTagList,
  normalizeTags,
} from '../features/test-cases/utils'
import type { TestCaseStatus } from '../features/test-cases/types'
import type { Priority } from '../types/common'

const QUICK_EDIT_WIDTH_KEY = 'testops-mvp:test-cases:quick-edit-width:v1'
const IDLE_DEFAULT_QUICK_EDIT_WIDTH = 460
const IDLE_MIN_QUICK_EDIT_WIDTH = 420
const ACTIVE_MIN_QUICK_EDIT_WIDTH = 520
const MAX_QUICK_EDIT_WIDTH = 760

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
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

  useEffect(() => {
    window.localStorage.setItem(QUICK_EDIT_WIDTH_KEY, String(quickEditWidth))
  }, [quickEditWidth])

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
