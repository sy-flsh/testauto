import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { Link, Navigate, useParams } from 'react-router-dom'
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type PointerEvent as ReactPointerEvent,
  type SetStateAction,
} from 'react'
import { useDataStore } from '../app/dataStore'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { PageHeader } from '../components/ui/PageHeader'
import { Select } from '../components/ui/Select'
import { Textarea } from '../components/ui/Textarea'
import { useTestCaseStore } from '../features/test-cases/store'
import type { TestCaseStatus } from '../features/test-cases/types'
import type { TestResultStatus } from '../features/test-runs/types'
import { useCurrentProject } from '../hooks/useCurrentProject'
import { useCurrentWorkspace } from '../hooks/useCurrentWorkspace'
import { formatDate, toLabel, userName } from '../lib/format'
import type { Priority, StatusTone } from '../types/common'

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
const ADD_CASE_DRAWER_WIDTH = 760
const ADD_CASE_DRAWER_MIN_WIDTH = 640
const ADD_CASE_DRAWER_MAX_WIDTH = 960
const ADD_CASE_HIGHLIGHT_DURATION = 1400

const caseStatusOptions: Array<TestCaseStatus | 'all'> = ['all', 'draft', 'ready', 'deprecated']
const casePriorityOptions: Array<Priority | 'all'> = ['all', 'critical', 'high', 'medium', 'low']

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

type SelectionDragContext = 'results' | 'add-cases' | 'remove-results'

function applyDraggedSelection(current: string[], id: string, nextSelected: boolean) {
  if (nextSelected) {
    return current.includes(id) ? current : [...current, id]
  }

  return current.filter((item) => item !== id)
}

