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
    errors.title = 'Title is required.'
  } else if (values.title.trim().length > 120) {
    errors.title = 'Title must be 120 characters or less.'
  }

  if (!values.steps.length) {
    errors.steps = 'At least one step is required.'
  }

  values.steps.forEach((step) => {
    if (!step.action.trim()) {
      errors[`step-${step.id}-action`] = 'Action is required.'
    }
    if (!step.expectedResult.trim()) {
      errors[`step-${step.id}-expected`] = 'Expected result is required.'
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
      ? 'This test case is linked to a test run result.'
      : linkedDefect
        ? 'This test case is linked to a defect.'
        : undefined,
  }
}
