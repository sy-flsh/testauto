import { asyncHandler } from "../../utils/asyncHandler";
import { listProjectActivityEvents } from "./activityEvent.service";

export const getProjectActivityEvents = asyncHandler(async (req, res) => {
  const events = await listProjectActivityEvents(req.params.projectId as string);
  res.json({ data: events });
});
