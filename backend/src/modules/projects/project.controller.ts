import { z } from "zod";
import { validateBody } from "../../middleware/validate";
import { asyncHandler } from "../../utils/asyncHandler";
import { projectService } from "./project.service";

export const projectCreateSchema = z.object({
  key: z.string().min(1),
  name: z.string().min(1),
  description: z.string().optional(),
  status: z.enum(["active", "paused", "archived"]).optional()
});

export const projectUpdateSchema = projectCreateSchema.partial();

export const listWorkspaceProjects = asyncHandler(async (req, res) => {
  const projects = await projectService.listByWorkspace(req.params.workspaceId as string);
  res.json({ data: projects });
});

export const createWorkspaceProject = [
  validateBody(projectCreateSchema),
  asyncHandler(async (req, res) => {
    const project = await projectService.create({
      workspaceId: req.params.workspaceId as string,
      ...req.body
    });
    res.status(201).json({ data: project });
  })
];

export const getProject = asyncHandler(async (req, res) => {
  const project = await projectService.findById(req.params.projectId as string);
  res.json({ data: project });
});

export const updateProject = asyncHandler(async (req, res) => {
  const project = await projectService.update(req.params.projectId as string, req.body);
  res.json({ data: project });
});

export const deleteProject = asyncHandler(async (req, res) => {
  const project = await projectService.delete(req.params.projectId as string);
  res.json({ data: project });
});
