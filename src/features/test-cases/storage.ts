import { testCases as mockTestCases } from '../../data/mockData'
import type { TestCase } from './types'

const STORAGE_KEY = 'testops-mvp:test-cases:v1'
const BACKUP_STORAGE_KEY = 'testops-mvp:test-cases:backup:v1'

type StoredTestCases = {
  version: 1
  updatedAt: string
  items: TestCase[]
}

function isString(value: unknown): value is string {
  return typeof value === 'string'
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(isString)
}

function isValidStep(value: unknown) {
  if (!value || typeof value !== 'object') return false
  const step = value as Record<string, unknown>
  return (
    isString(step.id) &&
    typeof step.order === 'number' &&
    isString(step.action) &&
    isString(step.expectedResult)
  )
}

export function isValidTestCase(value: unknown): value is TestCase {
  if (!value || typeof value !== 'object') return false
  const testCase = value as Record<string, unknown>
  return (
    isString(testCase.id) &&
    isString(testCase.workspaceId) &&
    isString(testCase.projectId) &&
    isString(testCase.title) &&
    ['low', 'medium', 'high', 'critical'].includes(String(testCase.priority)) &&
    ['draft', 'ready', 'deprecated'].includes(String(testCase.status)) &&
    isStringArray(testCase.tags) &&
    Array.isArray(testCase.steps) &&
    testCase.steps.every(isValidStep) &&
    isString(testCase.createdBy) &&
    (testCase.createdAt === undefined || isString(testCase.createdAt)) &&
    isString(testCase.updatedAt)
  )
}

function createStoredTestCases(items: TestCase[]): StoredTestCases {
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    items,
  }
}

function saveTestCaseStorage(key: string, items: TestCase[]) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(key, JSON.stringify(createStoredTestCases(items)))
}

function fallbackTestCases() {
  saveStoredTestCases(mockTestCases)
  return mockTestCases
}

export function loadStoredTestCases(): TestCase[] {
  if (typeof window === 'undefined') return mockTestCases

  const raw = window.localStorage.getItem(STORAGE_KEY)
  if (!raw) return fallbackTestCases()

  try {
    const parsed = JSON.parse(raw) as Partial<StoredTestCases>
    if (
      parsed.version !== 1 ||
      !Array.isArray(parsed.items) ||
      !parsed.items.every(isValidTestCase)
    ) {
      return fallbackTestCases()
    }
    return parsed.items
  } catch {
    return fallbackTestCases()
  }
}

export function saveStoredTestCases(items: TestCase[]) {
  saveTestCaseStorage(STORAGE_KEY, items)
}

export function loadStoredBackupTestCases(): TestCase[] {
  if (typeof window === 'undefined') return []

  const raw = window.localStorage.getItem(BACKUP_STORAGE_KEY)
  if (!raw) return []

  try {
    const parsed = JSON.parse(raw) as Partial<StoredTestCases>
    if (
      parsed.version !== 1 ||
      !Array.isArray(parsed.items) ||
      !parsed.items.every(isValidTestCase)
    ) {
      return []
    }
    return parsed.items
  } catch {
    return []
  }
}

export function saveStoredBackupTestCases(items: TestCase[]) {
  saveTestCaseStorage(BACKUP_STORAGE_KEY, items)
}
