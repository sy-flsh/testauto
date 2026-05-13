import { Prisma } from "@prisma/client";
import { prisma } from "../../db/prisma";
import { HttpError } from "../../utils/httpError";

type TestRunStatus = "planned" | "in_progress" | "completed";
type TestResultStatus = "passed" | "failed" | "blocked" | "skipped" | "untested";
type TriageStatus = "none" | "needs_triage" | "bug_confirmed";

type TestRunMutation = {
  name?: string;
  description?: string | null;
  status?: TestRunStatus;
  startedAt?: string | null;
  completedAt?: string | null;
  createdBy?: string | null;
};

type TestRunResultMutation = {
  status?: TestResultStatus;
  executedBy?: string | null;
  executedAt?: string | null;
  note?: string | null;
  triageStatus?: TriageStatus;
  blockedReason?: string | null;
};

const includeResultRecord = {
  testCase: true,
  defects: {
    select: { id: true }
  }
};

const includeResults = {
  results: {
    include: includeResultRecord,
    orderBy: { createdAt: "asc" as const }
  }
};

function toDateInput(value?: string | null) {
  if (value === undefined) return undefined;
  if (value === null) return null;
  return new Date(value);
}

function normalizeResultMutation(
  current: { status: TestResultStatus; executedBy: string | null; executedAt: Date | null },
  data: TestRunResultMutation,
) {
  const nextStatus = data.status ?? current.status;

  if (nextStatus === "untested") {
    return {
      status: nextStatus,
      executedBy: null,
      executedAt: null,
      note: data.note ?? undefined,
      triageStatus: "none" as const,
      blockedReason: data.blockedReason ?? undefined
    };
  }

  return {
    status: nextStatus,
    executedBy: data.executedBy ?? current.executedBy ?? "u-1",
    executedAt:
      toDateInput(data.executedAt) ??
      (data.status ? new Date() : current.executedAt ?? new Date()),
    note: data.note ?? undefined,
    triageStatus:
      data.triageStatus ?? (nextStatus === "failed" ? "needs_triage" : "none"),
    blockedReason: data.blockedReason ?? undefined
  };
}

async function attachActivityEvent(
  tx: Prisma.TransactionClient,
  input: {
    workspaceId: string;
    projectId: string;
    type: "created" | "updated" | "deleted" | "status_changed" | "generated";
    entityType: string;
    entityId: string;
    message: string;
  },
) {
  await tx.activityEvent.create({
    data: input
  });
}

