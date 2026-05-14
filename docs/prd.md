# PRD: TestOps Workspace

## 1. 제품 개요

TestOps Workspace는 QA 팀과 개발자가 함께 사용하는 QA 운영 워크스페이스다. 단순 테스트 케이스 저장소가 아니라, 워크스페이스와 프로젝트 단위로 테스트 케이스, 테스트 실행, 결함(Defect), QA 액션, 릴리즈 리스크를 한 곳에서 확인하고 관리하는 것을 목표로 한다.

현재 제품은 React, TypeScript, Vite, Tailwind CSS 기반의 프론트엔드 MVP다. 백엔드 초안은 추가되어 있으며 AI 테스트 케이스 초안 생성 API와 Test Case CRUD API가 프론트엔드와 연결되어 있다. 인증은 아직 없으며, Test Case, Test Run, Test Run Result, Defect는 API/DB 기반으로 동작하고 localStorage는 fallback / backup snapshot 또는 migration 용도로 남아 있다. QA Action과 일부 보조 흐름은 여전히 mock data와 localStorage 기반으로 주요 사용 흐름을 검증한다.

제품 정의:

> 오늘의 품질 리스크와 실행 액션을 정리하는 QA 운영 워크스페이스.

## 2. 해결하려는 문제

기존 테스트 관리 도구는 테스트 케이스, 실행 결과, 결함을 구조적으로 관리하는 데 강하지만 실제 QA 운영에서는 다음 문제가 남는다.

- 오늘 무엇을 먼저 확인하고 처리해야 하는지 한눈에 보이지 않는다.
- 실패한 테스트, 차단된 테스트, 재테스트 대상, 릴리즈 리스크가 서로 다른 화면과 도구에 흩어진다.
- 테스트 케이스 관리는 되지만 QA 액션 큐는 별도로 관리해야 한다.
- 개발자는 테스트 관리 도구를 별도 시스템으로 느끼고 협업 맥락을 놓치기 쉽다.
- 릴리즈를 막는 품질 리스크를 빠르게 확인하고 공유하기 어렵다.

## 3. 핵심 사용자

- QA 엔지니어: 테스트 케이스 작성, 실행 결과 기록, 결함 확인, 재테스트 관리, 릴리즈 리스크 점검을 수행한다.
- QA 리드/매니저: 프로젝트별 품질 현황, 미처리 액션, 담당자별 부하, 릴리즈 차단 리스크를 확인한다.
- 개발자: 실패/차단 테스트와 결함 맥락을 확인하고 수정 후 재테스트 상태를 추적한다.
- 제품/릴리즈 담당자: 릴리즈 전에 남은 품질 리스크와 차단 항목을 확인한다.

## 4. 제품 목표

- QA 운영자가 오늘 처리해야 할 액션을 빠르게 파악할 수 있게 한다.
- 테스트 케이스, 실행 결과, 결함, 릴리즈 리스크의 관계를 한 화면 흐름에서 이해할 수 있게 한다.
- QA와 개발자가 같은 품질 맥락을 공유하도록 한다.
- 백엔드 도입 전에도 localStorage 기반으로 실제 사용 흐름을 검증한다.
- 향후 API/DB 전환이 가능하도록 데이터 타입과 화면 구조를 명확히 유지한다.

## 5. 현재 구현된 기능

현재 완료된 기능만 이 섹션에 기록한다.

### 워크스페이스

- 워크스페이스 목록 조회 및 선택
- 워크스페이스 생성
- 워크스페이스 이름/설명 수정
- Slack 스타일 워크스페이스 네비게이션
- 워크스페이스 축약 라벨 표시

### 프로젝트

- 워크스페이스별 프로젝트 목록 조회
- 프로젝트 생성
- 프로젝트별 키, 상태, 테스트 케이스 수, 테스트 실행 수 표시
- 현재 프로젝트 선택 상태 관리

### 대시보드

- 프로젝트 기준 QA 현황 표시
- 테스트 케이스 수, 테스트 실행 수, 미해결 결함 수, 통과율 표시
- 실행 결과 차트 표시
- 최근 테스트 케이스/결함 활동 표시
- 테스트 실행 목록 요약 표시

### QA 운영 보드

- 미처리 QA 액션 수 표시
- 확인 필요 항목 표시
- 차단 항목 표시
- 릴리즈 리스크 표시
- 오늘의 액션 큐 표시
- 담당자별 액션 부하 표시
- 실패/차단 실행 결과 표시
- 재테스트 대기 항목 표시
- 릴리즈 차단 리스크 표시
- `작업 검토` 버튼을 통한 첫 번째 미처리 액션 원본 화면 이동

### 테스트 케이스

- 테스트 케이스 목록 조회
- 검색어, 상태, 우선순위 필터
- 테스트 케이스 상세 조회
- 테스트 케이스 생성
- 테스트 케이스 수정
- 테스트 케이스 목록의 행 클릭으로 Quick Edit 패널을 열어 빠르게 수정하고, 가운데 리사이저로 목록과 패널 폭을 조절
- 테스트 케이스 목록의 체크박스로 여러 케이스를 선택해 Bulk Edit 패널로 상태, 우선순위, 태그를 일괄 변경
- Test Cases 목록에서 체크박스 드래그로 여러 항목을 연속 선택
- 테스트 케이스 삭제
- 연결된 실행 결과 또는 이슈가 있는 테스트 케이스 삭제 차단
- 제목, 상태, 우선순위, 태그, 테스트 절차 유효성 검증
- 사전 조건, 테스트 절차, 기대 결과 관리
- 테스트 케이스 변경 사항은 백엔드 API 우선 저장, localStorage backup 유지
- Test Cases 목록에서 localStorage 백업 데이터를 DB로 동기화할 수 있다
- CSV 가져오기를 통한 테스트 케이스 일괄 등록
- CSV 영어/한국어 컬럼 매핑, 필수값 검증, 미리보기, 정상 행 선택 저장
- AI 테스트 케이스 초안 생성 화면
- 기능명과 상세 기능 설명 분리 입력
- 기능 설명, 화면 유형, 테스트 유형 기반 rule-based mock 초안 생성
- OpenAI API 기반 테스트 케이스 초안 생성 API
- AI 생성 API 실패 시 rule-based fallback
- 생성된 초안 선택 저장 및 기존 테스트 케이스 localStorage backup 반영

### 테스트 실행

- 테스트 실행 목록 조회
- 테스트 실행 생성
- 테스트 실행 생성 시 현재 프로젝트의 테스트 케이스 복수 선택
- 선택된 테스트 케이스 기반 `untested` Test Run Result 초안 자동 생성
- 테스트 케이스 제목/상태/우선순위 기준 검색 및 필터
- 생성 후 Test Run Detail 이동
- 실행별 결과 요약 표시
- 테스트 실행 상세 조회
- 테스트 실행 결과 추가
- Test Run Detail에서 테스트 케이스명 또는 행을 클릭하면 오른쪽 overlay runner drawer가 열린다.
- overlay runner drawer의 왼쪽 경계는 드래그로 크기 조절할 수 있다.
- 결과 상태는 목록에서는 Badge로만 표시하고 변경은 drawer 안에서만 수행한다.
- drawer에서 결과 상태를 변경할 수 있다.
- 실행자, 실행일, 메모 표시
- 실행 결과 변경 사항 localStorage 저장
- Test Run Detail의 편집 버튼은 별도 Test Run 편집 페이지로 이동한다.
- Test Run Detail의 실행 결과 목록 상단에 케이스 추가/삭제 버튼이 있다.
- Test Run Detail의 케이스 추가/삭제 drawer에서는 검색, 상태/우선순위 필터, 체크박스 드래그 다중 선택을 사용할 수 있다.
- Test Run Detail에서 여러 결과를 선택해 결과 상태를 일괄 변경할 수 있다.
- Test Run Detail의 overlay runner drawer는 resizable하며, failed/blocked Result에서만 `결함 생성` 보조 액션을 표시하고 passed/skipped/untested에는 숨기거나 비활성화한다.
- Test Run Detail의 결과 행에는 연결된 결함 수를 Badge로 표시한다.
- 결함 생성 시 Test Case, Test Run, Test Run Result가 함께 연결된다.
- 결과 상태 변경은 drawer 내부와 작은 bulk action bar에서 수행하고, 목록은 Badge 표시 중심으로 유지한다.
- drawer에서 결과 상태를 변경하면 다음 테스트 케이스로 자동 이동한다.
- 마지막 테스트 케이스에서 결과를 변경하면 완료 안내를 유지한다.
- drawer에서 메모를 수정하고 즉시 저장할 수 있다.
- Test Run과 Test Run Result는 API/DB 기반으로 동작하고 localStorage는 fallback / backup snapshot으로 유지한다.

### 결함(Defect)

> UI 화면명은 현재 코드에서 `이슈`로 표시될 수 있으나, 문서상의 도메인 용어는 `결함(Defect)`으로 통일한다.

- 결함 목록 조회
- 검색어, 상태 필터
- 결함 생성
- 결함 생성 및 수정 시 현재 프로젝트의 API-backed 테스트 케이스를 연결할 수 있다.
- 연결된 테스트 케이스는 상세 화면에서 클릭해 Test Case Detail로 이동할 수 있다.
- Defect 목록에는 연결된 테스트 케이스 수를 작은 Badge로 표시한다.
- 결함 상세 조회
- Defect 상세의 결함 수정 영역에서 제목, 설명, 상태, 심각도, 우선순위, 담당자, 릴리즈 차단 여부, 재테스트 상태, 연결 테스트 케이스를 수정할 수 있다.
- 상세 수정 저장 시 제목 필수 입력과 상태/심각도/우선순위/재테스트 상태의 허용값 검증을 수행한다.
- 상태, 심각도, 우선순위, 담당자, 생성일 표시
- 연결된 테스트 케이스 표시
- 결함 변경 사항 API 저장, localStorage backup snapshot 유지

### 검색

- 워크스페이스 통합 검색
- 프로젝트, 테스트 케이스, 테스트 실행, 결함, QA 액션 검색
- 생성/수정된 localStorage 기반 데이터 검색 반영

### 설정

- 설정 전용 페이지
- 사용자 프로필 수정: 이름, 이메일, 아바타 표시
- 워크스페이스 정보 수정: 이름, 설명
- 설정 변경 사항 localStorage 저장
- 상단바 아바타에 사용자 정보 반영

### 백엔드/API 초안

- `backend/` 폴더 기반 Node.js + Express + TypeScript 서버 구조
- PostgreSQL 기준 Prisma schema
- Docker Compose 기반 로컬 PostgreSQL 실행 설정
- Workspace, Project, TestCase, TestStep, TestRun, TestRunResult, Defect, QualityAction, ActivityEvent 모델 초안
- Workspaces, Projects, TestCases, TestRuns, TestRunResults, Defects, QualityActions, ActivityEvents, Search REST API 초안
- Zod 기반 요청 body validation
- Prisma seed script
- 백엔드 단독 실행 및 smoke test 문서
- AI 테스트 케이스 초안 생성 API는 프론트엔드 Generator 화면과 연결
- TestCase CRUD, Dashboard, Search 등 기존 저장 흐름은 아직 API로 전환하지 않음

### UI/UX

- Linear의 미니멀한 SaaS 톤
- ClickUp에 가까운 정보 구조
- Slack 스타일 워크스페이스 네비게이션
- 한국 SaaS/QA 업무툴 사용자를 고려한 한국어 UX 문구
- 상태 색상은 명확하게, 기본 화면은 neutral gray/white 기반으로 구성

## 6. 현재 구현되지 않은 기능

아래 항목은 아직 완료로 보지 않는다.

- 인증/로그인
- 권한/역할 관리
- 멤버 초대
- 프로젝트 수정/삭제
- 워크스페이스 삭제
- 테스트 실행 수정/삭제
- 테스트 실행 결과 수정/삭제
- 결함 삭제
- QA 액션 생성/수정/완료/보류
- QA 액션 localStorage 저장
- 코멘트/멘션/알림
- 활동 로그
- 첨부파일
- 요구사항 관리
- 릴리즈 엔티티 관리
- Jira/GitHub/Slack 연동
- 서버 동기화 및 충돌 처리
- 프론트엔드 TestCase CRUD API 연동
- localStorage에서 API/DB 기반 저장소로 전환
- DB migration 파일 확정
- `.xlsx` 직접 업로드
- AI 생성 이력 저장
- 계정별/워크스페이스별 AI 사용량 제한
- OpenAI API 기반 테스트 케이스 추천 고도화
- AI 기반 실패 결과 요약
- AI 기반 릴리즈 리스크 요약

## 7. 핵심 화면

### 워크스페이스 선택

경로: `/workspaces`

