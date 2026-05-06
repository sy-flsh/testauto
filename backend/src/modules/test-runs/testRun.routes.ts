import { Router } from "express";
import { validateBody } from "../../middleware/validate";
import {
  createTestRunResult,
  deleteTestRun,
  deleteTestRunResult,
  getTestRun,
  testRunResultCreateSchema,
  testRunResultUpdateSchema,
  testRunUpdateSchema,
  updateTestRun,
  updateTestRunResult
} from "./testRun.controller";

export const testRunRouter = Router();

testRunRouter.get("/:testRunId", getTestRun);
testRunRouter.patch("/:testRunId", validateBody(testRunUpdateSchema), updateTestRun);
testRunRouter.delete("/:testRunId", deleteTestRun);
testRunRouter.post("/:testRunId/results", validateBody(testRunResultCreateSchema), createTestRunResult);
testRunRouter.patch("/:resultId", validateBody(testRunResultUpdateSchema), updateTestRunResult);
testRunRouter.delete("/:resultId", deleteTestRunResult);
