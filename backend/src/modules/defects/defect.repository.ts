import { Prisma } from "@prisma/client";
import { prisma } from "../../db/prisma";
import { HttpError } from "../../utils/httpError";

const includeLinks = {
  testCases: true,
  runResults: true
};

function uniqueIds(values?: string[]) {
  return Array.from(new Set((values ?? []).filter((item) => item.trim().length > 0)));
}

async function validateRelatedIds(
  tx: Prisma.TransactionClient,
  input: {
    projectId: string;
    testCaseIds?: string[];
    runResultIds?: string[];
  },
) {
  const testCaseIds = uniqueIds(input.testCaseIds);
  const runResultIds = uniqueIds(input.runResultIds);

  const [testCases, runResults] = await Promise.all([
    testCaseIds.length
      ? tx.testCase.findMany({
          where: {
            projectId: input.projectId,
            id: { in: testCaseIds }
          },
          select: { id: true }
        })
      : [],
    runResultIds.length
      ? tx.testRunResult.findMany({
          where: {
            testRun: {
              projectId: input.projectId
            },
            id: { in: runResultIds }
          },
          select: { id: true }
        })
      : []
  ]);

  const allowedTestCaseIds = new Set(testCases.map((item) => item.id));
  const allowedRunResultIds = new Set(runResults.map((item) => item.id));

  const missingTestCaseIds = testCaseIds.filter((id) => !allowedTestCaseIds.has(id));
  const missingRunResultIds = runResultIds.filter((id) => !allowedRunResultIds.has(id));

  if (missingTestCaseIds.length || missingRunResultIds.length) {
    throw new HttpError(
      400,
      "MissingLinkedDefectTargets",
      "연결하려는 테스트 케이스 또는 테스트 실행 결과를 찾을 수 없습니다.",
      {
        missingTestCaseIds,
        missingRunResultIds
      }
    );
  }

  return { testCaseIds, runResultIds };
}

export const defectRepository = {
  listByProject(projectId: string) {
    return prisma.defect.findMany({
      where: { projectId },
      include: includeLinks,
      orderBy: { updatedAt: "desc" }
    });
  },

  findById(id: string) {
    return prisma.defect.findUniqueOrThrow({
      where: { id },
      include: includeLinks
    });
  },

  async create(
    projectId: string,
    data: {
      title: string;
      description?: string;
      status?: "open" | "in_progress" | "resolved" | "closed";
      severity?: "low" | "medium" | "high" | "critical";
      priority?: "low" | "medium" | "high" | "critical";
      assignee?: string;
      releaseBlocking?: boolean;
      retestStatus?: "not_ready" | "ready" | "passed" | "failed";
      testCaseIds?: string[];
      runResultIds?: string[];
    }
  ) {
    return prisma.$transaction(async (tx) => {
      const project = await tx.project.findUniqueOrThrow({ where: { id: projectId } });
      const relatedIds = await validateRelatedIds(tx, {
        projectId,
        testCaseIds: data.testCaseIds,
        runResultIds: data.runResultIds
      });

      const defect = await tx.defect.create({
        data: {
          workspaceId: project.workspaceId,
          projectId,
          title: data.title,
          description: data.description,
          status: data.status ?? "open",
          severity: data.severity ?? "medium",
          priority: data.priority ?? "medium",
          assignee: data.assignee,
          releaseBlocking: data.releaseBlocking ?? false,
          retestStatus: data.retestStatus ?? "not_ready",
          testCases: relatedIds.testCaseIds.length
            ? { connect: relatedIds.testCaseIds.map((id) => ({ id })) }
            : undefined,
          runResults: relatedIds.runResultIds.length
            ? { connect: relatedIds.runResultIds.map((id) => ({ id })) }
            : undefined
        },
        include: includeLinks
      });

      await tx.activityEvent.create({
        data: {
          workspaceId: project.workspaceId,
          projectId,
          type: "created",
          entityType: "Defect",
          entityId: defect.id,
          message: "이슈가 생성되었습니다."
        }
      });

      return defect;
    });
  },

  update(
    id: string,
    data: {
      title?: string;
      description?: string | null;
      status?: "open" | "in_progress" | "resolved" | "closed";
      severity?: "low" | "medium" | "high" | "critical";
      priority?: "low" | "medium" | "high" | "critical";
      assignee?: string | null;
      releaseBlocking?: boolean;
      retestStatus?: "not_ready" | "ready" | "passed" | "failed";
      testCaseIds?: string[];
      runResultIds?: string[];
    }
  ) {
    return prisma.$transaction(async (tx) => {
      const existing = await tx.defect.findUniqueOrThrow({ where: { id } });
      const relatedIds = await validateRelatedIds(tx, {
        projectId: existing.projectId,
        testCaseIds: data.testCaseIds,
        runResultIds: data.runResultIds
      });

      return tx.defect.update({
        where: { id },
        data: {
          title: data.title,
          description: data.description,
          status: data.status,
          severity: data.severity,
          priority: data.priority,
          assignee: data.assignee,
          releaseBlocking: data.releaseBlocking,
          retestStatus: data.retestStatus,
          testCases: data.testCaseIds
            ? { set: relatedIds.testCaseIds.map((testCaseId) => ({ id: testCaseId })) }
            : undefined,
          runResults: data.runResultIds
            ? { set: relatedIds.runResultIds.map((resultId) => ({ id: resultId })) }
            : undefined
        },
        include: includeLinks
      });
    });
  },

  delete(id: string) {
    return prisma.defect.delete({
      where: { id }
    });
  }
};