- 워크스페이스 목록을 표시한다.
- 워크스페이스를 선택하면 해당 워크스페이스로 진입한다.
- 새 워크스페이스를 생성할 수 있다.

### QA 운영 보드

경로:

- `/w/:workspaceId/command-center`
- `/w/:workspaceId/projects/:projectId/command-center`

역할:

- 오늘 처리해야 할 QA 액션과 품질 리스크를 확인한다.
- 실패/차단 테스트, 재테스트 대기, 릴리즈 리스크를 운영 큐 형태로 표시한다.

### 대시보드

경로:

- `/w/:workspaceId/dashboard`
- `/w/:workspaceId/projects/:projectId/dashboard`

역할:

- 전체 QA 지표와 흐름을 확인한다.
- 프로젝트 기준 테스트 케이스, 실행, 결함, 통과율을 확인한다.

### 프로젝트

경로: `/w/:workspaceId/projects`

역할:

- 워크스페이스 내 프로젝트 목록을 관리한다.
- 프로젝트별 테스트 자산 규모를 확인한다.

### 테스트 케이스

경로:

- `/w/:workspaceId/projects/:projectId/test-cases`
- `/w/:workspaceId/projects/:projectId/test-cases/generator`
- `/w/:workspaceId/projects/:projectId/test-cases/:caseId`

역할:

- 테스트 케이스를 생성, 수정, 삭제한다.
- 기능 설명과 화면 유형을 바탕으로 테스트 케이스 초안을 생성한다.
- 생성된 초안을 선택해 현재 프로젝트 테스트 케이스로 저장한다.
- 사전 조건, 테스트 절차, 기대 결과를 관리한다.

### 테스트 실행

경로:

- `/w/:workspaceId/projects/:projectId/test-runs`
- `/w/:workspaceId/projects/:projectId/test-runs/:runId`

역할:

- 테스트 실행 세션을 생성하고 결과를 추가한다.
- 실행 결과별 상태와 메모를 확인한다.

### 결함(Defect)

경로:

- `/w/:workspaceId/projects/:projectId/defects`
- `/w/:workspaceId/projects/:projectId/defects/:defectId`

역할:

- 실패한 실행 결과와 연결된 결함을 추적한다.
- 상세 화면에서 제목, 설명, 상태, 심각도, 우선순위, 담당자, 재테스트 상태, 릴리즈 차단 여부와 연결 Test Case를 관리한다.

### 검색

경로: `/w/:workspaceId/search`

역할:

- 워크스페이스 내 테스트 자산과 결함, QA 액션을 통합 검색한다.

### 설정

경로: `/w/:workspaceId/settings`

역할:

- 사용자 프로필을 수정한다.
- 워크스페이스 이름과 설명을 수정한다.
- 워크스페이스의 프로젝트 구성을 확인한다.

## 8. 데이터 저장 방식

현재 프론트엔드는 AI 테스트 케이스 초안 생성 API, Test Case CRUD API, Test Run / Test Run Result API, Defect API가 백엔드와 연결되어 있다. `backend/`에는 Node.js + Express + TypeScript + Prisma + PostgreSQL 기반 백엔드 초안이 추가되어 있으며, Test Case, Test Run, Test Run Result, Defect는 API를 source of truth로 사용하고 localStorage는 fallback / backup snapshot 또는 migration 용도로 유지한다. QA Action 등 일부 저장 흐름은 여전히 mock data와 localStorage 기반으로 동작한다.

### 현재 저장 계층

- `backend/`
  - PostgreSQL 기준 Prisma schema와 REST API 초안을 제공한다.
  - AI 테스트 케이스 초안 생성 API와 Test Case CRUD API가 프론트엔드와 연결되어 있다.
  - TestCase CRUD 저장 흐름의 source of truth는 API이며, localStorage는 fallback / migration backup으로 유지한다.
- `src/data/mockData.ts`
  - 초기 mock data를 제공한다.
  - QA 액션과 일부 보조 관계 데이터의 기준 데이터로 사용된다.
- `src/features/test-cases/store.ts`
  - 테스트 케이스 전용 API 우선 store.
  - 저장 key: `testops-mvp:test-cases:v1`
- `src/app/dataStore.ts`
  - 워크스페이스, 사용자, 프로젝트, 테스트 실행, 테스트 실행 결과, 결함을 관리한다.
  - Test Run / Test Run Result / Defect는 API 우선 저장, localStorage는 backup snapshot으로 유지한다.
  - Zustand persist 기반으로 localStorage에 저장한다.
  - 저장 key: `testops-data-store`
- `src/app/store.ts`
  - 현재 워크스페이스, 현재 프로젝트, 글로벌 검색어 등 UI 상태를 관리한다.
  - 저장 key: `test-management-mvp`

### 현재 한계

- 프론트엔드 서버 동기화가 없다.
- 사용자별 데이터 분리가 없다.
- localStorage 데이터 스키마 마이그레이션이 제한적이다.
- QA 액션은 아직 생성/수정/상태 변경이 가능한 API-first 저장 모델로 분리되지 않았다.

## 9. 기능 요구사항

### 워크스페이스

- 사용자는 워크스페이스 목록을 볼 수 있어야 한다.
- 사용자는 워크스페이스를 선택할 수 있어야 한다.
- 사용자는 워크스페이스를 생성할 수 있어야 한다.
- 사용자는 설정에서 워크스페이스 이름과 설명을 수정할 수 있어야 한다.

### 프로젝트

- 사용자는 워크스페이스 내 프로젝트 목록을 볼 수 있어야 한다.
- 사용자는 프로젝트를 생성할 수 있어야 한다.
- 사용자는 현재 프로젝트를 선택할 수 있어야 한다.
- 프로젝트별 테스트 케이스 수와 테스트 실행 수가 표시되어야 한다.

### QA 운영 보드

- 사용자는 미처리 QA 액션을 확인할 수 있어야 한다.
- 사용자는 실패/차단 테스트 결과를 확인할 수 있어야 한다.
- 사용자는 재테스트 대기 항목을 확인할 수 있어야 한다.
- 사용자는 릴리즈 차단 가능성이 있는 이슈를 확인할 수 있어야 한다.
- 사용자는 작업 검토 버튼으로 다음 액션 원본 화면으로 이동할 수 있어야 한다.

### 테스트 케이스

- 사용자는 테스트 케이스를 생성할 수 있어야 한다.
- 사용자는 테스트 케이스를 수정할 수 있어야 한다.
- 사용자는 테스트 케이스를 삭제할 수 있어야 한다.
- 사용자는 테스트 케이스 목록의 행 클릭으로 Quick Edit 패널을 열어 빠르게 수정할 수 있어야 하며, 가운데 리사이저로 목록과 패널 폭을 조절할 수 있어야 한다.
- 사용자는 여러 테스트 케이스를 선택해 상태, 우선순위, 태그를 일괄 변경할 수 있어야 한다.
- 연결된 실행 결과나 이슈가 있는 테스트 케이스는 삭제할 수 없어야 한다.
- 테스트 케이스에는 제목, 상태, 우선순위, 태그, 사전 조건, 테스트 절차, 기대 결과를 저장할 수 있어야 한다.
- 테스트 절차는 최소 1개 이상이어야 한다.
- 각 테스트 절차에는 수행 내용과 기대 결과가 있어야 한다.

### CSV 가져오기 기반 테스트 케이스 일괄 등록

이 섹션은 현재 구현된 CSV 가져오기 기능과 향후 확장 범위를 구분한다. 보안상 1차 버전은 `.xlsx` 직접 업로드를 지원하지 않으며, 사용자는 작성용 XLSX 템플릿에서 파일을 만든 뒤 CSV로 내보내기하여 업로드한다.

배경:

- 많은 QA/개발 조직은 테스트 케이스를 Excel 또는 CSV 파일로 관리한다.
- 기존 Excel 자산을 쉽게 가져올 수 있어야 신규 도구 전환 비용을 줄일 수 있다.
- 테스트 케이스를 하나씩 수동 입력하는 방식은 초기 도입과 대량 이관에 적합하지 않다.

목표:

- 사용자가 `.csv` 파일을 업로드해 여러 테스트 케이스를 한 번에 등록할 수 있게 한다.
- 업로드된 파일을 바로 저장하지 않고, 미리보기와 검증 결과를 확인한 뒤 정상 행만 선택해 가져오게 한다.
- 가져온 테스트 케이스는 기존 localStorage 기반 Test Case store에 저장하고 Test Cases 목록과 Search에 반영한다.
- 향후 백엔드 API/DB 전환 시에도 같은 파싱/검증/미리보기 흐름을 유지할 수 있게 설계한다.

구현 범위:

현재 구현된 범위:

- Test Cases 화면에 `CSV 가져오기` 버튼을 추가한다.
- 사용자는 `.csv` 파일만 선택해 업로드할 수 있다.
- papaparse 기반으로 CSV 파일을 파싱한다.
- 업로드된 파일의 컬럼을 읽고 TestCase 초안 배열로 변환한다.
- 영어 컬럼과 한국어 컬럼을 모두 지원한다.
- 업로드 전 미리보기 화면을 제공한다.
- `title/제목`, `priority/우선순위`, `status/상태`, `expectedResult/기대결과` 필수값을 검증한다.
- 지원하지 않는 priority/status 값과 테스트 절차 형식 오류를 검증한다.
- 오류가 있는 행은 미리보기에서 오류 메시지와 함께 표시한다.
- 정상 행만 선택해서 가져올 수 있다.
- 가져온 테스트 케이스는 현재 프로젝트 기준으로 기존 localStorage 기반 Test Case store에 저장한다.
- 저장 후 Test Cases 목록과 Search에서 가져온 테스트 케이스를 확인할 수 있다.
- 샘플 CSV 템플릿을 제공한다.
- 샘플 XLSX 템플릿은 작성용 예시 파일로 제공한다.
- README.md에 CSV 전용 지원 범위, 지원 컬럼, 검증 규칙, 업로드 절차를 문서화한다.

이번 Phase에서 구현하지 않을 범위:

- `.xlsx` 직접 업로드
- 백엔드 저장
- 사용자별 업로드 이력
- 대용량 파일 비동기 처리
- 중복 테스트 케이스 자동 병합
- AI 기반 컬럼 자동 매핑
- 권한/인증
- 실제 DB 저장

권장 CSV 컬럼:

- `title`
- `description`
- `preconditions`
- `priority`
- `status`
- `tags`
- `step1_action`
- `step1_expected`
- `step2_action`
- `step2_expected`
- `step3_action`
- `step3_expected`
- `expectedResult`

한국어 컬럼 지원 후보:

- `제목`
- `설명`
- `사전조건`
- `우선순위`
- `상태`
- `태그`
- `단계1_수행내용`
- `단계1_기대결과`
- `단계2_수행내용`
- `단계2_기대결과`
- `단계3_수행내용`
- `단계3_기대결과`
- `기대결과`

데이터 요구사항:

- `title` 또는 `제목`은 필수다.
- `priority` 또는 `우선순위`는 필수이며 기존 TestCase priority 값과 매핑되어야 한다.
- `status` 또는 `상태`는 필수이며 기존 TestCase status 값과 매핑되어야 한다.
- `expectedResult` 또는 `기대결과`는 필수다.
- 테스트 절차 컬럼은 action/expectedResult 쌍으로 입력되어야 한다.
- `tags`는 쉼표 또는 줄바꿈 기반 문자열을 배열로 변환한다.
- 테스트 절차 컬럼이 비어 있으면 `expectedResult`를 기준으로 기본 1단계 절차를 생성한다.
- 파일 행 번호와 변환된 초안 ID를 함께 관리해 미리보기 오류 위치를 표시한다.
- 기존 TestCase localStorage 저장 구조는 변경하지 않는다.

화면 요구사항:

- Test Cases 화면에서 업로드 진입점을 제공한다.
- 업로드 화면 또는 모달은 파일 선택 영역, 컬럼 매핑 상태, 검증 결과, 미리보기 목록을 포함한다.
- 미리보기 목록에는 정상/오류 상태, 제목, 우선순위, 상태, 태그, 단계 수가 표시되어야 한다.
- 오류 행은 어떤 필드가 문제인지 사용자가 확인할 수 있어야 한다.
- 사용자는 정상 행을 선택/해제할 수 있어야 한다.
- 가져오기 실행 전 선택된 정상 행 수를 표시해야 한다.
- 가져오기 완료 후 Test Cases 목록으로 돌아가거나 목록에서 추가된 항목을 확인할 수 있어야 한다.

완료 기준:

