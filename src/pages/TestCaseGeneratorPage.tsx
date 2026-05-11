import { Check, ChevronLeft, Sparkles } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { PageHeader } from '../components/ui/PageHeader'
import { Select } from '../components/ui/Select'
import { Textarea } from '../components/ui/Textarea'
import {
  getPriorityLabel,
  getScreenTypeLabel,
  getTestTypeLabel,
  priorityOptions,
  screenTypeOptions,
  testTypeOptions,
} from '../features/test-cases/generator/options'
import { generateAiTestCaseDrafts } from '../features/test-cases/generator/api'
import { generateMockTestCaseDrafts } from '../features/test-cases/generator/mockGenerator'
import { draftToTestCase } from '../features/test-cases/generator/toTestCase'
import type {
  GeneratedTestCaseDraft,
  GeneratorScreenType,
  GeneratorTestType,
} from '../features/test-cases/generator/types'
import { useTestCaseStore } from '../features/test-cases/store'
import type { TestCase } from '../features/test-cases/types'
import { useCurrentProject } from '../hooks/useCurrentProject'
import { useCurrentWorkspace } from '../hooks/useCurrentWorkspace'
import type { Priority } from '../types/common'

type GeneratedInputSnapshot = {
  featureName: string
  featureDescription: string
  screenType: GeneratorScreenType
  testType: GeneratorTestType
  defaultPriority: Priority
  tagsText: string
}

