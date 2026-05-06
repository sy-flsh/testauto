import { z } from "zod";
import { validateBody } from "../../middleware/validate";
import { asyncHandler } from "../../utils/asyncHandler";
import { qualityActionService } from "./qualityAction.service";

export const qualityActionCreateSchema = z.object({
  type: z.enum(["triage", "retest", "investigate", "release_risk", "follow_up"]),
  title: z.string().min(1),
  description: z.string().optional(),
  status: z.enum(["open", "in_progress", "done", "on_hold"]).optional(),
  priority: z.enum(["low", "medium", "high", "critical"]).optional(),
  assignee: z.string().optional(),
  sourceType: z.string().optional(),
  sourceId: z.string().optional(),
  dueDate: z.string().datetime().nullable().optional()
});

export const qualityActionUpdateSchema = qualityActionCreateSchema.partial();

export const listProjectQualityActions = asyncHandler(async (req, res) => {
  const actions = await qualityActionService.listByProject(req.params.projectId as string);
  res.json({ data: actions });
});

export const createProjectQualityAction = [
  validateBody(qualityActionCreateSchema),
  asyncHandler(async (req, res) => {
    const action = await qualityActionService.create(req.params.projectId as string, req.body);
    res.status(201).json({ data: action });
  })
];

export const getQualityAction = asyncHandler(async (req, res) => {
  const action = await qualityActionService.findById(req.params.actionId as string);
  res.json({ data: action });
});

export const updateQualityAction = asyncHandler(async (req, res) => {
  const action = await qualityActionService.update(req.params.actionId as string, req.body);
  res.json({ data: action });
});

export const deleteQualityAction = asyncHandler(async (req, res) => {
  const action = await qualityActionService.delete(req.params.actionId as string);
  res.json({ data: action });
});