- 사용자가 CSV 파일을 업로드할 수 있다.
- 테스트 케이스 미리보기가 표시된다.
- 필수값 누락 행은 오류로 표시된다.
- 정상 행만 선택해서 가져올 수 있다.
- 가져온 테스트 케이스가 Test Cases 목록에 표시된다.
- 새로고침 후에도 localStorage에 유지된다.
- Search에서 가져온 테스트 케이스가 검색된다.
- 기존 Test Case CRUD, AI Generator, Test Run 생성 기능이 유지된다.
- `npm run build`와 `npm run lint`가 통과한다.
- README.md에 지원 파일 형식과 컬럼 규칙이 문서화된다.

테스트 시나리오:

- 영어 컬럼을 가진 `.csv` 파일을 업로드하고 정상 행을 가져온다.
- 한국어 컬럼을 가진 `.csv` 파일을 업로드하고 정상 행을 가져온다.
- `.xlsx` 파일은 업로드 지원 대상이 아님을 확인한다.
- `title`이 비어 있는 행이 오류로 표시되는지 확인한다.
- `priority`, `status`, `expectedResult`가 비어 있는 행이 오류로 표시되는지 확인한다.
- 잘못된 priority/status 값이 오류로 표시되는지 확인한다.
- 단계 action 또는 expectedResult가 누락된 행이 오류로 표시되는지 확인한다.
- 오류 행을 제외하고 정상 행만 선택 저장한다.
- 저장 후 Test Cases 목록과 상세 화면에서 가져온 데이터를 확인한다.
- 새로고침 후 localStorage에 가져온 테스트 케이스가 유지되는지 확인한다.
- Search에서 가져온 테스트 케이스 제목/태그가 검색되는지 확인한다.
- 기존 테스트 케이스 생성/수정/삭제, AI Generator, Test Run 생성 기능이 기존처럼 동작하는지 확인한다.

리스크:

- 조직마다 Excel 컬럼명과 테스트 케이스 양식이 달라 매핑 규칙이 복잡해질 수 있다.
- 대용량 파일을 브라우저에서 처리하면 렌더링 지연이 발생할 수 있다.
- 한국어 priority/status 값을 기존 enum으로 변환하는 규칙이 모호할 수 있다.
- 중복 테스트 케이스를 자동 병합하지 않으면 같은 케이스가 여러 번 등록될 수 있다.
- CSV 셀 안의 줄바꿈, 쉼표, 따옴표 처리에서 예외가 생길 수 있다.
- `.xlsx` 직접 업로드를 지원하지 않아 사용자가 XLSX 템플릿으로 작성한 뒤 CSV로 내보내는 사전 작업이 필요하다.

향후 백엔드 연동 시 고려사항:

- 프론트엔드 파싱 후 API로 저장하거나, 파일을 백엔드로 업로드해 서버에서 파싱하는 두 방식을 비교한다.
- API/DB 전환 시 정상 행 저장은 bulk create endpoint 또는 transaction으로 처리한다.
- 대용량 파일은 비동기 업로드 job과 업로드 이력 화면을 고려한다.
- 업로드 결과, 오류 행, 생성된 TestCase ID를 ActivityEvent 또는 별도 ImportHistory로 저장할 수 있다.
- 인증/권한 도입 후 프로젝트별 테스트 케이스 생성 권한을 확인해야 한다.

Future Scope:

- `.xlsx` 직접 업로드 지원은 보안 취약점과 파서 의존성 리스크를 검토한 뒤 별도 Phase에서 판단한다.
- 향후 `.xlsx`를 지원하더라도 파일 크기 제한, sheet 선택, 서버 측 검증, 악성 파일 방어 정책을 함께 정의한다.
- 작성용 XLSX 템플릿은 업로드 대상이 아니라 CSV 작성 보조용으로만 유지한다.

### 테스트 케이스 빠른 편집

이 섹션은 현재 구현된 Quick Edit 기능과 향후 확장 범위를 함께 정리한다. 현재 제품은 상세 페이지 수정 기능을 유지하면서, 테스트 케이스 목록에서 빠른 편집 패널을 통해 주요 필드를 수정할 수 있다.

배경:

- AI Generator와 CSV 가져오기로 테스트 케이스가 빠르게 늘어나면 상세 페이지를 하나씩 여는 수정 흐름이 느려진다.
- 기존 엑셀 기반 관리 방식처럼 목록에서 빠르게 훑고 바로 고치는 편집 경험이 필요하다.
- 상세 페이지 수정 기능은 유지하면서, 목록 중심의 빠른 편집 통로를 추가하는 것이 UX상 자연스럽다.

목표:

- Test Cases 목록에서 테스트 케이스 행을 클릭하면 빠른 편집 패널을 열 수 있게 하고, 가운데 리사이저로 폭을 조절할 수 있게 한다.
- 목록은 기본적으로 제목, 상태, 우선순위, 작성자를 보여주고 수정일은 표시하지 않는다.
- 단일 테스트 케이스를 목록에서 바로 수정할 수 있게 한다.
- AI로 생성한 케이스와 CSV로 가져온 케이스 모두 같은 편집 흐름으로 다룬다.
- 기존 상세 페이지 편집 기능은 그대로 유지한다.

현재 구현된 범위:

- Test Cases 목록에서 행 클릭 시 Quick Edit 패널을 연다.
- 가운데 리사이저로 목록과 편집 패널 폭을 조절한다.
- 목록은 기본적으로 제목, 상태, 우선순위, 작성자를 보여주고 수정일은 표시하지 않는다.
- Quick Edit 패널은 compact 밀도로 렌더링해 폰트와 입력 간격을 조금 더 촘촘하게 보여준다.
- 편집 패널 폭은 localStorage에 저장되어 새로고침 후에도 유지된다.
- 선택된 테스트 케이스 행은 시각적으로 강조해 현재 편집 중인 항목을 바로 알 수 있게 한다.
- 빠른 편집 패널에서 제목, 설명, 사전조건, 우선순위, 상태, 태그, 기대 결과, 테스트 단계 수정이 가능해야 한다.
- 저장 버튼 또는 즉시 반영 방식으로 localStorage 기반 Test Case store에 저장한다.
- 수정 후 목록, 상세, Search, Dashboard, Command Center에 반영된다.
- 변경되지 않은 내용이 있을 때 이탈 방지 안내를 고려한다.

### 테스트 케이스 Bulk Edit

이 섹션은 Test Cases 목록의 체크박스 선택 기반 일괄 수정 흐름을 정리한다. 현재 제품은 여러 테스트 케이스를 선택해 상태, 우선순위, 태그를 한 번에 바꿀 수 있으며, 태그는 유지/추가/제거/덮어쓰기 모드를 선택할 수 있다.

배경:

- AI Generator와 CSV 가져오기로 케이스 수가 늘어나면 하나씩 수정하는 비용이 커진다.
- 목록에서 여러 항목을 선택해 같은 속성을 한 번에 맞추는 흐름이 필요하다.
- Quick Edit는 한 항목의 세부 수정, Bulk Edit는 여러 항목의 공통 속성 정리에 역할을 나누는 것이 자연스럽다.

목표:

- Test Cases 목록에서 체크박스로 여러 케이스를 선택할 수 있게 한다.
- 선택된 케이스가 2개 이상이면 오른쪽에서 Bulk Edit 패널을 열 수 있게 한다.
- 상태, 우선순위, 태그를 여러 케이스에 동시에 적용할 수 있게 한다.
- 일괄 수정 후 목록과 상세, Search, Dashboard에 반영한다.

현재 구현된 범위:

- Test Cases 목록의 각 행에 선택 체크박스를 표시한다.
- 선택된 케이스 수를 상단 배지와 바에서 확인할 수 있다.
- 선택된 행은 시각적으로 강조한다.
- 2개 이상 선택되면 오른쪽 Bulk Edit 패널을 연다.
- Bulk Edit 패널에서 상태, 우선순위, 태그를 일괄 변경한다.
- 태그는 기존 태그 유지, 추가, 제거, 덮어쓰기 모드를 선택할 수 있다.
- 선택된 케이스에 대해 localStorage 기반 Test Case store를 한 번에 갱신한다.
- 일괄 적용 후 선택 상태를 초기화한다.

이번 Phase에서 구현하지 않은 범위:

- 백엔드 API 저장
- 협업 동시 편집
- 변경 이력
- 권한 관리
- AI 자동 수정
- 목록 Inline Edit
- 세부 필드의 차등 적용 규칙

완료 기준:

- Test Cases 목록에서 여러 케이스를 선택할 수 있다.
- 2개 이상 선택 시 Bulk Edit 패널이 열린다.
- 상태, 우선순위, 태그를 선택한 케이스들에 일괄 적용할 수 있다.
- 태그 처리 모드를 선택할 수 있다.
- 적용 후 목록과 상세 화면에 반영된다.
- 새로고침 후에도 localStorage에 유지된다.
- Quick Edit와 Bulk Edit가 서로 충돌하지 않는다.
- `npm run build`와 `npm run lint`가 통과한다.

테스트 시나리오:

- 테스트 케이스 2개 이상을 선택한다.
- Bulk Edit 패널이 열리는지 확인한다.
- 상태만 변경하고 일괄 적용한다.
- 목록의 배지와 상세 화면에서 변경 내용을 확인한다.
- 우선순위와 태그를 함께 변경한다.
- 선택 해제 후 Quick Edit가 다시 동작하는지 확인한다.
- 새로고침 후 변경 내용이 유지되는지 확인한다.

리스크:

- 선택 상태와 Quick Edit 상태가 동시에 존재하면 UX가 헷갈릴 수 있다.
- 태그 모드 선택을 잘못하면 의도와 다른 결과가 생길 수 있다.
- 목록 필터와 선택 상태가 엇갈리면 사용자가 현재 선택 범위를 놓칠 수 있다.
- Bulk Edit 패널이 너무 많은 필드를 담으면 Quick Edit과 역할이 겹칠 수 있다.

향후 확장 고려사항:

- 필드별 적용 여부를 토글할 수 있는 형태로 확장할 수 있다.
- 태그 추가/삭제/덮어쓰기 모드를 분리한다.
- Inline Edit는 빠른 확인용으로만 제한한다.

이번 Phase에서 구현하지 않은 범위:

- 백엔드 API 저장
- 협업 동시 편집
- 변경 이력
- 권한 관리
- AI 자동 수정
- 목록에서의 완전한 Inline Edit

완료 기준:

- Test Cases 목록에서 Quick Edit를 열 수 있다.
- Quick Edit에서 주요 필드를 수정할 수 있다.
- 저장 후 목록과 상세 화면에 수정 내용이 반영된다.
- 새로고침 후에도 수정 내용이 유지된다.
- AI 생성 케이스와 CSV 가져오기 케이스 모두 수정 가능하다.
- 기존 상세 페이지 수정 기능이 유지된다.
- `npm run build`와 `npm run lint`가 통과한다.

테스트 시나리오:

- AI 생성한 테스트 케이스를 목록에서 선택해 Quick Edit로 연다.
- 제목, 설명, 우선순위, 상태, 태그를 수정한다.
- 저장 후 목록과 상세 화면에서 변경 내용을 확인한다.
- CSV 가져오기로 만든 테스트 케이스를 Quick Edit로 연다.
- 테스트 단계와 기대 결과를 수정 후 반영 여부를 확인한다.
- 새로고침 후 수정 내용이 유지되는지 확인한다.
- 상세 페이지 편집 기능이 기존처럼 동작하는지 확인한다.

리스크:

- 목록에서 복수 필드를 바로 편집하면 저장 타이밍이 불명확해질 수 있다.
- 테스트 단계 편집 UI가 길어지면 빠른 편집의 장점이 약해질 수 있다.
- 이탈 방지와 자동 저장을 함께 넣으면 구현 복잡도가 높아질 수 있다.
- Bulk Edit와 Quick Edit 범위가 섞이면 UX가 복잡해질 수 있다.

향후 확장 고려사항:

- Inline Edit는 빠른 확인용으로만 제한한다.
- 변경 이력과 취소/되돌리기 기능을 추후 추가할 수 있다.

### AI 테스트 케이스 생성

이 섹션은 1차 AI 준비 기능과 향후 실제 AI 연동 범위를 구분한다.

목적:

- 테스트 케이스를 처음부터 작성하는 시간을 줄인다.
- 기능 설명, 화면 유형, 테스트 유형을 기반으로 테스트 케이스 초안을 빠르게 생성한다.
- QA 엔지니어가 빈 화면에서 시작하지 않고 검토/수정 가능한 초안에서 출발하게 한다.

1차 AI 기능 후보:

- 기능 설명 기반 테스트 케이스 초안 생성
- CRUD 테스트 자동 생성
- 화면 유형별 테스트 케이스 추천
- 예외/권한/경계값 케이스 추천

현재 구현된 1차 범위:

