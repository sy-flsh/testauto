import type { AiDraftResponse, GenerateDraftsRequest } from "./ai.schema";
import { generateDraftsWithOpenAI } from "./openaiClient";

const fallbackMessages: Record<string, string> = {
  OPENAI_API_KEY_MISSING: "AI 생성 설정을 확인해야 합니다. 기본 생성 방식으로 초안을 만들 수 있습니다.",
  OPENAI_RATE_LIMIT: "AI 생성 요청이 일시적으로 제한되었습니다. 기본 생성 방식으로 초안을 만들 수 있습니다.",
  OPENAI_AUTH_FAILED: "AI 생성 설정을 확인해야 합니다. 기본 생성 방식으로 초안을 만들 수 있습니다.",
  OPENAI_TIMEOUT: "AI 응답이 지연되었습니다. 기본 생성 방식으로 초안을 만들 수 있습니다.",
  OPENAI_EMPTY_DRAFTS: "AI가 초안을 반환하지 않았습니다. 기본 생성 방식으로 초안을 만들 수 있습니다.",
  OPENAI_GENERATION_FAILED: "AI 초안 생성에 실패했습니다. 기본 생성 방식으로 초안을 만들 수 있습니다."
};

export const aiService = {
  async generateTestCaseDrafts(input: GenerateDraftsRequest) {
    try {
      const result = await generateDraftsWithOpenAI(input);

      return {
        drafts: result.drafts.map((draft: AiDraftResponse["drafts"][number], index: number) => ({
          clientDraftId: `openai-draft-${Date.now()}-${index}`,
          ...draft,
          source: "openai" as const
        })),
        usage: result.usage,
        fallbackRequired: false,
        fallbackUsed: false,
        message: null
      };
    } catch (error) {
      const code =
        error instanceof Error && "code" in error && typeof error.code === "string"
          ? error.code
          : "OPENAI_GENERATION_FAILED";

      return {
        drafts: [],
        usage: null,
        fallbackRequired: true,
        fallbackUsed: false,
        message: fallbackMessages[code] ?? fallbackMessages.OPENAI_GENERATION_FAILED
      };
    }
  }
};
