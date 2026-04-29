import type { Defect } from '../features/defects/types'
import type { Project } from '../features/projects/types'
import type { TestCase } from '../features/test-cases/types'
import type { TestRun, TestRunResult } from '../features/test-runs/types'
import type { Workspace } from '../features/workspaces/types'
import type { User } from '../types/common'

export const users: User[] = [
  { id: 'u-1', name: 'Mina Park', email: 'mina@example.com', avatarLabel: 'MP' },
  { id: 'u-2', name: 'Joon Kim', email: 'joon@example.com', avatarLabel: 'JK' },
  { id: 'u-3', name: 'Alex Choi', email: 'alex@example.com', avatarLabel: 'AC' },
]

export const workspaces: Workspace[] = [
  {
    id: 'w-qa',
    name: 'QA Platform',
    slug: 'qa-platform',
    description: '웹/모바일 제품 품질을 통합 관리하는 워크스페이스',
    createdAt: '2026-04-01T09:00:00.000Z',
  },
  {
    id: 'w-commerce',
    name: 'Commerce Lab',
    slug: 'commerce-lab',
    description: '커머스 결제, 주문, 정산 테스트 자산',
    createdAt: '2026-04-08T09:00:00.000Z',
  },
]

export const projects: Project[] = [
  {
    id: 'p-web',
    workspaceId: 'w-qa',
    name: 'Customer Web',
    key: 'WEB',
    description: '고객 웹 서비스 회귀 테스트',
    status: 'active',
    createdAt: '2026-04-02T09:00:00.000Z',
  },
  {
    id: 'p-mobile',
    workspaceId: 'w-qa',
    name: 'Mobile App',
    key: 'APP',
    description: 'iOS/Android 주요 시나리오',
    status: 'active',
    createdAt: '2026-04-03T09:00:00.000Z',
  },
  {
    id: 'p-order',
    workspaceId: 'w-commerce',
    name: 'Order Flow',
    key: 'ORD',
    description: '주문 생성부터 환불까지의 E2E 테스트',
    status: 'active',
    createdAt: '2026-04-09T09:00:00.000Z',
  },
]

export const testCases: TestCase[] = [
  {
    id: 'tc-101',
    workspaceId: 'w-qa',
    projectId: 'p-web',
    title: '회원이 이메일로 로그인할 수 있다',
    description: '정상 계정으로 로그인 시 대시보드로 이동한다.',
    preconditions: '활성 사용자 계정이 존재한다.',
    priority: 'critical',
    status: 'ready',
    tags: ['auth', 'smoke'],
    createdBy: 'u-1',
    updatedAt: '2026-04-21T13:30:00.000Z',
    steps: [
      { id: 's-1', order: 1, action: '로그인 페이지를 연다', expectedResult: '이메일과 비밀번호 입력 필드가 보인다' },
      { id: 's-2', order: 2, action: '정상 계정 정보를 입력한다', expectedResult: '제출 버튼이 활성화된다' },
      { id: 's-3', order: 3, action: '로그인 버튼을 누른다', expectedResult: '고객 대시보드로 이동한다' },
    ],
  },
  {
    id: 'tc-102',
    workspaceId: 'w-qa',
    projectId: 'p-web',
    title: '비밀번호 재설정 메일을 요청할 수 있다',
    description: '등록된 이메일로 재설정 링크가 발송된다.',
    priority: 'high',
    status: 'ready',
    tags: ['auth', 'email'],
    createdBy: 'u-2',
    updatedAt: '2026-04-20T11:00:00.000Z',
    steps: [
      { id: 's-4', order: 1, action: '비밀번호 찾기를 누른다', expectedResult: '이메일 입력 화면이 열린다' },
      { id: 's-5', order: 2, action: '등록된 이메일을 입력한다', expectedResult: '발송 완료 메시지가 표시된다' },
    ],
  },
  {
    id: 'tc-103',
    workspaceId: 'w-qa',
    projectId: 'p-web',
    title: '관리자는 사용자 권한을 변경할 수 있다',
    description: '관리자 권한에서 사용자 역할을 수정한다.',
    priority: 'medium',
    status: 'draft',
    tags: ['admin', 'rbac'],
    createdBy: 'u-3',
    updatedAt: '2026-04-18T16:20:00.000Z',
    steps: [
      { id: 's-6', order: 1, action: '관리자 콘솔에 접속한다', expectedResult: '사용자 목록이 보인다' },
      { id: 's-7', order: 2, action: '사용자의 역할을 변경한다', expectedResult: '변경된 역할이 저장된다' },
    ],
  },
  {
    id: 'tc-201',
    workspaceId: 'w-qa',
    projectId: 'p-mobile',
    title: '앱 푸시 알림 권한을 허용할 수 있다',
    description: '첫 실행 시 푸시 권한 안내와 OS 권한 팝업을 확인한다.',
    priority: 'high',
    status: 'ready',
    tags: ['mobile', 'push'],
    createdBy: 'u-2',
    updatedAt: '2026-04-22T09:10:00.000Z',
    steps: [
      { id: 's-8', order: 1, action: '앱을 최초 실행한다', expectedResult: '푸시 권한 안내 화면이 보인다' },
      { id: 's-9', order: 2, action: '허용을 누른다', expectedResult: 'OS 권한 팝업이 표시된다' },
    ],
  },
  {
    id: 'tc-301',
    workspaceId: 'w-commerce',
    projectId: 'p-order',
    title: '주문 완료 후 영수증을 확인할 수 있다',
    description: '정상 결제 완료 후 주문 상세의 영수증 링크를 확인한다.',
    priority: 'critical',
    status: 'ready',
    tags: ['order', 'payment'],
    createdBy: 'u-1',
    updatedAt: '2026-04-23T12:40:00.000Z',
    steps: [
      { id: 's-10', order: 1, action: '장바구니에서 결제를 진행한다', expectedResult: '결제 완료 화면이 표시된다' },
      { id: 's-11', order: 2, action: '주문 상세로 이동한다', expectedResult: '영수증 링크가 활성화되어 있다' },
    ],
  },
]

