import Papa from 'papaparse'
import { createStepId, createTestCaseId, normalizeTags } from '../utils'
import type { TestCase } from '../types'
import {
  getMappedValue,
  mapPriority,
  mapStatus,
  supportedColumns,
} from './columnMapping'
import type {
  CsvImportResult,
  ImportPreviewRow,
  NormalizedImportRow,
} from './types'

type ParseCsvImportOptions = {
  file: File
  workspaceId: string
  projectId: string
  createdBy: string
}

function isCsvFile(file: File) {
  return file.name.toLowerCase().endsWith('.csv') || file.type === 'text/csv'
}

function normalizeRawRow(row: Record<string, unknown>): NormalizedImportRow {
  const stepInputs = [
    {
      action: getMappedValue(row, 'step1Action'),
      expectedResult: getMappedValue(row, 'step1Expected'),
    },
    {
      action: getMappedValue(row, 'step2Action'),
      expectedResult: getMappedValue(row, 'step2Expected'),
    },
    {
      action: getMappedValue(row, 'step3Action'),
      expectedResult: getMappedValue(row, 'step3Expected'),
    },
  ]

  return {
    title: getMappedValue(row, 'title'),
    description: getMappedValue(row, 'description'),
    preconditions: getMappedValue(row, 'preconditions'),
    priority: mapPriority(getMappedValue(row, 'priority')),
    status: mapStatus(getMappedValue(row, 'status')),
    tags: normalizeTags(getMappedValue(row, 'tags')),
    expectedResult: getMappedValue(row, 'expectedResult'),
    steps: stepInputs.filter((step) => step.action || step.expectedResult),
  }
}

function validateRow(raw: Record<string, unknown>, row: NormalizedImportRow) {
  const errors: ImportPreviewRow['errors'] = []

  if (!row.title) {
    errors.push({ field: 'title', message: '제목은 필수입니다.' })
  } else if (row.title.length > 120) {
    errors.push({ field: 'title', message: '제목은 120자 이하로 입력해 주세요.' })
  }

  if (!getMappedValue(raw, 'priority')) {
    errors.push({ field: 'priority', message: '우선순위는 필수입니다.' })
  } else if (!row.priority) {
    errors.push({
      field: 'priority',
      message: '우선순위는 critical/high/medium/low 또는 긴급/높음/보통/낮음만 지원합니다.',
    })
  }

  if (!getMappedValue(raw, 'status')) {
    errors.push({ field: 'status', message: '상태는 필수입니다.' })
  } else if (!row.status) {
    errors.push({
      field: 'status',
      message: '상태는 draft/ready/deprecated 또는 초안/준비됨/사용 안 함만 지원합니다.',
    })
  }

  if (!row.expectedResult) {
    errors.push({ field: 'expectedResult', message: '기대결과는 필수입니다.' })
  }

  row.steps.forEach((step, index) => {
    if (!step.action) {
      errors.push({
        field: `step${index + 1}_action`,
        message: `${index + 1}단계 수행내용을 입력해 주세요.`,
      })
    }
    if (!step.expectedResult) {
      errors.push({
        field: `step${index + 1}_expected`,
        message: `${index + 1}단계 기대결과를 입력해 주세요.`,
      })
    }
  })

  return errors
}

function toTestCase(
  row: NormalizedImportRow,
  workspaceId: string,
  projectId: string,
  createdBy: string,
): TestCase {
  const now = new Date().toISOString()
  const normalizedSteps = row.steps.length
    ? row.steps
    : [
        {
          action: '테스트 케이스 절차를 수행한다.',
          expectedResult: row.expectedResult,
        },
      ]

  return {
    id: createTestCaseId(),
    workspaceId,
    projectId,
    title: row.title,
    description: row.description || undefined,
    preconditions: row.preconditions || undefined,
    priority: row.priority || 'medium',
    status: row.status || 'draft',
    tags: row.tags,
    steps: normalizedSteps.map((step, index) => ({
      id: createStepId(),
      order: index + 1,
      action: step.action,
      expectedResult: step.expectedResult,
    })),
    createdBy,
    updatedAt: now,
  }
}

function getHeaderWarnings(headers: string[]) {
  const supported = new Set(supportedColumns.map((column) => column.toLowerCase()))
  const unsupported = headers
    .map((header) => header.trim())
    .filter((header) => header && !supported.has(header.toLowerCase()))

  if (!unsupported.length) return []
  return [`지원하지 않는 컬럼은 무시됩니다: ${unsupported.join(', ')}`]
}

export function parseCsvImport({
  file,
  workspaceId,
  projectId,
  createdBy,
}: ParseCsvImportOptions): Promise<CsvImportResult> {
  if (!isCsvFile(file)) {
    return Promise.resolve({
      rows: [],
      warnings: ['CSV 파일만 업로드할 수 있습니다.'],
    })
  }

  return new Promise((resolve) => {
    Papa.parse<Record<string, unknown>>(file, {
      header: true,
      skipEmptyLines: 'greedy',
      complete: (result) => {
        const rows = result.data.filter((row) =>
          Object.values(row).some((value) => String(value ?? '').trim()),
        )
        const headers = result.meta.fields ?? []
        const warnings = [
          ...getHeaderWarnings(headers),
          ...result.errors.map(
            (error) => `${error.row ? `${error.row + 1}행: ` : ''}${error.message}`,
          ),
        ]

        resolve({
          warnings,
          rows: rows.map((raw, index) => {
            const normalized = normalizeRawRow(raw)
            const errors = validateRow(raw, normalized)

            return {
              draftId: `csv-row-${Date.now()}-${index}`,
              rowNumber: index + 2,
              raw,
              errors,
              testCase: errors.length
                ? undefined
                : toTestCase(normalized, workspaceId, projectId, createdBy),
            }
          }),
        })
      },
      error: (error) => {
        resolve({
          rows: [],
          warnings: [`CSV 파일을 읽지 못했습니다: ${error.message}`],
        })
      },
    })
  })
}
