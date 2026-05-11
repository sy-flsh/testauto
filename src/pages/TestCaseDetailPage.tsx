import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { PageHeader } from '../components/ui/PageHeader'
import { useCurrentProject } from '../hooks/useCurrentProject'
import { useCurrentWorkspace } from '../hooks/useCurrentWorkspace'
import { formatDate, toLabel, userName } from '../lib/format'
import { useState } from 'react'
import { TestCaseForm } from '../features/test-cases/components/TestCaseForm'
import { useTestCaseStore } from '../features/test-cases/store'
import { applyTestCaseFormValues, canDeleteTestCase } from '../features/test-cases/utils'

export function TestCaseDetailPage() {
  const { caseId } = useParams()
  const navigate = useNavigate()
  const workspace = useCurrentWorkspace()
  const project = useCurrentProject()
  const testCases = useTestCaseStore((state) => state.testCases)
  const testCaseMessage = useTestCaseStore((state) => state.message)
  const testCaseMessageTone = useTestCaseStore((state) => state.messageTone)
  const clearTestCaseMessage = useTestCaseStore((state) => state.clearMessage)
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
              삭제
            </Button>
            <Button variant="primary" onClick={() => setIsEditing(true)}>
              케이스 수정
            </Button>
          </>
        }
      />
      {testCaseMessage ? (
        <div
          className={`mb-4 rounded-lg border px-3 py-2 text-sm shadow-[0_1px_1px_rgba(15,23,42,0.025)] ${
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
      {isEditing ? (
        <div className="mb-4">
          <TestCaseForm
            mode="edit"
            initialTestCase={testCase}
            onCancel={() => setIsEditing(false)}
            onSubmit={async (values) => {
              const updated = await updateTestCase(testCase.id, (current) =>
                applyTestCaseFormValues(current, values),
              )
              if (updated) {
                setIsEditing(false)
              }
            }}
          />
        </div>
      ) : null}
      {showDeleteConfirm ? (
        <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <h2 className="font-semibold text-rose-950">테스트 케이스 삭제</h2>
          <p className="mt-1 text-sm text-rose-700">
            이 작업은 테스트 케이스를 로컬 저장소에서 삭제합니다. 연결된 실행 결과나 이슈가 있으면 삭제할 수 없습니다.
          </p>
          {canDeleteTestCase(testCase.id).reason ? (
            <p className="mt-3 rounded-md bg-white p-3 text-sm text-rose-700">
              {canDeleteTestCase(testCase.id).reason}
            </p>
          ) : null}
          <div className="mt-4 flex gap-2">
            <Button variant="secondary" onClick={() => setShowDeleteConfirm(false)}>
              취소
            </Button>
            <Button
              variant="primary"
              onClick={async () => {
                const result = canDeleteTestCase(testCase.id)
                if (!result.canDelete) return
                const deleted = await deleteTestCase(testCase.id)
                if (deleted) {
                  navigate(`/w/${workspace.id}/projects/${project?.id}/test-cases`)
                }
              }}
              disabled={!canDeleteTestCase(testCase.id).canDelete}
            >
              케이스 삭제
            </Button>
          </div>
        </div>
      ) : null}
      <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
        <div className="workspace-panel p-5">
          <h2 className="text-base font-semibold text-slate-950">절차</h2>
          <div className="mt-4 divide-y divide-slate-100">
            {testCase.steps.map((step) => (
              <div key={step.id} className="grid gap-4 py-4 md:grid-cols-[80px_1fr_1fr]">
                <div className="text-sm font-semibold text-slate-400">{step.order}단계</div>
                <div>
                  <p className="text-xs font-semibold uppercase text-slate-400">수행 내용</p>
                  <p className="mt-1 text-sm text-slate-800">{step.action}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase text-slate-400">기대 결과</p>
                  <p className="mt-1 text-sm text-slate-800">{step.expectedResult}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <aside className="workspace-panel p-5">
          <h2 className="text-base font-semibold text-slate-950">속성</h2>
          <dl className="mt-4 space-y-4 text-sm">
            <div>
              <dt className="text-slate-400">상태</dt>
              <dd className="mt-1"><Badge tone="green">{toLabel(testCase.status)}</Badge></dd>
            </div>
            <div>
              <dt className="text-slate-400">우선순위</dt>
              <dd className="mt-1"><Badge tone="red">{toLabel(testCase.priority)}</Badge></dd>
            </div>
            <div>
              <dt className="text-slate-400">사전조건</dt>
              <dd className="mt-1 text-slate-700">{testCase.preconditions ?? '-'}</dd>
            </div>
            <div>
              <dt className="text-slate-400">작성자</dt>
              <dd className="mt-1 text-slate-700">{userName(testCase.createdBy)}</dd>
            </div>
            <div>
              <dt className="text-slate-400">수정일</dt>
              <dd className="mt-1 text-slate-700">{formatDate(testCase.updatedAt)}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </section>
  )
}
