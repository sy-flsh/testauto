# TestOps Workspace MVP

React, TypeScript, Vite, Tailwind CSS 기반의 테스트 운영 워크스페이스 MVP입니다. 현재 프론트엔드는 워크스페이스/프로젝트 단위로 테스트 케이스, 테스트 실행, 결함, QA 액션을 확인할 수 있습니다.

Node.js + Express + TypeScript + Prisma + PostgreSQL 기반 백엔드는 `backend/`에 추가되어 있습니다. AI 초안 생성 API, Test Case CRUD API, Test Run/Test Run Result API가 프론트엔드와 연결되어 있고, localStorage는 fallback/migration backup으로 유지합니다.

제품 방향성과 차별화 전략, Roadmap은 [docs/prd.md](docs/prd.md)를 참고하세요.

## 현재 구현된 기능

- 워크스페이스 목록 및 선택
- 워크스페이스 내부 프로젝트 목록
- 프로젝트 기준 Dashboard
- Command Center 기반 QA 액션 큐
- 테스트 케이스 목록, 필터, 상세 화면
- 백엔드 API 기반 테스트 케이스 생성/수정/삭제와 localStorage fallback backup
- Test Cases 목록에서 행 클릭 Quick Edit와 체크박스 Bulk Edit(태그 유지/추가/제거/덮어쓰기)
- CSV 가져오기를 통한 테스트 케이스 일괄 등록
- Test Cases 목록에서 localStorage 백업 데이터를 DB로 동기화
- 기능명과 상세 기능 설명 기반 OpenAI 테스트 케이스 초안 생성
- AI 생성 실패 시 rule-based fallback
- 백엔드 API 기반 테스트 실행 목록/상세/생성/수정/삭제와 실행 결과 관리
- 결함 목록, 필터, 상세 화면
- 프로젝트, 테스트 케이스, 테스트 실행, 결함, QA 액션 통합 검색
- mock data 기반 테스트 자산 관계 표현
- Zustand 기반 현재 워크스페이스/프로젝트/검색어 상태 관리

테스트 케이스는 생성/수정/삭제 결과가 백엔드 API에 저장되며, localStorage는 fallback/migration backup으로 유지됩니다. 테스트 실행과 실행 결과도 백엔드 API가 source of truth이고, localStorage는 backup snapshot으로 유지됩니다. 결함은 백엔드 API가 source of truth이며, 실패/차단 테스트 실행 결과에서 결함을 생성할 수 있습니다. QA 액션의 생성/수정은 아직 구현되지 않았습니다. Test Cases 목록에서는 localStorage 백업 데이터를 DB로 동기화할 수 있습니다.

## 주요 화면

### Workspace

`/workspaces`

워크스페이스를 선택하는 진입 화면입니다. 현재 mock data에는 `QA Platform`, `Commerce Lab` 워크스페이스가 포함되어 있습니다.

### Projects

`/w/:workspaceId/projects`

선택한 워크스페이스의 프로젝트 목록을 보여줍니다. 프로젝트별 키, 상태, 테스트 케이스 수, 테스트 실행 수를 확인할 수 있습니다.

### Dashboard

`/w/:workspaceId/dashboard`  
`/w/:workspaceId/projects/:projectId/dashboard`

전체 테스트 지표와 추세를 확인하는 화면입니다. 테스트 케이스 수, 테스트 실행 수, 결함 수, Pass rate, 실행 결과 차트, 최근 활동을 보여줍니다.

### Command Center

`/w/:workspaceId/command-center`  
`/w/:workspaceId/projects/:projectId/command-center`

오늘 처리해야 할 QA 액션과 품질 리스크를 보는 운영 중심 화면입니다.

현재 표시하는 정보:

- 오늘의 QA 액션 큐
- 실패 또는 차단된 테스트 실행 결과
- 재테스트가 필요한 결함
- 담당자별 액션 요약
- 릴리즈 차단 리스크

### Test Cases

`/w/:workspaceId/projects/:projectId/test-cases`  
`/w/:workspaceId/projects/:projectId/test-cases/generator`  
`/w/:workspaceId/projects/:projectId/test-cases/:caseId`

테스트 케이스 목록, AI 초안 생성, 상세 화면입니다. 상태, 우선순위, 태그, 작성자, 업데이트 일시를 확인할 수 있습니다. 상세 화면에서는 사전조건과 테스트 절차, 기대결과를 볼 수 있습니다.

현재 지원하는 동작:

- 새 테스트 케이스 생성
- Test Cases 목록의 행 클릭으로 Quick Edit 패널을 열어 빠른 수정하고, 가운데 리사이저로 목록과 패널 폭을 조절
- 목록은 기본적으로 제목, 상태, 우선순위, 작성자를 보여주고 수정일은 표시하지 않음
- CSV 파일 업로드, 미리보기, 오류 행 검증, 정상 행 선택 가져오기
- 기능명과 상세 기능 설명 기반 테스트 케이스 초안 생성
- 생성된 초안 선택/해제 및 현재 프로젝트 테스트 케이스로 저장
- 기존 테스트 케이스 수정
- 직접 생성했거나 실행 결과/결함에 연결되지 않은 테스트 케이스 삭제
- 제목, 상태, 우선순위, 태그, 테스트 절차 유효성 검증
- 생성/수정/삭제 결과 localStorage 저장

