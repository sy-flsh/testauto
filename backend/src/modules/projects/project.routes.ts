import { Router } from "express";
import { validateBody } from "../../middleware/validate";
import { getProject, updateProject, deleteProject, projectUpdateSchema } from "./project.controller";
import { createProjectTestCase, listProjectTestCases } from "../test-cases/testCase.controller";
import { createProjectTestRun, listProjectTestRuns } from "../test-runs/testRun.controller";
import { createProjectDefect, listProjectDefects } from "../defects/defect.controller";
import { createProjectQualityAction, listProjectQualityActions } from "../quality-actions/qualityAction.controller";
import { getProjectActivityEvents } from "../activity-events/activityEvent.controller";
import { aiRouter } from "../ai/ai.routes";

export const projectRouter = Router();

projectRouter.get("/:projectId", getProject);
projectRouter.patch("/:projectId", validateBody(projectUpdateSchema), updateProject);
projectRouter.delete("/:projectId", deleteProject);
projectRouter.get("/:projectId/test-cases", listProjectTestCases);
projectRouter.post("/:projectId/test-cases", createProjectTestCase);
projectRouter.get("/:projectId/test-runs", listProjectTestRuns);
projectRouter.post("/:projectId/test-runs", createProjectTestRun);
projectRouter.get("/:projectId/defects", listProjectDefects);
projectRouter.post("/:projectId/defects", createProjectDefect);
projectRouter.get("/:projectId/quality-actions", listProjectQualityActions);
projectRouter.post("/:projectId/quality-actions", createProjectQualityAction);
projectRouter.get("/:projectId/activity-events", getProjectActivityEvents);
projectRouter.use("/:projectId/ai", aiRouter);
