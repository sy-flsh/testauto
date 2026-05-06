import { z } from "zod";
import { validateBody } from "../../middleware/validate";
import { asyncHandler } from "../../utils/asyncHandler";
import { testCaseService } from "./testCase.service";

const testStepSchema = z.object({
  order: z.number().int().positive().optional(),
  action: z.string().min(1),
  expectedResult: z.string().min(1)
});

export const testCaseCreateSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  preconditions: z.string().optional(),
  priority: z.enum(["low", "medium", "high", "critical"]).optional(),
  status: z.enum(["draft", "ready", "deprecated"]).optional(),
  tags: z.array(z.string()).optional(),
  author: z.string().optional(),
  steps: z.array(testStepSchema).min(1)
});

export const testCaseUpdateSchema = testCaseCreateSchema.partial().extend({
  steps: z.array(testStepSchema).min(1).optional()
});

export const listProjectTestCases = asyncHandler(async (req, res) => {
  const testCases = await testCaseService.listByProject(req.params.projectId as string);
  res.json({ data: testCases });
});

export const createProjectTestCase = [
  validateBody(testCaseCreateSchema),
  asyncHandler(async (req, res) => {
    const testCase = await testCaseService.create(req.params.projectId as string, req.body);
    res.status(201).json({ data: testCase });
  })
];

export const getTestCase = asyncHandler(async (req, res) => {
  const testCase = await testCaseService.findById(req.params.testCaseId as string);
  res.json({ data: testCase });
});

export const updateTestCase = asyncHandler(async (req, res) => {
  const testCase = await testCaseService.update(req.params.testCaseId as string, req.body);
  res.json({ data: testCase });
});

export const deleteTestCase = asyncHandler(async (req, res) => {
  const testCase = await testCaseService.delete(req.params.testCaseId as string);
  res.json({ data: testCase });
});
