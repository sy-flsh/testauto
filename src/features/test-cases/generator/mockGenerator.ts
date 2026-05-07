import { createStepId, normalizeTags } from '../utils'
import { getScreenTypeLabel, getTestTypeLabel } from './options'
import type {
  GeneratedTestCaseDraft,
  GeneratorScreenType,
  GeneratorTestType,
  TestCaseGeneratorInput,
} from './types'

type DraftTemplate = {
  title: string
  description: string
  preconditions: string
  steps: Array<{
    action: string
    expectedResult: string
  }>
}

const defaultTags = ['AI초안']

function createDraftId(index: number) {
  return `draft-${Date.now()}-${index}`
}

function makeSteps(template: DraftTemplate['steps']) {
  return template.map((step, index) => ({
    id: createStepId(),
    order: index + 1,
    action: step.action,
    expectedResult: step.expectedResult,
  }))
}

function buildDescription(summary: string, requirement?: string) {
  return requirement
    ? `${summary} 입력한 상세 요구사항을 참고해 주요 동작과 결과를 확인한다.`
    : summary
}

function createCrudTemplates(
  feature: string,
  testType: GeneratorTestType,
  requirement?: string,
): DraftTemplate[] {
  if (testType === 'exception') {
    return [
      {
        title: `${feature} 저장 실패 예외 확인`,
        description: buildDescription(
        `${feature} 처리 중 필수 입력 누락이나 실패 상황의 안내를 확인한다.`,
          requirement,
        ),
        preconditions: '사용자는 해당 기능에 접근할 수 있는 상태다.',
        steps: [
          {
            action: '생성 화면에서 필수값을 비운다',
            expectedResult: '저장 버튼이 비활성화되거나 필수 입력 안내가 표시된다',
          },
          {
            action: '유효하지 않은 값을 입력하고 저장을 시도한다',
            expectedResult: '데이터가 저장되지 않고 오류 메시지가 표시된다',
          },
          {
            action: '입력값을 수정한 뒤 다시 저장한다',
            expectedResult: '오류가 해소되고 정상 저장된다',
          },
        ],
      },
    ]
  }

  if (testType === 'permission') {
    return [
      {
        title: `${feature} 권한 제한 검증`,
        description: buildDescription(
        `${feature}에 대한 쓰기 권한이 없는 사용자의 접근 제어를 확인한다.`,
          requirement,
        ),
        preconditions: '읽기 전용 사용자 계정이 준비되어 있다.',
        steps: [
          {
            action: '읽기 전용 사용자로 목록에 접근한다',
            expectedResult: '목록과 상세 정보는 확인할 수 있다',
          },
          {
            action: '생성, 수정, 삭제 버튼 노출 여부를 확인한다',
            expectedResult: '쓰기 액션이 숨겨지거나 비활성화된다',
          },
          {
            action: '직접 수정 URL 접근을 시도한다',
            expectedResult: '권한 없음 안내가 표시되고 데이터는 변경되지 않는다',
          },
        ],
      },
    ]
  }

  if (testType === 'boundary') {
    return [
      {
        title: `${feature} 입력값 경계 검증`,
        description: buildDescription(
        `${feature} 생성/수정 시 최소, 최대, 초과 입력값 처리 방식을 확인한다.`,
          requirement,
        ),
        preconditions: '생성 또는 수정 가능한 계정으로 로그인되어 있다.',
        steps: [
          {
            action: '최소 길이 입력값으로 저장한다',
            expectedResult: '입력값이 정상 저장된다',
          },
          {
            action: '최대 길이 입력값으로 저장한다',
            expectedResult: '입력값이 잘림 없이 정상 저장된다',
          },
          {
            action: '최대 길이를 초과하는 입력값으로 저장을 시도한다',
            expectedResult: '저장이 차단되고 길이 제한 안내가 표시된다',
          },
        ],
      },
    ]
  }

  return [
    {
      title: `${feature} 생성 후 목록 반영 확인`,
      description: buildDescription(
        `${feature} 생성 후 목록과 상세 화면에 반영되는지 확인한다.`,
        requirement,
      ),
      preconditions: '생성 권한이 있는 사용자로 로그인되어 있다.',
      steps: [
        {
          action: '생성 화면을 연다',
          expectedResult: '입력 필드와 저장 버튼이 표시된다',
        },
        {
          action: '필수 정보를 입력하고 저장한다',
          expectedResult: '저장 완료 후 목록 또는 상세 화면으로 이동한다',
        },
        {
          action: '목록에서 방금 생성한 항목을 검색한다',
          expectedResult: '생성한 항목이 목록에 표시된다',
        },
      ],
    },
    {
      title: `${feature} 수정 내용 유지 확인`,
      description: buildDescription(
        `${feature} 상세에서 값을 수정한 뒤 변경 사항이 유지되는지 확인한다.`,
        requirement,
      ),
      preconditions: '수정 가능한 기존 데이터가 존재한다.',
      steps: [
        {
          action: '기존 항목의 상세 화면을 연다',
          expectedResult: '현재 저장된 상세 정보가 표시된다',
        },
        {
          action: '수정 화면에서 값을 변경하고 저장한다',
          expectedResult: '수정된 값이 상세 화면에 반영된다',
        },
        {
          action: '목록으로 돌아가 수정한 항목을 확인한다',
          expectedResult: '목록에도 변경된 정보가 표시된다',
        },
      ],
    },
    {
      title: `${feature} 삭제 후 목록/검색 제외 확인`,
      description: buildDescription(
        `${feature} 삭제 시 확인 절차와 목록 반영을 확인한다.`,
        requirement,
      ),
      preconditions: '삭제 가능한 기존 데이터가 존재한다.',
      steps: [
        {
          action: '삭제 가능한 항목의 상세 화면을 연다',
          expectedResult: '삭제 액션이 표시된다',
        },
        {
          action: '삭제를 실행하고 확인한다',
          expectedResult: '삭제 완료 후 목록으로 이동한다',
        },
        {
          action: '삭제한 항목을 검색한다',
          expectedResult: '삭제한 항목이 목록에 표시되지 않는다',
        },
      ],
    },
  ]
}

