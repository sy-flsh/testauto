import { Plus } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { PageHeader } from '../components/ui/PageHeader'
import { Select } from '../components/ui/Select'
import { useCurrentProject } from '../hooks/useCurrentProject'
import { useCurrentWorkspace } from '../hooks/useCurrentWorkspace'
import { formatDate, userName } from '../lib/format'
import { useMemo, useState } from 'react'
import { TestCaseForm } from '../features/test-cases/components/TestCaseForm'
import { useTestCaseStore } from '../features/test-cases/store'
import { createTestCaseId } from '../features/test-cases/utils'

export function TestCasesPage() {
  const navigate = useNavigate()
  const workspace = useCurrentWorkspace()
  const project = useCurrentProject()
  const testCases = useTestCaseStore((state) => state.testCases)
  const createTestCase = useTestCaseStore((state) => state.createTestCase)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [priority, setPriority] = useState('all')
  const [isCreating, setIsCreating] = useState(false)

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
        title="Test cases"
        description="사전조건, 절차, 기대결과, 우선순위를 관리합니다."
        actions={
          <Button variant="primary" onClick={() => setIsCreating(true)}>
            <Plus size={16} />
            New case
          </Button>
        }
      />
      {isCreating && project ? (
        <div className="mb-4">
          <TestCaseForm
            mode="create"
            onCancel={() => setIsCreating(false)}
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
              setIsCreating(false)
              navigate(`/w/${workspace.id}/projects/${project.id}/test-cases/${id}`)
            }}
          />
        </div>
      ) : null}
      <div className="mb-3 flex flex-col gap-2 md:flex-row">
        <Input placeholder="Search cases" value={query} onChange={(event) => setQuery(event.target.value)} />
        <Select value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="all">All status</option>
          <option value="draft">Draft</option>
          <option value="ready">Ready</option>
          <option value="deprecated">Deprecated</option>
        </Select>
        <Select value={priority} onChange={(event) => setPriority(event.target.value)}>
          <option value="all">All priority</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </Select>
      </div>
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Case</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Priority</th>
              <th className="px-4 py-3">Owner</th>
              <th className="px-4 py-3">Updated</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((testCase) => (
              <tr key={testCase.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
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
                <td className="px-4 py-3">
                  <Badge tone={testCase.status === 'ready' ? 'green' : 'amber'}>
                    {testCase.status}
                  </Badge>
                </td>
                <td className="px-4 py-3">
                  <Badge tone={testCase.priority === 'critical' ? 'red' : 'blue'}>
                    {testCase.priority}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-slate-600">{userName(testCase.createdBy)}</td>
                <td className="px-4 py-3 text-slate-500">{formatDate(testCase.updatedAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length ? <p className="p-6 text-sm text-slate-500">조건에 맞는 테스트 케이스가 없습니다.</p> : null}
      </div>
    </section>
  )
}
