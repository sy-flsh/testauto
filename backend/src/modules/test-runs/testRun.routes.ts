import { Router } from "express";
import {
  bulkAddTestRunResults,
  createTestRunResult,
  deleteTestRun,
  getTestRun,
  testRunResultCreateSchema,
  testRunUpdateSchema,
  updateTestRun,
} from "./testRun.controller";
import { validateBody } from "../../middleware/validate";

export const testRunRouter = Router();

testRunRouter.get("/:testRunId", getTestRun);
testRunRouter.patch("/:testRunId", validateBody(testRunUpdateSchema), updateTestRun);
testRunRouter.delete("/:testRunId", deleteTestRun);
testRunRouter.post("/:testRunId/results", validateBody(testRunResultCreateSchema), createTestRunResult);
testRunRouter.post("/:testRunId/results/bulk", bulkAddTestRunResults);
