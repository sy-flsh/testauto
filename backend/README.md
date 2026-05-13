# TestOps Backend

Node.js, Express, TypeScript, Prisma, PostgreSQL 기반 TestOps Workspace 백엔드입니다.

현재 백엔드는 AI 테스트 케이스 초안 생성 API, Test Case CRUD API, Test Run / Test Run Result API, Defect API가 프론트엔드와 연결되어 있습니다. 기존 React/Vite 앱의 테스트 케이스 저장 흐름은 localStorage fallback / backup으로 유지합니다.

## 구성

- Runtime: Node.js + Express
- Language: TypeScript
- DB: PostgreSQL
- ORM: Prisma
- Validation: Zod

## 환경 변수

`.env.example`을 기준으로 `.env`를 생성합니다. `.env`는 커밋하지 않습니다.

```bash
cp .env.example .env
```

개발 중 프론트엔드가 Vite dev server(`http://localhost:5173` 또는 `http://127.0.0.1:5173`)로 실행되면
`CORS_ORIGIN` 또는 `FRONTEND_ORIGIN`에 해당 origin을 넣어 둡니다. 기본 예시는 `.env.example`을 따릅니다.

OpenAI API 기반 테스트 케이스 초안 생성을 사용하려면 백엔드 `.env`에 `OPENAI_API_KEY`를 설정합니다. 키가 없거나 API 호출이 실패하면 프론트엔드는 기존 rule-based 생성 방식으로 fallback합니다.

## PostgreSQL 실행

```bash
docker compose up -d
```

기본 연결 문자열:

```text
postgresql://testops:testops@localhost:5432/testops_dev?schema=public
```

## 설치 및 실행

```bash
npm install
npm run prisma:generate
npm run prisma:migrate
npm run db:seed
npm run dev
```

서버 기본 주소:

```text
http://localhost:4000/api
```

## 검증 명령

```bash
npm run typecheck
npm run build
```

## API smoke test

```bash
curl http://localhost:4000/api/health
curl http://localhost:4000/api/workspaces
curl http://localhost:4000/api/workspaces/w-qa/projects
curl http://localhost:4000/api/projects/p-web/test-cases
curl "http://localhost:4000/api/workspaces/w-qa/search?q=로그인"
```

Test Run API 예시:

```bash
curl http://localhost:4000/api/projects/p-web/test-runs
curl http://localhost:4000/api/test-runs/tr-501
curl -X POST http://localhost:4000/api/projects/p-web/test-runs \
  -H "Content-Type: application/json" \
  -d '{
    "name": "5월 회귀 테스트",
    "description": "릴리즈 후보 회귀 실행",
    "status": "planned",
    "testCaseIds": ["tc-101", "tc-102"]
  }'
curl -X PATCH http://localhost:4000/api/test-run-results/rr-1 \
  -H "Content-Type: application/json" \
  -d '{
    "status": "passed",
    "note": "정상 동작 확인"
  }'
curl -X PATCH http://localhost:4000/api/test-run-results/bulk \
  -H "Content-Type: application/json" \
  -d '{
    "resultIds": ["rr-1", "rr-2"],
    "status": "failed"
  }'
```

Defect API 예시:

```bash
curl http://localhost:4000/api/projects/p-web/defects
curl http://localhost:4000/api/defects/df-1
curl -X POST http://localhost:4000/api/projects/p-web/defects \
  -H "Content-Type: application/json" \
  -d '{
    "title": "로그인 성공 후 대시보드가 표시되지 않음",
    "description": "실패/차단 결과 기반 결함 예시",
    "status": "open",
    "severity": "medium",
    "priority": "high",
    "testCaseIds": ["tc-101"],
    "runResultIds": ["rr-1"],
    "releaseBlocking": false,
    "retestStatus": "not_ready"
  }'
```

AI 테스트 케이스 초안 생성 예시:

```bash
curl -X POST http://localhost:4000/api/projects/p-web/ai/test-case-drafts \
  -H "Content-Type: application/json" \
  -d '{
    "featureName": "사용자 관리",
    "featureDescription": "관리자가 사용자를 생성하고 권한을 지정한다.",
    "screenType": "crud",
    "testTypes": ["happy_path"],
    "priority": "medium",
    "tags": ["admin", "user"],
    "maxDrafts": 3,
    "locale": "ko"
  }'
```

테스트 케이스 생성 예시:

```bash
curl -X POST http://localhost:4000/api/projects/p-web/test-cases \
  -H "Content-Type: application/json" \
  -d '{
    "title": "비밀번호 찾기 메일 발송",
    "description": "가입된 이메일로 비밀번호 재설정 메일이 발송되는지 확인한다.",
    "priority": "high",
    "status": "ready",
    "tags": ["auth", "password"],
    "steps": [
      {
        "order": 1,
        "action": "비밀번호 찾기 화면에서 가입된 이메일을 입력한다.",
        "expectedResult": "이메일 입력값이 정상적으로 표시된다."
      },
      {
        "order": 2,
        "action": "전송 버튼을 클릭한다.",
        "expectedResult": "메일 발송 완료 안내가 표시된다."
      }
    ]
  }'
```

## 현재 제외 범위

- 테스트 케이스 CRUD API 전환
- 인증/권한
- 배포 설정
- 기존 localStorage write path 제거
