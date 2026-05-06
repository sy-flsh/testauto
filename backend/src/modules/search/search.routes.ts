import { Router } from "express";
import { searchWorkspace } from "./search.controller";

export const searchRouter = Router();

searchRouter.get("/workspaces/:workspaceId", searchWorkspace);
