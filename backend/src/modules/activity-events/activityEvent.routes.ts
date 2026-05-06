import { Router } from "express";
import { getProjectActivityEvents } from "./activityEvent.controller";

export const activityEventRouter = Router();

activityEventRouter.get("/projects/:projectId", getProjectActivityEvents);