- AI Generator UI
- rule-based mock generator
- OpenAI API 기반 생성 API 호출
- OpenAI API 실패, 설정 누락, 네트워크 실패 시 rule-based fallback
- fallback 안내 메시지 표시
- 기능 설명 입력
- 기능명 입력
- 기능명은 테스트 케이스 제목 생성 기준으로 사용
- 기능 설명은 상세 요구사항으로 description, preconditions, steps, expectedResult 생성에 참고
- 화면 유형 선택: CRUD, 파일 업로드, 검색/필터, 로그인/권한, 대시보드, 알림, 일반 기능
- 테스트 유형 선택: 정상 케이스, 예외 케이스, 권한 케이스, 경계값 케이스
- 우선순위 기본값과 태그 입력
- 생성된 초안 목록 표시
- 초안별 선택/해제
- 선택한 초안을 현재 프로젝트의 테스트 케이스로 저장
- 기존 localStorage 저장 구조 재사용
- 저장된 케이스의 목록, 상세, 검색 반영

아직 구현하지 않을 범위:

- 계정별/워크스페이스별 실제 사용량 제한
- AI 생성 이력 저장

운영 고려사항:

- API Key는 프론트엔드에 노출하지 않는다.
- 백엔드에서 OpenAI API를 호출한다.
- Structured Output 형태로 테스트 케이스 JSON을 반환한다.

### OpenAI API 기반 테스트 케이스 생성

이 섹션은 실제 AI 생성 기능의 PRD다. 현재 구현된 AI Generator는 백엔드 AI 생성 API를 먼저 호출하고, OpenAI API 설정 누락/응답 실패/네트워크 실패 시 기존 rule-based generator로 fallback한다. TestCase 저장은 여전히 사용자가 초안을 검토하고 선택한 뒤 기존 localStorage 저장 흐름으로 처리한다.

목표:

- 기능 설명, 화면 유형, 테스트 유형을 기반으로 테스트 케이스 초안 작성 시간을 줄인다.
- 기능 설명 전체 문장을 제목에 반복하지 않고 짧은 기능명을 기준으로 자연스러운 제목을 생성한다.
- rule-based generator보다 더 다양한 정상/예외/권한/경계값 케이스를 제안한다.
- AI 생성 결과를 바로 저장하지 않고, 사용자가 검토하고 선택한 초안만 테스트 케이스로 저장한다.

동작 원칙:

- OpenAI API Key는 프론트엔드에 노출하지 않는다.
- 백엔드가 OpenAI API를 호출한다.
- 프론트엔드는 백엔드의 AI 생성 API만 호출한다.
- 프론트엔드는 OpenAI 모델명, API Key, provider 세부 정보를 알 필요가 없다.
- 응답은 테스트 케이스 초안 JSON 배열로 받는다.
- 생성된 초안은 임시 결과이며, 사용자가 선택 저장하기 전까지 TestCase로 저장하지 않는다.
- OpenAI API 호출 실패, rate limit, timeout, schema validation 실패, 네트워크 실패 시 기존 rule-based generator로 fallback한다.
- fallback이 발생하면 사용자가 AI 생성 실패와 fallback 사용 여부를 알 수 있도록 안내 메시지를 보여준다.
- 테스트 케이스 제목은 `featureName`을 기준으로 40자 이내를 목표로 작성한다.
- `featureDescription` 전체 문장을 제목이나 step action에 그대로 복사하지 않는다.

API endpoint 초안:

- `POST /api/projects/:projectId/ai/test-case-drafts`

요청 body 초안:

```json
{
  "featureName": "사용자 관리",
  "featureDescription": "관리자가 사용자를 생성, 수정, 비활성화할 수 있다.",
  "screenType": "crud",
  "testTypes": ["happy_path", "exception", "permission", "boundary"],
  "priority": "medium",
  "tags": ["user-management", "admin"],
  "maxDrafts": 6,
  "locale": "ko"
}
```

요청 필드:

- `featureName`: 테스트 케이스 제목 생성 기준이 되는 짧은 기능명. 필수.
- `featureDescription`: 사용자가 입력한 상세 요구사항 설명. 필수.
- `screenType`: 화면 유형. `crud`, `file_upload`, `search_filter`, `auth_permission`, `dashboard`, `notification`, `general` 중 하나.
- `testTypes`: 생성할 테스트 유형 배열. `happy_path`, `exception`, `permission`, `boundary` 중 하나 이상.
- `priority`: 생성 초안의 기본 우선순위. `low`, `medium`, `high`, `critical` 중 하나.
- `tags`: 생성 초안에 기본 적용할 태그 배열.
- `maxDrafts`: 생성할 최대 초안 수. 비용과 응답 시간을 제어하기 위해 상한을 둔다.
- `locale`: 응답 언어. 초기값은 `ko`.

응답 body 초안:

```json
{
  "data": {
    "drafts": [
      {
        "clientDraftId": "draft_01",
        "title": "관리자가 신규 사용자를 생성할 수 있다",
        "description": "필수 정보를 입력해 사용자를 생성하고 목록에 반영되는지 확인한다.",
        "preconditions": "관리자 권한 계정으로 로그인되어 있다.",
        "priority": "medium",
        "status": "draft",
        "tags": ["user-management", "admin"],
        "steps": [
          {
            "order": 1,
            "action": "사용자 관리 화면에서 새 사용자 버튼을 클릭한다.",
            "expectedResult": "사용자 생성 폼이 열린다."
          },
          {
            "order": 2,
            "action": "필수 정보를 입력하고 저장한다.",
            "expectedResult": "사용자가 생성되고 목록에 표시된다."
          }
        ],
        "source": "openai"
      }
    ],
    "usage": {
      "inputTokens": 1200,
      "outputTokens": 1800,
      "estimatedCost": null
    },
    "fallbackUsed": false,
    "message": null
  }
}
```

응답 필드:

- `drafts`: 사용자가 검토할 테스트 케이스 초안 배열.
- `clientDraftId`: 프론트엔드 선택/해제 상태를 위한 임시 ID.
- `title`, `description`, `preconditions`, `priority`, `status`, `tags`, `steps`: 기존 TestCase 저장 구조로 변환 가능한 필드.
- `source`: 생성 출처. OpenAI API 기반 생성은 `openai`로 표시한다.
- `usage`: 비용/사용량 표시와 운영 모니터링을 위한 선택 필드. 실제 가격 계산은 별도 정책 확정 전까지 nullable로 둔다.
- `fallbackUsed`: AI 생성 실패 후 rule-based fallback 결과를 사용했는지 여부.
- `message`: fallback 또는 부분 실패 안내 메시지. 정상 OpenAI 응답이면 `null`.

Structured Output 사용 계획:

- 백엔드는 OpenAI API 호출 시 테스트 케이스 초안 schema를 정의하고 Structured Output을 사용한다.
- schema는 기존 TestCase/TestStep 타입과 매핑 가능한 형태로 유지한다.
- Structured Output schema에는 `drafts`, `title`, `description`, `preconditions`, `priority`, `tags`, `steps`, `action`, `expectedResult`를 포함한다.
- Structured Output schema에 `featureName`은 저장하지 않는다.
- 생성 프롬프트에서는 `featureName`을 테스트 케이스 제목 생성 기준으로 사용한다.
- `featureDescription`은 상세 요구사항 context로만 사용하고 제목/수행 내용에 원문을 반복하지 않는다.
- 모델 응답은 백엔드에서 다시 Zod 또는 동등한 validation으로 검증한다.
- schema validation에 실패하면 OpenAI 응답은 폐기하고 기존 rule-based generator 결과로 fallback한다.
- Structured Output은 JSON Schema 준수를 목표로 사용한다. OpenAI 공식 문서 기준으로 Structured Outputs는 정의한 JSON Schema에 맞는 응답을 생성하도록 설계되어 있으며, JSON mode보다 schema adherence에 적합하다.
- OpenAI 응답에 refusal이 포함되거나 schema에 맞지 않는 경우, 사용자에게 fallback 안내를 표시하고 rule-based 초안을 제공한다.
- JSON mode만으로는 schema 일치가 보장되지 않으므로, 가능한 모델에서는 Structured Output을 우선 사용한다.

에러 처리:

- OpenAI API timeout: rule-based generator로 fallback하고 “AI 응답이 지연되어 기본 생성 방식으로 초안을 만들었습니다.”를 표시한다.
- rate limit 또는 사용량 제한: rule-based generator로 fallback하고 “AI 생성 요청이 일시적으로 제한되어 기본 생성 방식으로 초안을 만들었습니다.”를 표시한다.
- API Key 누락 또는 서버 설정 오류: rule-based generator로 fallback하고 “AI 생성 설정을 확인해야 합니다. 기본 생성 방식으로 초안을 만들었습니다.”를 표시한다.
- Structured Output validation 실패: rule-based generator로 fallback하고 “AI 응답 형식이 올바르지 않아 기본 생성 방식으로 초안을 만들었습니다.”를 표시한다.
- OpenAI refusal 또는 안전 정책상 응답 불가: rule-based generator로 fallback하고 “입력한 내용으로 AI 초안을 만들 수 없어 기본 생성 방식으로 초안을 만들었습니다.”를 표시한다.
- 네트워크 실패: rule-based generator로 fallback하고 “네트워크 문제로 AI 생성에 실패해 기본 생성 방식으로 초안을 만들었습니다.”를 표시한다.
- fallback도 실패하는 경우: 초안 목록을 비우고 “초안 생성에 실패했습니다. 기능 설명을 조정해 다시 시도하세요.”를 표시한다.

fallback 처리:

- fallback은 기존 rule-based generator를 재사용한다.
- fallback은 사용자가 입력한 `featureName`, `featureDescription`, `screenType`, `testTypes`, `priority`, `tags`를 동일하게 사용한다.
- fallback으로 생성된 초안의 `source`는 `rule_based_fallback`으로 표시한다.
- fallback 초안도 AI 초안과 동일하게 사용자가 검토하고 선택한 뒤에만 저장한다.
- fallback이 발생해도 저장 버튼을 막지 않는다.
- fallback 안내 메시지는 생성 결과 영역 상단에 표시한다.
- fallback이 발생한 요청은 향후 사용량/장애 분석을 위해 백엔드 로그 또는 ActivityEvent와 별도 AI usage log 후보에 기록할 수 있다. 단, 이번 범위에서는 저장 모델 구현을 필수로 보지 않는다.

보안 고려사항:

- OpenAI API Key는 서버 환경 변수로만 관리한다.
- API Key를 프론트엔드 번들, localStorage, sessionStorage, 클라이언트 로그에 남기지 않는다.
- 백엔드 로그에는 사용자 입력 전체, OpenAI 응답 원문, API Key를 그대로 기록하지 않는다.
- 요청 body 크기와 `maxDrafts` 상한을 둔다.
- 인증/권한 도입 전까지는 실제 운영 데이터 또는 민감 정보를 입력하지 않는 개발/검증 용도로 제한한다.
- 향후 인증 도입 후 workspace/project 권한을 확인한 뒤 AI 생성 API를 허용한다.
- 사용자 입력에 포함될 수 있는 개인정보, 토큰, 비밀번호, 내부 URL 등 민감 정보 처리 정책이 필요하다.

환경 변수 관리 방식:

- OpenAI API Key는 백엔드 환경 변수 `OPENAI_API_KEY`로만 관리한다.
- 사용할 모델은 백엔드 환경 변수 `OPENAI_TEST_CASE_MODEL`로 관리한다.
- 요청 timeout은 `OPENAI_TEST_CASE_TIMEOUT_MS`로 관리한다.
- 생성 초안 최대 개수 기본값은 `AI_TEST_CASE_MAX_DRAFTS`로 관리한다.
- 월간 또는 일간 사용량 제한 후보는 `AI_TEST_CASE_MONTHLY_LIMIT` 또는 `AI_TEST_CASE_DAILY_LIMIT`로 관리한다.
- 실제 `.env` 파일은 수정하지 않는다.
- API Key 예시는 향후 `.env.example`에 들어갈 예정이라고만 문서화한다.
- 프론트엔드 `.env`에는 OpenAI API Key를 추가하지 않는다.

비용/사용량/응답 실패 고려사항:

- `maxDrafts`, 입력 길이, 테스트 유형 수를 제한해 토큰 사용량을 통제한다.
- 백엔드에서 요청 횟수, 성공/실패, 대략적인 token usage를 기록할 수 있게 한다.
- 계정별/워크스페이스별 사용량 제한은 향후 인증/권한 이후 도입한다.
- 같은 입력 조건으로 반복 생성할 때 캐시 또는 생성 이력 재사용 가능성을 검토한다.
- OpenAI API 장애, 응답 실패, 네트워크 실패, timeout 시 프론트엔드는 기존 rule-based generator fallback을 사용할 수 있어야 한다.
- 응답 시간이 길어질 수 있으므로 loading 상태, timeout 메시지, 재시도 UX가 필요하다.
- 사용량 제한에 걸린 경우에도 사용자는 기본 생성 방식으로 계속 작업할 수 있어야 한다.
- 비용 계산은 OpenAI usage metadata를 우선 사용하되, 실제 과금액 표시는 가격 정책과 환율 변동을 고려해 별도 정책 확정 후 도입한다.

