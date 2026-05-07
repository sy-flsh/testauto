import { createStepId, normalizeTags } from '../utils'
import type {
  GeneratedTestCaseDraft,
  GeneratorScreenType,
  GeneratorTestType,
  TestCaseGeneratorInput,
} from './types'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000/api'

const screenTypeMap: Record<GeneratorScreenType, string> = {
  crud: 'crud',
  fileUpload: 'file_upload',
  searchFilter: 'search_filter',
  loginPermission: 'auth_permission',
  dashboard: 'dashboard',
  notification: 'notification',
  general: 'general',
}

const testTypeMap: Record<GeneratorTestType, string> = {
  happyPath: 'happy_path',
  exception: 'exception',
  permission: 'permission',
  boundary: 'boundary',
}

type ApiDraftStep = {
  order: number
  action: string
  expectedResult: string
}

type ApiDraft = {
  clientDraftId?: string
  title: string
  description?: string
  preconditions?: string
  priority: GeneratedTestCaseDraft['priority']
  status: 'draft'
  tags: string[]
  steps: ApiDraftStep[]
  source?: 'openai' | 'rule_based_fallback'
}

type ApiGenerateDraftsResponse = {
  data: {
    drafts: ApiDraft[]
    fallbackRequired?: boolean
    fallbackUsed?: boolean
    message?: string | null
  }
}

export type GenerateAiDraftsResult = {
  drafts: GeneratedTestCaseDraft[]
  fallbackRequired: boolean
  message?: string
}

export async function generateAiTestCaseDrafts(
  projectId: string,
  input: TestCaseGeneratorInput,
): Promise<GenerateAiDraftsResult> {
  const response = await fetch(
    `${API_BASE_URL}/projects/${encodeURIComponent(projectId)}/ai/test-case-drafts`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        featureName: input.featureName,
        featureDescription: input.featureDescription,
        screenType: screenTypeMap[input.screenType],
        testTypes: [testTypeMap[input.testType]],
        priority: input.defaultPriority,
        tags: normalizeTags(input.tagsText),
        maxDrafts: 6,
        locale: 'ko',
      }),
    },
  )

  if (!response.ok) {
    throw new Error('AI 초안 생성 API 호출에 실패했습니다.')
  }

  const payload = (await response.json()) as ApiGenerateDraftsResponse
  const data = payload.data

  return {
    drafts: (data.drafts ?? []).map((draft, index) => ({
      draftId: draft.clientDraftId ?? `openai-draft-${Date.now()}-${index}`,
      title: draft.title,
      description: draft.description,
      preconditions: draft.preconditions,
      priority: draft.priority,
      status: 'draft',
      tags: draft.tags,
      source: draft.source ?? 'openai',
      steps: draft.steps.map((step, stepIndex) => ({
        id: createStepId(),
        order: step.order ?? stepIndex + 1,
        action: step.action,
        expectedResult: step.expectedResult,
      })),
    })),
    fallbackRequired: Boolean(data.fallbackRequired),
    message: data.message ?? undefined,
  }
}