function createScreenTemplates(
  feature: string,
  requirement: string,
  screenType: GeneratorScreenType,
  testType: GeneratorTestType,
): DraftTemplate[] {
  if (screenType === 'crud') return createCrudTemplates(feature, testType, requirement)

  const testLabel = getTestTypeLabel(testType)
  const baseTitle = `${feature} ${testLabel} 확인`

  if (testType === 'exception') {
    return [
      {
        title: `${feature} 예외 처리 확인`,
        description: buildDescription(
        `${feature}에서 잘못된 입력이나 처리 실패 시 사용자 안내와 데이터 보존을 확인한다.`,
          requirement,
        ),
        preconditions: '기능을 사용할 수 있는 계정과 기본 데이터가 준비되어 있다.',
        steps: [
          {
            action: '유효하지 않은 값을 입력한다',
            expectedResult: '오류 안내가 표시되고 주요 액션이 차단된다',
          },
          {
            action: '처리 실패가 발생하는 조건으로 액션을 실행한다',
            expectedResult: '실패 안내가 표시되고 기존 데이터는 유지된다',
          },
          {
            action: '값을 수정한 뒤 다시 액션을 실행한다',
            expectedResult: '정상 처리되고 오류 안내가 사라진다',
          },
        ],
      },
    ]
  }

  if (testType === 'permission') {
    return [
      {
        title: `${feature} 접근 권한 검증`,
        description: buildDescription(
        `${feature}에서 사용자 권한에 따라 화면과 액션이 제한되는지 확인한다.`,
          requirement,
        ),
        preconditions: '권한이 있는 계정과 권한이 없는 계정이 준비되어 있다.',
        steps: [
          {
            action: '권한이 있는 계정으로 기능에 접근한다',
            expectedResult: '기능 화면과 주요 액션이 표시된다',
          },
          {
            action: '권한이 없는 계정으로 기능에 접근한다',
            expectedResult: '접근 제한 안내가 표시된다',
          },
          {
            action: '권한 없는 계정으로 직접 액션 실행을 시도한다',
            expectedResult: '작업이 차단되고 데이터는 변경되지 않는다',
          },
        ],
      },
    ]
  }

  if (testType === 'boundary') {
    return [
      {
        title: `${feature} 경계값 입력 검증`,
        description: buildDescription(
        `${feature}에서 최소값, 최대값, 초과값 처리 방식을 확인한다.`,
          requirement,
        ),
        preconditions: '경계값을 입력하거나 조건을 변경할 수 있는 상태다.',
        steps: [
          {
            action: '최소 허용값으로 기능을 실행한다',
            expectedResult: '기능이 정상 처리된다',
          },
          {
            action: '최대 허용값으로 기능을 실행한다',
            expectedResult: '기능이 정상 처리되고 결과가 깨지지 않는다',
          },
          {
            action: '허용 범위를 벗어난 값으로 기능을 실행한다',
            expectedResult: '처리가 차단되고 제한 안내가 표시된다',
          },
        ],
      },
    ]
  }

  const templates: Record<GeneratorScreenType, DraftTemplate> = {
    crud: createCrudTemplates(feature, testType, requirement)[0],
    fileUpload: {
      title: baseTitle,
      description: buildDescription(
        `${feature}에서 파일 선택, 업로드 진행, 결과 안내를 확인한다.`,
        requirement,
      ),
      preconditions: '업로드 가능한 파일과 업로드 권한이 준비되어 있다.',
      steps: [
        {
          action: '파일 업로드 영역에서 파일을 선택한다',
          expectedResult: '선택한 파일명과 업로드 대기 상태가 표시된다',
        },
        {
          action: '업로드를 실행한다',
          expectedResult: '진행 상태가 표시되고 완료 후 성공 안내가 표시된다',
        },
        {
          action: '업로드된 파일을 목록 또는 상세 화면에서 확인한다',
          expectedResult: '업로드 결과가 올바르게 반영된다',
        },
      ],
    },
    searchFilter: {
      title: baseTitle,
      description: buildDescription(
        `${feature}에서 검색어와 필터 조건에 맞는 결과가 표시되는지 확인한다.`,
        requirement,
      ),
      preconditions: '검색 결과로 노출될 데이터가 여러 건 존재한다.',
      steps: [
        {
          action: '검색어를 입력한다',
          expectedResult: '검색어와 일치하는 결과만 표시된다',
        },
        {
          action: '필터 조건을 추가로 선택한다',
          expectedResult: '검색어와 필터를 모두 만족하는 결과만 남는다',
        },
        {
          action: '검색어와 필터를 초기화한다',
          expectedResult: '전체 결과가 다시 표시된다',
        },
      ],
    },
    loginPermission: {
      title: baseTitle,
      description: buildDescription(
        `${feature}에서 인증 상태와 권한에 따른 접근 결과를 확인한다.`,
        requirement,
      ),
      preconditions: '권한이 다른 사용자 계정이 준비되어 있다.',
      steps: [
        {
          action: '권한이 있는 사용자로 접근한다',
          expectedResult: '기능 화면이 정상 표시된다',
        },
        {
          action: '권한이 없는 사용자로 같은 기능에 접근한다',
          expectedResult: '접근이 차단되고 권한 안내가 표시된다',
        },
        {
          action: '로그아웃 상태에서 기능 URL로 접근한다',
          expectedResult: '로그인 화면 또는 접근 제한 화면으로 이동한다',
        },
      ],
    },
    dashboard: {
      title: baseTitle,
      description: buildDescription(
        `${feature} 대시보드의 핵심 지표, 목록, 빈 상태 표시를 확인한다.`,
        requirement,
      ),
      preconditions: '지표 계산에 필요한 데이터가 준비되어 있다.',
      steps: [
        {
          action: '대시보드 화면에 접근한다',
          expectedResult: '주요 지표 카드와 요약 영역이 표시된다',
        },
        {
          action: '기준 데이터가 있는 프로젝트를 선택한다',
          expectedResult: '선택한 기준에 맞게 지표가 갱신된다',
        },
        {
          action: '데이터가 없는 조건을 선택한다',
          expectedResult: '빈 상태 안내가 깨지지 않고 표시된다',
        },
      ],
    },
    notification: {
      title: `${feature} 알림 동작 검증`,
      description: buildDescription(
        `${feature} 알림의 발생 조건, 표시 내용, 확인 처리를 검증한다.`,
        requirement,
      ),
      preconditions: '알림을 발생시킬 수 있는 조건이 준비되어 있다.',
      steps: [
        {
          action: '알림 발생 조건을 만든다',
          expectedResult: '알림 배지 또는 목록에 새 알림이 표시된다',
        },
        {
          action: '알림 상세를 연다',
          expectedResult: '알림 제목, 내용, 관련 링크가 표시된다',
        },
        {
          action: '알림을 확인 처리한다',
          expectedResult: '읽음 상태로 변경되고 미확인 수가 감소한다',
        },
      ],
    },
    general: {
      title: baseTitle,
      description: buildDescription(
        `${feature}의 주요 사용자 흐름과 결과 상태를 확인한다.`,
        requirement,
      ),
      preconditions: '기능을 사용할 수 있는 계정과 기본 데이터가 준비되어 있다.',
      steps: [
        {
          action: '기능 화면에 접근한다',
          expectedResult: '주요 입력 영역과 액션 버튼이 표시된다',
        },
        {
          action: '필수 정보를 입력하고 주요 액션을 실행한다',
          expectedResult: '처리 결과가 성공 상태로 표시된다',
        },
        {
          action: '결과 화면 또는 목록을 확인한다',
          expectedResult: '실행한 작업의 결과가 반영되어 있다',
        },
      ],
    },
  }

  return [templates[screenType]]
}

export function generateMockTestCaseDrafts(
  input: TestCaseGeneratorInput,
): GeneratedTestCaseDraft[] {
  const featureName = input.featureName.trim()
  const featureDescription = input.featureDescription.trim()
  const screenLabel = getScreenTypeLabel(input.screenType)
  const testLabel = getTestTypeLabel(input.testType)
  const tags = Array.from(
    new Set([
      ...normalizeTags(input.tagsText),
      ...defaultTags,
      screenLabel,
      testLabel,
    ]),
  )

  return createScreenTemplates(
    featureName,
    featureDescription,
    input.screenType,
    input.testType,
  ).map(
    (template, index) => ({
      draftId: createDraftId(index),
      title: template.title,
      description: template.description,
      preconditions: template.preconditions,
      priority: input.defaultPriority,
      status: 'draft',
      tags,
      steps: makeSteps(template.steps),
    }),
  )
}
