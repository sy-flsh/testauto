import { Router } from "express";
import { validateBody } from "../../middleware/validate";
import {
  deleteQualityAction,
  getQualityAction,
  qualityActionUpdateSchema,
  updateQualityAction
} from "./qualityAction.controller";

export const qualityActionRouter = Router();

qualityActionRouter.get("/:actionId", getQualityAction);
qualityActionRouter.patch("/:actionId", validateBody(qualityActionUpdateSchema), updateQualityAction);
qualityActionRouter.delete("/:actionId", deleteQualityAction);
