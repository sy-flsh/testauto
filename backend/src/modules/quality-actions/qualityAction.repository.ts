import { prisma } from "../../db/prisma";

export const qualityActionRepository = {
  listByProject(projectId: string) {
    return prisma.qualityAction.findMany({
      where: { projectId },
      orderBy: { updatedAt: "desc" }
    });
  },

  findById(id: string) {
    return prisma.qualityAction.findUniqueOrThrow({
      where: { id }
    });
  },

  async create(
    projectId: string,
    data: {
      type: "triage" | "retest" | "investigate" | "release_risk" | "follow_up";
      title: string;
      description?: string;
      status?: "open" | "in_progress" | "done" | "on_hold";
      priority?: "low" | "medium" | "high" | "critical";
      assignee?: string;
      sourceType?: string;
      sourceId?: string;
      dueDate?: string | null;
    }
  ) {
    return prisma.$transaction(async (tx) => {
      const project = await tx.project.findUniqueOrThrow({ where: { id: projectId } });
      const action = await tx.qualityAction.create({
        data: {
          workspaceId: project.workspaceId,
          projectId,
          type: data.type,
          title: data.title,
          description: data.description,
          status: data.status ?? "open",
          priority: data.priority ?? "medium",
          assignee: data.assignee,
          sourceType: data.sourceType,
          sourceId: data.sourceId,
          dueDate: data.dueDate ? new Date(data.dueDate) : undefined
        }
      });

      await tx.activityEvent.create({
        data: {
          workspaceId: project.workspaceId,
          projectId,
          type: "created",
          entityType: "QualityAction",
          entityId: action.id,
          message: "QA 액션이 생성되었습니다."
        }
      });

      return action;
    });
  },

  update(
    id: string,
    data: {
      type?: "triage" | "retest" | "investigate" | "release_risk" | "follow_up";
      title?: string;
      description?: string | null;
      status?: "open" | "in_progress" | "done" | "on_hold";
      priority?: "low" | "medium" | "high" | "critical";
      assignee?: string | null;
      sourceType?: string | null;
      sourceId?: string | null;
      dueDate?: string | null;
    }
  ) {
    return prisma.qualityAction.update({
      where: { id },
      data: {
        type: data.type,
        title: data.title,
        description: data.description,
        status: data.status,
        priority: data.priority,
        assignee: data.assignee,
        sourceType: data.sourceType,
        sourceId: data.sourceId,
        dueDate: data.dueDate ? new Date(data.dueDate) : data.dueDate
      }
    });
  },

  delete(id: string) {
    return prisma.qualityAction.delete({
      where: { id }
    });
  }
};
