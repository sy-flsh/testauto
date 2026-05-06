import { ActivityEventType } from "@prisma/client";
import { createActivityEvent } from "../activity-events/activityEvent.service";
import { workspaceRepository } from "./workspace.repository";

export const workspaceService = {
  list: workspaceRepository.list,
  findById: workspaceRepository.findById,

  async create(input: { name: string; slug: string; description?: string }) {
    const workspace = await workspaceRepository.create(input);
    await createActivityEvent({
      workspaceId: workspace.id,
      type: ActivityEventType.created,
      entityType: "Workspace",
      entityId: workspace.id,
      message: "워크스페이스가 생성되었습니다."
    });
    return workspace;
  },

  async update(id: string, input: { name?: string; slug?: string; description?: string | null }) {
    const workspace = await workspaceRepository.update(id, input);
    await createActivityEvent({
      workspaceId: workspace.id,
      type: ActivityEventType.updated,
      entityType: "Workspace",
      entityId: workspace.id,
      message: "워크스페이스가 수정되었습니다."
    });
    return workspace;
  }
};
