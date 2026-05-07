import OpenAI from "openai";
import { env } from "../../config/env";
import type { GenerateDraftsRequest } from "./ai.schema";
import { aiDraftResponseSchema } from "./ai.schema";

export class AiGenerationError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly statusCode = 502
  ) {
    super(message);
  }
}

const client = env.OPENAI_API_KEY
  ? new OpenAI({
      apiKey: env.OPENAI_API_KEY,
      timeout: env.OPENAI_TEST_CASE_TIMEOUT_MS
    })
  : null;

const testCaseDraftsJsonSchema = {
  type: "object",
  additionalProperties: false,
  required: ["drafts"],
  properties: {
    drafts: {
      type: "array",
      minItems: 1,
      maxItems: 10,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["title", "description", "preconditions", "priority", "status", "tags", "steps"],
        properties: {
          title: { type: "string" },
          description: { type: "string" },
          preconditions: { type: "string" },
          priority: {
            type: "string",
            enum: ["low", "medium", "high", "critical"]
          },
          status: {
            type: "string",
            enum: ["draft"]
          },
          tags: {
            type: "array",
            items: { type: "string" }
          },
          steps: {
            type: "array",
            minItems: 1,
            maxItems: 10,
            items: {
              type: "object",
              additionalProperties: false,
              required: ["order", "action", "expectedResult"],
              properties: {
                order: { type: "integer" },
                action: { type: "string" },
                expectedResult: { type: "string" }
              }
            }
          }
        }
      }
    }
  }
};

export async function generateDraftsWithOpenAI(input: GenerateDraftsRequest) {
  if (!client) {
    throw new AiGenerationError("OpenAI API key is not configured.", "OPENAI_API_KEY_MISSING", 503);
  }

  try {
    const response = await client.responses.create({
      model: env.OPENAI_TEST_CASE_MODEL,
      input: [
        {
          role: "system",
          content:
            "You are a senior QA engineer. Generate concise, practical test case drafts. Return only structured data that matches the schema."
        },
        {
          role: "user",
          content: [
            `Locale: ${input.locale}`,
            `Feature name: ${input.featureName}`,
            `Feature description: ${input.featureDescription}`,
            `Screen type: ${input.screenType}`,
            `Test types: ${input.testTypes.join(", ")}`,
            `Default priority: ${input.priority}`,
            `Tags: ${input.tags.join(", ") || "none"}`,
            `Maximum drafts: ${input.maxDrafts}`,
            "Use the feature name as the main basis for test case titles.",
            "Do not copy the full feature description into titles or step actions.",
            "Aim for titles under 40 Korean characters when locale is ko.",
            "Write natural titles ending with 확인 or 검증 when locale is ko.",
            "Use the feature description only as requirement context for descriptions, preconditions, steps, and expected results.",
            "Step actions must be short, concrete, executable sentences.",
            "Each draft must have a clear title, description, preconditions, draft status, tags, and ordered test steps."
          ].join("\n")
        }
      ],
      text: {
        format: {
          type: "json_schema",
          name: "test_case_drafts",
          strict: true,
          schema: testCaseDraftsJsonSchema
        }
      }
    });

    const outputText = response.output_text;

    if (!outputText) {
      throw new AiGenerationError("OpenAI returned no output text.", "OPENAI_EMPTY_DRAFTS", 502);
    }

    const parsed = aiDraftResponseSchema.parse(JSON.parse(outputText));

    if (!parsed?.drafts?.length) {
      throw new AiGenerationError("OpenAI returned no drafts.", "OPENAI_EMPTY_DRAFTS", 502);
    }

    return {
      drafts: parsed.drafts.slice(0, input.maxDrafts),
      usage: response.usage
        ? {
            inputTokens: response.usage.input_tokens,
            outputTokens: response.usage.output_tokens,
            totalTokens: response.usage.total_tokens,
            estimatedCost: null
          }
        : null
    };
  } catch (error) {
    if (error instanceof AiGenerationError) {
      throw error;
    }

    const status = typeof error === "object" && error && "status" in error ? Number(error.status) : 502;

    if (status === 429) {
      throw new AiGenerationError("OpenAI rate limit exceeded.", "OPENAI_RATE_LIMIT", 429);
    }

    if (status === 401 || status === 403) {
      throw new AiGenerationError("OpenAI authentication failed.", "OPENAI_AUTH_FAILED", 503);
    }

    if (error instanceof Error && error.name === "APIConnectionTimeoutError") {
      throw new AiGenerationError("OpenAI request timed out.", "OPENAI_TIMEOUT", 504);
    }

    throw new AiGenerationError("OpenAI draft generation failed.", "OPENAI_GENERATION_FAILED", 502);
  }
}
