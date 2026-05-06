import { ActivityEventType } from "@prisma/client";
import { createActivityEvent } from "../activity-events/activityEvent.service";
import { projectRepository } from "./project.repository";

export const projectService = {
  listByWorkspace: projectRepository.listByWorkspace,
  findById: projectRepository.findById,

  async create(input: {
    workspaceId: string;
    key: string;
    name: string;
    description?: string;
    status?: "active" | "paused" | "archived";
  }) {
    const project = await projectRepository.create(input);
    await createActivityEvent({
      workspaceId: project.workspaceId,
      projectId: project.id,
      type: ActivityEventType.created,
      entityType: "Project",
      entityId: project.id,
      message: "프로젝트가 생성되었습니다."
    });
    return project;
  },

  async update(
    id: string,
    input: {
      key?: string;
      name?: string;
      description?: string | null;
      status?: "active" | "paused" | "archived";
    }
  ) {
    const project = await projectRepository.update(id, input);
    await createActivityEvent({
      workspaceId: project.workspaceId,
      projectId: project.id,
      type: ActivityEventType.updated,
      entityType: "Project",
      entityId: project.id,
      message: "프로젝트가 수정되었습니다."
    });
    return project;
  },

  async delete(id: string) {
    const project = await projectRepository.delete(id);
    await createActivityEvent({
      workspaceId: project.workspaceId,
      projectId: project.id,
      type: ActivityEventType.deleted,
      entityType: "Project",
      entityId: project.id,
      message: "프로젝트가 삭제되었습니다."
    });
    return project;
  }
};