저장 방식:

- AI 생성 API는 TestCase를 직접 생성하지 않는다.
- 프론트엔드는 응답받은 초안을 화면에 표시한다.
- 사용자가 초안을 검토하고 선택한 뒤 기존 테스트 케이스 저장 API 또는 localStorage 저장 구조를 통해 저장한다.
- 저장 시점에는 기존 TestCase validation을 동일하게 적용한다.

완료 기준:

- 프론트엔드가 OpenAI API Key 없이 백엔드 AI 생성 API를 호출한다.
- 백엔드가 OpenAI API를 호출하고 Structured Output 기반 테스트 케이스 초안 JSON 배열을 반환한다.
- 생성 결과가 기존 Generator 결과 화면에 표시된다.
- 사용자가 선택한 초안만 테스트 케이스로 저장된다.
- 저장 전 생성 결과가 TestCase로 자동 저장되지 않는다.
- OpenAI API 실패, timeout, rate limit, schema validation 실패, 네트워크 실패 시 기존 rule-based generator로 fallback한다.
- fallback 발생 시 생성 결과 영역에 안내 메시지가 표시된다.
- API Key가 프론트엔드 코드와 브라우저 저장소에 노출되지 않는다.
- 비용/사용량 추적을 위한 최소 로그 또는 응답 metadata 설계가 준비된다.

테스트 시나리오:

- 기능명, 기능 설명, 화면 유형, 테스트 유형을 입력하고 AI 초안을 생성한다.
- 응답받은 초안이 제목, 설명, 사전 조건, 절차, 기대 결과를 포함한다.
- 초안을 선택 저장하면 기존 TestCase 목록과 상세 화면에서 확인된다.
- 생성만 하고 저장하지 않으면 TestCase 목록에 추가되지 않는다.
- OpenAI API Key가 없는 서버 환경에서 rule-based fallback 초안과 안내 메시지가 표시된다.
- OpenAI API timeout 상황에서 rule-based fallback 초안과 안내 메시지가 표시된다.
- 네트워크 실패 상황에서 rule-based fallback 초안과 안내 메시지가 표시된다.
- Structured Output schema와 맞지 않는 응답은 폐기되고 rule-based fallback 초안이 표시된다.
- `maxDrafts`를 초과하는 요청은 validation error로 차단된다.
- 긴 기능 설명 입력 시 서버가 요청 크기 제한 또는 validation error를 반환한다.
- fallback 초안도 사용자가 선택 저장하기 전까지 TestCase로 저장되지 않는다.

리스크:

- OpenAI API 비용이 사용량 증가에 따라 빠르게 커질 수 있다.
- 생성된 테스트 케이스가 실제 제품 요구사항과 다를 수 있어 사용자 검토가 필수다.
- Structured Output을 사용해도 도메인 품질과 정확성은 보장되지 않는다.
- 개인정보나 내부 기밀 정보가 기능 설명에 포함될 수 있다.
- 인증/권한 없이 운영 환경에 노출하면 워크스페이스별 사용량 통제가 어렵다.
- 모델 응답 지연이 Generator UX를 느리게 만들 수 있다.
- OpenAI API 장애 시 fallback이 동작하더라도 사용자가 AI 품질의 초안으로 오해할 수 있다.
- rule-based fallback 결과가 OpenAI 결과보다 단순해 품질 차이가 발생할 수 있다.
- fallback이 잦으면 비용/장애/사용량 제한 문제를 사용자가 늦게 인지할 수 있다.

이번 단계에서 구현하지 않을 범위:

- `.env` 수정
- API Key 발급/저장/회전 절차 구현
- 계정별/워크스페이스별 실제 사용량 제한 구현
- AI 생성 이력 DB 저장
- localStorage 저장 구조 변경

### 테스트 실행

- 사용자는 테스트 실행을 생성할 수 있어야 한다.
- 사용자는 테스트 실행 생성 시 현재 프로젝트의 테스트 케이스를 복수 선택할 수 있어야 한다.
- 선택된 테스트 케이스별 초기 TestRunResult가 `untested` 상태로 생성되어야 한다.
- 사용자는 테스트 실행 상세에서 실행 결과를 추가할 수 있어야 한다.
- 실행 결과는 통과, 실패, 차단, 미실행 상태를 가져야 한다.
- 실행 결과에는 실행자, 실행일, 메모를 저장할 수 있어야 한다.

### 테스트 실행 생성 시 테스트 케이스 선택

이 섹션은 구현된 기능의 현재 동작과 향후 확장 범위를 함께 정리한다. 현재 테스트 실행 생성 시 프로젝트의 테스트 케이스를 복수 선택할 수 있으며, 선택된 테스트 케이스별로 `untested` 상태의 TestRunResult 초안이 생성된다.

배경:

- 테스트 실행은 특정 프로젝트의 테스트 케이스 묶음을 기준으로 수행된다.
- 실행자가 Test Run Detail에서 검증 기준을 바로 확인하려면 Test Run과 Test Case의 연결이 생성 시점부터 명확해야 한다.
- Test Run Detail은 단순 결과표가 아니라 선택된 테스트 케이스의 사전조건, 절차, 기대 결과를 함께 확인하는 실행 화면이어야 한다.

문제 정의:

- 테스트 실행이 어떤 테스트 케이스들을 기준으로 만들어졌는지 생성 흐름에서 드러나지 않는다.
- Test Run Result는 테스트 실행 이후 개별 추가 중심이라 실행 대상 범위가 불명확해질 수 있다.
- Test Run Detail과 Test Case Detail의 연결성은 개선되었지만, Test Run 생성 단계의 연결 모델은 아직 부족하다.

목표:

- 테스트 실행 생성 시 현재 프로젝트의 테스트 케이스 중 실행할 항목을 선택할 수 있게 한다.
- 선택한 테스트 케이스를 기준으로 Test Run Result 초안을 자동 생성한다.
- 생성 직후 Test Run Detail로 이동해 선택된 테스트 케이스와 초기 실행 상태를 확인할 수 있게 한다.
- 기존 localStorage 기반 프론트엔드 저장 흐름을 유지하면서 향후 API/DB 전환이 가능한 구조로 설계한다.

구현 범위:

현재 구현된 범위:

- Test Runs 목록 페이지의 새 테스트 실행 생성 패널
- 테스트 실행명 입력
- 설명/메모 입력
- 실행 상태 선택
- 현재 프로젝트의 테스트 케이스 목록 표시
- 테스트 케이스 제목 검색
- 테스트 케이스 상태 필터
- 테스트 케이스 우선순위 필터
- 테스트 케이스 복수 선택
- 전체 선택/해제
- 선택된 테스트 케이스 수 표시
- 선택된 테스트 케이스 기준 TestRunResult 초안 자동 생성
- 초기 결과 상태는 `untested`로 설정
- Test Run 생성 후 Test Run Detail 페이지로 이동
- Test Run Detail에서 선택된 테스트 케이스와 실행 결과 연결 표시
- drawer 하단에 테스트 케이스 상세보기 보조 버튼 제공
- drawer에서 사전조건, 테스트 절차, 기대 결과, 메모를 확인할 수 있는 실행 패널

향후 확장 범위:

- 생성 화면을 별도 페이지 또는 전용 모달로 분리
- 테스트 케이스 선택 목록 pagination
- 테스트 실행 템플릿
- 선택된 케이스 정렬/그룹핑

제외 범위:

- 실제 사용자 권한/인증
- Test Run 결과 일괄 실행 자동화
- Defect 자동 생성
- OpenAI API 관련 변경
- 백엔드 API 연동 전환
- 실제 DB 저장 전환
- 테스트 실행 결과 일괄 편집
- 테스트 케이스 추천/자동 선택

사용자 시나리오:

1. 사용자는 프로젝트의 Test Runs 화면에서 새 테스트 실행 생성을 시작한다.
2. 사용자는 테스트 실행 이름, 상태, 시작일 등 기본 정보를 입력한다.
3. 사용자는 현재 프로젝트의 테스트 케이스 목록에서 실행할 케이스를 복수 선택한다.
4. 사용자는 선택한 테스트 케이스 수와 목록을 확인한다.
5. 사용자가 저장하면 TestRun이 생성된다.
6. 선택된 테스트 케이스마다 초기 TestRunResult가 생성된다.
7. 사용자는 생성된 Test Run Detail 페이지로 이동한다.
8. Test Run Detail에서 각 실행 결과와 연결된 테스트 케이스를 확인한다.
9. 사용자는 테스트 케이스명 또는 상세 보기 버튼으로 Test Case Detail에 이동할 수 있다.

기능 요구사항:

- Test Run 생성 시 현재 프로젝트의 테스트 케이스 목록을 볼 수 있어야 한다.
- 테스트 케이스를 복수 선택하고 선택된 케이스를 해제하거나 전체 선택/해제할 수 있어야 한다.
- 테스트 케이스 목록에는 제목, 상태, 우선순위, 태그가 표시되어야 한다.
- 테스트 케이스가 없는 프로젝트에서는 선택 영역에 빈 상태 안내를 표시해야 한다.
- Test Run 저장 시 선택된 테스트 케이스별 TestRunResult가 생성되어야 한다.
- TestRunResult의 초기 결과 상태는 `untested`로 저장한다.
- 생성된 TestRunResult는 `testRunId`와 `testCaseId`를 가져야 한다.
- Test Run 생성 후 사용자는 해당 Test Run Detail 페이지로 이동해야 한다.
- Test Run Detail에서는 선택된 테스트 케이스와 실행 결과가 연결되어 보여야 한다.
- Test Run Detail의 편집 버튼은 별도 Test Run 편집 페이지로 이동해야 하며, 해당 페이지에서 테스트 실행명, 설명/메모, 상태를 편집하고 삭제할 수 있어야 한다.
- Test Run Detail의 실행 결과 목록 상단에 케이스 추가/삭제 버튼을 제공한다.
- 케이스 추가/삭제 drawer에서는 검색, 상태/우선순위 필터, 체크박스 드래그 다중 선택을 사용할 수 있다.
- Test Run Detail에서 테스트 케이스명 또는 행을 클릭하면 오른쪽 overlay runner drawer가 열린다.
- overlay runner drawer는 resizable하며, failed/blocked Result에서만 `결함 생성` 보조 액션을 표시한다.
- Test Run Detail의 결과 행에는 연결된 결함 수를 Badge로 표시한다.
- Test Run Detail에서 여러 결과를 선택해 결과 상태를 일괄 변경할 수 있어야 한다.
- 결과 상태 변경은 drawer 내부와 작은 bulk action bar에서 수행하고, 목록은 Badge 표시 중심으로 유지해야 한다.
- drawer에서 결과 상태를 변경하면 다음 테스트 케이스로 자동 이동해야 한다.
- 마지막 테스트 케이스에서 결과를 변경하면 완료 안내를 유지해야 한다.
- drawer 하단에는 테스트 케이스 상세보기 보조 버튼이 있어야 한다.
- drawer에서 테스트 케이스 사전조건, 테스트 절차, 기대 결과, 메모를 확인할 수 있어야 한다.
- drawer에서 메모를 수정하고 즉시 저장할 수 있어야 한다.
- Test Run과 Test Run Result는 API/DB 기반으로 동작하고 localStorage는 fallback / backup snapshot으로 유지한다.
- localStorage 전용 테스트 케이스는 Test Run 생성 선택 대상에서 제외되고 `DB 동기화 필요`로 표시된다.
- 기존 Test Case CRUD, Search, Dashboard, Command Center, AI Generator 동작은 변경되지 않아야 한다.

데이터 요구사항:

- 기존 `TestRun` 데이터 구조를 최대한 유지한다.
- 기존 `TestRunResult` 데이터 구조를 최대한 유지한다.
- TestRun 생성 시 선택된 테스트 케이스 ID 목록을 기반으로 TestRunResult 배열을 생성한다.
- TestRun 생성 요청에는 DB에 저장된 테스트 케이스 ID만 포함되어야 하며, DB에 없는 `testCaseId`가 포함되면 서버는 `400`과 `missingTestCaseIds`로 명시적으로 응답한다.
- TestRunResult 초기값:
  - `id`: 신규 result ID
  - `testRunId`: 생성된 TestRun ID
  - `testCaseId`: 선택된 TestCase ID
  - `result`: `untested`
  - `executedBy`: 비워두거나 현재 사용자 기본값 사용
  - `executedAt`: 비워두거나 생성 시점 기록 여부를 구현 단계에서 결정
  - `triageStatus`: `none`
  - `defectIds`: 빈 배열
