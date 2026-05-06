import type { TestCase } from '../types'
import { createTestCaseId, normalizeSteps } from '../utils'
import type { GeneratedTestCaseDraft } from './types'

type DraftToTestCaseInput = {
  draft: GeneratedTestCaseDraft
  workspaceId: string
  projectId: string
  createdBy: string
}

export function draftToTestCase({
  draft,
  workspaceId,
  projectId,
  createdBy,
}: DraftToTestCaseInput): TestCase {
  return {
    id: createTestCaseId(),
    workspaceId,
    projectId,
    title: draft.title,
    description: draft.description,
    preconditions: draft.preconditions,
    priority: draft.priority,
    status: 'draft',
    tags: draft.tags,
    steps: normalizeSteps(draft.steps),
    createdBy,
    updatedAt: new Date().toISOString(),
  }
}

