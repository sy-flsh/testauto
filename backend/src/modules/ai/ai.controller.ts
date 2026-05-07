import { env } from "../../config/env";
import { validateBody } from "../../middleware/validate";
import { asyncHandler } from "../../utils/asyncHandler";
import { aiService } from "./ai.service";
import { generateDraftsRequestSchema } from "./ai.schema";

export const createAiTestCaseDrafts = [
  validateBody(
    generateDraftsRequestSchema.superRefine((value, context) => {
      if (value.maxDrafts > env.AI_TEST_CASE_MAX_DRAFTS) {
        context.addIssue({
          code: "custom",
          path: ["maxDrafts"],
          message: `maxDrafts must be less than or equal to ${env.AI_TEST_CASE_MAX_DRAFTS}.`
        });
      }
    })
  ),
  asyncHandler(async (req, res) => {
    const result = await aiService.generateTestCaseDrafts(req.body);
    res.json({ data: result });
  })
];
