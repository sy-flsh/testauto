import { Navigate, useParams } from 'react-router-dom'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { PageHeader } from '../components/ui/PageHeader'
import { defects } from '../data/mockData'
import { useTestCaseStore } from '../features/test-cases/store'
import { useCurrentProject } from '../hooks/useCurrentProject'
import { useCurrentWorkspace } from '../hooks/useCurrentWorkspace'
import { formatDate, toLabel, userName } from '../lib/format'

export function DefectDetailPage() {
  const { defectId } = useParams()
  const workspace = useCurrentWorkspace()
  const project = useCurrentProject()
  const testCases = useTestCaseStore((state) => state.testCases)
  const defect = defects.find((item) => item.id === defectId)

  if (!defect) {
    return <Navigate to={`/w/${workspace.id}/projects/${project?.id}/defects`} replace />
  }

  const linkedCases = testCases.filter((item) => defect.linkedTestCaseIds.includes(item.id))

  return (
    <section>
      <PageHeader
        title={defect.title}
        description={defect.description}
        actions={<Button variant="primary">Update defect</Button>}
      />
      <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="text-base font-semibold text-slate-950">Linked test cases</h2>
          <div className="mt-4 space-y-3">
            {linkedCases.map((testCase) => (
              <div key={testCase.id} className="rounded-md border border-slate-200 p-3">
                <p className="font-medium text-slate-950">{testCase.title}</p>
                <p className="mt-1 text-sm text-slate-500">{testCase.description}</p>
              </div>
            ))}
          </div>
        </div>
        <aside className="rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="text-base font-semibold text-slate-950">Properties</h2>
          <dl className="mt-4 space-y-4 text-sm">
            <div>
              <dt className="text-slate-400">Status</dt>
              <dd className="mt-1"><Badge tone="red">{toLabel(defect.status)}</Badge></dd>
            </div>
            <div>
              <dt className="text-slate-400">Severity</dt>
              <dd className="mt-1"><Badge tone="amber">{defect.severity}</Badge></dd>
            </div>
            <div>
              <dt className="text-slate-400">Priority</dt>
              <dd className="mt-1"><Badge tone="blue">{defect.priority}</Badge></dd>
            </div>
            <div>
              <dt className="text-slate-400">Assignee</dt>
              <dd className="mt-1 text-slate-700">{userName(defect.assignee)}</dd>
            </div>
            <div>
              <dt className="text-slate-400">Created</dt>
              <dd className="mt-1 text-slate-700">{formatDate(defect.createdAt)}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </section>
  )
}
