import { Router } from "express";
import { validateBody } from "../../middleware/validate";
import {
  deleteTestRunResult,
  testRunResultUpdateSchema,
  updateTestRunResult
} from "./testRun.controller";

export const testRunResultRouter = Router();

testRunResultRouter.patch("/:resultId", validateBody(testRunResultUpdateSchema), updateTestRunResult);
testRunResultRouter.delete("/:resultId", deleteTestRunResult);
