import { Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../../../components/ui/Button'
import { Input } from '../../../components/ui/Input'
import { Select } from '../../../components/ui/Select'
import { Textarea } from '../../../components/ui/Textarea'
import type { TestCase } from '../types'
import {
  createStepId,
  hasFormErrors,
  normalizeSteps,
  normalizeTags,
  toFormValues,
  validateTestCaseForm,
  type TestCaseFormErrors,
  type TestCaseFormValues,
} from '../utils'

type TestCaseFormProps = {
  mode: 'create' | 'edit'
  initialTestCase?: TestCase
  onCancel: () => void
  onSubmit: (values: Omit<TestCaseFormValues, 'tagsText'> & { tags: string[] }) => void
}

export function TestCaseForm({
  mode,
  initialTestCase,
  onCancel,
  onSubmit,
}: TestCaseFormProps) {
  const [values, setValues] = useState(() => toFormValues(initialTestCase))
  const [errors, setErrors] = useState<TestCaseFormErrors>({})

  function updateStep(
    stepId: string,
    field: 'action' | 'expectedResult',
    value: string,
  ) {
    setValues((current) => ({
      ...current,
      steps: current.steps.map((step) =>
        step.id === stepId ? { ...step, [field]: value } : step,
      ),
    }))
  }

  function addStep() {
    setValues((current) => ({
      ...current,
      steps: [
        ...current.steps,
        {
          id: createStepId(),
          order: current.steps.length + 1,
          action: '',
          expectedResult: '',
        },
      ],
    }))
  }

  function removeStep(stepId: string) {
    setValues((current) => ({
      ...current,
      steps: normalizeSteps(current.steps.filter((step) => step.id !== stepId)),
    }))
  }

  function handleSubmit() {
    const nextValues = {
      ...values,
      title: values.title.trim(),
      description: values.description.trim(),
      preconditions: values.preconditions.trim(),
      steps: normalizeSteps(values.steps),
    }
    const nextErrors = validateTestCaseForm(nextValues)
    setErrors(nextErrors)

    if (hasFormErrors(nextErrors)) return

    onSubmit({
      ...nextValues,
      tags: normalizeTags(values.tagsText),
    })
  }

  return (
    <div className="workspace-panel p-5">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-950">
            {mode === 'create' ? '새 테스트 케이스' : '테스트 케이스 수정'}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            시나리오, 우선순위, 실행 절차를 입력합니다.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={onCancel}>
            취소
          </Button>
          <Button variant="primary" onClick={handleSubmit}>
            저장
          </Button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <label className="lg:col-span-2">
          <span className="text-sm font-medium text-slate-700">제목</span>
          <Input
            className="mt-1"
            value={values.title}
            onChange={(event) =>
              setValues((current) => ({ ...current, title: event.target.value }))
            }
            placeholder="예: 사용자는 이메일로 로그인할 수 있다"
          />
          {errors.title ? (
            <p className="mt-1 text-xs text-rose-600">{errors.title}</p>
          ) : null}
        </label>

        <label>
          <span className="text-sm font-medium text-slate-700">상태</span>
          <Select
            className="mt-1 w-full"
            value={values.status}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                status: event.target.value as TestCaseFormValues['status'],
              }))
            }
          >
            <option value="draft">초안</option>
            <option value="ready">준비됨</option>
            <option value="deprecated">사용 안 함</option>
          </Select>
        </label>

        <label>
          <span className="text-sm font-medium text-slate-700">우선순위</span>
          <Select
            className="mt-1 w-full"
            value={values.priority}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                priority: event.target.value as TestCaseFormValues['priority'],
              }))
            }
          >
            <option value="low">낮음</option>
            <option value="medium">보통</option>
            <option value="high">높음</option>
            <option value="critical">긴급</option>
          </Select>
        </label>

        <label className="lg:col-span-2">
          <span className="text-sm font-medium text-slate-700">설명</span>
          <Textarea
            className="mt-1"
            value={values.description}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                description: event.target.value,
              }))
            }
          />
        </label>

        <label className="lg:col-span-2">
          <span className="text-sm font-medium text-slate-700">사전조건</span>
          <Textarea
            className="mt-1"
            value={values.preconditions}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                preconditions: event.target.value,
              }))
            }
          />
        </label>

        <label className="lg:col-span-2">
          <span className="text-sm font-medium text-slate-700">태그</span>
          <Input
            className="mt-1"
            value={values.tagsText}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                tagsText: event.target.value,
              }))
            }
            placeholder="로그인, 스모크"
          />
        </label>
      </div>

      <div className="mt-6">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-slate-950">절차</h3>
            <p className="text-sm text-slate-500">각 단계에는 수행 내용과 기대 결과가 필요합니다.</p>
          </div>
          <Button variant="secondary" onClick={addStep}>
            <Plus size={15} />
            단계 추가
          </Button>
        </div>
        {errors.steps ? (
          <p className="mb-3 text-xs text-rose-600">{errors.steps}</p>
        ) : null}
        <div className="space-y-3">
          {values.steps.map((step, index) => (
            <div key={step.id} className="workspace-panel-muted p-3">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-500">{index + 1}단계</p>
                <Button
                  variant="ghost"
                  onClick={() => removeStep(step.id)}
                  disabled={values.steps.length === 1}
                  type="button"
                >
                  <Trash2 size={15} />
                  삭제
                </Button>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <label>
                  <span className="text-xs font-semibold uppercase text-slate-400">
                    수행 내용
                  </span>
                  <Textarea
                    className="mt-1 min-h-20"
                    value={step.action}
                    onChange={(event) =>
                      updateStep(step.id, 'action', event.target.value)
                    }
                  />
                  {errors[`step-${step.id}-action`] ? (
                    <p className="mt-1 text-xs text-rose-600">
                      {errors[`step-${step.id}-action`]}
                    </p>
                  ) : null}
                </label>
                <label>
                  <span className="text-xs font-semibold uppercase text-slate-400">
                    기대 결과
                  </span>
                  <Textarea
                    className="mt-1 min-h-20"
                    value={step.expectedResult}
                    onChange={(event) =>
                      updateStep(step.id, 'expectedResult', event.target.value)
                    }
                  />
                  {errors[`step-${step.id}-expected`] ? (
                    <p className="mt-1 text-xs text-rose-600">
                      {errors[`step-${step.id}-expected`]}
                    </p>
                  ) : null}
                </label>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
