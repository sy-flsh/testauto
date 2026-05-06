import { ActivityEventType, Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "../../db/prisma";

type EventInput = {
  workspaceId: string;
  projectId?: string | null;
  type: ActivityEventType;
  entityType: string;
  entityId: string;
  actor?: string | null;
  message: string;
  metadata?: Prisma.InputJsonValue;
};

export const createActivityEvent = (input: EventInput, client: PrismaClient = prisma) => {
  return client.activityEvent.create({
    data: input
  });
};

export const listProjectActivityEvents = (projectId: string) => {
  return prisma.activityEvent.findMany({
    where: { projectId },
    orderBy: { createdAt: "desc" },
    take: 100
  });
};
