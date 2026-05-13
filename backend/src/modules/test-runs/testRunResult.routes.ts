import { Router } from "express";
import {
  bulkDeleteTestRunResults,
  bulkUpdateTestRunResults,
  deleteTestRunResult,
  updateTestRunResult
} from "./testRun.controller";

export const testRunResultRouter = Router();

testRunResultRouter.patch("/bulk", bulkUpdateTestRunResults);
testRunResultRouter.delete("/bulk", bulkDeleteTestRunResults);
testRunResultRouter.patch("/:resultId", updateTestRunResult);
testRunResultRouter.delete("/:resultId", deleteTestRunResult);