CSV 가져오기는 보안상 1차 버전에서 `.csv` 파일만 지원합니다. 기존 Excel 파일은 XLSX 템플릿에서 작성한 뒤 CSV로 내보내기하여 업로드해야 하며, `.xlsx` 직접 업로드는 Future Scope로 분리합니다. 템플릿은 `/templates/test-cases-import-template.csv`와 `/templates/test-case-import-template.xlsx`에서 받을 수 있습니다.

지원 컬럼:

- `title` / `제목`
- `description` / `설명`
- `preconditions` / `사전조건`
- `priority` / `우선순위`
- `status` / `상태`
- `tags` / `태그`
- `step1_action` / `단계1_수행내용`
- `step1_expected` / `단계1_기대결과`
- `step2_action` / `단계2_수행내용`
- `step2_expected` / `단계2_기대결과`
- `step3_action` / `단계3_수행내용`
- `step3_expected` / `단계3_기대결과`
- `expectedResult` / `기대결과`

필수 컬럼은 `title/제목`, `priority/우선순위`, `status/상태`, `expectedResult/기대결과`입니다. `priority`는 `critical`, `high`, `medium`, `low` 또는 `긴급`, `높음`, `보통`, `낮음`을 지원하고, `status`는 `draft`, `ready`, `deprecated` 또는 `초안`, `활성`, `비활성`을 지원합니다.

AI 초안 생성은 백엔드 AI 생성 API를 먼저 호출합니다. 제목은 짧은 기능명을 기준으로 만들고, 상세 기능 설명은 description, preconditions, steps 생성에 참고합니다. OpenAI API Key는 프론트엔드에 노출하지 않으며, API 실패나 설정 누락 시 기존 rule-based 생성 방식으로 fallback합니다.

### Test Runs

`/w/:workspaceId/projects/:projectId/test-runs`  
`/w/:workspaceId/projects/:projectId/test-runs/:runId`

테스트 실행 세션과 실행 결과를 확인합니다. 실행 결과는 `passed`, `failed`, `blocked`, `skipped`, `untested` 상태를 기준으로 표시됩니다. 일부 실행 결과에는 `triageStatus`, `blockedReason`이 포함됩니다.

현재 지원하는 동작:

- 테스트 실행명, 설명/메모, 상태 입력
- 현재 프로젝트의 테스트 케이스 검색/상태/우선순위 필터
- 실행 대상 테스트 케이스 복수 선택
- Test Run 생성 시 DB에 저장된 테스트 케이스만 선택할 수 있고, localStorage 전용 케이스는 `DB 동기화 필요`로 표시된다
- 선택된 테스트 케이스별 `untested` 결과 초안 생성
- Test Run 생성과 Test Run Result 초안 생성이 API transaction으로 함께 저장
- 저장 후 Test Run Detail로 이동
- Test Run Detail에서 추가 가능한 테스트 케이스를 선택해 실행에 추가
- Test Run Detail에서 현재 실행에 포함된 테스트 케이스를 선택해 제거
- Test Run Detail에서 테스트 케이스명, 행, 결과 Badge 클릭 시 overlay runner drawer 열기
- drawer에서 결과 상태 변경, 다음 테스트 케이스 자동 이동, 마지막 케이스 안내
- drawer에서 메모 수정, 결과 상태 변경, 테스트 케이스 상세보기 이동
- drawer 왼쪽 경계 드래그로 폭 조절
- Test Run Detail에서 여러 결과를 선택해 결과 상태를 일괄 변경
- Test Run Detail의 결과/추가/삭제 목록에서 체크박스를 드래그해 여러 케이스를 선택
- Test Run Detail의 편집 버튼으로 별도 Test Run 편집 페이지에 이동해 테스트 실행명, 설명/메모, 상태를 편집하고 삭제

### Defects

`/w/:workspaceId/projects/:projectId/defects`  
`/w/:workspaceId/projects/:projectId/defects/:defectId`

결함 목록과 상세 화면입니다. 상태, 심각도, 우선순위, 담당자, 연결된 테스트 케이스와 실행 결과를 확인할 수 있습니다. 일부 결함에는 `releaseBlocking`, `retestStatus`가 포함됩니다. 실패/차단 테스트 실행 결과의 runner drawer에서 결함을 생성할 수 있습니다.

### Search

`/w/:workspaceId/search`

워크스페이스 안의 프로젝트, 테스트 케이스, 테스트 실행, 결함, QA 액션을 통합 검색합니다.

## 데이터 저장 방식

현재 프론트엔드는 백엔드 API를 우선 사용하고 localStorage는 fallback/backup으로 유지합니다.

