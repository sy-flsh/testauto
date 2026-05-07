import { FileUp, Plus, Sparkles } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { PageHeader } from '../components/ui/PageHeader'
import { Select } from '../components/ui/Select'
import { useCurrentProject } from '../hooks/useCurrentProject'
import { useCurrentWorkspace } from '../hooks/useCurrentWorkspace'
import { formatDate, toLabel, userName } from '../lib/format'
import { useMemo, useState } from 'react'
import { TestCaseForm } from '../features/test-cases/components/TestCaseForm'
import { TestCaseCsvImportPanel } from '../features/test-cases/import/TestCaseCsvImportPanel'
import { useTestCaseStore } from '../features/test-cases/store'
import { createTestCaseId } from '../features/test-cases/utils'

export function TestCasesPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const workspace = useCurrentWorkspace()
  const project = useCurrentProject()
  const testCases = useTestCaseStore((state) => state.testCases)
  const createTestCase = useTestCaseStore((state) => state.createTestCase)
  const createTestCases = useTestCaseStore((state) => state.createTestCases)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [priority, setPriority] = useState('all')
  const [isCreatingManually, setIsCreatingManually] = useState(false)
  const [isImportingCsv, setIsImportingCsv] = useState(false)
  const isCreating = isCreatingManually || searchParams.get('create') === 'case'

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
          onImport={(importedCases) => {
            createTestCases(importedCases)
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
            onSubmit={(values) => {
              const id = createTestCaseId()
              createTestCase({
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
              navigate(`/w/${workspace.id}/projects/${project.id}/test-cases/${id}`)
            }}
          />
        </div>
      ) : null}
      <div className="mb-3 flex flex-col gap-2 rounded-lg border border-slate-200/70 bg-white p-3 shadow-[0_1px_1px_rgba(15,23,42,0.025)] md:flex-row">
        <Input placeholder="케이스 검색" value={query} onChange={(event) => setQuery(event.target.value)} />
        <Select value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="all">전체 상태</option>
          <option value="draft">초안</option>
          <option value="ready">준비됨</option>
          <option value="deprecated">사용 안 함</option>
        </Select>
        <Select value={priority} onChange={(event) => setPriority(event.target.value)}>
          <option value="all">전체 우선순위</option>
          <option value="critical">긴급</option>
          <option value="high">높음</option>
          <option value="medium">보통</option>
          <option value="low">낮음</option>
        </Select>
      </div>
      <div className="workspace-panel overflow-hidden">
        <table className="workspace-table">
          <thead>
            <tr>
              <th>케이스</th>
              <th>상태</th>
              <th>우선순위</th>
              <th>작성자</th>
              <th>수정일</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((testCase) => (
              <tr key={testCase.id}>
                <td>
                  <Link
                    to={`/w/${workspace.id}/projects/${project?.id}/test-cases/${testCase.id}`}
                    className="font-medium text-slate-950 hover:underline"
                  >
                    {testCase.title}
                  </Link>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {testCase.tags.map((tag) => (
                      <span key={tag} className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-500">
                        {tag}
                      </span>
                    ))}
                  </div>
                </td>
                <td>
                  <Badge tone={testCase.status === 'ready' ? 'green' : 'amber'}>
                    {toLabel(testCase.status)}
                  </Badge>
                </td>
                <td>
                  <Badge tone={testCase.priority === 'critical' ? 'red' : 'blue'}>
                    {toLabel(testCase.priority)}
                  </Badge>
                </td>
                <td className="text-slate-600">{userName(testCase.createdBy)}</td>
                <td className="text-slate-500">{formatDate(testCase.updatedAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length ? <p className="p-6 text-sm text-slate-500">조건에 맞는 테스트 케이스가 없습니다.</p> : null}
      </div>
    </section>
  )
}
