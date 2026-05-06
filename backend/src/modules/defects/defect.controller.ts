import { z } from "zod";
import { validateBody } from "../../middleware/validate";
import { asyncHandler } from "../../utils/asyncHandler";
import { defectService } from "./defect.service";

export const defectCreateSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  status: z.enum(["open", "in_progress", "resolved", "closed"]).optional(),
  severity: z.enum(["low", "medium", "high", "critical"]).optional(),
  priority: z.enum(["low", "medium", "high", "critical"]).optional(),
  assignee: z.string().optional(),
  releaseBlocking: z.boolean().optional(),
  retestStatus: z.enum(["not_ready", "ready", "passed", "failed"]).optional(),
  testCaseIds: z.array(z.string()).optional(),
  runResultIds: z.array(z.string()).optional()
});

export const defectUpdateSchema = defectCreateSchema.partial();

export const listProjectDefects = asyncHandler(async (req, res) => {
  const defects = await defectService.listByProject(req.params.projectId as string);
  res.json({ data: defects });
});

export const createProjectDefect = [
  validateBody(defectCreateSchema),
  asyncHandler(async (req, res) => {
    const defect = await defectService.create(req.params.projectId as string, req.body);
    res.status(201).json({ data: defect });
  })
];

export const getDefect = asyncHandler(async (req, res) => {
  const defect = await defectService.findById(req.params.defectId as string);
  res.json({ data: defect });
});

export const updateDefect = asyncHandler(async (req, res) => {
  const defect = await defectService.update(req.params.defectId as string, req.body);
  res.json({ data: defect });
});

export const deleteDefect = asyncHandler(async (req, res) => {
  const defect = await defectService.delete(req.params.defectId as string);
  res.json({ data: defect });
});
