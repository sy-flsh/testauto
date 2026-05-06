import { prisma } from "../../db/prisma";

export const searchRepository = {
  async searchWorkspace(workspaceId: string, query: string) {
    const contains = query.trim();

    if (!contains) {
      return {
        projects: [],
        testCases: [],
        testRuns: [],
        defects: [],
        qualityActions: []
      };
    }

    const [projects, testCases, testRuns, defects, qualityActions] = await Promise.all([
      prisma.project.findMany({
        where: {
          workspaceId,
          OR: [
            { name: { contains, mode: "insensitive" } },
            { key: { contains, mode: "insensitive" } },
            { description: { contains, mode: "insensitive" } }
          ]
        },
        take: 20
      }),
      prisma.testCase.findMany({
        where: {
          workspaceId,
          OR: [
            { title: { contains, mode: "insensitive" } },
            { description: { contains, mode: "insensitive" } },
            { preconditions: { contains, mode: "insensitive" } }
          ]
        },
        include: {
          steps: { orderBy: { order: "asc" } }
        },
        take: 20
      }),
      prisma.testRun.findMany({
        where: {
          workspaceId,
          name: { contains, mode: "insensitive" }
        },
        take: 20
      }),
      prisma.defect.findMany({
        where: {
          workspaceId,
          OR: [
            { title: { contains, mode: "insensitive" } },
            { description: { contains, mode: "insensitive" } }
          ]
        },
        take: 20
      }),
      prisma.qualityAction.findMany({
        where: {
          workspaceId,
          OR: [
            { title: { contains, mode: "insensitive" } },
            { description: { contains, mode: "insensitive" } }
          ]
        },
        take: 20
      })
    ]);

    return { projects, testCases, testRuns, defects, qualityActions };
  }
};
