import { z } from "zod";

export const aiScreenTypeSchema = z.enum([
  "crud",
  "file_upload",
  "search_filter",
  "auth_permission",
  "dashboard",
  "notification",
  "general"
]);

export const aiTestTypeSchema = z.enum(["happy_path", "exception", "permission", "boundary"]);

export const prioritySchema = z.enum(["low", "medium", "high", "critical"]);

export const generateDraftsRequestSchema = z.object({
  featureName: z.string().trim().min(2).max(80),
  featureDescription: z.string().trim().min(5).max(3000),
  screenType: aiScreenTypeSchema,
  testTypes: z.array(aiTestTypeSchema).min(1).max(4),
  priority: prioritySchema.default("medium"),
  tags: z.array(z.string().trim().min(1).max(40)).max(12).default([]),
  maxDrafts: z.number().int().min(1).max(10).default(6),
  locale: z.enum(["ko", "en"]).default("ko")
});

export const aiDraftStepSchema = z.object({
  order: z.number().int().positive(),
  action: z.string().trim().min(1).max(500),
  expectedResult: z.string().trim().min(1).max(500)
});

export const aiDraftSchema = z.object({
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().min(1).max(1000),
  preconditions: z.string().trim().min(1).max(1000),
  priority: prioritySchema,
  status: z.literal("draft"),
  tags: z.array(z.string().trim().min(1).max(40)).max(12),
  steps: z.array(aiDraftStepSchema).min(1).max(10)
});

export const aiDraftResponseSchema = z.object({
  drafts: z.array(aiDraftSchema).min(1).max(10)
});

export type GenerateDraftsRequest = z.infer<typeof generateDraftsRequestSchema>;
export type AiDraftResponse = z.infer<typeof aiDraftResponseSchema>;
