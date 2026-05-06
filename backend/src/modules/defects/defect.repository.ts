import { prisma } from "../../db/prisma";

const includeLinks = {
  testCases: true,
  runResults: true
};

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
          testCases: data.testCaseIds
            ? { connect: data.testCaseIds.map((id) => ({ id })) }
            : undefined,
          runResults: data.runResultIds
            ? { connect: data.runResultIds.map((id) => ({ id })) }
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
    return prisma.defect.update({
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
          ? { set: data.testCaseIds.map((testCaseId) => ({ id: testCaseId })) }
          : undefined,
        runResults: data.runResultIds
          ? { set: data.runResultIds.map((resultId) => ({ id: resultId })) }
          : undefined
      },
      include: includeLinks
    });
  },

  delete(id: string) {
    return prisma.defect.delete({
      where: { id }
    });
  }
};
