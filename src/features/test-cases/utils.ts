import { defects, testRunResults } from '../../data/mockData'
import type { Priority } from '../../types/common'
import type { TestCase, TestCaseStatus, TestStep } from './types'

export type TestCaseFormValues = {
  title: string
  description: string
  preconditions: string
  priority: Priority
  status: TestCaseStatus
  tagsText: string
  steps: TestStep[]
}

export type TestCaseSubmitValues = Omit<TestCaseFormValues, 'tagsText'> & {
  tags: string[]
}

export type TestCaseFormErrors = Partial<
  Record<'title' | 'steps' | `step-${string}-action` | `step-${string}-expected`, string>
>

export function createTestCaseId() {
  return `tc-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`
}

export function createStepId() {
  return `step-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`
}

export function normalizeTags(value: string) {
  return Array.from(
    new Set(
      value
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
    ),
  )
}

export function normalizeTagList(tags: string[]) {
  return Array.from(
    new Set(
      tags
        .map((tag) => tag.trim())
        .filter(Boolean),
    ),
  )
}

export function normalizeSteps(steps: TestStep[]) {
  return steps.map((step, index) => ({
    ...step,
    order: index + 1,
    action: step.action.trim(),
    expectedResult: step.expectedResult.trim(),
  }))
}

export function validateTestCaseForm(values: TestCaseFormValues) {
  const errors: TestCaseFormErrors = {}

  if (!values.title.trim()) {
    errors.title = '제목을 입력해 주세요.'
  } else if (values.title.trim().length > 120) {
    errors.title = '제목은 120자 이하로 입력해 주세요.'
  }

  if (!values.steps.length) {
    errors.steps = '최소 1개 이상의 절차가 필요합니다.'
  }

  values.steps.forEach((step) => {
    if (!step.action.trim()) {
      errors[`step-${step.id}-action`] = '수행 내용을 입력해 주세요.'
    }
    if (!step.expectedResult.trim()) {
      errors[`step-${step.id}-expected`] = '기대 결과를 입력해 주세요.'
    }
  })

  return errors
}

export function hasFormErrors(errors: TestCaseFormErrors) {
  return Object.keys(errors).length > 0
}

export function toFormValues(testCase?: TestCase): TestCaseFormValues {
  return {
    title: testCase?.title ?? '',
    description: testCase?.description ?? '',
    preconditions: testCase?.preconditions ?? '',
    priority: testCase?.priority ?? 'medium',
    status: testCase?.status ?? 'draft',
    tagsText: testCase?.tags.join(', ') ?? '',
    steps: testCase?.steps.length
      ? testCase.steps
      : [
          {
            id: createStepId(),
            order: 1,
            action: '',
            expectedResult: '',
          },
      ],
  }
}

export function applyTestCaseFormValues(
  current: TestCase,
  values: TestCaseSubmitValues,
  updatedAt = new Date().toISOString(),
): TestCase {
  return {
    ...current,
    title: values.title,
    description: values.description || undefined,
    preconditions: values.preconditions || undefined,
    priority: values.priority,
    status: values.status,
    tags: values.tags,
    steps: values.steps,
    updatedAt,
  }
}

export function canDeleteTestCase(testCaseId: string) {
  const linkedRunResult = testRunResults.find(
    (result) => result.testCaseId === testCaseId,
  )
  const linkedDefect = defects.find((defect) =>
    defect.linkedTestCaseIds.includes(testCaseId),
  )

  return {
    canDelete: !linkedRunResult && !linkedDefect,
    reason: linkedRunResult
      ? '이 테스트 케이스는 테스트 실행 결과와 연결되어 있습니다.'
      : linkedDefect
        ? '이 테스트 케이스는 이슈와 연결되어 있습니다.'
        : undefined,
  }
}