- 현재는 기존 localStorage 기반 프론트엔드 상태 저장 흐름을 유지한다.
- 백엔드 API는 아직 연결하지 않는다.
- 나중에 API/DB 전환 가능한 구조를 고려해 TestRun 생성과 TestRunResult 생성 로직은 한 곳에서 묶어 관리한다.

화면 요구사항:

- Test Runs 화면에서 새 Test Run 생성 진입점을 제공한다.
- 생성 화면 또는 모달에는 기본 정보 입력 영역과 테스트 케이스 선택 영역을 함께 표시한다.
- 테스트 케이스 선택 영역은 목록 스캔이 쉬운 표 또는 체크 리스트 형태로 제공한다.
- 선택된 테스트 케이스 수를 표시한다.
- 선택하지 않고 저장하려는 경우 안내 문구를 표시한다.
- Test Run 생성 화면에서는 DB에 저장된 테스트 케이스만 선택할 수 있고, localStorage 전용 케이스는 `DB 동기화 필요`로 표시한다.
- localStorage 전용 테스트 케이스는 로컬 케이스 동기화 기능으로 먼저 DB에 저장한 뒤 Test Run에 포함할 수 있다.
- 저장 완료 후 Test Run Detail로 이동한다.
- Test Run Detail은 실행 결과 테이블과 overlay runner drawer 구조를 유지한다.
- Test Run Detail의 편집 버튼은 별도 Test Run 편집 페이지로 이동해야 하며, 해당 페이지에서 테스트 실행명, 설명/메모, 상태를 편집하고 삭제할 수 있어야 한다.
- Test Run Detail의 실행 결과 목록 상단 오른쪽에 케이스 추가 버튼을 제공한다.
- 케이스 추가는 작은 drawer 또는 modal에서 현재 프로젝트의 추가 가능한 테스트 케이스를 선택하는 방식으로 동작한다.
- Test Run Detail에서 여러 결과를 선택하면 작은 bulk action bar가 나타나고 결과 상태를 일괄 변경할 수 있어야 한다.

- 완료 기준:

- Test Run 생성 시 현재 프로젝트의 테스트 케이스를 복수 선택할 수 있다.
- 선택한 테스트 케이스 수만큼 TestRunResult 초안이 생성된다.
- 생성된 TestRunResult의 초기 결과 상태가 `untested`다.
- Test Run 생성 후 해당 Test Run Detail로 이동한다.
- Test Run Detail에서 선택된 테스트 케이스와 실행 결과가 연결되어 보인다.
- Test Run Detail의 케이스 추가/삭제 버튼으로 현재 프로젝트의 테스트 케이스를 추가하거나 현재 실행의 케이스를 제거할 수 있다.
- Test Run Detail에서 테스트 케이스명 또는 행을 클릭하면 오른쪽 overlay runner drawer가 열린다.
- Test Run Detail에서 여러 결과를 선택해 상태를 일괄 변경할 수 있다.
- bulk 일괄 변경은 테이블 레이아웃을 크게 밀어내지 않는 작은 액션 바로 제공된다.
- drawer에서 결과 상태를 변경하면 다음 테스트 케이스로 자동 이동한다.
- 마지막 테스트 케이스에서는 완료 안내를 표시한다.
- drawer 하단의 테스트 케이스 상세보기 보조 버튼으로 Test Case Detail 페이지로 이동한다.
- drawer에서 사전조건, 테스트 절차, 기대 결과, 메모를 확인할 수 있고 메모를 즉시 저장할 수 있다.
- 기존 Test Case CRUD, Search, Dashboard, Command Center, AI Generator 동작이 유지된다.
- 새로고침 후 API/DB 기반 TestRun/TestRunResult 데이터가 유지된다.

테스트 시나리오:

- 테스트 케이스가 있는 프로젝트에서 Test Run 생성을 시작한다.
- 테스트 케이스를 1개 선택하고 저장하면 TestRunResult 1개가 생성된다.
- 테스트 케이스를 여러 개 선택하고 저장하면 선택 수만큼 TestRunResult가 생성된다.
- localStorage 전용 테스트 케이스는 Test Run 생성 선택 대상에서 제외되고 `DB 동기화 필요`로 표시된다.
- 생성 후 Test Run Detail로 이동한다.
- Test Run Detail에 선택된 테스트 케이스들이 `untested` 상태로 표시된다.
- Test Run Detail에서 케이스 추가 버튼으로 누락된 테스트 케이스를 추가할 수 있다.
- Test Run Detail에서 케이스 삭제 버튼으로 현재 실행에 포함된 테스트 케이스를 제거할 수 있다.
- Test Run Detail에서 여러 결과를 선택하면 작은 bulk action bar가 표시된다.
- bulk action bar에서 결과 상태를 일괄 변경할 수 있다.
- drawer에서 결과 상태를 변경하면 다음 테스트 케이스로 자동 이동한다.
- 마지막 테스트 케이스에서는 완료 안내를 표시한다.
- drawer 하단의 테스트 케이스 상세보기 보조 버튼으로 Test Case Detail 페이지로 이동한다.
- drawer에서 사전조건, 테스트 절차, 기대 결과, 메모를 확인할 수 있다.
- Test Run Detail에서 추가 가능한 테스트 케이스가 없으면 안내 문구를 표시한다.
- 테스트 케이스를 선택하지 않고 저장하려 하면 안내 문구가 표시된다.
- 테스트 케이스가 없는 프로젝트에서는 빈 상태 안내가 표시된다.
- 기존 Test Case 생성/수정/삭제, Search, Dashboard, Command Center, AI Generator가 기존처럼 동작한다.
- Test Run Detail에서 추가/삭제된 케이스는 실행 결과 목록과 요약 카드에 즉시 반영된다.

리스크:

- TestRun 생성과 TestRunResult 생성이 분리되면 일부만 저장되는 불일치가 생길 수 있다.
- 기존 localStorage store에서 여러 엔티티를 동시에 저장할 때 상태 업데이트 순서에 주의해야 한다.
- 실행 대상 테스트 케이스가 많은 경우 생성 모달이 복잡해질 수 있다.
- 테스트 케이스 삭제 이후 기존 TestRunResult의 연결이 끊어질 수 있다.

향후 백엔드 연동 시 고려사항:

- API 전환 시 TestRun 생성과 TestRunResult 일괄 생성을 하나의 transaction으로 처리한다.
- 백엔드 endpoint 후보는 `POST /api/projects/:projectId/test-runs`이며 요청 body에 `testCaseIds`를 포함한다.
- 응답은 생성된 TestRun과 TestRunResult 목록을 함께 반환한다.
- TestCase 삭제 시 연결된 TestRunResult 처리 정책을 정의해야 한다.
- 인증/권한 도입 후 프로젝트 접근 권한과 테스트 케이스 실행 권한을 확인해야 한다.
- 대량 테스트 케이스 선택 시 pagination 또는 서버 필터링을 고려한다.

### 결함(Defect)

- 사용자는 결함을 생성할 수 있어야 한다.
- 사용자는 결함 생성/수정 시 현재 프로젝트의 기존 Test Case를 연결할 수 있어야 한다.
- 사용자는 결함 상세에서 제목, 설명, 상태, 심각도, 우선순위, 담당자, 재테스트 상태, 릴리즈 차단 여부를 업데이트할 수 있어야 한다.
- 사용자는 결함 상세 수정 시 연결 Test Case를 추가하거나 해제할 수 있어야 한다.
- 결함에는 상태, 심각도, 우선순위, 담당자, 생성일이 표시되어야 한다.

### 검색

- 사용자는 워크스페이스 내 프로젝트, 테스트 케이스, 테스트 실행, 결함, QA 액션을 검색할 수 있어야 한다.
- localStorage에 생성/수정된 데이터가 검색 결과에 반영되어야 한다.

### 설정

- 사용자는 프로필 이름, 이메일, 아바타 표시 텍스트를 수정할 수 있어야 한다.
- 사용자는 워크스페이스 이름과 설명을 수정할 수 있어야 한다.

### 백엔드/API/DB 전환

이 섹션은 백엔드와 DB 도입 범위를 추적한다. 현재 제품의 프론트엔드는 React + TypeScript + Vite 기반 MVP이며, mock data와 localStorage로 주요 흐름을 검증한다. `backend/`에는 Node.js + Express + TypeScript 백엔드, PostgreSQL DB, Prisma ORM 기반 API 초안이 추가되었다. 다음 목표는 백엔드 단독 검증 후 프론트엔드 API adapter를 도입해 localStorage 기반 데이터를 단계적으로 API/DB 기반 저장소로 전환하는 것이다. Test Case CRUD는 이미 API 우선으로 전환되었고, localStorage는 fallback / migration backup으로 유지한다.

백엔드 도입 목적:

- 브라우저 localStorage에 흩어진 데이터를 서버 DB에 저장한다.
- 워크스페이스/프로젝트 단위 QA 데이터를 여러 사용자와 환경에서 일관되게 조회할 수 있는 기반을 만든다.
- 테스트 케이스, 테스트 절차, 테스트 실행, 실행 결과, 결함, QA 액션의 관계를 DB 모델로 안정적으로 관리한다.
- Dashboard, Command Center, Search가 브라우저별 상태가 아니라 서버 데이터 기준으로 동작할 수 있게 한다.
- 향후 실제 OpenAI API 연동 시 API Key, 요청 검증, 사용량 제한, 생성 이력 저장을 프론트엔드 밖에서 처리할 수 있는 기반을 만든다.

Node.js + TypeScript 백엔드를 선택하는 이유:

- 프론트엔드가 이미 React + TypeScript + Vite 기반이므로 백엔드도 TypeScript로 작성해 언어와 개발 경험을 일관되게 유지한다.
- API request/response 타입을 프론트엔드 도메인 타입과 맞추기 쉽다.
- 프론트엔드와 백엔드 사이에 공유 가능한 타입, schema, validation 전략을 도입하기 쉽다.
- React/Vite 프로젝트와 npm 기반 스크립트, lint, build, test 흐름을 통일할 수 있다.
- Express는 REST API를 빠르게 구성하기 쉽고, 현재 MVP의 API 전환 범위에 충분하다.

PostgreSQL을 DB로 선택하는 이유:

- 협업 SaaS와 운영 도구에서 널리 쓰이는 범용 RDBMS다.
- 워크스페이스, 프로젝트, 테스트 케이스, 실행 결과, 이슈처럼 관계가 많은 데이터를 안정적으로 표현할 수 있다.
- 트랜잭션, 외래 키, 인덱스, 정렬, 필터링, 검색 확장에 적합하다.
- JSON/JSONB 필드를 활용해 태그, 메타데이터, 향후 AI 생성 결과 같은 확장 데이터를 다룰 수 있다.
- 개발 이후 운영 환경으로 전환할 때 SQLite보다 확장성과 운영 사례가 풍부하다.

Prisma ORM을 사용하는 이유:

- TypeScript 친화적인 ORM으로 모델 타입과 query 타입을 자동 생성할 수 있다.
- Prisma schema를 기준으로 DB 모델과 migration을 명확히 관리할 수 있다.
- PostgreSQL 관계 모델, enum, JSON 필드, relation query를 TypeScript 코드에서 다루기 쉽다.
- 프론트엔드 타입과 API 응답 타입을 정렬하기 쉬워 localStorage store에서 API adapter로 전환할 때 비용을 줄인다.
- seed data와 migration 흐름을 표준화하기 쉽다.

저장해야 할 엔티티:

- Workspace
  - 워크스페이스 이름, slug, 설명, 생성일, 수정일을 저장한다.
- Project
  - 워크스페이스 하위 프로젝트, key, 이름, 설명, 상태, 생성일, 수정일을 저장한다.
- TestCase
  - 프로젝트 하위 테스트 케이스, 제목, 설명, 사전 조건, 우선순위, 상태, 태그, 작성자, 수정일을 저장한다.
- TestStep
  - 테스트 케이스 하위 절차, 순서, 수행 내용, 기대 결과를 저장한다.
- TestRun
  - 테스트 실행 세션, 이름, 상태, 시작일, 완료일, 생성자를 저장한다.
- TestRunResult
  - 테스트 실행별 케이스 결과, 결과 상태, 실행자, 실행일, 메모, triage 상태, 차단 사유, 연결 결함을 저장한다.
- Defect
  - 결함 제목, 설명, 상태, 심각도, 우선순위, 담당자, 릴리즈 차단 여부, 재테스트 상태, 연결 테스트 케이스를 저장한다.
- QualityAction
  - QA 운영 액션, 유형, 제목, 설명, 상태, 우선순위, 담당자, 원본 타입/ID, 기한, 생성일을 저장한다.
- ActivityEvent
  - 워크스페이스/프로젝트 내 주요 생성, 수정, 삭제, 상태 변경 이벤트를 저장한다.

