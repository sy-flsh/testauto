import { z } from "zod";
import { asyncHandler } from "../../utils/asyncHandler";
import { workspaceService } from "./workspace.service";

export const workspaceCreateSchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
  description: z.string().optional()
});

export const workspaceUpdateSchema = workspaceCreateSchema.partial();

export const listWorkspaces = asyncHandler(async (_req, res) => {
  const workspaces = await workspaceService.list();
  res.json({ data: workspaces });
});

export const getWorkspace = asyncHandler(async (req, res) => {
  const workspace = await workspaceService.findById(req.params.workspaceId as string);
  res.json({ data: workspace });
});

export const createWorkspace = asyncHandler(async (req, res) => {
  const workspace = await workspaceService.create(req.body);
  res.status(201).json({ data: workspace });
});

export const updateWorkspace = asyncHandler(async (req, res) => {
  const workspace = await workspaceService.update(req.params.workspaceId as string, req.body);
  res.json({ data: workspace });
});
