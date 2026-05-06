import { z } from "zod";
import { validateBody } from "../../middleware/validate";
import { asyncHandler } from "../../utils/asyncHandler";
import { testRunService } from "./testRun.service";

export const testRunCreateSchema = z.object({
  name: z.string().min(1),
  status: z.enum(["planned", "in_progress", "completed"]).optional(),
  startedAt: z.string().datetime().nullable().optional(),
  completedAt: z.string().datetime().nullable().optional(),
  createdBy: z.string().optional()
});

export const testRunUpdateSchema = testRunCreateSchema.partial();

export const testRunResultCreateSchema = z.object({
  testCaseId: z.string().min(1),
  status: z.enum(["passed", "failed", "blocked", "untested"]).optional(),
  executedBy: z.string().optional(),
  executedAt: z.string().datetime().nullable().optional(),
  note: z.string().optional(),
  triageStatus: z.enum(["none", "needs_triage", "bug_confirmed"]).optional(),
  blockedReason: z.string().optional()
});

export const testRunResultUpdateSchema = testRunResultCreateSchema.partial().omit({ testCaseId: true });

export const listProjectTestRuns = asyncHandler(async (req, res) => {
  const testRuns = await testRunService.listByProject(req.params.projectId as string);
  res.json({ data: testRuns });
});

export const createProjectTestRun = [
  validateBody(testRunCreateSchema),
  asyncHandler(async (req, res) => {
    const testRun = await testRunService.create(req.params.projectId as string, req.body);
    res.status(201).json({ data: testRun });
  })
];

export const getTestRun = asyncHandler(async (req, res) => {
  const testRun = await testRunService.findById(req.params.testRunId as string);
  res.json({ data: testRun });
});

export const updateTestRun = asyncHandler(async (req, res) => {
  const testRun = await testRunService.update(req.params.testRunId as string, req.body);
  res.json({ data: testRun });
});

export const deleteTestRun = asyncHandler(async (req, res) => {
  const testRun = await testRunService.delete(req.params.testRunId as string);
  res.json({ data: testRun });
});

export const createTestRunResult = asyncHandler(async (req, res) => {
  const result = await testRunService.createResult(req.params.testRunId as string, req.body);
  res.status(201).json({ data: result });
});

export const updateTestRunResult = asyncHandler(async (req, res) => {
  const result = await testRunService.updateResult(req.params.resultId as string, req.body);
  res.json({ data: result });
});

export const deleteTestRunResult = asyncHandler(async (req, res) => {
  const result = await testRunService.deleteResult(req.params.resultId as string);
  res.json({ data: result });
});
