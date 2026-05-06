import { Router } from "express";
import { validateBody } from "../../middleware/validate";
import {
  createWorkspace,
  getWorkspace,
  listWorkspaces,
  updateWorkspace,
  workspaceCreateSchema,
  workspaceUpdateSchema
} from "./workspace.controller";
import { listWorkspaceProjects, createWorkspaceProject } from "../projects/project.controller";
import { searchWorkspace } from "../search/search.controller";

export const workspaceRouter = Router();

workspaceRouter.get("/", listWorkspaces);
workspaceRouter.post("/", validateBody(workspaceCreateSchema), createWorkspace);
workspaceRouter.get("/:workspaceId", getWorkspace);
workspaceRouter.patch("/:workspaceId", validateBody(workspaceUpdateSchema), updateWorkspace);
workspaceRouter.get("/:workspaceId/projects", listWorkspaceProjects);
workspaceRouter.post("/:workspaceId/projects", createWorkspaceProject);
workspaceRouter.get("/:workspaceId/search", searchWorkspace);