export function TestCaseGeneratorPage() {
  const navigate = useNavigate()
  const workspace = useCurrentWorkspace()
  const project = useCurrentProject()
  const createTestCase = useTestCaseStore((state) => state.createTestCase)
  const [featureName, setFeatureName] = useState('')
  const [featureDescription, setFeatureDescription] = useState('')
  const [screenType, setScreenType] = useState<GeneratorScreenType>('crud')
  const [testType, setTestType] = useState<GeneratorTestType>('happyPath')
  const [defaultPriority, setDefaultPriority] = useState<Priority>('medium')
  const [tagsText, setTagsText] = useState('AI초안')
  const [drafts, setDrafts] = useState<GeneratedTestCaseDraft[]>([])
  const [selectedDraftIds, setSelectedDraftIds] = useState<string[]>([])
  const [lastGeneratedInput, setLastGeneratedInput] =
    useState<GeneratedInputSnapshot | null>(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)

  const currentInput = useMemo<GeneratedInputSnapshot>(
    () => ({
      featureName: featureName.trim(),
      featureDescription: featureDescription.trim(),
      screenType,
      testType,
      defaultPriority,
      tagsText: tagsText.trim(),
    }),
    [defaultPriority, featureDescription, featureName, screenType, tagsText, testType],
  )
  const selectedDrafts = useMemo(
    () => drafts.filter((draft) => selectedDraftIds.includes(draft.draftId)),
    [drafts, selectedDraftIds],
  )
  const isStale =
    Boolean(drafts.length && lastGeneratedInput) &&
    JSON.stringify(currentInput) !== JSON.stringify(lastGeneratedInput)

  if (!project) {
    return <Navigate to={`/w/${workspace.id}/projects`} replace />
  }

  function createFallbackDrafts(message: string) {
    const fallbackDrafts = generateMockTestCaseDrafts({
      featureDescription: currentInput.featureDescription,
      featureName: currentInput.featureName,
      screenType: currentInput.screenType,
      testType: currentInput.testType,
      defaultPriority: currentInput.defaultPriority,
      tagsText: currentInput.tagsText,
    }).map((draft) => ({
      ...draft,
      source: 'rule_based_fallback' as const,
    }))

    setDrafts(fallbackDrafts)
    setSelectedDraftIds(fallbackDrafts.map((draft) => draft.draftId))
    setNotice(message)
  }

  async function handleGenerate() {
    const trimmed = currentInput.featureDescription
    const trimmedName = currentInput.featureName

    if (trimmedName.length < 2) {
      setError('기능명을 2자 이상 입력하세요.')
      setNotice('')
      setDrafts([])
      setSelectedDraftIds([])
      return
    }

    if (trimmed.length < 5) {
      setError('기능 설명을 5자 이상 입력하세요.')
      setNotice('')
      setDrafts([])
      setSelectedDraftIds([])
      return
    }

    if (!project) return

    setIsGenerating(true)
    setError('')
    setNotice('')

    try {
      const result = await generateAiTestCaseDrafts(project.id, currentInput)

      if (result.fallbackRequired || !result.drafts.length) {
        createFallbackDrafts(
          result.message ??
            'AI 초안 생성에 실패해 기본 생성 방식으로 초안을 만들었습니다.',
        )
      } else {
        setDrafts(result.drafts)
        setSelectedDraftIds(result.drafts.map((draft) => draft.draftId))
      }

      setLastGeneratedInput(currentInput)
    } catch {
      createFallbackDrafts(
        'AI 생성 API에 연결할 수 없어 기본 생성 방식으로 초안을 만들었습니다.',
      )
      setLastGeneratedInput(currentInput)
    } finally {
      setIsGenerating(false)
    }
  }

  function toggleDraft(draftId: string) {
    setSelectedDraftIds((current) =>
      current.includes(draftId)
        ? current.filter((item) => item !== draftId)
        : [...current, draftId],
    )
  }

  async function handleSave() {
    if (!selectedDrafts.length) {
      setError('저장할 초안을 선택하세요.')
      return
    }

    const createdCases: TestCase[] = selectedDrafts.map((draft) =>
      draftToTestCase({
        draft,
        workspaceId: workspace.id,
        projectId: project.id,
        createdBy: 'u-1',
      }),
    )

    const createdResults: TestCase[] = []
    for (const testCase of createdCases) {
      createdResults.push(await createTestCase(testCase))
    }

    if (createdResults.length === 1) {
      navigate(
        `/w/${workspace.id}/projects/${project.id}/test-cases/${createdResults[0].id}`,
      )
      return
    }

    navigate(`/w/${workspace.id}/projects/${project.id}/test-cases`)
  }

  return (
    <section>
      <PageHeader
        title="AI 테스트 케이스 초안 생성"
        description="AI 생성 API로 초안을 만들고, 실패 시 기본 생성 방식으로 이어갑니다."
        actions={
          <Button
            variant="secondary"
            onClick={() =>
              navigate(`/w/${workspace.id}/projects/${project.id}/test-cases`)
            }
          >
            <ChevronLeft size={16} />
            목록
          </Button>
        }
      />

      <div className="grid gap-4 xl:grid-cols-[420px_1fr]">
        <div className="workspace-panel p-5">
          <div className="mb-5">
            <h2 className="text-lg font-semibold text-slate-950">생성 조건</h2>
            <p className="mt-1 text-sm text-slate-500">
              초안은 저장 전 검토하고 필요한 항목만 선택합니다.
            </p>
          </div>

          <div className="space-y-4">
            <label className="block">
              <span className="text-sm font-medium text-slate-700">기능명</span>
              <Input
                className="mt-1"
                value={featureName}
                onChange={(event) => {
                  setFeatureName(event.target.value)
                  setError('')
                }}
                placeholder="예: 테스트 케이스 관리"
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium text-slate-700">
                기능 설명
              </span>
              <Textarea
                className="mt-1 min-h-32"
                value={featureDescription}
                onChange={(event) => {
                  setFeatureDescription(event.target.value)
                  setError('')
                }}
                placeholder="예: 사용자는 테스트 케이스를 생성, 수정, 삭제할 수 있어야 한다. 생성 시 제목, 우선순위, 절차를 입력한다."
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium text-slate-700">화면 유형</span>
              <Select
                className="mt-1 w-full"
                value={screenType}
                onChange={(event) =>
                  setScreenType(event.target.value as GeneratorScreenType)
                }
              >
                {screenTypeOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </label>

            <label className="block">
              <span className="text-sm font-medium text-slate-700">테스트 유형</span>
              <Select
                className="mt-1 w-full"
                value={testType}
                onChange={(event) =>
                  setTestType(event.target.value as GeneratorTestType)
                }
              >
                {testTypeOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </label>

            <label className="block">
              <span className="text-sm font-medium text-slate-700">
                우선순위 기본값
              </span>
              <Select
                className="mt-1 w-full"
                value={defaultPriority}
                onChange={(event) =>
                  setDefaultPriority(event.target.value as Priority)
                }
              >
                {priorityOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </label>

            <label className="block">
              <span className="text-sm font-medium text-slate-700">태그</span>
              <Input
                className="mt-1"
                value={tagsText}
                onChange={(event) => setTagsText(event.target.value)}
                placeholder="AI초안, 회귀"
              />
            </label>

            {error ? (
              <p className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700">
                {error}
              </p>
            ) : null}

            <Button
              className="w-full"
              variant="primary"
              onClick={handleGenerate}
              disabled={isGenerating}
            >
              <Sparkles size={16} />
              {isGenerating ? '생성 중...' : 'Generate'}
            </Button>
          </div>
        </div>

        <div className="workspace-panel overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-slate-200/70 px-5 py-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-950">생성된 초안</h2>
              <p className="mt-1 text-sm text-slate-500">
                {isGenerating
                  ? 'AI가 초안을 생성하는 중입니다.'
                  : drafts.length
                  ? `${getScreenTypeLabel(screenType)} · ${getTestTypeLabel(testType)} 기준`
                  : '조건을 입력하고 Generate를 눌러 초안을 만듭니다.'}
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                disabled={!drafts.length}
                onClick={() =>
                  setSelectedDraftIds(
                    selectedDraftIds.length === drafts.length
                      ? []
                      : drafts.map((draft) => draft.draftId),
                  )
                }
              >
                {selectedDraftIds.length === drafts.length ? '전체 해제' : '전체 선택'}
              </Button>
              <Button
                variant="primary"
                disabled={!selectedDraftIds.length}
                onClick={handleSave}
              >
                <Check size={16} />
                선택 저장
              </Button>
            </div>
          </div>

          {drafts.length ? (
            <div>
              {notice ? (
                <div className="border-b border-blue-200 bg-blue-50 px-5 py-3 text-sm font-medium text-blue-800">
                  {notice}
                </div>
              ) : null}
              {isStale ? (
                <div className="border-b border-amber-200 bg-amber-50 px-5 py-3 text-sm font-medium text-amber-800">
                  입력 조건이 변경되었습니다. 다시 Generate를 눌러 초안을 갱신하세요.
                </div>
              ) : null}
              <div className="divide-y divide-slate-100">
                {drafts.map((draft) => {
                  const isSelected = selectedDraftIds.includes(draft.draftId)
                  return (
                    <article key={draft.draftId} className="p-5">
                      <div className="flex items-start gap-3">
                        <input
                          aria-label={`${draft.title} 선택`}
                          checked={isSelected}
                          className="mt-1 h-4 w-4 rounded border-slate-300 text-slate-950"
                          onChange={() => toggleDraft(draft.draftId)}
                          type="checkbox"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge tone="gray">초안</Badge>
                            {draft.source === 'openai' ? (
                              <Badge tone="blue">AI</Badge>
                            ) : draft.source === 'rule_based_fallback' ? (
                              <Badge tone="amber">기본 생성</Badge>
                            ) : null}
                            <Badge tone="blue">{getPriorityLabel(draft.priority)}</Badge>
                          </div>
                          <h3 className="mt-2 text-base font-semibold text-slate-950">
                            {draft.title}
                          </h3>
                          {draft.description ? (
                            <p className="mt-1 text-sm leading-6 text-slate-500">
                              {draft.description}
                            </p>
                          ) : null}
                          {draft.preconditions ? (
                            <p className="mt-3 rounded-md bg-slate-50 px-3 py-2 text-sm text-slate-600">
                              사전조건: {draft.preconditions}
                            </p>
                          ) : null}
                          <div className="mt-3 flex flex-wrap gap-1">
                            {draft.tags.map((tag) => (
                              <span
                                key={tag}
                                className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-500"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                          <div className="mt-4 space-y-2">
                            {draft.steps.map((step) => (
                              <div
                                key={step.id}
                                className="grid gap-2 rounded-md border border-slate-200/70 bg-white p-3 md:grid-cols-[72px_1fr_1fr]"
                              >
                                <p className="text-sm font-semibold text-slate-400">
                                  {step.order}단계
                                </p>
                                <div>
                                  <p className="text-xs font-semibold uppercase text-slate-400">
                                    수행 내용
                                  </p>
                                  <p className="mt-1 text-sm text-slate-800">
                                    {step.action}
                                  </p>
                                </div>
                                <div>
                                  <p className="text-xs font-semibold uppercase text-slate-400">
                                    기대 결과
                                  </p>
                                  <p className="mt-1 text-sm text-slate-800">
                                    {step.expectedResult}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            </div>
          ) : isGenerating ? (
            <div className="flex min-h-80 items-center justify-center p-6">
              <div className="max-w-sm text-center">
                <div className="mx-auto grid h-11 w-11 place-items-center rounded-md bg-slate-950 text-white">
                  <Sparkles size={20} />
                </div>
                <h3 className="mt-4 font-semibold text-slate-950">
                  AI 초안을 생성하고 있습니다.
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  응답이 실패하면 기본 생성 방식으로 초안을 이어서 만듭니다.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex min-h-80 items-center justify-center p-6">
              <div className="max-w-sm text-center">
                <div className="mx-auto grid h-11 w-11 place-items-center rounded-md bg-slate-950 text-white">
                  <Sparkles size={20} />
                </div>
                <h3 className="mt-4 font-semibold text-slate-950">
                  저장 전 검토할 초안이 여기에 표시됩니다.
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  생성된 초안은 테스트 케이스로 저장하기 전까지 로컬 저장소에 기록되지 않습니다.
                </p>
                <Link
                  className="mt-4 inline-flex text-sm font-semibold text-slate-700 hover:text-slate-950"
                  to={`/w/${workspace.id}/projects/${project.id}/test-cases`}
                >
                  테스트 케이스 목록 보기
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
