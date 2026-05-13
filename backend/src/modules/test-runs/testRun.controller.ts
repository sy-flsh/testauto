import { z } from "zod";
import { validateBody } from "../../middleware/validate";
import { asyncHandler } from "../../utils/asyncHandler";
import { testRunService } from "./testRun.service";

const testRunStatusSchema = z.enum(["planned", "in_progress", "completed"]);
const testResultStatusSchema = z.enum(["passed", "failed", "blocked", "skipped", "untested"]);
const triageStatusSchema = z.enum(["none", "needs_triage", "bug_confirmed"]);

export const testRunResultMutationSchema = z.object({
  status: testResultStatusSchema.optional(),
  executedBy: z.string().optional().nullable(),
  executedAt: z.string().datetime().nullable().optional(),
  note: z.string().optional().nullable(),
  triageStatus: triageStatusSchema.optional(),
  blockedReason: z.string().optional().nullable()
});

export const testRunCreateSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  status: testRunStatusSchema.optional(),
  startedAt: z.string().datetime().nullable().optional(),
  completedAt: z.string().datetime().nullable().optional(),
  createdBy: z.string().optional(),
  testCaseIds: z.array(z.string().min(1)).optional()
});

export const testRunUpdateSchema = testRunCreateSchema.omit({
  testCaseIds: true
}).partial();

export const testRunResultCreateSchema = z.object({
  testCaseId: z.string().min(1),
  ...testRunResultMutationSchema.shape
});

export const testRunResultUpdateSchema = testRunResultMutationSchema;

export const testRunBulkAddResultsSchema = z.object({
  testCaseIds: z.array(z.string().min(1)).min(1)
});

export const testRunResultBulkUpdateSchema = z.object({
  resultIds: z.array(z.string().min(1)).min(1),
  ...testRunResultMutationSchema.shape
});

export const testRunResultBulkDeleteSchema = z.object({
  resultIds: z.array(z.string().min(1)).min(1)
});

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

export const bulkAddTestRunResults = [
  validateBody(testRunBulkAddResultsSchema),
  asyncHandler(async (req, res) => {
    const results = await testRunService.bulkAddResults(
      req.params.testRunId as string,
      req.body.testCaseIds,
    );
    res.status(201).json({ data: results });
  })
];

export const updateTestRunResult = asyncHandler(async (req, res) => {
  const result = await testRunService.updateResult(req.params.resultId as string, req.body);
  res.json({ data: result });
});

export const bulkUpdateTestRunResults = [
  validateBody(testRunResultBulkUpdateSchema),
  asyncHandler(async (req, res) => {
    const { resultIds, ...payload } = req.body;
    const results = await testRunService.bulkUpdateResults(resultIds, payload);
    res.json({ data: results });
  })
];

export const deleteTestRunResult = asyncHandler(async (req, res) => {
  const result = await testRunService.deleteResult(req.params.resultId as string);
  res.json({ data: result });
});

export const bulkDeleteTestRunResults = [
  validateBody(testRunResultBulkDeleteSchema),
  asyncHandler(async (req, res) => {
    const results = await testRunService.bulkDeleteResults(req.body.resultIds);
    res.json({ data: results });
  })
];