- 워크스페이스, 프로젝트, 결함, QA 액션은 `src/data/mockData.ts`의 정적 mock data를 초기값으로 사용합니다.
- 테스트 실행과 테스트 실행 결과는 백엔드 API를 source of truth로 사용하고, localStorage는 fallback/backup snapshot으로 유지합니다.
- 테스트 케이스는 백엔드 API를 source of truth로 사용하고, localStorage는 fallback/backup으로 남겨 둡니다.
- 결함은 백엔드 API를 source of truth로 사용하고, localStorage는 fallback/backup snapshot으로 유지됩니다.
- localStorage key는 `testops-mvp:test-cases:v1`입니다.
- localStorage 백업 이관용 데이터는 `testops-mvp:test-cases:backup:v1`에 보관합니다.
- CSV 가져오기로 저장한 테스트 케이스도 API 우선 저장을 사용하고, 실패 시 localStorage backup을 유지합니다.
- AI Generator에서 선택 저장한 초안도 API 우선 저장을 사용하고, 실패 시 localStorage backup을 유지합니다.
- 앱 상태 일부는 Zustand store에서 관리합니다.
- 현재 워크스페이스, 프로젝트, 검색어는 프론트엔드 상태입니다.
- 백엔드 API 초안은 `backend/`에 있으며, AI 테스트 케이스 초안 생성 API는 Generator 화면에서 호출합니다. OpenAI API Key는 백엔드 환경 변수로만 관리합니다.
- 프론트엔드가 Test Case API를 직접 호출하려면 `VITE_API_BASE_URL=http://localhost:4000/api`를 설정합니다.

## Backend

백엔드 초안은 [backend/README.md](backend/README.md)를 참고하세요.

구성:

- Node.js
- Express
- TypeScript
- Prisma
- PostgreSQL
- Docker Compose 기반 로컬 PostgreSQL

현재 백엔드는 AI 초안 생성 API, Test Case CRUD API, Test Run/Test Run Result API가 프론트엔드와 연결되어 있습니다. 기존 localStorage는 fallback/migration backup으로 유지됩니다.

### 프론트엔드 / 백엔드 함께 실행하기

현재 프론트엔드는 기본적으로 localStorage 기반으로 동작합니다. 백엔드 API 전환을 준비하거나 백엔드 API를 함께 확인하려면 아래 순서로 실행합니다.

1. `backend/.env`를 생성하고 `backend/README.md`의 안내대로 DB와 OpenAI 환경 변수를 설정합니다.
2. 백엔드에서 Prisma migration과 seed를 실행한 뒤 `npm run dev`로 백엔드 서버를 띄웁니다.
3. 프론트엔드 루트에서 `npm install` 후 `npm run dev`로 Vite 개발 서버를 띄웁니다.
4. 프론트엔드가 API를 직접 호출하는 단계에서는 `.env` 또는 `.env.local`에 `VITE_API_BASE_URL=http://localhost:4000/api`를 설정합니다.
5. 백엔드 `.env`에는 `CORS_ORIGIN=http://localhost:5173,http://127.0.0.1:5173` 또는 `FRONTEND_ORIGIN`을 설정합니다.
6. 루트 `.env.example`와 `backend/.env.example`를 참고해 환경 변수를 맞춥니다.
7. `.env.local`은 커밋하지 않습니다.
8. 아직 API로 전환되지 않은 기능은 localStorage 흐름을 유지합니다.

## 기술스택

- React
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Zustand
- Lucide React
- Recharts
- clsx
- tailwind-merge

## 폴더 구조

```text
src/
  app/
    router.tsx          # 라우트 정의
    store.ts            # 전역 UI 상태

  components/
    navigation/         # 워크스페이스 바, 사이드바, 탑바
    ui/                 # Button, Badge, Input, Textarea 등 공통 UI

  data/
    mockData.ts         # 현재 MVP의 mock data

  features/
    command-center/     # QA 액션/운영 화면 타입과 계산 로직
    dashboard/          # 대시보드 지표 계산
    defects/            # 결함 타입
    projects/           # 프로젝트 타입
    search/             # 통합 검색 인덱스
    test-cases/         # 테스트 케이스 타입, localStorage store, CRUD 폼, CSV 가져오기
    test-runs/          # 테스트 실행 타입
    workspaces/         # 워크스페이스 타입

  hooks/
    useCurrentProject.ts
    useCurrentWorkspace.ts

  layouts/
    AppLayout.tsx       # 앱 기본 레이아웃

  lib/
    cn.ts               # className 병합 유틸
    format.ts           # 날짜/사용자명 포맷 유틸

  pages/
    CommandCenterPage.tsx
    DashboardPage.tsx
    ProjectsPage.tsx
    TestCasesPage.tsx
    TestCaseDetailPage.tsx
    TestRunsPage.tsx
    TestRunDetailPage.tsx
    DefectsPage.tsx
    DefectDetailPage.tsx
    SearchPage.tsx
    WorkspaceSelectPage.tsx

  types/
    common.ts           # 공통 타입
```

## 실행 방법

의존성 설치:

```bash
npm install
```

개발 서버 실행:

```bash
npm run dev
```

프로덕션 빌드:

```bash
npm run build
```

린트 실행:

```bash
npm run lint
```
