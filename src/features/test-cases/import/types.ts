import type { Priority } from '../../../types/common'
import type { TestCase, TestCaseStatus } from '../types'

export type ImportRowError = {
  field: string
  message: string
}

export type ImportPreviewRow = {
  draftId: string
  rowNumber: number
  raw: Record<string, unknown>
  errors: ImportRowError[]
  testCase?: TestCase
}

export type CsvImportResult = {
  rows: ImportPreviewRow[]
  warnings: string[]
}

export type NormalizedImportRow = {
  title: string
  description: string
  preconditions: string
  priority: Priority | ''
  status: TestCaseStatus | ''
  tags: string[]
  expectedResult: string
  steps: Array<{
    action: string
    expectedResult: string
  }>
}
