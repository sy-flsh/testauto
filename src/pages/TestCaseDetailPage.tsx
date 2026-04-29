import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { PageHeader } from '../components/ui/PageHeader'
import { useCurrentProject } from '../hooks/useCurrentProject'
import { useCurrentWorkspace } from '../hooks/useCurrentWorkspace'
import { formatDate, userName } from '../lib/format'
import { useState } from 'react'
import { TestCaseForm } from '../features/test-cases/components/TestCaseForm'
import { useTestCaseStore } from '../features/test-cases/store'
import { canDeleteTestCase } from '../features/test-cases/utils'

export function TestCaseDetailPage() {
  const { caseId } = useParams()
  const navigate = useNavigate()
  const workspace = useCurrentWorkspace()
  const project = useCurrentProject()
  const testCases = useTestCaseStore((state) => state.testCases)
  const updateTestCase = useTestCaseStore((state) => state.updateTestCase)
  const deleteTestCase = useTestCaseStore((state) => state.deleteTestCase)
  const [isEditing, setIsEditing] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const testCase = testCases.find((item) => item.id === caseId)

  if (!testCase) {
    return <Navigate to={`/w/${workspace.id}/projects/${project?.id}/test-cases`} replace />
  }

  return (
    <section>
      <PageHeader
        title={testCase.title}
        description={testCase.description}
        actions={
          <>
            <Button variant="secondary" onClick={() => setShowDeleteConfirm(true)}>
              Delete
            </Button>
            <Button variant="primary" onClick={() => setIsEditing(true)}>
              Edit case
            </Button>
          </>
        }
      />
      {isEditing ? (
        <div className="mb-4">
          <TestCaseForm
            mode="edit"
            initialTestCase={testCase}
            onCancel={() => setIsEditing(false)}
            onSubmit={(values) => {
              updateTestCase(testCase.id, (current) => ({
                ...current,
                title: values.title,
                description: values.description || undefined,
                preconditions: values.preconditions || undefined,
                priority: values.priority,
                status: values.status,
                tags: values.tags,
                steps: values.steps,
                updatedAt: new Date().toISOString(),
              }))
              setIsEditing(false)
            }}
          />
        </div>
      ) : null}
      {showDeleteConfirm ? (
        <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-4">
          <h2 className="font-semibold text-rose-950">Delete test case</h2>
          <p className="mt-1 text-sm text-rose-700">
            This action removes the test case from localStorage. Linked run results
            or defects block deletion.
          </p>
          {canDeleteTestCase(testCase.id).reason ? (
            <p className="mt-3 rounded-md bg-white p-3 text-sm text-rose-700">
              {canDeleteTestCase(testCase.id).reason}
            </p>
          ) : null}
          <div className="mt-4 flex gap-2">
            <Button variant="secondary" onClick={() => setShowDeleteConfirm(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                const result = canDeleteTestCase(testCase.id)
                if (!result.canDelete) return
                deleteTestCase(testCase.id)
                navigate(`/w/${workspace.id}/projects/${project?.id}/test-cases`)
              }}
              disabled={!canDeleteTestCase(testCase.id).canDelete}
            >
              Delete case
            </Button>
          </div>
        </div>
      ) : null}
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
