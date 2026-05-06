import { Router } from "express";
import { validateBody } from "../../middleware/validate";
import { deleteTestCase, getTestCase, testCaseUpdateSchema, updateTestCase } from "./testCase.controller";

export const testCaseRouter = Router();

testCaseRouter.get("/:testCaseId", getTestCase);
testCaseRouter.patch("/:testCaseId", validateBody(testCaseUpdateSchema), updateTestCase);
testCaseRouter.delete("/:testCaseId", deleteTestCase);
