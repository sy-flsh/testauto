import type { Priority } from '../../../types/common'
import type { GeneratorScreenType, GeneratorTestType } from './types'

export const screenTypeOptions: Array<{
  value: GeneratorScreenType
  label: string
}> = [
  { value: 'crud', label: 'CRUD' },
  { value: 'fileUpload', label: '파일 업로드' },
  { value: 'searchFilter', label: '검색/필터' },
  { value: 'loginPermission', label: '로그인/권한' },
  { value: 'dashboard', label: '대시보드' },
  { value: 'notification', label: '알림' },
  { value: 'general', label: '일반 기능' },
]

export const testTypeOptions: Array<{
  value: GeneratorTestType
  label: string
}> = [
  { value: 'happyPath', label: '정상 케이스' },
  { value: 'exception', label: '예외 케이스' },
  { value: 'permission', label: '권한 케이스' },
  { value: 'boundary', label: '경계값 케이스' },
]

export const priorityOptions: Array<{
  value: Priority
  label: string
}> = [
  { value: 'low', label: '낮음' },
  { value: 'medium', label: '보통' },
  { value: 'high', label: '높음' },
  { value: 'critical', label: '긴급' },
]

export function getScreenTypeLabel(value: GeneratorScreenType) {
  return screenTypeOptions.find((option) => option.value === value)?.label ?? value
}

export function getTestTypeLabel(value: GeneratorTestType) {
  return testTypeOptions.find((option) => option.value === value)?.label ?? value
}

export function getPriorityLabel(value: Priority) {
  return priorityOptions.find((option) => option.value === value)?.label ?? value
}

