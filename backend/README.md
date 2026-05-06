# TestOps Backend

Node.js, Express, TypeScript, Prisma, PostgreSQL 기반 TestOps Workspace 백엔드입니다.

현재 백엔드는 프론트엔드와 아직 연결되어 있지 않습니다. 기존 React/Vite 앱의 localStorage 흐름은 그대로 유지됩니다.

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

- 프론트엔드 API 연결
- 인증/권한
- 실제 OpenAI API 연동
- 배포 설정
- 기존 localStorage write path 제거