export function TestRunDetailPage() {
  const { runId } = useParams()
  const workspace = useCurrentWorkspace()
  const project = useCurrentProject()
  const testRuns = useDataStore((state) => state.testRuns)
  const testRunResults = useDataStore((state) => state.testRunResults)
  const isLoadingTestRuns = useDataStore((state) => state.isLoadingTestRuns)
  const hasLoadedTestRuns = useDataStore((state) => state.hasLoadedTestRuns)
  const testRunMessage = useDataStore((state) => state.testRunMessage)
  const testRunMessageTone = useDataStore((state) => state.testRunMessageTone)
  const testRunResultMessage = useDataStore((state) => state.testRunResultMessage)
  const testRunResultMessageTone = useDataStore((state) => state.testRunResultMessageTone)
  const testRunResultBulkMessage = useDataStore((state) => state.testRunResultBulkMessage)
  const testRunResultBulkMessageTone = useDataStore(
    (state) => state.testRunResultBulkMessageTone,
  )
  const defects = useDataStore((state) => state.defects)
  const clearDefectMessage = useDataStore((state) => state.clearDefectMessage)
  const createDefect = useDataStore((state) => state.createDefect)
  const createTestRunResult = useDataStore((state) => state.createTestRunResult)
  const bulkAddTestCasesToRun = useDataStore((state) => state.bulkAddTestCasesToRun)
  const bulkDeleteTestRunResults = useDataStore((state) => state.bulkDeleteTestRunResults)
  const updateTestRunResult = useDataStore((state) => state.updateTestRunResult)
  const testCases = useTestCaseStore((state) => state.testCases)
  const [isAddingResult, setIsAddingResult] = useState(false)
  const [isAddingCases, setIsAddingCases] = useState(false)
  const [isRemovingCases, setIsRemovingCases] = useState(false)
  const [selectedCaseId, setSelectedCaseId] = useState('')
  const [activeResultId, setActiveResultId] = useState('')
  const [selectedResultIds, setSelectedResultIds] = useState<string[]>([])
  const [resultStatus, setResultStatus] = useState<TestResultStatus>('passed')
  const [bulkResultStatus, setBulkResultStatus] = useState<TestResultStatus | ''>('')
  const [note, setNote] = useState('')
  const [isEditingNote, setIsEditingNote] = useState(false)
  const [noteDraft, setNoteDraft] = useState('')
  const [isCreatingDefect, setIsCreatingDefect] = useState(false)
  const [defectTitle, setDefectTitle] = useState('')
  const [defectDescription, setDefectDescription] = useState('')
  const [defectSeverity, setDefectSeverity] = useState<'minor' | 'major' | 'critical' | 'blocker'>('major')
  const [defectPriority, setDefectPriority] = useState<Priority>('high')
  const [defectReleaseBlocking, setDefectReleaseBlocking] = useState(false)
  const [defectFormError, setDefectFormError] = useState('')
  const [caseQuery, setCaseQuery] = useState('')
  const [caseStatusFilter, setCaseStatusFilter] = useState<TestCaseStatus | 'all'>('all')
  const [casePriorityFilter, setCasePriorityFilter] = useState<Priority | 'all'>('all')
  const [selectedAddCaseIds, setSelectedAddCaseIds] = useState<string[]>([])
  const [removeCaseQuery, setRemoveCaseQuery] = useState('')
  const [removeCaseStatusFilter, setRemoveCaseStatusFilter] = useState<TestCaseStatus | 'all'>('all')
  const [removeCasePriorityFilter, setRemoveCasePriorityFilter] = useState<Priority | 'all'>('all')
  const [selectedRemoveResultIds, setSelectedRemoveResultIds] = useState<string[]>([])
  const [recentlyAddedResultIds, setRecentlyAddedResultIds] = useState<string[]>([])
  const [drawerNotice, setDrawerNotice] = useState('')
  const [isSelectionDragging, setIsSelectionDragging] = useState(false)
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
  const selectionDragRef = useRef<{
    active: boolean
    context: SelectionDragContext | ''
    nextSelected: boolean
    visited: Set<string>
    initialId: string
    moved: boolean
    suppressClick: boolean
  }>({
    active: false,
    context: '',
    nextSelected: false,
    visited: new Set(),
    initialId: '',
    moved: false,
    suppressClick: false,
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
  const addableProjectCases = useMemo(
    () => projectCases.filter((testCase) => !existingResultCaseIds.has(testCase.id)),
    [existingResultCaseIds, projectCases],
  )
  const filteredAddableCases = useMemo(() => {
    const query = caseQuery.trim().toLowerCase()

    return addableProjectCases.filter((testCase) => {
      const matchesQuery =
        !query ||
        testCase.title.toLowerCase().includes(query) ||
        testCase.description?.toLowerCase().includes(query) ||
        testCase.tags.some((tag) => tag.toLowerCase().includes(query))
      const matchesStatus =
        caseStatusFilter === 'all' || testCase.status === caseStatusFilter
      const matchesPriority =
        casePriorityFilter === 'all' || testCase.priority === casePriorityFilter

      return matchesQuery && matchesStatus && matchesPriority
    })
  }, [addableProjectCases, casePriorityFilter, caseQuery, caseStatusFilter])
  const selectedAddCaseIdSet = useMemo(
    () => new Set(selectedAddCaseIds),
    [selectedAddCaseIds],
  )
  const selectedAddCases = useMemo(
    () => addableProjectCases.filter((testCase) => selectedAddCaseIdSet.has(testCase.id)),
    [addableProjectCases, selectedAddCaseIdSet],
  )
  const selectedRemoveResultIdSet = useMemo(
    () => new Set(selectedRemoveResultIds),
    [selectedRemoveResultIds],
  )
  const removableResults = useMemo(
    () => results.filter((result) => {
      const testCase = testCases.find((item) => item.id === result.testCaseId)
      return Boolean(testCase || result.testCaseId)
    }),
    [results, testCases],
  )
  const filteredRemovableResults = useMemo(() => {
    const query = removeCaseQuery.trim().toLowerCase()

    return removableResults.filter((result) => {
      const testCase = testCases.find((item) => item.id === result.testCaseId)
      const title = testCase?.title ?? '삭제된 테스트 케이스'
      const description = testCase?.description ?? ''
      const tags = testCase?.tags ?? []
      const matchesQuery =
        !query ||
        title.toLowerCase().includes(query) ||
        description.toLowerCase().includes(query) ||
        tags.some((tag) => tag.toLowerCase().includes(query))
      const matchesStatus =
        removeCaseStatusFilter === 'all' || testCase?.status === removeCaseStatusFilter
      const matchesPriority =
        removeCasePriorityFilter === 'all' || testCase?.priority === removeCasePriorityFilter

      return matchesQuery && matchesStatus && matchesPriority
    })
  }, [removeCasePriorityFilter, removeCaseQuery, removeCaseStatusFilter, removableResults, testCases])
  const selectedRemoveResults = useMemo(
    () => removableResults.filter((result) => selectedRemoveResultIdSet.has(result.id)),
    [removableResults, selectedRemoveResultIdSet],
  )
  const activeResultIndex = useMemo(
    () => results.findIndex((result) => result.id === activeResultId),
    [activeResultId, results],
  )
  const activeResult = activeResultIndex >= 0 ? results[activeResultIndex] : undefined
  const activeTestCase = activeResult
    ? testCases.find((item) => item.id === activeResult.testCaseId)
    : undefined
  const linkedDefects = useMemo(
    () => (activeResult ? defects.filter((defect) => activeResult.defectIds.includes(defect.id)) : []),
    [activeResult, defects],
  )
  const previousResult = activeResultIndex > 0 ? results[activeResultIndex - 1] : undefined
  const nextResult =
    activeResultIndex >= 0 && activeResultIndex < results.length - 1
      ? results[activeResultIndex + 1]
      : undefined
  const isDrawerOpen = Boolean(activeResult)
  const isAnyOverlayOpen = isDrawerOpen || isAddingCases || isRemovingCases
  const isCompactViewport = viewportWidth > 0 && viewportWidth < 768
  const maxAllowedDrawerWidth = viewportWidth
    ? Math.min(MAX_DRAWER_WIDTH, Math.floor(viewportWidth * 0.8))
    : MAX_DRAWER_WIDTH
  const maxAllowedAddCaseDrawerWidth = viewportWidth
    ? Math.min(ADD_CASE_DRAWER_MAX_WIDTH, Math.floor(viewportWidth * 0.8))
    : ADD_CASE_DRAWER_MAX_WIDTH
  const resolvedDrawerWidth = isCompactViewport
    ? viewportWidth
    : clamp(drawerWidth, MIN_DRAWER_WIDTH, maxAllowedDrawerWidth)
  const resolvedAddCaseDrawerWidth = isCompactViewport
    ? viewportWidth
    : clamp(ADD_CASE_DRAWER_WIDTH, ADD_CASE_DRAWER_MIN_WIDTH, maxAllowedAddCaseDrawerWidth)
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
  const addableCaseCount = addableProjectCases.length
  const selectedAddCaseCount = selectedAddCases.length

  async function applyResultStatusChange(
    resultId: string,
    nextStatus: TestResultStatus,
    options?: { advance?: boolean },
  ) {
    const currentIndex = results.findIndex((result) => result.id === resultId)
    const nextStep = currentIndex >= 0 ? results[currentIndex + 1] : undefined

    const updated = await updateTestRunResult(resultId, (current) => {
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
    if (!updated) return
    setIsEditingNote(false)

    if (options?.advance) {
      if (nextStep) {
        setActiveResultId(nextStep.id)
        setDrawerNotice('')
        setIsCreatingDefect(false)
        setDefectFormError('')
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
    void applyResultStatusChange(resultId, nextStatus, options)
  }

  function openResultDrawer(resultId: string) {
    setIsAddingCases(false)
    setActiveResultId(resultId)
    setDrawerNotice('')
    setIsEditingNote(false)
    setIsCreatingDefect(false)
    setDefectFormError('')
  }

  function closeResultDrawer() {
    setActiveResultId('')
    setDrawerNotice('')
    setIsEditingNote(false)
    setIsCreatingDefect(false)
    setDefectFormError('')
  }

  function openCasePickerDrawer() {
    setIsAddingResult(false)
    setIsRemovingCases(false)
    setActiveResultId('')
    setDrawerNotice('')
    setIsAddingCases(true)
    setCaseQuery('')
    setCaseStatusFilter('all')
    setCasePriorityFilter('all')
    setSelectedAddCaseIds([])
  }

  function closeCasePickerDrawer() {
    setIsAddingCases(false)
    setCaseQuery('')
    setCaseStatusFilter('all')
    setCasePriorityFilter('all')
    setSelectedAddCaseIds([])
  }

  function openCaseRemoveDrawer() {
    setIsAddingResult(false)
    setIsAddingCases(false)
    setActiveResultId('')
    setDrawerNotice('')
    setIsRemovingCases(true)
    setRemoveCaseQuery('')
    setRemoveCaseStatusFilter('all')
    setRemoveCasePriorityFilter('all')
    setSelectedRemoveResultIds([])
  }

  function closeCaseRemoveDrawer() {
    setIsRemovingCases(false)
    setRemoveCaseQuery('')
    setRemoveCaseStatusFilter('all')
    setRemoveCasePriorityFilter('all')
    setSelectedRemoveResultIds([])
  }

  function toggleSelectedResultId(resultId: string) {
    setSelectedResultIds((current) =>
      current.includes(resultId)
        ? current.filter((id) => id !== resultId)
        : [...current, resultId],
    )
  }

  function toggleAddCaseSelection(testCaseId: string) {
    setSelectedAddCaseIds((current) =>
      current.includes(testCaseId)
        ? current.filter((id) => id !== testCaseId)
        : [...current, testCaseId],
    )
  }

  function toggleRemoveResultSelection(resultId: string) {
    setSelectedRemoveResultIds((current) =>
      current.includes(resultId)
        ? current.filter((id) => id !== resultId)
        : [...current, resultId],
    )
  }

  function beginSelectionDrag(
    context: SelectionDragContext,
    itemId: string,
    isSelected: boolean,
  ) {
    selectionDragRef.current = {
      active: true,
      context,
      nextSelected: !isSelected,
      visited: new Set(),
      initialId: itemId,
      moved: false,
      suppressClick: false,
    }
    setIsSelectionDragging(true)
  }

  function extendSelectionDrag(
    context: SelectionDragContext,
    itemId: string,
    setSelectedIds: Dispatch<SetStateAction<string[]>>,
  ) {
    const dragState = selectionDragRef.current
    if (!dragState.active || dragState.context !== context || dragState.visited.has(itemId)) {
      return
    }

    if (!dragState.moved) {
      dragState.moved = true
      dragState.suppressClick = true
      dragState.visited.add(dragState.initialId)
      setSelectedIds((current) =>
        applyDraggedSelection(current, dragState.initialId, dragState.nextSelected),
      )
    }

    dragState.visited.add(itemId)
    setSelectedIds((current) => applyDraggedSelection(current, itemId, dragState.nextSelected))
  }

  function endSelectionDrag() {
    selectionDragRef.current.active = false
    selectionDragRef.current.context = ''
    selectionDragRef.current.nextSelected = false
    selectionDragRef.current.visited.clear()
    selectionDragRef.current.initialId = ''
    selectionDragRef.current.moved = false
    selectionDragRef.current.suppressClick = false
    setIsSelectionDragging(false)
  }

  function clearSelectedResults() {
    setSelectedResultIds([])
    setBulkResultStatus('')
  }

  function startNoteEdit() {
    if (!activeResult) return
    setNoteDraft(activeResult.note ?? '')
    setIsEditingNote(true)
  }

  function cancelNoteEdit() {
    setIsEditingNote(false)
    setNoteDraft(activeResult?.note ?? '')
  }

  async function saveNoteEdit() {
    if (!activeResult) return

    const updated = await updateTestRunResult(activeResult.id, (current) => ({
      ...current,
      note: noteDraft.trim() || undefined,
    }))
    if (!updated) return
    setIsEditingNote(false)
  }

  function startDefectCreate() {
    if (!run || !activeResult || !activeTestCase) return
    const statusLabel = activeResult.result === 'blocked' ? '차단' : '실패'
    const contextLines = [
      activeTestCase.description ? `테스트 케이스 설명: ${activeTestCase.description}` : '',
      activeResult.note ? `실행 메모: ${activeResult.note}` : '',
      `실행 결과: ${toLabel(activeResult.result)}`,
      `테스트 실행: ${run.name}`,
    ].filter(Boolean)

    setDefectTitle(`${activeTestCase.title} ${statusLabel}`)
    setDefectDescription(contextLines.join('\n'))
    setDefectSeverity('major')
    setDefectPriority(activeResult.result === 'blocked' ? 'high' : 'medium')
    setDefectReleaseBlocking(activeResult.result === 'blocked')
    setDefectFormError('')
    setIsCreatingDefect(true)
  }

  function cancelDefectCreate() {
    setIsCreatingDefect(false)
    setDefectTitle('')
    setDefectDescription('')
    setDefectSeverity('major')
    setDefectPriority('high')
    setDefectReleaseBlocking(false)
    setDefectFormError('')
  }

  async function saveDefectCreate() {
    if (!run || !activeResult || !activeTestCase) return

    const trimmedTitle = defectTitle.trim()
    if (!trimmedTitle) {
      setDefectFormError('결함 제목을 입력하세요.')
      return
    }

    const created = await createDefect({
      id: `df-${activeResult.id}-${activeTestCase.id}-${trimmedTitle}`,
      workspaceId: workspace.id,
      projectId: run.projectId,
      title: trimmedTitle,
      description: defectDescription.trim() || undefined,
      status: 'open',
      severity: defectSeverity,
      priority: defectPriority,
      linkedTestCaseIds: [activeTestCase.id],
      linkedRunResultIds: [activeResult.id],
      assignee: activeResult.executedBy ?? 'u-1',
      releaseBlocking: defectReleaseBlocking,
      retestStatus: 'not_ready',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      source: 'local',
    })
    clearDefectMessage()

    if (!created) {
      setDefectFormError('이슈 생성에 실패했습니다.')
      return
    }

    setIsCreatingDefect(false)
    setDefectTitle('')
    setDefectDescription('')
    setDefectSeverity('major')
    setDefectPriority('high')
    setDefectReleaseBlocking(false)
    setDefectFormError('')
  }

  async function applyBulkResultStatus(nextStatus: TestResultStatus) {
    const selectedIds = selectedResults.map((result) => result.id)
    if (!selectedIds.length) return

    const updated = await useDataStore.getState().bulkUpdateTestRunResults(selectedIds, (current) => {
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

    if (!updated.length) return
    clearSelectedResults()
  }

  async function handleDeleteSelectedResults() {
    const selectedIds = selectedRemoveResults.map((result) => result.id)
    if (!selectedIds.length) return

    const confirmed = window.confirm('선택한 케이스를 이 테스트 실행에서 제거할까요?')
    if (!confirmed) return

    const selectedIdSet = new Set(selectedIds)
    const firstRemainingResult =
      results.find((result) => !selectedIdSet.has(result.id)) ?? undefined

    const deleted = await bulkDeleteTestRunResults(selectedIds)
    if (!deleted) return
    setSelectedResultIds((current) => current.filter((id) => !selectedIdSet.has(id)))
    setRecentlyAddedResultIds((current) => current.filter((id) => !selectedIdSet.has(id)))
    closeCaseRemoveDrawer()

    if (firstRemainingResult && activeResultId && selectedIdSet.has(activeResultId)) {
      setActiveResultId(firstRemainingResult.id)
    }
  }

  async function handleAddSelectedCases() {
    if (!run) return

    const selectedIds = selectedAddCases.map((testCase) => testCase.id)
    if (!selectedIds.length) return

    const created = await bulkAddTestCasesToRun(run.id, selectedIds)
    if (!created.length) return

    setRecentlyAddedResultIds(created.map((result) => result.id))
    setDrawerNotice('')
    closeCasePickerDrawer()
  }

  useEffect(() => {
    if (!isAnyOverlayOpen) return undefined

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        if (isAddingCases) {
          setIsAddingCases(false)
          setCaseQuery('')
          setCaseStatusFilter('all')
          setCasePriorityFilter('all')
          setSelectedAddCaseIds([])
          return
        }
        if (isRemovingCases) {
          closeCaseRemoveDrawer()
          return
        }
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
  }, [isAddingCases, isAnyOverlayOpen, isCompactViewport, isRemovingCases, maxAllowedDrawerWidth])

  useEffect(() => {
    if (!isSelectionDragging) return undefined

    const previousUserSelect = document.body.style.userSelect
    const previousCursor = document.body.style.cursor
    document.body.style.userSelect = 'none'
    document.body.style.cursor = 'default'

    return () => {
      document.body.style.userSelect = previousUserSelect
      document.body.style.cursor = previousCursor
    }
  }, [isSelectionDragging])

  useEffect(() => {
    function handleSelectionPointerUp() {
      if (!selectionDragRef.current.active) return
      endSelectionDrag()
    }

    function handleSelectionPointerCancel() {
      if (!selectionDragRef.current.active) return
      endSelectionDrag()
    }

    window.addEventListener('pointerup', handleSelectionPointerUp)
    window.addEventListener('pointercancel', handleSelectionPointerCancel)

    return () => {
      window.removeEventListener('pointerup', handleSelectionPointerUp)
      window.removeEventListener('pointercancel', handleSelectionPointerCancel)
    }
  }, [])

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

  useEffect(() => {
    if (!recentlyAddedResultIds.length) return undefined

    const timeout = window.setTimeout(() => {
      setRecentlyAddedResultIds([])
    }, ADD_CASE_HIGHLIGHT_DURATION)

    return () => window.clearTimeout(timeout)
  }, [recentlyAddedResultIds])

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
    if (isLoadingTestRuns || !hasLoadedTestRuns) {
      return (
        <section className="workspace-panel p-5 text-sm text-slate-500">
          테스트 실행 정보를 불러오는 중입니다.
        </section>
      )
    }
    return <Navigate to={`/w/${workspace.id}/projects/${project?.id}/test-runs`} replace />
  }

  return (
    <section>
      <PageHeader
        title={run.name}
        description={`담당 ${userName(run.createdBy)} · 시작 ${formatDate(run.startedAt)}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link
              className="inline-flex h-9 items-center justify-center rounded-md border border-slate-200/80 bg-white px-3 text-sm font-semibold text-slate-700 shadow-[0_1px_1px_rgba(15,23,42,0.025)] transition hover:border-slate-300 hover:bg-slate-50"
              to={`/w/${workspace.id}/projects/${project?.id}/test-runs/${run.id}/edit`}
            >
              편집
            </Link>
            <Button variant="primary" onClick={() => setIsAddingResult(true)}>
              결과 추가
            </Button>
          </div>
        }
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
      {testRunResultMessage ? (
        <div
          className={`mb-4 rounded-md border px-4 py-3 text-sm ${
            testRunResultMessageTone === 'error'
              ? 'border-rose-200 bg-rose-50 text-rose-700'
              : 'border-amber-200 bg-amber-50 text-amber-800'
          }`}
        >
          {testRunResultMessage}
        </div>
      ) : null}
      {testRunResultBulkMessage ? (
        <div
          className={`mb-4 rounded-md border px-4 py-3 text-sm ${
            testRunResultBulkMessageTone === 'error'
              ? 'border-rose-200 bg-rose-50 text-rose-700'
              : 'border-amber-200 bg-amber-50 text-amber-800'
          }`}
        >
          {testRunResultBulkMessage}
        </div>
      ) : null}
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
                  void (async () => {
                    if (!defaultCaseId) return
                    const created = await createTestRunResult({
                      testRunId: run.id,
                      testCaseId: defaultCaseId,
                      result: resultStatus,
                      executedBy: resultStatus === 'untested' ? undefined : 'u-1',
                      executedAt:
                        resultStatus === 'untested' ? undefined : new Date().toISOString(),
                      note: note.trim() || undefined,
                      triageStatus: resultStatus === 'failed' ? 'needs_triage' : 'none',
                    })
                    if (!created) return
                    setIsAddingResult(false)
                    setSelectedCaseId('')
                    setResultStatus('passed')
                    setNote('')
                  })()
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
      <div className="workspace-panel overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/70 px-4 py-3">
          <div>
            <p className="text-xs font-semibold uppercase text-slate-400">실행 결과</p>
            <p className="mt-1 text-sm text-slate-500">
              목록에서 결과를 확인하고 필요하면 케이스를 추가할 수 있습니다.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button className="h-8 px-3 text-xs font-medium" variant="secondary" onClick={openCasePickerDrawer}>
              케이스 추가
            </Button>
            <Button className="h-8 px-3 text-xs font-medium" variant="secondary" onClick={openCaseRemoveDrawer}>
              케이스 삭제
            </Button>
          </div>
        </div>
        {selectedResults.length ? (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/70 bg-slate-50/80 px-3 py-2 text-sm text-slate-600">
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
              const isRecentlyAdded = recentlyAddedResultIds.includes(result.id)
              return (
                <tr
                  key={result.id}
                  className={`cursor-pointer transition-colors hover:bg-slate-50 ${
                    isSelected || isBulkSelected
                      ? 'bg-sky-50'
                      : isRecentlyAdded
                        ? 'bg-emerald-50'
                        : ''
                  }`}
                  onClick={() => openResultDrawer(result.id)}
                  onPointerEnter={() =>
                    extendSelectionDrag('results', result.id, setSelectedResultIds)
                  }
                >
                  <td className="w-10 px-2 align-middle">
                    <div className="flex justify-center">
                      <input
                        checked={isBulkSelected}
                        className="h-3.5 w-3.5 rounded border-slate-300/80 text-slate-500 opacity-80 transition hover:opacity-100"
                        type="checkbox"
                        onPointerDown={(event) => {
                          if (event.button !== 0) return
                          event.preventDefault()
                          event.stopPropagation()
                          beginSelectionDrag('results', result.id, isBulkSelected)
                        }}
                        onChange={() => {
                          if (selectionDragRef.current.suppressClick) {
                            selectionDragRef.current.suppressClick = false
                            return
                          }
                          toggleSelectedResultId(result.id)
                        }}
                        onClick={(event) => {
                          event.stopPropagation()
                        }}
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
                    {result.defectIds.length ? (
                      <div className="mt-1">
                        <Badge tone="red">{`결함 ${result.defectIds.length}개`}</Badge>
                      </div>
                    ) : null}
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

      {isAddingCases ? (
        <div className="fixed inset-0 z-50">
          <button
            aria-label="케이스 추가 닫기"
            className="absolute inset-0 z-0 cursor-default bg-slate-950/30 backdrop-blur-[1px]"
            type="button"
            onClick={closeCasePickerDrawer}
          />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 flex w-full justify-end">
            <aside
              className="pointer-events-auto relative flex h-full w-full flex-col overflow-hidden border border-slate-200 bg-white shadow-[0_24px_80px_rgba(15,23,42,0.18)] sm:rounded-l-xl"
              style={
                isCompactViewport
                  ? { width: '100vw', maxWidth: '100vw' }
                  : {
                      width: `${resolvedAddCaseDrawerWidth}px`,
                      maxWidth: `${resolvedAddCaseDrawerWidth}px`,
                    }
              }
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3 border-b border-slate-200/70 p-4">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase text-slate-400">케이스 추가</p>
                  <h2 className="mt-1 truncate text-lg font-semibold text-slate-950">
                    현재 프로젝트의 테스트 케이스
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    이미 포함된 케이스는 자동 제외됩니다.
                  </p>
                </div>
                <Button
                  aria-label="케이스 추가 패널 닫기"
                  className="h-8 w-8 shrink-0 rounded-full border border-transparent p-0 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                  variant="ghost"
                  onClick={closeCasePickerDrawer}
                >
                  <X size={14} />
                </Button>
              </div>

              <div className="border-b border-slate-200/70 p-4">
                <div className="space-y-3">
                  <Input
                    placeholder="제목 또는 설명 검색"
                    value={caseQuery}
                    onChange={(event) => setCaseQuery(event.target.value)}
                  />
                  <div className="grid gap-2 sm:grid-cols-2">
                    <Select
                      value={caseStatusFilter}
                      onChange={(event) =>
                        setCaseStatusFilter(event.target.value as TestCaseStatus | 'all')
                      }
                    >
                      {caseStatusOptions.map((status) => (
                        <option key={status} value={status}>
                          {status === 'all' ? '상태 전체' : toLabel(status)}
                        </option>
                      ))}
                    </Select>
                    <Select
                      value={casePriorityFilter}
                      onChange={(event) =>
                        setCasePriorityFilter(event.target.value as Priority | 'all')
                      }
                    >
                      {casePriorityOptions.map((priority) => (
                        <option key={priority} value={priority}>
                          {priority === 'all' ? '우선순위 전체' : toLabel(priority)}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge tone="blue">{selectedAddCaseCount}개 선택</Badge>
                    <p className="text-xs text-slate-500">
                      {addableCaseCount}개 추가 가능
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4">
                {!addableCaseCount ? (
                  <div className="rounded-md border border-slate-200 bg-slate-50 p-4 text-sm text-slate-500">
                    추가 가능한 테스트 케이스가 없습니다.
                  </div>
                ) : !filteredAddableCases.length ? (
                  <div className="rounded-md border border-slate-200 bg-slate-50 p-4 text-sm text-slate-500">
                    조건에 맞는 테스트 케이스가 없습니다.
                  </div>
                ) : (
                  <table className="workspace-table">
                    <thead>
                      <tr>
                        <th className="w-10 px-2">선택</th>
                        <th>테스트 케이스</th>
                        <th>상태</th>
                        <th>우선순위</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredAddableCases.map((testCase) => {
                        const isSelected = selectedAddCaseIdSet.has(testCase.id)
                        return (
                          <tr
                            key={testCase.id}
                            className={`cursor-pointer transition-colors hover:bg-slate-50 ${
                              isSelected ? 'bg-sky-50' : ''
                            }`}
                            onClick={() => toggleAddCaseSelection(testCase.id)}
                            onPointerEnter={() =>
                              extendSelectionDrag(
                                'add-cases',
                                testCase.id,
                                setSelectedAddCaseIds,
                              )
                            }
                          >
                            <td className="w-10 px-2 align-middle">
                              <div className="flex justify-center">
                                <input
                                  checked={isSelected}
                                  className="h-3.5 w-3.5 rounded border-slate-300/80 text-slate-500 opacity-80 transition hover:opacity-100"
                                  type="checkbox"
                                  onPointerDown={(event) => {
                                    if (event.button !== 0) return
                                    event.preventDefault()
                                    event.stopPropagation()
                                    beginSelectionDrag('add-cases', testCase.id, isSelected)
                                  }}
                                  onChange={() => {
                                    if (selectionDragRef.current.suppressClick) {
                                      selectionDragRef.current.suppressClick = false
                                      return
                                    }
                                    toggleAddCaseSelection(testCase.id)
                                  }}
                                  onClick={(event) => {
                                    event.stopPropagation()
                                  }}
                                />
                              </div>
                            </td>
                            <td className="font-medium text-slate-950">{testCase.title}</td>
                            <td>
                              <Badge tone={statusTone(testCase.status)}>{toLabel(testCase.status)}</Badge>
                            </td>
                            <td>
                              <Badge tone={priorityTone(testCase.priority)}>
                                {toLabel(testCase.priority)}
                              </Badge>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                )}
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-slate-200/70 p-4">
                <p className="text-xs text-slate-500">
                  ESC 또는 바깥 영역 클릭으로 닫을 수 있습니다.
                </p>
                <div className="flex items-center gap-2">
                  <Button className="h-8 px-2 text-xs font-medium" variant="ghost" onClick={closeCasePickerDrawer}>
                    취소
                  </Button>
                  <Button
                    className="h-8 px-3 text-xs font-medium"
                    disabled={!selectedAddCaseCount}
                    variant="primary"
                    onClick={handleAddSelectedCases}
                  >
                    선택한 케이스 추가
                  </Button>
                </div>
              </div>
            </aside>
          </div>
        </div>
      ) : null}

      {isRemovingCases ? (
        <div className="fixed inset-0 z-50">
          <button
            aria-label="케이스 삭제 닫기"
            className="absolute inset-0 z-0 cursor-default bg-slate-950/30 backdrop-blur-[1px]"
            type="button"
            onClick={closeCaseRemoveDrawer}
          />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 flex w-full justify-end">
            <aside
              className="pointer-events-auto relative flex h-full w-full flex-col overflow-hidden border border-slate-200 bg-white shadow-[0_24px_80px_rgba(15,23,42,0.18)] sm:rounded-l-xl"
              style={
                isCompactViewport
                  ? { width: '100vw', maxWidth: '100vw' }
                  : {
                      width: `${resolvedAddCaseDrawerWidth}px`,
                      maxWidth: `${resolvedAddCaseDrawerWidth}px`,
                    }
              }
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3 border-b border-slate-200/70 p-4">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase text-slate-400">케이스 삭제</p>
                  <h2 className="mt-1 truncate text-lg font-semibold text-slate-950">
                    현재 실행에 포함된 테스트 케이스
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    선택한 케이스를 실행에서 제거합니다.
                  </p>
                </div>
                <Button
                  aria-label="케이스 삭제 패널 닫기"
                  className="h-8 w-8 shrink-0 rounded-full border border-transparent p-0 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                  variant="ghost"
                  onClick={closeCaseRemoveDrawer}
                >
                  <X size={14} />
                </Button>
              </div>

              <div className="border-b border-slate-200/70 p-4">
                <div className="space-y-3">
                  <Input
                    placeholder="제목 또는 설명 검색"
                    value={removeCaseQuery}
                    onChange={(event) => setRemoveCaseQuery(event.target.value)}
                  />
                  <div className="grid gap-2 sm:grid-cols-2">
                    <Select
                      value={removeCaseStatusFilter}
                      onChange={(event) =>
                        setRemoveCaseStatusFilter(event.target.value as TestCaseStatus | 'all')
                      }
                    >
                      {caseStatusOptions.map((status) => (
                        <option key={status} value={status}>
                          {status === 'all' ? '상태 전체' : toLabel(status)}
                        </option>
                      ))}
                    </Select>
                    <Select
                      value={removeCasePriorityFilter}
                      onChange={(event) =>
                        setRemoveCasePriorityFilter(event.target.value as Priority | 'all')
                      }
                    >
                      {casePriorityOptions.map((priority) => (
                        <option key={priority} value={priority}>
                          {priority === 'all' ? '우선순위 전체' : toLabel(priority)}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge tone="blue">{selectedRemoveResults.length}개 선택</Badge>
                    <p className="text-xs text-slate-500">{results.length}개 삭제 가능</p>
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4">
                {!results.length ? (
                  <div className="rounded-md border border-slate-200 bg-slate-50 p-4 text-sm text-slate-500">
                    삭제할 실행 결과가 없습니다.
                  </div>
                ) : !filteredRemovableResults.length ? (
                  <div className="rounded-md border border-slate-200 bg-slate-50 p-4 text-sm text-slate-500">
                    조건에 맞는 실행 결과가 없습니다.
                  </div>
                ) : (
                  <table className="workspace-table">
                    <thead>
                      <tr>
                        <th className="w-10 px-2">선택</th>
                        <th>테스트 케이스</th>
                        <th>실행 결과</th>
                        <th>우선순위</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredRemovableResults.map((result) => {
                        const testCase = testCases.find((item) => item.id === result.testCaseId)
                        const isSelected = selectedRemoveResultIdSet.has(result.id)
                        return (
                          <tr
                            key={result.id}
                            className={`cursor-pointer transition-colors hover:bg-slate-50 ${
                              isSelected ? 'bg-rose-50' : ''
                            }`}
                            onClick={() => toggleRemoveResultSelection(result.id)}
                            onPointerEnter={() =>
                              extendSelectionDrag(
                                'remove-results',
                                result.id,
                                setSelectedRemoveResultIds,
                              )
                            }
                          >
                            <td className="w-10 px-2 align-middle">
                              <div className="flex justify-center">
                                <input
                                  checked={isSelected}
                                  className="h-3.5 w-3.5 rounded border-slate-300/80 text-slate-500 opacity-80 transition hover:opacity-100"
                                  type="checkbox"
                                  onPointerDown={(event) => {
                                    if (event.button !== 0) return
                                    event.preventDefault()
                                    event.stopPropagation()
                                    beginSelectionDrag('remove-results', result.id, isSelected)
                                  }}
                                  onChange={() => {
                                    if (selectionDragRef.current.suppressClick) {
                                      selectionDragRef.current.suppressClick = false
                                      return
                                    }
                                    toggleRemoveResultSelection(result.id)
                                  }}
                                  onClick={(event) => {
                                    event.stopPropagation()
                                  }}
                                />
                              </div>
                            </td>
                            <td className="font-medium text-slate-950">
                              {testCase?.title ?? '삭제된 테스트 케이스'}
                            </td>
                            <td>
                              <Badge tone={resultTone(result.result)}>{toLabel(result.result)}</Badge>
                            </td>
                            <td>
                              {testCase ? (
                                <Badge tone={priorityTone(testCase.priority)}>
                                  {toLabel(testCase.priority)}
                                </Badge>
                              ) : (
                                <span className="text-sm text-slate-500">-</span>
                              )}
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                )}
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-slate-200/70 p-4">
                <p className="text-xs text-slate-500">
                  ESC 또는 바깥 영역 클릭으로 닫을 수 있습니다.
                </p>
                <div className="flex items-center gap-2">
                  <Button className="h-8 px-2 text-xs font-medium" variant="ghost" onClick={closeCaseRemoveDrawer}>
                    취소
                  </Button>
                  <Button
                    className="h-8 px-3 text-xs font-medium"
                    disabled={!selectedRemoveResults.length}
                    variant="primary"
                    onClick={handleDeleteSelectedResults}
                  >
                    선택한 케이스 삭제
                  </Button>
                </div>
              </div>
            </aside>
          </div>
        </div>
      ) : null}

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
                        setIsEditingNote(false)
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
                        setIsEditingNote(false)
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
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-sm font-semibold text-slate-800">메모</h4>
                        <Button
                          className="h-7 px-2 text-xs font-medium"
                          variant="ghost"
                          onClick={startNoteEdit}
                        >
                          메모 수정
                        </Button>
                      </div>
                      {isEditingNote ? (
                        <div className="mt-2 space-y-2">
                          <Textarea
                            className="min-h-24"
                            placeholder="메모를 입력하세요."
                            value={noteDraft}
                            onChange={(event) => setNoteDraft(event.target.value)}
                          />
                          <div className="flex items-center justify-end gap-2">
                            <Button className="h-8 px-2 text-xs font-medium" variant="ghost" onClick={cancelNoteEdit}>
                              취소
                            </Button>
                            <Button className="h-8 px-2 text-xs font-medium" variant="primary" onClick={saveNoteEdit}>
                              저장
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <p className="mt-2 rounded-md bg-slate-50 px-3 py-2 text-sm leading-6 text-slate-600">
                          {activeResult.note ?? '메모가 없습니다.'}
                        </p>
                      )}
                    </div>

                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-sm font-semibold text-slate-800">결함</h4>
                        {(activeResult.result === 'failed' || activeResult.result === 'blocked') ? (
                          <Button
                            className="h-7 px-2 text-xs font-medium"
                            variant="ghost"
                            onClick={startDefectCreate}
                          >
                            결함 생성
                          </Button>
                        ) : null}
                      </div>
                      {linkedDefects.length ? (
                        <div className="mt-2 flex flex-wrap gap-2">
                          {linkedDefects.map((defect) => (
                            <Link
                              key={defect.id}
                              to={`/w/${workspace.id}/projects/${run.projectId}/defects/${defect.id}`}
                              className="inline-flex"
                            >
                              <Badge tone={defect.releaseBlocking ? 'red' : 'amber'}>
                                {defect.title}
                              </Badge>
                            </Link>
                          ))}
                        </div>
                      ) : (
                        <p className="mt-2 rounded-md bg-slate-50 px-3 py-2 text-sm leading-6 text-slate-600">
                          연결된 결함이 없습니다.
                        </p>
                      )}

                      {isCreatingDefect ? (
                        <div className="mt-3 rounded-md border border-slate-200 bg-slate-50 p-3">
                          <div className="space-y-3">
                            <Input
                              placeholder="결함 제목"
                              value={defectTitle}
                              onChange={(event) => setDefectTitle(event.target.value)}
                            />
                            <Textarea
                              className="min-h-24"
                              placeholder="결함 설명"
                              value={defectDescription}
                              onChange={(event) => setDefectDescription(event.target.value)}
                            />
                            <div className="grid gap-3 md:grid-cols-[1fr_1fr_1fr]">
                              <Select
                                value={defectSeverity}
                                onChange={(event) =>
                                  setDefectSeverity(
                                    event.target.value as 'minor' | 'major' | 'critical' | 'blocker',
                                  )
                                }
                              >
                                <option value="minor">경미</option>
                                <option value="major">중요</option>
                                <option value="critical">긴급</option>
                                <option value="blocker">차단</option>
                              </Select>
                              <Select
                                value={defectPriority}
                                onChange={(event) =>
                                  setDefectPriority(event.target.value as Priority)
                                }
                              >
                                <option value="low">낮음</option>
                                <option value="medium">보통</option>
                                <option value="high">높음</option>
                                <option value="critical">긴급</option>
                              </Select>
                              <label className="flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-700">
                                <input
                                  checked={defectReleaseBlocking}
                                  className="h-4 w-4 rounded border-slate-300 text-slate-700"
                                  type="checkbox"
                                  onChange={(event) =>
                                    setDefectReleaseBlocking(event.target.checked)
                                  }
                                />
                                릴리즈 차단
                              </label>
                            </div>
                            {defectFormError ? (
                              <p className="text-sm text-rose-600">{defectFormError}</p>
                            ) : null}
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                className="h-8 px-2 text-xs font-medium"
                                variant="ghost"
                                onClick={cancelDefectCreate}
                              >
                                취소
                              </Button>
                              <Button
                                className="h-8 px-2 text-xs font-medium"
                                variant="primary"
                                onClick={() => {
                                  void saveDefectCreate()
                                }}
                              >
                                생성
                              </Button>
                            </div>
                          </div>
                        </div>
                      ) : null}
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
