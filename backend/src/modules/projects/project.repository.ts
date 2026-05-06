import { prisma } from "../../db/prisma";

export const projectRepository = {
  listByWorkspace(workspaceId: string) {
    return prisma.project.findMany({
      where: { workspaceId },
      orderBy: { updatedAt: "desc" }
    });
  },

  findById(id: string) {
    return prisma.project.findUniqueOrThrow({
      where: { id }
    });
  },

  create(data: {
    workspaceId: string;
    key: string;
    name: string;
    description?: string;
    status?: "active" | "paused" | "archived";
  }) {
    return prisma.project.create({
      data
    });
  },

  update(
    id: string,
    data: {
      key?: string;
      name?: string;
      description?: string | null;
      status?: "active" | "paused" | "archived";
    }
  ) {
    return prisma.project.update({
      where: { id },
      data
    });
  },

  delete(id: string) {
    return prisma.project.delete({
      where: { id }
    });
  }
};
