import { asyncHandler } from "../../utils/asyncHandler";
import { searchService } from "./search.service";

export const searchWorkspace = asyncHandler(async (req, res) => {
  const query = typeof req.query.q === "string" ? req.query.q : "";
  const results = await searchService.searchWorkspace(req.params.workspaceId as string, query);
  res.json({ data: results });
});
