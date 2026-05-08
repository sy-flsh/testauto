import { useState } from 'react'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import { Input } from '../../../components/ui/Input'
import { Select } from '../../../components/ui/Select'
import type { Priority } from '../../../types/common'
import type { TestCase, TestCaseStatus } from '../types'

type TestCaseBulkEditValues = {
  status: TestCaseStatus | ''
  priority: Priority | ''
  tagMode: 'keep' | 'add' | 'remove' | 'replace'
  tagsText: string
}

type TestCaseBulkEditPanelProps = {
  selectedTestCases: TestCase[]
  onApply: (values: TestCaseBulkEditValues) => void
  onClearSelection: () => void
}

export function TestCaseBulkEditPanel({
  selectedTestCases,
  onApply,
  onClearSelection,
}: TestCaseBulkEditPanelProps) {
  const [values, setValues] = useState<TestCaseBulkEditValues>({
    status: '',
    priority: '',
    tagMode: 'keep',
    tagsText: '',
  })

  if (!selectedTestCases.length) {
    return (
      <aside className="workspace-panel p-5">
        <p className="text-xs font-semibold uppercase text-slate-400">Bulk Edit</p>
        <h2 className="mt-1 text-lg font-semibold text-slate-950">케이스를 선택하세요</h2>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          체크박스로 2개 이상의 테스트 케이스를 선택하면 상태, 우선순위, 태그를 한 번에
          변경할 수 있습니다.
        </p>
      </aside>
    )
  }

  const selectedCount = selectedTestCases.length
  const extraCount = selectedCount - Math.min(selectedCount, 4)

  return (
    <aside className="workspace-panel p-5">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase text-slate-400">Bulk Edit</p>
          <h2 className="mt-1 text-lg font-semibold text-slate-950">
            선택된 {selectedCount}개 케이스 일괄 수정
          </h2>
          <div className="mt-2 flex flex-wrap gap-2">
            <Badge tone="blue">{selectedCount} selected</Badge>
            {selectedTestCases.slice(0, 4).map((testCase) => (
              <Badge key={testCase.id} tone="gray">
                {testCase.title}
              </Badge>
            ))}
            {extraCount > 0 ? <Badge tone="gray">외 {extraCount}개</Badge> : null}
          </div>
        </div>
        <Button aria-label="선택 해제" className="shrink-0" variant="ghost" onClick={onClearSelection}>
          선택 해제
        </Button>
      </div>

      <div className="space-y-4">
        <label className="block">
          <span className="text-sm font-medium text-slate-700">상태</span>
          <Select
            className="mt-1 w-full"
            value={values.status}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                status: event.target.value as TestCaseStatus | '',
              }))
            }
          >
            <option value="">유지</option>
            <option value="draft">초안</option>
            <option value="ready">활성</option>
            <option value="deprecated">비활성</option>
          </Select>
          <p className="mt-1 text-xs text-slate-500">비워두면 기존 상태를 유지합니다.</p>
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-700">우선순위</span>
          <Select
            className="mt-1 w-full"
            value={values.priority}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                priority: event.target.value as Priority | '',
              }))
            }
          >
            <option value="">유지</option>
            <option value="low">낮음</option>
            <option value="medium">보통</option>
            <option value="high">높음</option>
            <option value="critical">긴급</option>
          </Select>
          <p className="mt-1 text-xs text-slate-500">비워두면 기존 우선순위를 유지합니다.</p>
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-700">태그</span>
          <Select
            className="mt-1 w-full"
            value={values.tagMode}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                tagMode: event.target.value as TestCaseBulkEditValues['tagMode'],
              }))
            }
          >
            <option value="keep">기존 태그 유지</option>
            <option value="add">태그 추가</option>
            <option value="remove">태그 제거</option>
            <option value="replace">태그 덮어쓰기</option>
          </Select>
          <p className="mt-1 text-xs text-slate-500">
            {values.tagMode === 'keep'
              ? '입력값은 무시하고 기존 태그를 유지합니다.'
              : values.tagMode === 'add'
                ? '입력한 태그를 기존 태그에 합치고 중복을 제거합니다.'
                : values.tagMode === 'remove'
                  ? '입력한 태그만 기존 태그에서 제거합니다.'
                  : '입력한 태그로 기존 태그 전체를 교체합니다.'}
          </p>
          <Input
            className="mt-2 w-full"
            value={values.tagsText}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                tagsText: event.target.value,
              }))
            }
            placeholder="예: 회귀, 로그인, 핵심"
          />
          <p className="mt-1 text-xs text-slate-500">
            태그는 쉼표로 구분합니다. 공백과 빈 값은 무시합니다.
          </p>
        </label>
      </div>

      <div className="mt-5 flex items-center justify-end gap-2">
        <Button variant="secondary" onClick={onClearSelection}>
          취소
        </Button>
        <Button
          variant="primary"
          onClick={() => onApply(values)}
          disabled={
            !values.status &&
            !values.priority &&
            (values.tagMode === 'keep' || !values.tagsText.trim())
          }
        >
          일괄 적용
        </Button>
      </div>
    </aside>
  )
}
