import { Prisma } from "@prisma/client";
import { prisma } from "../../db/prisma";

const includeSteps = {
  steps: {
    orderBy: { order: "asc" as const }
  }
};

export type TestCaseStepInput = {
  order: number;
  action: string;
  expectedResult: string;
};

export const testCaseRepository = {
  listByProject(projectId: string) {
    return prisma.testCase.findMany({
      where: { projectId },
      include: includeSteps,
      orderBy: { updatedAt: "desc" }
    });
  },

  findById(id: string) {
    return prisma.testCase.findUniqueOrThrow({
      where: { id },
      include: includeSteps
    });
  },

  async create(
    projectId: string,
    data: {
      title: string;
      description?: string;
      preconditions?: string;
      priority?: "low" | "medium" | "high" | "critical";
      status?: "draft" | "ready" | "deprecated";
      tags?: string[];
      author?: string;
      steps: TestCaseStepInput[];
    }
  ) {
    return prisma.$transaction(async (tx) => {
      const project = await tx.project.findUniqueOrThrow({ where: { id: projectId } });
      const testCase = await tx.testCase.create({
        data: {
          workspaceId: project.workspaceId,
          projectId,
          title: data.title,
          description: data.description,
          preconditions: data.preconditions,
          priority: data.priority ?? "medium",
          status: data.status ?? "draft",
          tags: data.tags ?? [],
          author: data.author,
          steps: {
            create: data.steps.map((step, index) => ({
              order: step.order ?? index + 1,
              action: step.action,
              expectedResult: step.expectedResult
            }))
          }
        },
        include: includeSteps
      });

      await tx.activityEvent.create({
        data: {
          workspaceId: project.workspaceId,
          projectId,
          type: "created",
          entityType: "TestCase",
          entityId: testCase.id,
          message: "테스트 케이스가 생성되었습니다."
        }
      });

      return testCase;
    });
  },

  async update(
    id: string,
    data: {
      title?: string;
      description?: string | null;
      preconditions?: string | null;
      priority?: "low" | "medium" | "high" | "critical";
      status?: "draft" | "ready" | "deprecated";
      tags?: string[];
      author?: string | null;
      steps?: TestCaseStepInput[];
    }
  ) {
    return prisma.$transaction(async (tx) => {
      const existing = await tx.testCase.findUniqueOrThrow({ where: { id } });

      if (data.steps) {
        await tx.testStep.deleteMany({ where: { testCaseId: id } });
      }

      const testCase = await tx.testCase.update({
        where: { id },
        data: {
          title: data.title,
          description: data.description,
          preconditions: data.preconditions,
          priority: data.priority,
          status: data.status,
          tags: data.tags,
          author: data.author,
          steps: data.steps
            ? {
                create: data.steps.map((step, index) => ({
                  order: step.order ?? index + 1,
                  action: step.action,
                  expectedResult: step.expectedResult
                }))
              }
            : undefined
        },
        include: includeSteps
      });

      await tx.activityEvent.create({
        data: {
          workspaceId: existing.workspaceId,
          projectId: existing.projectId,
          type: "updated",
          entityType: "TestCase",
          entityId: id,
          message: "테스트 케이스가 수정되었습니다."
        }
      });

      return testCase;
    });
  },

  delete(id: string) {
    return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const existing = await tx.testCase.findUniqueOrThrow({ where: { id } });
      const deleted = await tx.testCase.delete({ where: { id } });

      await tx.activityEvent.create({
        data: {
          workspaceId: existing.workspaceId,
          projectId: existing.projectId,
          type: "deleted",
          entityType: "TestCase",
          entityId: id,
          message: "테스트 케이스가 삭제되었습니다."
        }
      });

      return deleted;
    });
  }
};
