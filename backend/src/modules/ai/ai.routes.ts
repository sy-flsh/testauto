import { Router } from "express";
import { createAiTestCaseDrafts } from "./ai.controller";

export const aiRouter = Router({ mergeParams: true });

aiRouter.post("/test-case-drafts", createAiTestCaseDrafts);