API 엔드포인트 초안:

- `GET /api/workspaces`
- `POST /api/workspaces`
- `GET /api/workspaces/:workspaceId`
- `PATCH /api/workspaces/:workspaceId`
- `GET /api/workspaces/:workspaceId/projects`
- `POST /api/workspaces/:workspaceId/projects`
- `GET /api/projects/:projectId`
- `PATCH /api/projects/:projectId`
- `DELETE /api/projects/:projectId`
- `GET /api/projects/:projectId/test-cases`
- `POST /api/projects/:projectId/test-cases`
- `GET /api/test-cases/:testCaseId`
- `PATCH /api/test-cases/:testCaseId`
- `DELETE /api/test-cases/:testCaseId`
- `GET /api/projects/:projectId/test-runs`
- `POST /api/projects/:projectId/test-runs`
- `GET /api/test-runs/:testRunId`
- `PATCH /api/test-runs/:testRunId`
- `DELETE /api/test-runs/:testRunId`
- `POST /api/test-runs/:testRunId/results`
- `PATCH /api/test-run-results/:resultId`
- `DELETE /api/test-run-results/:resultId`
- `GET /api/projects/:projectId/defects`
- `POST /api/projects/:projectId/defects`
- `GET /api/defects/:defectId`
- `PATCH /api/defects/:defectId`
- `DELETE /api/defects/:defectId`
- `GET /api/projects/:projectId/quality-actions`
- `POST /api/projects/:projectId/quality-actions`
- `PATCH /api/quality-actions/:actionId`
- `GET /api/projects/:projectId/activity-events`
- `GET /api/workspaces/:workspaceId/search?q=:query`

localStorage 기반 구조에서 API/DB 기반 구조로 전환하는 단계:

1. Node.js + Express + TypeScript 백엔드 프로젝트 구조를 추가한다.
2. PostgreSQL 연결과 Prisma schema/migration 환경을 구성한다.
3. Workspace, Project, TestCase, TestStep 모델과 API를 먼저 구현한다.
4. 기존 mock data를 Prisma seed data로 이관한다.
5. 백엔드 단독 CRUD smoke test를 통과시킨다.
6. 프론트엔드에 API client와 adapter 계층을 추가한다.
7. Test Case CRUD를 localStorage store에서 API adapter 기반으로 전환한다.
8. TestRun, TestRunResult, Defect, QualityAction, ActivityEvent API를 순차적으로 연결한다.
9. Dashboard, Command Center, Search가 API 데이터 기준으로 동작하도록 전환한다.
10. 전환 완료 후 localStorage write path는 제거하고, 필요하면 migration/fallback 읽기만 유지한다.

이번 Phase에서 구현할 범위:

- Node.js + Express + TypeScript 백엔드 기본 구조: 완료
- Docker Compose 기반 PostgreSQL 로컬 실행 설정: 완료
- Prisma schema: 완료
- Workspace, Project, TestCase, TestStep, TestRun, TestRunResult, Defect, QualityAction, ActivityEvent 모델 초안: 완료
- 주요 엔티티의 REST API 초안: 완료
- seed data 생성: 완료
- 백엔드 단독 typecheck/build 검증: 진행 필요
- Prisma migration 파일 생성: 진행 필요
- 프론트엔드 API adapter 전환 준비: 진행 필요

이번 Phase에서 구현하지 않을 범위:

- 인증/권한
- 실제 OpenAI API 연동
- 배포 설정
- 멤버 초대/역할 관리
- 실시간 협업
- 첨부파일 저장
- AI 생성 이력 저장
- 계정별 사용량 제한

완료 기준:

- 백엔드 서버가 로컬에서 실행된다.
- PostgreSQL DB와 Prisma Client 연결이 동작한다.
- Prisma migration으로 주요 엔티티 테이블을 생성할 수 있다.
- seed data로 기본 Workspace, Project, TestCase, TestStep 데이터를 생성할 수 있다.
- Workspace, Project, TestCase, TestStep의 목록/상세/생성/수정/삭제 API가 동작한다.
- TestRun, TestRunResult, Defect, QualityAction, ActivityEvent의 최소 목록/생성 API가 동작한다.
- API 응답 구조가 기존 프론트엔드 TypeScript 도메인 타입과 매핑 가능하다.
- 인증/권한, 실제 OpenAI API, 배포 설정이 제외 범위임이 문서에 유지된다.

테스트 시나리오:

- seed 실행 후 워크스페이스 목록을 조회한다.
- 특정 워크스페이스의 프로젝트 목록을 조회한다.
- 특정 프로젝트에 테스트 케이스를 생성한다.
- 테스트 케이스 생성 시 테스트 절차가 함께 저장된다.
- 테스트 케이스를 수정하면 제목, 우선순위, 태그, 절차 순서가 유지된다.
- 테스트 케이스를 삭제하면 목록에서 제외된다.
- 테스트 실행을 생성하고 실행 결과를 추가한다.
- 이슈를 생성하고 테스트 케이스와 연결한다.
- QA 액션을 생성하고 프로젝트 기준 목록에서 조회한다.
- ActivityEvent가 주요 생성/수정 이벤트를 기록한다.
- 워크스페이스 검색 API가 프로젝트, 테스트 케이스, 이슈를 반환한다.

리스크:

- localStorage와 API/DB 저장소가 병행되는 동안 데이터 출처가 혼동될 수 있다.
- 기존 프론트엔드 타입과 Prisma/API 응답 타입이 어긋나면 adapter 비용이 커진다.
- TestCase와 TestStep의 중첩 생성/수정에서 트랜잭션 처리가 필요하다.
- PostgreSQL 로컬 개발 환경 구성이 SQLite보다 복잡하다.
- 인증/권한이 없는 상태에서 API가 실제 운영 가능한 협업 기능처럼 오해될 수 있다.
- ActivityEvent를 너무 넓게 설계하면 CRUD 구현보다 이벤트 기록 구현이 더 커질 수 있다.
- 실제 OpenAI API 연동을 이번 Phase에 섞으면 API Key 관리와 사용량 제한 범위가 커질 수 있다.

## 10. 비기능 요구사항

- UI는 Linear의 미니멀한 SaaS 톤을 유지해야 한다.
- 정보 구조는 QA 업무자가 빠르게 스캔할 수 있어야 한다.
- 워크스페이스 네비게이션은 Slack처럼 빠르게 전환 가능한 구조를 유지해야 한다.
- 버튼/메뉴/상태/대시보드 문구는 짧고 명확해야 한다.
- 한국 QA/개발/업무툴 사용자가 자연스럽게 이해할 수 있는 표현을 사용해야 한다.
- 상태 색상은 명확해야 하지만, 전체 화면은 과도한 색 사용을 피해야 한다.
- 주요 기능 변경 후 `npm run lint`와 `npm run build`를 통과해야 한다.
- localStorage 파싱 실패나 데이터 손상 시 앱이 치명적으로 중단되지 않도록 해야 한다.
- 향후 API 전환을 고려해 데이터 접근 로직을 화면에 과도하게 결합하지 않아야 한다.

## 11. 차별화 전략

qTest, Xray, Zephyr는 테스트 케이스 관리, 테스트 실행, 결함 추적, 요구사항 추적성에 강하다. 이 제품은 같은 기본 영역을 다루되 중심을 `QA 운영`에 둔다.

차별화 방향:

- 테스트 케이스 저장소보다 오늘의 QA 액션을 먼저 보여준다.
- QA 운영 보드에서 실패, 차단, 재테스트, 릴리즈 리스크를 한 번에 확인한다.
- Dashboard는 지표 확인, QA 운영 보드는 행동 결정으로 역할을 분리한다.
- 개발자와 QA가 같은 화면에서 다음 액션을 이해할 수 있게 한다.
- Slack/ClickUp처럼 빠르게 훑고 바로 행동하는 워크스페이스 경험을 제공한다.
- AI 기반 테스트 케이스 작성 시간 단축을 핵심 차별화 축으로 둔다.
- 기능 설명, 화면 유형, 테스트 유형만으로 검토 가능한 테스트 케이스 초안을 빠르게 만들 수 있게 한다.

## 12. Roadmap

### Phase 1: 프론트엔드 MVP

Status: Completed

- 워크스페이스 선택
- 프로젝트 목록
- 대시보드
- QA 운영 보드
- 테스트 케이스 목록/상세
- 테스트 실행 목록/상세
- 결함 목록/상세
- 통합 검색
- mock data 기반 관계 표현

### Phase 2: localStorage 기반 사용 흐름 검증

Status: Partially Completed

완료:

- 테스트 케이스 생성/수정/삭제
- 테스트 실행 생성
- 테스트 실행 생성 시 테스트 케이스 선택
- 선택된 테스트 케이스 기반 Test Run Result 초안 자동 생성
- 테스트 실행 결과 추가
- 결함 생성
- 결함 상태 업데이트
- 워크스페이스 생성/수정
- 프로젝트 생성
- 사용자 프로필 수정
- localStorage 기반 상태 유지

TODO:

- 프로젝트 수정/삭제
- 테스트 실행 수정/삭제
- 테스트 실행 결과 수정/삭제
- 결함 삭제
- QA 액션 생성/수정/상태 변경
- `.xlsx` 직접 업로드
- 필터 프리셋 저장
- localStorage 스키마 버전 관리 강화

### Phase 3: CSV 가져오기 기반 테스트 케이스 이관

Status: Completed

- Test Cases 화면에 CSV 가져오기 진입점 추가
- `.csv` 파일 업로드 지원
- 보안상 `.xlsx` 직접 업로드 제외
- papaparse 기반 CSV 파싱
- 영어/한국어 컬럼 매핑
- 업로드 파일 파싱
- 테스트 케이스 초안 변환
- 필수값과 priority/status 값 검증
- 오류 행 표시
- 업로드 전 미리보기
- 정상 행 선택/해제
- 정상 행 localStorage Test Case store 저장
- 저장 후 Test Cases 목록과 Search 반영
- 샘플 CSV 템플릿 제공
- README.md에 지원 컬럼과 업로드 절차 문서화
- `.xlsx` 직접 업로드, 백엔드 저장, 업로드 이력, 대용량 비동기 처리, 중복 자동 병합, AI 기반 컬럼 자동 매핑은 제외

### Phase 4: AI Generator 기반 작성 보조

Status: Completed

- AI Generator UI 추가
- 기능 설명, 화면 유형, 테스트 유형 입력 폼 제공
- rule-based mock generator로 테스트 케이스 초안 생성
- CRUD 테스트 초안 자동 생성
- 화면 유형별 테스트 케이스 추천
- 예외/권한/경계값 케이스 추천
- 생성된 초안 목록 표시 및 초안별 선택/해제
- 생성된 초안을 기존 테스트 케이스 localStorage 저장 구조로 저장
- 실제 OpenAI API 연동, 백엔드 API, API Key 관리, 계정별 사용량 제한, AI 생성 이력 저장은 제외

### Phase 5: 테스트 케이스 빠른 편집

Status: Completed

- Test Cases 목록의 행 클릭으로 Quick Edit 패널 열기
- 가운데 리사이저로 목록과 패널 폭 조절
- 목록은 기본적으로 제목, 상태, 우선순위, 작성자를 표시
- Quick Edit 패널 compact 밀도 적용
- 편집 패널 폭 localStorage 저장
- 선택된 테스트 케이스 행 강조 표시
- 단일 테스트 케이스 빠른 수정
- 제목, 설명, 사전조건, 우선순위, 상태, 태그, 기대 결과, 테스트 단계 수정
- 저장 버튼 방식으로 localStorage 저장
- 수정 후 목록, 상세, Search, Dashboard, Command Center 반영
- AI 생성 케이스와 CSV 가져오기 케이스 모두 편집
- 상세 페이지 수정 기능 유지
- 공용 TestCaseForm 및 저장 유틸 재사용
- 목록 Inline Edit, 변경 이력, 협업 동시 편집은 제외

### Phase 6: 백엔드 전환

Status: Partially Completed

완료:

- Node.js + Express + TypeScript 백엔드 도입
- Docker Compose 기반 PostgreSQL 로컬 실행 설정
- Prisma ORM 도입
- Prisma schema 기반 DB 모델 설계
- 워크스페이스/프로젝트 API
- 테스트 케이스 API
- 테스트 절차 API
- 테스트 실행 API
- 테스트 실행 결과 API
- 결함 API
- QA 액션 API
- ActivityEvent API
- Search API 초안
- Prisma seed script

TODO:

- PostgreSQL DB migration 실행 및 migration 파일 확정
- 백엔드 단독 typecheck/build 검증
- 백엔드 단독 CRUD smoke test
- 인증/권한은 이번 단계 제외
- 실제 OpenAI API 연동은 이번 단계 제외
- 배포 설정은 이번 단계 제외

