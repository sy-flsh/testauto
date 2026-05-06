import { Router } from "express";
import { validateBody } from "../../middleware/validate";
import { defectUpdateSchema, deleteDefect, getDefect, updateDefect } from "./defect.controller";

export const defectRouter = Router();

defectRouter.get("/:defectId", getDefect);
defectRouter.patch("/:defectId", validateBody(defectUpdateSchema), updateDefect);
defectRouter.delete("/:defectId", deleteDefect);
