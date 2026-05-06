import { prisma } from "../../db/prisma";

export const workspaceRepository = {
  list() {
    return prisma.workspace.findMany({
      orderBy: { updatedAt: "desc" }
    });
  },

  findById(id: string) {
    return prisma.workspace.findUniqueOrThrow({
      where: { id }
    });
  },

  create(data: { name: string; slug: string; description?: string }) {
    return prisma.workspace.create({
      data
    });
  },

  update(id: string, data: { name?: string; slug?: string; description?: string | null }) {
    return prisma.workspace.update({
      where: { id },
      data
    });
  }
};