### Phase 6-1: 프론트엔드 Test Case API 전환

Status: Partially Completed

완료:

- 프론트엔드 API client 계층 추가
- `VITE_API_BASE_URL` 환경변수 기반 API base URL 사용
- 개발 환경 CORS 설정으로 `http://localhost:5173`과 `http://127.0.0.1:5173` 허용
- Test Case 목록 조회 API 연동
- Test Case 생성 API 연동
- Test Case 수정 API 연동
- Test Case 삭제 API 연동
- loading / error 상태 처리
- API 실패 시 localStorage fallback / backup 정책 적용
- AppLayout에서 현재 워크스페이스의 Test Case 데이터를 API로 hydrate
- Test Cases 목록/상세/생성/수정/삭제가 API 우선으로 동작
- Search / Dashboard / Command Center가 동일한 TestCase store를 통해 최신 TestCase 데이터를 반영
- README에 프론트엔드와 백엔드를 함께 실행하는 방법이 문서화된다
- 개발 환경에서 프론트엔드 origin이 백엔드 CORS 허용 목록에 포함된다

이번 Phase에서 구현하지 않을 범위:

- 인증/권한
- 전체 도메인 API 전환
- OpenAI API 변경
- Test Run / Test Result / Defect API 전환
- 배포 환경 설정

전환 우선순위:

1. Test Case 목록 조회
2. Test Case 생성
3. Test Case 수정
4. Test Case 삭제
5. Search / Dashboard 반영
6. 이후 Test Plan을 포함한 남은 도메인으로 확장

완료 기준:

- Test Case CRUD가 백엔드 API를 통해 동작한다.
- API 응답 실패/로딩 상태가 화면에서 자연스럽게 처리된다.
- fallback 또는 임시 백업 정책은 PRD에 명시된 기준에 따라 동작한다.
- Search / Dashboard / Command Center가 API 기반 Test Case 변경을 반영한다.
- README에 프론트엔드와 백엔드를 함께 실행하는 방법이 문서화된다.
- 개발 환경에서 프론트엔드 origin이 백엔드 CORS 허용 목록에 포함된다.
- Test Cases 목록에서 localStorage 백업 데이터를 DB로 동기화할 수 있다.

리스크:

- 전환 초기에 localStorage와 API 데이터의 기준이 어긋날 수 있다.
- fallback 정책이 불명확하면 사용자는 저장 방식이 바뀐 사실을 체감하기 어렵다.
- Test Case CRUD부터 전환할 때 목록/상세/검색의 데이터 동기화 범위를 명확히 하지 않으면 회귀가 생길 수 있다.

### Phase 6-2: 프론트엔드 Test Run / Test Run Result API 전환

Status: DONE

목표:

- Test Run 목록/상세/생성/수정/삭제를 백엔드 API와 PostgreSQL DB 기준으로 전환한다.
- Test Run 생성 시 선택된 Test Case 기준으로 TestRunResult를 함께 생성한다.
- Test Run Detail에서 결과 상태 변경, 일괄 상태 변경, 케이스 추가/삭제, runner drawer 편집 흐름을 API 기반으로 유지한다.
- API 실패 시 localStorage fallback은 임시 백업 용도로만 유지하고, 쓰기 실패를 조용히 숨기지 않는다.

이번 Phase에서 구현할 범위:

- 프론트엔드 Test Run API client 추가
- TestRun / TestRunResult DTO mapper 추가
- TestRun store를 API 기반으로 전환
- Test Run 목록 조회 / 상세 조회 / 생성 / 수정 / 삭제 API 연결
- Test Run 생성 시 TestRunResult 생성 API 연결
- Test Run Detail의 결과 상태 변경 API 연결
- Test Run Result 일괄 상태 변경 API 연결
- Test Run Detail의 케이스 추가/삭제 API 연결
- runner drawer에서 상태 변경 / 메모 수정 / 상세 이동 흐름 유지
- localStorage fallback / migration backup 정책 유지
- README.md에 실행/검증 방법 추가

이번 Phase에서 제외할 범위:

- 인증/권한
- Defect API 전환
- Test Plan API 전환 전체
- OpenAI API 변경
- 배포 환경 설정
- 실시간 협업

전환 우선순위:

1. Test Run 목록 조회
2. Test Run 상세 조회
3. Test Run 생성
4. Test Run 수정
5. Test Run 삭제
6. Test Run 생성 시 Result 초안 생성
7. Test Run Detail에서 Result 상태 변경
8. Test Run Result 일괄 상태 변경
9. 기존 Test Run에 Test Case 추가/삭제
10. Test Plan API 전환 및 Test Run 연결은 후속 Phase로 이동

완료 기준:

- Test Run 목록이 백엔드 API에서 로드된다.
- Test Run 생성 시 DB에 저장된다.
- 선택된 Test Case 기준으로 TestRunResult가 DB에 저장된다.
- Test Run Detail에서 상태 변경 시 DB에 반영된다.
- Test Run Result 일괄 변경 시 DB에 반영된다.
- 기존 Test Run에 Test Case 추가/삭제 시 DB에 반영된다.
- 새로고침 후에도 Test Run과 Result 상태가 유지된다.
- 후속 Test Plan 연계가 추가되어도 현재 Test Run 흐름이 깨지지 않는다.
- fallback 또는 임시 백업 정책이 명확히 안내된다.
- npm run build와 npm run lint가 통과한다.

리스크:

- TestRun 생성과 TestRunResult 생성이 분리되면 일부만 저장되는 불일치가 생길 수 있다.
- 기존 localStorage store에서 여러 엔티티를 동시에 저장할 때 상태 업데이트 순서에 주의해야 한다.
- 실행 대상 테스트 케이스가 많은 경우 생성 모달과 케이스 추가/삭제 drawer가 복잡해질 수 있다.
- 후속 Test Plan 연계 정책이 불명확하면 기존 요약 화면이 흔들릴 수 있다.
- localStorage와 API/DB 저장소가 병행되는 동안 데이터 출처가 혼동될 수 있다.

### Phase 6-3: 프론트엔드 Defect API 전환 및 실패/차단 결과 결함 생성

Status: DONE

목표:

- Defect 목록/상세/생성/수정/삭제를 백엔드 API와 PostgreSQL DB 기준으로 전환한다.
- Test Run Detail에서 실패/차단 Result를 기준으로 Defect를 생성할 수 있게 한다.
- 생성된 Defect가 Test Case, Test Run, Test Run Result와 연결되도록 한다.
- Command Center와 Dashboard가 Defect 데이터를 API 기준으로 반영한다.
- API 실패 시 localStorage fallback은 임시 백업 용도로만 유지하고, 쓰기 실패를 조용히 숨기지 않는다.

이번 Phase에서 구현할 범위:

- Defect API client 추가
- Defect DTO mapper 추가
- Defect store를 API 기반으로 전환
- Defects 목록/상세/생성/수정/삭제 API 연결
- Test Run Detail에서 실패/차단 Result에 `결함 생성` 버튼 추가
- 결함 생성 시 Test Case, Test Run, Test Run Result 연결
- 생성된 Defect의 defectIds / 연결 관계를 Result와 화면에 반영
- README.md에 실행/검증 방법 추가

이번 Phase에서 제외할 범위:

- 첨부파일 업로드
- 자동 스크린샷
- 외부 이슈트래커 연동
- Jira 연동
- 실시간 알림
- 권한/인증
- AI 결함 요약

저장 정책:

- API를 source of truth로 사용한다.
- 읽기 실패 시 localStorage fallback은 임시 허용한다.
- 쓰기 실패 시 조용히 성공처럼 보이지 않게 처리한다.
- 실패 시 사용자에게 명확한 에러 메시지를 표시한다.

전환 우선순위:

1. Defect 목록 조회
2. Defect 상세 조회
3. Defect 생성
4. Defect 수정
5. Defect 상태 변경
6. Defect 삭제
7. Defect와 Test Case 연결
8. Defect와 Test Run 연결
9. Defect와 Test Run Result 연결
10. 실패/차단 Result에서 Defect 생성
11. 생성된 Defect를 Command Center와 Dashboard에 반영

완료 기준:

- Defect 목록이 API에서 로드된다.
- Defect 생성/수정/삭제가 DB에 반영된다.
- 실패/차단 Test Run Result에서 Defect를 생성할 수 있다.
- 생성된 Defect가 Test Case, Test Run, Test Run Result와 연결된다.
- 새로고침 후에도 Defect 연결이 유지된다.
- Command Center와 Dashboard가 Defect 데이터를 정상 반영한다.
- npm run build와 npm run lint가 통과한다.

리스크:

- Defect와 Result 연결이 누락되면 후속 조치 맥락이 끊길 수 있다.
- localStorage와 DB가 병행되는 동안 Defect 출처가 혼동될 수 있다.
- Test Run Detail에서 결함 생성 버튼이 실패/차단 결과에만 보여야 하므로 조건 렌더링이 중요하다.
- Command Center/Dashboard 집계가 기존 mock/localStorage와 섞이면 품질 리스크 지표가 흔들릴 수 있다.

### Phase 6-4: Test Plan API 전환

Status: TODO

목표:

- Test Plan 목록/상세/생성/수정/삭제를 API/DB 기준으로 전환한다.
- 릴리즈/스프린트 테스트 계획과 Test Run 연결을 다룰 수 있게 한다.
- Test Plan 관련 요약 화면이 있다면 Test Run 요약과 연결 관계를 유지할 수 있게 한다.

이번 Phase에서 구현할 범위:

- Test Plan API client 추가
- Test Plan DTO mapper 추가
- Test Plan store API-first 전환
- Test Plan 목록/상세/생성/수정/삭제 API 연결
- Test Run 연결 및 요약 반영

이번 Phase에서 제외할 범위:

- Defect/QA Action/기타 도메인 추가 전환
- OpenAI API 변경
- 배포 환경 설정

### Phase 7: 협업 기능

Status: TODO

- 댓글
- 멘션
- 알림
- 활동 로그
- 담당자 변경 이력
- 실패 결과 원인 분류 기록
- Jira/GitHub/Slack 링크

### Phase 8: AI 지원 고도화

Status: TODO

- 실제 OpenAI API 기반 테스트 케이스 생성
- 백엔드 AI 생성 API: `POST /api/projects/:projectId/ai/test-case-drafts`
- OpenAI API Key 서버 환경 변수 관리
- Structured Output 기반 테스트 케이스 초안 JSON 반환
- AI 응답 validation, timeout, rate limit, 네트워크 실패 처리
- 실패 시 기존 rule-based generator fallback 및 안내 메시지 표시
- AI 생성 초안 사용자 검토 후 선택 저장
- 비용/사용량 추적 기반 마련
- 요구사항 기반 테스트 케이스 초안 생성
- AI 기반 테스트 케이스 추천 고도화
- 실패 결과 요약
- 결함 설명 초안 생성
- 릴리즈 리스크 요약
- 중복 테스트 케이스 탐지

## 13. 완료 기준

기능은 아래 조건을 만족해야 완료로 본다.

- 사용자 화면에서 기능 진입 버튼이 실제 동작한다.
- 생성/수정/삭제 또는 상태 변경 결과가 해당 목록/상세/관련 지표에 반영된다.
- 새로고침 후에도 localStorage 저장 대상 데이터가 유지된다.
- 기존 주요 화면이 깨지지 않는다.
- 사용자에게 보이는 문구가 한국 QA/개발 업무툴 기준으로 자연스럽다.
- `npm run lint`가 통과한다.
- `npm run build`가 통과한다.
- 구현 완료 여부가 이 PRD의 현재 구현/미구현 섹션에 반영되어 있다.

## 14. PRD 운영 규칙

이 문서는 앞으로 프로젝트의 단일 PRD 기준 문서다.

운영 규칙:

- 기능을 수정하거나 추가하기 전에 반드시 `docs/prd.md`를 먼저 업데이트한다.
- 새 기능은 PRD의 기능 요구사항 또는 Roadmap에 먼저 기록한다.
- 이미 구현된 기능은 `현재 구현된 기능` 섹션에만 완료로 표시한다.
- 아직 구현되지 않은 기능은 `현재 구현되지 않은 기능` 또는 Roadmap의 TODO로 분리한다.
- 구현 중 범위가 바뀌면 코드 변경 전에 PRD 범위를 먼저 수정한다.
- 사용자에게 보이는 용어를 바꿀 때는 PRD의 용어와 화면 설명도 함께 갱신한다.
- README나 별도 계획 문서와 내용이 충돌하면 `docs/prd.md`를 우선 기준으로 삼는다.
- 릴리즈 또는 주요 작업 종료 시 PRD의 완료 상태와 Roadmap을 최신 상태로 정리한다.