export const testRuns: TestRun[] = [
  {
    id: 'tr-501',
    workspaceId: 'w-qa',
    projectId: 'p-web',
    name: 'WEB 2026.04 회귀 테스트',
    status: 'in_progress',
    startedAt: '2026-04-24T09:00:00.000Z',
    createdBy: 'u-1',
  },
  {
    id: 'tr-502',
    workspaceId: 'w-qa',
    projectId: 'p-mobile',
    name: 'APP 2.9.0 릴리즈 검증',
    status: 'planned',
    createdBy: 'u-2',
  },
  {
    id: 'tr-503',
    workspaceId: 'w-commerce',
    projectId: 'p-order',
    name: '주문/환불 E2E 스모크',
    status: 'completed',
    startedAt: '2026-04-19T09:00:00.000Z',
    completedAt: '2026-04-19T15:30:00.000Z',
    createdBy: 'u-3',
  },
]

export const testRunResults: TestRunResult[] = [
  { id: 'rr-1', testRunId: 'tr-501', testCaseId: 'tc-101', result: 'passed', executedBy: 'u-1', executedAt: '2026-04-24T10:20:00.000Z', defectIds: [] },
  { id: 'rr-2', testRunId: 'tr-501', testCaseId: 'tc-102', result: 'failed', executedBy: 'u-2', executedAt: '2026-04-24T11:10:00.000Z', note: '메일 발송 이벤트가 지연됨', defectIds: ['df-900'] },
  { id: 'rr-3', testRunId: 'tr-501', testCaseId: 'tc-103', result: 'blocked', executedBy: 'u-3', executedAt: '2026-04-24T11:40:00.000Z', note: '관리자 계정 미준비', defectIds: [] },
  { id: 'rr-4', testRunId: 'tr-503', testCaseId: 'tc-301', result: 'passed', executedBy: 'u-1', executedAt: '2026-04-19T14:00:00.000Z', defectIds: [] },
]

export const defects: Defect[] = [
  {
    id: 'df-900',
    workspaceId: 'w-qa',
    projectId: 'p-web',
    title: '비밀번호 재설정 메일 발송이 5분 이상 지연됨',
    description: '인증 메일 큐 지연으로 테스트 환경에서 재설정 링크 수신이 늦다.',
    status: 'open',
    severity: 'major',
    priority: 'high',
    linkedTestCaseIds: ['tc-102'],
    linkedRunResultIds: ['rr-2'],
    assignee: 'u-2',
    createdAt: '2026-04-24T11:15:00.000Z',
  },
  {
    id: 'df-901',
    workspaceId: 'w-qa',
    projectId: 'p-mobile',
    title: 'iOS 18에서 푸시 권한 안내 문구가 잘림',
    description: '작은 화면에서 안내 본문 마지막 줄이 버튼에 가려진다.',
    status: 'in_progress',
    severity: 'minor',
    priority: 'medium',
    linkedTestCaseIds: ['tc-201'],
    linkedRunResultIds: [],
    assignee: 'u-3',
    createdAt: '2026-04-22T12:00:00.000Z',
  },
]
