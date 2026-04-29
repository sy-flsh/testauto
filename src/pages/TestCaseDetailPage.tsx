import { Navigate, useParams } from 'react-router-dom'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { PageHeader } from '../components/ui/PageHeader'
import { testCases } from '../data/mockData'
import { useCurrentProject } from '../hooks/useCurrentProject'
import { useCurrentWorkspace } from '../hooks/useCurrentWorkspace'
import { formatDate, userName } from '../lib/format'

export function TestCaseDetailPage() {
  const { caseId } = useParams()
  const workspace = useCurrentWorkspace()
  const project = useCurrentProject()
  const testCase = testCases.find((item) => item.id === caseId)

  if (!testCase) {
    return <Navigate to={`/w/${workspace.id}/projects/${project?.id}/test-cases`} replace />
  }

  return (
    <section>
      <PageHeader
        title={testCase.title}
        description={testCase.description}
        actions={<Button variant="primary">Edit case</Button>}
      />
      <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="text-base font-semibold text-slate-950">Steps</h2>
          <div className="mt-4 divide-y divide-slate-100">
            {testCase.steps.map((step) => (
              <div key={step.id} className="grid gap-4 py-4 md:grid-cols-[80px_1fr_1fr]">
                <div className="text-sm font-semibold text-slate-400">Step {step.order}</div>
                <div>
                  <p className="text-xs font-semibold uppercase text-slate-400">Action</p>
                  <p className="mt-1 text-sm text-slate-800">{step.action}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase text-slate-400">Expected</p>
                  <p className="mt-1 text-sm text-slate-800">{step.expectedResult}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <aside className="rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="text-base font-semibold text-slate-950">Properties</h2>
          <dl className="mt-4 space-y-4 text-sm">
            <div>
              <dt className="text-slate-400">Status</dt>
              <dd className="mt-1"><Badge tone="green">{testCase.status}</Badge></dd>
            </div>
            <div>
              <dt className="text-slate-400">Priority</dt>
              <dd className="mt-1"><Badge tone="red">{testCase.priority}</Badge></dd>
            </div>
            <div>
              <dt className="text-slate-400">Preconditions</dt>
              <dd className="mt-1 text-slate-700">{testCase.preconditions ?? '-'}</dd>
            </div>
            <div>
              <dt className="text-slate-400">Owner</dt>
              <dd className="mt-1 text-slate-700">{userName(testCase.createdBy)}</dd>
            </div>
            <div>
              <dt className="text-slate-400">Updated</dt>
              <dd className="mt-1 text-slate-700">{formatDate(testCase.updatedAt)}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </section>
  )
}
