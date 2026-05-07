import { Plus } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useMemo, useState } from 'react'
import { useDataStore } from '../app/dataStore'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { PageHeader } from '../components/ui/PageHeader'
import { Select } from '../components/ui/Select'
import { Textarea } from '../components/ui/Textarea'
import { useTestCaseStore } from '../features/test-cases/store'
import type { TestCaseStatus } from '../features/test-cases/types'
import { useCurrentProject } from '../hooks/useCurrentProject'
import { useCurrentWorkspace } from '../hooks/useCurrentWorkspace'
import { formatDate, toLabel, userName } from '../lib/format'
import type { Priority } from '../types/common'

export function TestRunsPage() {
  const navigate = useNavigate()
  const workspace = useCurrentWorkspace()
  const project = useCurrentProject()
  const testRuns = useDataStore((state) => state.testRuns)
  const testRunResults = useDataStore((state) => state.testRunResults)
  const createTestRun = useDataStore((state) => state.createTestRun)
  const createTestRunResult = useDataStore((state) => state.createTestRunResult)
  const testCases = useTestCaseStore((state) => state.testCases)
  const [isCreating, setIsCreating] = useState(false)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState('planned')
  const [caseQuery, setCaseQuery] = useState('')
  const [caseStatus, setCaseStatus] = useState<'all' | TestCaseStatus>('all')
  const [casePriority, setCasePriority] = useState<'all' | Priority>('all')
  const [selectedCaseIds, setSelectedCaseIds] = useState<string[]>([])
  const [formError, setFormError] = useState('')
  const rows = testRuns.filter((run) => run.projectId === project?.id)
  const projectCases = testCases.filter((testCase) => testCase.projectId === project?.id)
  const filteredCases = useMemo(() => {
    const query = caseQuery.trim().toLowerCase()

    return projectCases.filter((testCase) => {
      const matchesQuery =
        !query ||
        [testCase.title, testCase.description, testCase.tags.join(' ')]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(query)
      const matchesStatus = caseStatus === 'all' || testCase.status === caseStatus
      const matchesPriority = casePriority === 'all' || testCase.priority === casePriority

      return matchesQuery && matchesStatus && matchesPriority
    })
  }, [casePriority, caseQuery, caseStatus, projectCases])

  function resetCreateForm() {
    setIsCreating(false)
    setName('')
    setDescription('')
    setStatus('planned')
    setCaseQuery('')
    setCaseStatus('all')
    setCasePriority('all')
    setSelectedCaseIds([])
    setFormError('')
  }

  function toggleCase(testCaseId: string) {
    setFormError('')
    setSelectedCaseIds((current) =>
      current.includes(testCaseId)
        ? current.filter((id) => id !== testCaseId)
        : [...current, testCaseId],
    )
  }

  return (
    <section>
      <PageHeader
        title="테스트 실행"
        description="릴리즈, 스프린트, 회귀 테스트 단위 실행 기록을 관리합니다."
        actions={
          <Button variant="primary" onClick={() => setIsCreating(true)}>
            <Plus size={16} />
            새 테스트 실행
          </Button>
        }
      />
      {isCreating && project ? (
        <div className="workspace-panel mb-4 p-5">
          <div className="mb-5 flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-950">
                새 테스트 실행
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                실행할 테스트 케이스를 선택하면 결과 초안이 미실행 상태로 생성됩니다.
              </p>
            </div>
            <Badge tone="blue">선택 {selectedCaseIds.length}개</Badge>
          </div>

          <div className="grid gap-5 xl:grid-cols-[360px_1fr]">
            <div className="space-y-4">
              <label className="block">
                <span className="text-sm font-medium text-slate-700">
                  테스트 실행명
                </span>
                <Input
                  className="mt-1"
                  placeholder="예: 5월 정기 회귀 테스트"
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
                  className="mt-1 min-h-24"
                  placeholder="실행 범위, 릴리즈 버전, 환경 정보를 입력하세요."
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                />
              </label>

              <label className="block">
                <span className="text-sm font-medium text-slate-700">상태</span>
                <Select
                  className="mt-1 w-full"
                  value={status}
                  onChange={(event) => setStatus(event.target.value)}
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

              <div className="flex gap-2">
                <Button variant="secondary" onClick={resetCreateForm}>
                  취소
                </Button>
                <Button
                  variant="primary"
                  onClick={() => {
                    const trimmed = name.trim()
                    if (!trimmed) {
                      setFormError('테스트 실행명을 입력하세요.')
                      return
                    }
                    if (!selectedCaseIds.length) {
                      setFormError('실행할 테스트 케이스를 선택하세요.')
                      return
                    }

                    const now = Date.now()
                    const runId = `tr-${now}`
                    createTestRun({
                      id: runId,
                      workspaceId: workspace.id,
                      projectId: project.id,
                      name: trimmed,
                      description: description.trim() || undefined,
                      status: status as 'planned' | 'in_progress' | 'completed',
                      startedAt: status === 'planned' ? undefined : new Date().toISOString(),
                      completedAt:
                        status === 'completed' ? new Date().toISOString() : undefined,
                      createdBy: 'u-1',
                    })

                    selectedCaseIds.forEach((testCaseId, index) => {
                      createTestRunResult({
                        id: `rr-${now}-${index}`,
                        testRunId: runId,
                        testCaseId,
                        result: 'untested',
                        triageStatus: 'none',
                        defectIds: [],
                      })
                    })

                    resetCreateForm()
                    navigate(`/w/${workspace.id}/projects/${project.id}/test-runs/${runId}`)
                  }}
                >
                  테스트 실행 생성
                </Button>
              </div>
            </div>

            <div className="rounded-md border border-slate-200/70">
              <div className="border-b border-slate-200/70 bg-slate-50/70 p-3">
                <div className="grid gap-2 md:grid-cols-[1fr_160px_160px_auto]">
                  <Input
                    placeholder="테스트 케이스 제목 검색"
                    value={caseQuery}
                    onChange={(event) => setCaseQuery(event.target.value)}
                  />
                  <Select
                    value={caseStatus}
                    onChange={(event) =>
                      setCaseStatus(event.target.value as 'all' | TestCaseStatus)
                    }
                  >
                    <option value="all">모든 상태</option>
                    <option value="draft">초안</option>
                    <option value="ready">준비됨</option>
                    <option value="deprecated">사용 안 함</option>
                  </Select>
                  <Select
                    value={casePriority}
                    onChange={(event) =>
                      setCasePriority(event.target.value as 'all' | Priority)
                    }
                  >
                    <option value="all">모든 우선순위</option>
                    <option value="critical">긴급</option>
                    <option value="high">높음</option>
                    <option value="medium">보통</option>
                    <option value="low">낮음</option>
                  </Select>
                  <Button
                    variant="secondary"
                    disabled={!filteredCases.length}
                    onClick={() => {
                      const filteredIds = filteredCases.map((testCase) => testCase.id)
                      const allFilteredSelected = filteredIds.every((id) =>
                        selectedCaseIds.includes(id),
                      )
                      setSelectedCaseIds((current) =>
                        allFilteredSelected
                          ? current.filter((id) => !filteredIds.includes(id))
                          : Array.from(new Set([...current, ...filteredIds])),
                      )
                    }}
                  >
                    {filteredCases.length &&
                    filteredCases.every((testCase) =>
                      selectedCaseIds.includes(testCase.id),
                    )
                      ? '전체 해제'
                      : '전체 선택'}
                  </Button>
                </div>
              </div>

              <div className="max-h-[420px] divide-y divide-slate-100 overflow-auto">
                {filteredCases.map((testCase) => {
                  const isSelected = selectedCaseIds.includes(testCase.id)
                  return (
                    <label
                      key={testCase.id}
                      className="flex cursor-pointer items-start gap-3 p-3 transition hover:bg-slate-50"
                    >
                      <input
                        checked={isSelected}
                        className="mt-1 h-4 w-4 rounded border-slate-300 text-slate-950"
                        onChange={() => toggleCase(testCase.id)}
                        type="checkbox"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-medium text-slate-950">{testCase.title}</p>
                          <Badge tone={testCase.status === 'ready' ? 'green' : 'amber'}>
                            {toLabel(testCase.status)}
                          </Badge>
                          <Badge
                            tone={
                              testCase.priority === 'critical'
                                ? 'red'
                                : testCase.priority === 'high'
                                  ? 'amber'
                                  : 'gray'
                            }
                          >
                            {toLabel(testCase.priority)}
                          </Badge>
                        </div>
                        {testCase.description ? (
                          <p className="mt-1 text-sm text-slate-500">
                            {testCase.description}
                          </p>
                        ) : null}
                        {testCase.tags.length ? (
                          <div className="mt-2 flex flex-wrap gap-1">
                            {testCase.tags.map((tag) => (
                              <span
                                key={tag}
                                className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-500"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    </label>
                  )
                })}
                {!filteredCases.length ? (
                  <p className="p-6 text-sm text-slate-500">
                    선택할 테스트 케이스가 없습니다.
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      ) : null}
      <div className="grid gap-3">
        {rows.map((run) => {
          const results = testRunResults.filter((result) => result.testRunId === run.id)
          return (
            <Link
              key={run.id}
              to={`/w/${workspace.id}/projects/${project?.id}/test-runs/${run.id}`}
              className="workspace-panel p-4 transition hover:border-slate-300 hover:shadow-[0_3px_10px_rgba(15,23,42,0.04)]"
            >
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="font-semibold text-slate-950">{run.name}</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    담당 {userName(run.createdBy)} · 시작 {formatDate(run.startedAt)}
                  </p>
                  {run.description ? (
                    <p className="mt-1 text-sm text-slate-500">{run.description}</p>
                  ) : null}
                </div>
                <Badge tone={run.status === 'completed' ? 'green' : run.status === 'in_progress' ? 'blue' : 'gray'}>
                  {toLabel(run.status)}
                </Badge>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2 text-center text-sm md:grid-cols-5">
                {['passed', 'failed', 'blocked', 'skipped', 'untested'].map((status) => (
                  <div key={status} className="rounded-md border border-slate-200/70 bg-slate-50/70 p-3">
                    <p className="font-semibold text-slate-950">
                      {results.filter((result) => result.result === status).length}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">{toLabel(status)}</p>
                  </div>
                ))}
              </div>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
