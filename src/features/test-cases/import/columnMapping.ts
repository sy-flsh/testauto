import type { Priority } from '../../../types/common'
import type { TestCaseStatus } from '../types'

export const supportedColumns = [
  'title',
  'description',
  'preconditions',
  'priority',
  'status',
  'tags',
  'step1_action',
  'step1_expected',
  'step2_action',
  'step2_expected',
  'step3_action',
  'step3_expected',
  'expectedResult',
  '제목',
  '설명',
  '사전조건',
  '우선순위',
  '상태',
  '태그',
  '단계1_수행내용',
  '단계1_기대결과',
  '단계2_수행내용',
  '단계2_기대결과',
  '단계3_수행내용',
  '단계3_기대결과',
  '기대결과',
]

const columnAliases = {
  title: ['title', '제목'],
  description: ['description', '설명'],
  preconditions: ['preconditions', '사전조건'],
  priority: ['priority', '우선순위'],
  status: ['status', '상태'],
  tags: ['tags', '태그'],
  expectedResult: ['expectedResult', '기대결과'],
  step1Action: ['step1_action', '단계1_수행내용'],
  step1Expected: ['step1_expected', '단계1_기대결과'],
  step2Action: ['step2_action', '단계2_수행내용'],
  step2Expected: ['step2_expected', '단계2_기대결과'],
  step3Action: ['step3_action', '단계3_수행내용'],
  step3Expected: ['step3_expected', '단계3_기대결과'],
} as const

function normalizeHeader(value: string) {
  return value.trim().toLowerCase()
}

export function getMappedValue(
  row: Record<string, unknown>,
  field: keyof typeof columnAliases,
) {
  const entries = Object.entries(row).map(([key, value]) => [
    normalizeHeader(key),
    value,
  ] as const)
  const aliases = columnAliases[field].map(normalizeHeader)
  const match = entries.find(([key]) => aliases.includes(key))

  if (match?.[1] === undefined || match[1] === null) return ''
  return String(match[1]).trim()
}

export function mapPriority(value: string): Priority | '' {
  const normalized = value.trim().toLowerCase()
  if (!normalized) return ''
  if (['critical', '긴급'].includes(normalized)) return 'critical'
  if (['high', '높음'].includes(normalized)) return 'high'
  if (['medium', '보통'].includes(normalized)) return 'medium'
  if (['low', '낮음'].includes(normalized)) return 'low'
  return ''
}

export function mapStatus(value: string): TestCaseStatus | '' {
  const normalized = value.trim().toLowerCase().replace(/\s/g, '')
  if (!normalized) return ''
  if (['draft', '초안'].includes(normalized)) return 'draft'
  if (['ready', '활성'].includes(normalized)) return 'ready'
  if (['deprecated', '비활성', '사용안함', '사용중지'].includes(normalized)) {
    return 'deprecated'
  }
  return ''
}
