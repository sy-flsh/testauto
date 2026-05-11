import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const defaultCorsOrigins = ["http://localhost:5173", "http://127.0.0.1:5173"];

function parseOrigins(value?: string) {
  return value
    ? value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
    : [];
}

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  API_PREFIX: z.string().default("/api"),
  DATABASE_URL: z.string().url(),
  CORS_ORIGIN: z.string().optional(),
  FRONTEND_ORIGIN: z.string().optional(),
  LOG_LEVEL: z.string().default("debug"),
  OPENAI_API_KEY: z.string().optional(),
  OPENAI_TEST_CASE_MODEL: z.string().default("gpt-4o-mini"),
  OPENAI_TEST_CASE_TIMEOUT_MS: z.coerce.number().int().positive().default(15000),
  AI_TEST_CASE_MAX_DRAFTS: z.coerce.number().int().positive().max(10).default(6),
  AI_TEST_CASE_DAILY_LIMIT: z.coerce.number().int().positive().optional(),
  AI_TEST_CASE_MONTHLY_LIMIT: z.coerce.number().int().positive().optional()
});

export const env = envSchema.parse(process.env);

export const corsOrigins = Array.from(
  new Set([
    ...defaultCorsOrigins,
    ...parseOrigins(env.CORS_ORIGIN),
    ...parseOrigins(env.FRONTEND_ORIGIN)
  ])
);
