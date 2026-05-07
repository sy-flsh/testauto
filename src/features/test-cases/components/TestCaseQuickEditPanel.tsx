import { X } from 'lucide-react'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import { TestCaseForm } from './TestCaseForm'
import type { TestCase } from '../types'
import { applyTestCaseFormValues, type TestCaseSubmitValues } from '../utils'

type TestCaseQuickEditPanelProps = {
  testCase?: TestCase
  onClose?: () => void
  onSave: (testCase: TestCase) => void
}

export function TestCaseQuickEditPanel({
  testCase,
  onClose,
  onSave,
}: TestCaseQuickEditPanelProps) {
  if (!testCase) {
    return (
      <aside className="workspace-panel p-5">
        <p className="text-xs font-semibold uppercase text-slate-400">빠른 편집</p>
        <h2 className="mt-1 text-lg font-semibold text-slate-950">
          행을 클릭해 편집하세요
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          목록의 행을 클릭하면 이 패널에서 바로 수정할 수 있습니다. 제목은 상세 페이지로
          이동합니다.
        </p>
      </aside>
    )
  }

  return (
    <aside className="workspace-panel p-5">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase text-slate-400">빠른 편집</p>
          <h2 className="mt-1 text-lg font-semibold text-slate-950">{testCase.title}</h2>
          <div className="mt-2 flex flex-wrap gap-2">
            <Badge tone={testCase.status === 'ready' ? 'green' : 'amber'}>
              {testCase.status === 'draft'
                ? '초안'
                : testCase.status === 'ready'
                  ? '활성'
                  : '비활성'}
            </Badge>
            <Badge tone={testCase.priority === 'critical' ? 'red' : 'blue'}>
              {testCase.priority}
            </Badge>
          </div>
        </div>
        {onClose ? (
          <Button aria-label="패널 닫기" className="shrink-0" variant="ghost" onClick={onClose}>
            <X size={16} />
          </Button>
        ) : null}
      </div>

      <TestCaseForm
        key={`${testCase.id}-${testCase.updatedAt}`}
        mode="edit"
        initialTestCase={testCase}
        density="compact"
        onCancel={onClose ?? (() => undefined)}
        onSubmit={(values: TestCaseSubmitValues) => {
          onSave(applyTestCaseFormValues(testCase, values))
        }}
      />
    </aside>
  )
}
