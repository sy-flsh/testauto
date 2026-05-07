import type { Priority } from '../../../types/common'
import type { TestStep } from '../types'

export type GeneratorScreenType =
  | 'crud'
  | 'fileUpload'
  | 'searchFilter'
  | 'loginPermission'
  | 'dashboard'
  | 'notification'
  | 'general'

export type GeneratorTestType = 'happyPath' | 'exception' | 'permission' | 'boundary'

export type TestCaseGeneratorInput = {
  featureName: string
  featureDescription: string
  screenType: GeneratorScreenType
  testType: GeneratorTestType
  defaultPriority: Priority
  tagsText: string
}

export type GeneratedTestCaseDraft = {
  draftId: string
  title: string
  description?: string
  preconditions?: string
  priority: Priority
  status: 'draft'
  tags: string[]
  steps: TestStep[]
  source?: 'openai' | 'rule_based' | 'rule_based_fallback'
}
