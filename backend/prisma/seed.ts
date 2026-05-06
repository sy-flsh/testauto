import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.workspace.upsert({
    where: { id: "w-qa" },
    update: {
      name: "QA Platform",
      slug: "qa-platform",
      description: "QA 운영과 테스트 자산을 관리하는 기본 워크스페이스"
    },
    create: {
      id: "w-qa",
      name: "QA Platform",
      slug: "qa-platform",
      description: "QA 운영과 테스트 자산을 관리하는 기본 워크스페이스"
    }
  });

  await prisma.project.upsert({
    where: {
      workspaceId_key: {
        workspaceId: "w-qa",
        key: "WEB"
      }
    },
    update: {
      name: "Web App",
      description: "고객용 웹 애플리케이션 QA 프로젝트",
      status: "active"
    },
    create: {
      id: "p-web",
      workspaceId: "w-qa",
      key: "WEB",
      name: "Web App",
      description: "고객용 웹 애플리케이션 QA 프로젝트",
      status: "active"
    }
  });

  await prisma.testCase.upsert({
    where: { id: "tc-login-001" },
    update: {
      title: "로그인 성공 시 대시보드로 이동한다",
      description: "유효한 계정으로 로그인하면 대시보드에 진입할 수 있는지 확인한다.",
      preconditions: "활성 사용자 계정이 존재한다.",
      priority: "high",
      status: "ready",
      tags: ["login", "smoke"],
      author: "QA",
      steps: {
        deleteMany: {},
        create: [
          {
            order: 1,
            action: "로그인 화면에서 이메일과 비밀번호를 입력한다.",
            expectedResult: "입력값이 오류 없이 표시된다."
          },
          {
            order: 2,
            action: "로그인 버튼을 클릭한다.",
            expectedResult: "대시보드 화면으로 이동한다."
          }
        ]
      }
    },
    create: {
      id: "tc-login-001",
      workspaceId: "w-qa",
      projectId: "p-web",
      title: "로그인 성공 시 대시보드로 이동한다",
      description: "유효한 계정으로 로그인하면 대시보드에 진입할 수 있는지 확인한다.",
      preconditions: "활성 사용자 계정이 존재한다.",
      priority: "high",
      status: "ready",
      tags: ["login", "smoke"],
      author: "QA",
      steps: {
        create: [
          {
            order: 1,
            action: "로그인 화면에서 이메일과 비밀번호를 입력한다.",
            expectedResult: "입력값이 오류 없이 표시된다."
          },
          {
            order: 2,
            action: "로그인 버튼을 클릭한다.",
            expectedResult: "대시보드 화면으로 이동한다."
          }
        ]
      }
    }
  });

  await prisma.testRun.upsert({
    where: { id: "tr-smoke-001" },
    update: {
      name: "5월 웹 스모크 테스트",
      status: "in_progress",
      createdBy: "QA"
    },
    create: {
      id: "tr-smoke-001",
      workspaceId: "w-qa",
      projectId: "p-web",
      name: "5월 웹 스모크 테스트",
      status: "in_progress",
      createdBy: "QA"
    }
  });

  await prisma.testRunResult.upsert({
    where: {
      testRunId_testCaseId: {
        testRunId: "tr-smoke-001",
        testCaseId: "tc-login-001"
      }
    },
    update: {
      status: "passed",
      executedBy: "QA",
      note: "정상 통과"
    },
    create: {
      id: "trr-login-001",
      testRunId: "tr-smoke-001",
      testCaseId: "tc-login-001",
      status: "passed",
      executedBy: "QA",
      note: "정상 통과"
    }
  });

  await prisma.defect.upsert({
    where: { id: "df-upload-001" },
    update: {
      title: "대용량 파일 업로드 시 진행률이 멈춘다",
      description: "50MB 이상 파일 업로드 중 진행률 표시가 갱신되지 않는다.",
      status: "open",
      severity: "high",
      priority: "high",
      assignee: "Frontend",
      releaseBlocking: true,
      retestStatus: "not_ready",
      testCases: {
        set: [{ id: "tc-login-001" }]
      }
    },
    create: {
      id: "df-upload-001",
      workspaceId: "w-qa",
      projectId: "p-web",
      title: "대용량 파일 업로드 시 진행률이 멈춘다",
      description: "50MB 이상 파일 업로드 중 진행률 표시가 갱신되지 않는다.",
      status: "open",
      severity: "high",
      priority: "high",
      assignee: "Frontend",
      releaseBlocking: true,
      retestStatus: "not_ready",
      testCases: {
        connect: [{ id: "tc-login-001" }]
      }
    }
  });

  await prisma.qualityAction.upsert({
    where: { id: "qa-action-001" },
    update: {
      type: "triage",
      title: "업로드 진행률 이슈 원인 확인",
      status: "open",
      priority: "high",
      sourceType: "Defect",
      sourceId: "df-upload-001"
    },
    create: {
      id: "qa-action-001",
      workspaceId: "w-qa",
      projectId: "p-web",
      type: "triage",
      title: "업로드 진행률 이슈 원인 확인",
      status: "open",
      priority: "high",
      sourceType: "Defect",
      sourceId: "df-upload-001"
    }
  });

  await prisma.activityEvent.createMany({
    data: [
      {
        id: "ae-seed-test-case-001",
        workspaceId: "w-qa",
        projectId: "p-web",
        type: "created",
        entityType: "TestCase",
        entityId: "tc-login-001",
        message: "seed 데이터로 테스트 케이스가 생성되었습니다."
      },
      {
        id: "ae-seed-defect-001",
        workspaceId: "w-qa",
        projectId: "p-web",
        type: "created",
        entityType: "Defect",
        entityId: "df-upload-001",
        message: "seed 데이터로 이슈가 생성되었습니다."
      }
    ],
    skipDuplicates: true
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