export const testRunRepository = {
  listByProject(projectId: string) {
    return prisma.testRun.findMany({
      where: { projectId },
      include: includeResults,
      orderBy: { updatedAt: "desc" }
    });
  },

  findById(id: string) {
    return prisma.testRun.findUniqueOrThrow({
      where: { id },
      include: includeResults
    });
  },

  async create(
    projectId: string,
    data: TestRunMutation & { testCaseIds?: string[] }
  ) {
    return prisma.$transaction(async (tx) => {
      const project = await tx.project.findUniqueOrThrow({ where: { id: projectId } });
      const uniqueTestCaseIds = Array.from(
        new Set((data.testCaseIds ?? []).filter((item) => item.trim().length > 0)),
      );
      const testCases = uniqueTestCaseIds.length
        ? await tx.testCase.findMany({
            where: {
              projectId,
              id: {
                in: uniqueTestCaseIds
              }
            },
            select: { id: true }
          })
        : [];
      const allowedTestCaseIds = new Set(testCases.map((item) => item.id));
      const missingTestCaseIds = uniqueTestCaseIds.filter((item) => !allowedTestCaseIds.has(item));

      if (missingTestCaseIds.length > 0) {
        throw new HttpError(
          400,
          "MissingTestCaseIds",
          "선택한 테스트 케이스 중 일부를 찾을 수 없습니다.",
          { missingTestCaseIds }
        );
      }

      const testRun = await tx.testRun.create({
        data: {
          workspaceId: project.workspaceId,
          projectId,
          name: data.name ?? "새 테스트 실행",
          description: data.description?.trim() || undefined,
          status: data.status ?? "planned",
          startedAt: toDateInput(data.startedAt) ?? undefined,
          completedAt: toDateInput(data.completedAt) ?? undefined,
          createdBy: data.createdBy ?? undefined
        }
      });

      for (const testCaseId of uniqueTestCaseIds) {
        if (!allowedTestCaseIds.has(testCaseId)) continue;
        await tx.testRunResult.create({
          data: {
            testRunId: testRun.id,
            testCaseId,
            status: "untested",
            triageStatus: "none"
          }
        });
      }

      const createdResults = await tx.testRunResult.findMany({
        where: {
          testRunId: testRun.id
        },
        select: { id: true }
      });

      if (createdResults.length !== uniqueTestCaseIds.length) {
        throw new HttpError(
          500,
          "TestRunResultCountMismatch",
          "테스트 실행 결과 생성 개수가 선택한 테스트 케이스 개수와 일치하지 않습니다.",
          {
            requestedTestCaseIds: uniqueTestCaseIds,
            createdResultCount: createdResults.length,
          }
        );
      }

      await attachActivityEvent(tx, {
        workspaceId: project.workspaceId,
        projectId,
        type: "created",
        entityType: "TestRun",
        entityId: testRun.id,
        message: "테스트 실행이 생성되었습니다."
      });

      return tx.testRun.findUniqueOrThrow({
        where: { id: testRun.id },
        include: includeResults
      });
    });
  },

  update(
    id: string,
    data: TestRunMutation
  ) {
    return prisma.$transaction(async (tx) => {
      const existing = await tx.testRun.findUniqueOrThrow({ where: { id } });
      const testRun = await tx.testRun.update({
        where: { id },
        data: {
          name: data.name,
          description: data.description,
          status: data.status,
          startedAt: toDateInput(data.startedAt),
          completedAt: toDateInput(data.completedAt),
          createdBy: data.createdBy
        }
      });

      await attachActivityEvent(tx, {
        workspaceId: existing.workspaceId,
        projectId: existing.projectId,
        type: "updated",
        entityType: "TestRun",
        entityId: id,
        message: "테스트 실행이 수정되었습니다."
      });

      return tx.testRun.findUniqueOrThrow({
        where: { id: testRun.id },
        include: includeResults
      });
    });
  },

  delete(id: string) {
    return prisma.$transaction(async (tx) => {
      const existing = await tx.testRun.findUniqueOrThrow({
        where: { id },
        include: {
          results: {
            select: { id: true }
          }
        }
      });

      const deleted = await tx.testRun.delete({
        where: { id }
      });

      await attachActivityEvent(tx, {
        workspaceId: existing.workspaceId,
        projectId: existing.projectId,
        type: "deleted",
        entityType: "TestRun",
        entityId: id,
        message: "테스트 실행이 삭제되었습니다."
      });

      return {
        ...deleted,
        results: existing.results
      };
    });
  },

  async createResult(
    testRunId: string,
    data: {
      testCaseId: string;
      status?: TestResultStatus;
      executedBy?: string | null;
      executedAt?: string | null;
      note?: string | null;
      triageStatus?: TriageStatus;
      blockedReason?: string | null;
    }
  ) {
    return prisma.$transaction(async (tx) => {
      const testRun = await tx.testRun.findUniqueOrThrow({ where: { id: testRunId } });
      const result = await tx.testRunResult.create({
        data: {
          testRunId,
          testCaseId: data.testCaseId,
          ...normalizeResultMutation(
            { status: data.status ?? "untested", executedBy: null, executedAt: null },
            {
              status: data.status,
              executedBy: data.executedBy,
              executedAt: data.executedAt,
              note: data.note,
              triageStatus: data.triageStatus,
              blockedReason: data.blockedReason
            },
          )
        },
        include: includeResultRecord
      });

      await attachActivityEvent(tx, {
        workspaceId: testRun.workspaceId,
        projectId: testRun.projectId,
        type: "created",
        entityType: "TestRunResult",
        entityId: result.id,
        message: "테스트 실행 결과가 추가되었습니다."
      });

      return result;
    });
  },

  async bulkAddResults(testRunId: string, testCaseIds: string[]) {
    return prisma.$transaction(async (tx) => {
      const testRun = await tx.testRun.findUniqueOrThrow({ where: { id: testRunId } });
      const uniqueTestCaseIds = Array.from(
        new Set(testCaseIds.filter((item) => item.trim().length > 0)),
      );

      const existingResults = await tx.testRunResult.findMany({
        where: {
          testRunId,
          testCaseId: {
            in: uniqueTestCaseIds
          }
        },
        select: { testCaseId: true }
      });
      const existingResultCaseIds = new Set(existingResults.map((item) => item.testCaseId));
      const addableIds = uniqueTestCaseIds.filter((id) => !existingResultCaseIds.has(id));

      const projectCases = addableIds.length
        ? await tx.testCase.findMany({
            where: {
              projectId: testRun.projectId,
              id: { in: addableIds }
            },
            select: { id: true }
          })
        : [];
      const allowedIds = new Set(projectCases.map((item) => item.id));
      const missingTestCaseIds = addableIds.filter((item) => !allowedIds.has(item));

      if (missingTestCaseIds.length > 0) {
        throw new HttpError(
          400,
          "MissingTestCaseIds",
          "선택한 테스트 케이스 중 일부를 찾을 수 없습니다.",
          { missingTestCaseIds }
        );
      }

      const created: Awaited<ReturnType<typeof tx.testRunResult.create>>[] = [];
      for (const testCaseId of addableIds) {
        if (!allowedIds.has(testCaseId)) continue;
        const result = await tx.testRunResult.create({
          data: {
            testRunId,
            testCaseId,
            status: "untested",
            triageStatus: "none"
          },
          include: includeResultRecord
        });
        created.push(result);
      }

      if (created.length) {
        await attachActivityEvent(tx, {
          workspaceId: testRun.workspaceId,
          projectId: testRun.projectId,
          type: "created",
          entityType: "TestRunResult",
          entityId: created[0].id,
          message: "테스트 실행 결과가 추가되었습니다."
        });
      }

      if (created.length !== addableIds.length) {
        throw new HttpError(
          500,
          "TestRunResultCountMismatch",
          "테스트 실행 결과 생성 개수가 선택한 테스트 케이스 개수와 일치하지 않습니다.",
          {
            requestedTestCaseIds: uniqueTestCaseIds,
            createdResultCount: created.length,
          }
        );
      }

      return created;
    });
  },

  updateResult(
    id: string,
    data: {
      status?: TestResultStatus;
      executedBy?: string | null;
      executedAt?: string | null;
      note?: string | null;
      triageStatus?: TriageStatus;
      blockedReason?: string | null;
    }
  ) {
    return prisma.$transaction(async (tx) => {
      const existing = await tx.testRunResult.findUniqueOrThrow({ where: { id } });
          const result = await tx.testRunResult.update({
        where: { id },
        data: normalizeResultMutation(
          {
            status: existing.status,
            executedBy: existing.executedBy,
            executedAt: existing.executedAt
          },
          {
            status: data.status,
            executedBy: data.executedBy,
            executedAt: data.executedAt,
            note: data.note,
            triageStatus: data.triageStatus,
            blockedReason: data.blockedReason
          },
        ),
        include: includeResultRecord
      });

      if (data.status) {
        const testRun = await tx.testRun.findUnique({ where: { id: existing.testRunId } });
        if (testRun) {
          await attachActivityEvent(tx, {
            workspaceId: testRun.workspaceId,
            projectId: testRun.projectId,
            type: "status_changed",
            entityType: "TestRunResult",
            entityId: result.id,
            message: "테스트 실행 결과 상태가 변경되었습니다."
          });
        }
      }

      return result;
    });
  },

  async bulkUpdateResults(
    resultIds: string[],
    data: {
      status?: TestResultStatus;
      executedBy?: string | null;
      executedAt?: string | null;
      note?: string | null;
      triageStatus?: TriageStatus;
      blockedReason?: string | null;
    }
  ) {
    return prisma.$transaction(async (tx) => {
      const uniqueIds = Array.from(new Set(resultIds.filter((item) => item.trim().length > 0)));
      const existing = await tx.testRunResult.findMany({
        where: { id: { in: uniqueIds } }
      });
      const existingIds = new Set(existing.map((item) => item.id));
      const updated: Awaited<ReturnType<typeof tx.testRunResult.update>>[] = [];

      for (const result of existing) {
        const next = await tx.testRunResult.update({
          where: { id: result.id },
          data: normalizeResultMutation(
          {
              status: result.status,
              executedBy: result.executedBy,
              executedAt: result.executedAt
            },
            {
              status: data.status,
              executedBy: data.executedBy,
              executedAt: data.executedAt,
              note: data.note,
              triageStatus: data.triageStatus,
              blockedReason: data.blockedReason
            },
          ),
          include: includeResultRecord
        });
        updated.push(next);
      }

      if (updated.length) {
        const firstRun = await tx.testRun.findUnique({ where: { id: updated[0].testRunId } });
        if (firstRun) {
          await attachActivityEvent(tx, {
            workspaceId: firstRun.workspaceId,
            projectId: firstRun.projectId,
            type: "status_changed",
            entityType: "TestRunResult",
            entityId: updated[0].id,
            message: "테스트 실행 결과 상태가 일괄 변경되었습니다."
          });
        }
      }

      return {
        results: updated,
        missingResultIds: uniqueIds.filter((id) => !existingIds.has(id))
      };
    });
  },

  async bulkDeleteResults(resultIds: string[]) {
    return prisma.$transaction(async (tx) => {
      const uniqueIds = Array.from(new Set(resultIds.filter((item) => item.trim().length > 0)));
      const existing = await tx.testRunResult.findMany({
        where: { id: { in: uniqueIds } }
      });
      const existingIds = new Set(existing.map((item) => item.id));
      const deleted: typeof existing = [];

      for (const result of existing) {
        const next = await tx.testRunResult.delete({
          where: { id: result.id }
        });
        deleted.push(next);
      }

      if (deleted.length) {
        const firstRun = await tx.testRun.findUnique({ where: { id: deleted[0].testRunId } });
        if (firstRun) {
          await attachActivityEvent(tx, {
            workspaceId: firstRun.workspaceId,
            projectId: firstRun.projectId,
            type: "deleted",
            entityType: "TestRunResult",
            entityId: deleted[0].id,
            message: "테스트 실행 결과가 삭제되었습니다."
          });
        }
      }

      return {
        results: deleted,
        missingResultIds: uniqueIds.filter((id) => !existingIds.has(id))
      };
    });
  },

  deleteResult(id: string) {
    return prisma.$transaction(async (tx) => {
      const existing = await tx.testRunResult.findUniqueOrThrow({ where: { id } });
      const deleted = await tx.testRunResult.delete({
        where: { id }
      });
      const testRun = await tx.testRun.findUnique({ where: { id: existing.testRunId } });
      if (testRun) {
        await attachActivityEvent(tx, {
          workspaceId: testRun.workspaceId,
          projectId: testRun.projectId,
          type: "deleted",
          entityType: "TestRunResult",
          entityId: deleted.id,
          message: "테스트 실행 결과가 삭제되었습니다."
        });
      }

      return deleted;
    });
  }
};
