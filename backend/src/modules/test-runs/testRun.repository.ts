import { prisma } from "../../db/prisma";

const includeResults = {
  results: {
    include: {
      testCase: true
    },
    orderBy: { createdAt: "asc" as const }
  }
};

export const testRunRepository = {
  listByProject(projectId: string) {
    return prisma.testRun.findMany({
      where: { projectId },
      include: includeResults,
      orderBy: { updatedAt: "desc" }
    });
  },

  findById(id: string) {
    return prisma.testRun.findUniqueOrThrow({
      where: { id },
      include: includeResults
    });
  },

  async create(
    projectId: string,
    data: {
      name: string;
      status?: "planned" | "in_progress" | "completed";
      startedAt?: string | null;
      completedAt?: string | null;
      createdBy?: string;
    }
  ) {
    return prisma.$transaction(async (tx) => {
      const project = await tx.project.findUniqueOrThrow({ where: { id: projectId } });
      const testRun = await tx.testRun.create({
        data: {
          workspaceId: project.workspaceId,
          projectId,
          name: data.name,
          status: data.status ?? "planned",
          startedAt: data.startedAt ? new Date(data.startedAt) : undefined,
          completedAt: data.completedAt ? new Date(data.completedAt) : undefined,
          createdBy: data.createdBy
        },
        include: includeResults
      });

      await tx.activityEvent.create({
        data: {
          workspaceId: project.workspaceId,
          projectId,
          type: "created",
          entityType: "TestRun",
          entityId: testRun.id,
          message: "테스트 실행이 생성되었습니다."
        }
      });

      return testRun;
    });
  },

  update(
    id: string,
    data: {
      name?: string;
      status?: "planned" | "in_progress" | "completed";
      startedAt?: string | null;
      completedAt?: string | null;
      createdBy?: string | null;
    }
  ) {
    return prisma.testRun.update({
      where: { id },
      data: {
        name: data.name,
        status: data.status,
        startedAt: data.startedAt ? new Date(data.startedAt) : data.startedAt,
        completedAt: data.completedAt ? new Date(data.completedAt) : data.completedAt,
        createdBy: data.createdBy
      },
      include: includeResults
    });
  },

  delete(id: string) {
    return prisma.testRun.delete({
      where: { id }
    });
  },

  async createResult(
    testRunId: string,
    data: {
      testCaseId: string;
      status?: "passed" | "failed" | "blocked" | "untested";
      executedBy?: string;
      executedAt?: string | null;
      note?: string;
      triageStatus?: "none" | "needs_triage" | "bug_confirmed";
      blockedReason?: string;
    }
  ) {
    return prisma.$transaction(async (tx) => {
      const testRun = await tx.testRun.findUniqueOrThrow({ where: { id: testRunId } });
      const result = await tx.testRunResult.create({
        data: {
          testRunId,
          testCaseId: data.testCaseId,
          status: data.status ?? "untested",
          executedBy: data.executedBy,
          executedAt: data.executedAt ? new Date(data.executedAt) : undefined,
          note: data.note,
          triageStatus: data.triageStatus ?? "none",
          blockedReason: data.blockedReason
        },
        include: {
          testCase: true
        }
      });

      await tx.activityEvent.create({
        data: {
          workspaceId: testRun.workspaceId,
          projectId: testRun.projectId,
          type: "created",
          entityType: "TestRunResult",
          entityId: result.id,
          message: "테스트 실행 결과가 추가되었습니다."
        }
      });

      return result;
    });
  },

  updateResult(
    id: string,
    data: {
      status?: "passed" | "failed" | "blocked" | "untested";
      executedBy?: string | null;
      executedAt?: string | null;
      note?: string | null;
      triageStatus?: "none" | "needs_triage" | "bug_confirmed";
      blockedReason?: string | null;
    }
  ) {
    return prisma.testRunResult.update({
      where: { id },
      data: {
        status: data.status,
        executedBy: data.executedBy,
        executedAt: data.executedAt ? new Date(data.executedAt) : data.executedAt,
        note: data.note,
        triageStatus: data.triageStatus,
        blockedReason: data.blockedReason
      },
      include: {
        testCase: true
      }
    });
  },

  deleteResult(id: string) {
    return prisma.testRunResult.delete({
      where: { id }
    });
  }
};
