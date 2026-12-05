/**
 * Google Gemini REST API 얇은 래퍼 (서버 전용)
 * ─────────────────────────────────────────────────────────────
 * SDK 없이 native fetch로만 호출합니다. `GEMINI_API_KEY`가 없으면
 * 호출하지 않고 `configured: false` 상태를 돌려줍니다.
 */

// 2026-12 기준: gemini-2.5-flash·gemini-2.0-flash는 신규 키에서 404로 막혀 있어
// 현재 GA + 무료 티어가 되는 Flash 계열을 앞에 둡니다. 앞에서부터 순서대로 시도합니다.
const DEFAULT_MODELS = ["gemini-3.8-flash", "gemini-3.5-flash-lite", "gemini-2.5-flash-lite"];

export function geminiApiKey(): string | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  return key ? key : null;
}

export function geminiModels(): string[] {
  const preferred = process.env.GEMINI_MODEL?.trim();
  const list = preferred ? [preferred, ...DEFAULT_MODELS] : DEFAULT_MODELS;
  return [...new Set(list)];
}

export const GEMINI_NOT_CONFIGURED_MESSAGE =
  "사진 인식(Gemini)이 아직 설정되지 않았어요. .env.local에 GEMINI_API_KEY를 넣으면 켜집니다. 지금은 직접 입력하거나 예시로 채워 확인할 수 있어요.";

export type GeminiPart = { text: string } | { inlineData: { mimeType: string; data: string } };

type GeminiJsonResult =
  | { ok: true; data: unknown; model: string }
  | { ok: false; error: string; status?: number; model?: string };

/**
 * JSON 응답을 강제해 한 번에 구조화된 값을 받습니다.
 * 모델이 없거나(404) 더 이상 지원되지 않으면 다음 모델로 한 번 더 시도합니다.
 */
export async function geminiJson(options: {
  parts: GeminiPart[];
  schema: Record<string, unknown>;
  systemInstruction?: string;
  temperature?: number;
  timeoutMs?: number;
}): Promise<GeminiJsonResult> {
  const key = geminiApiKey();
  if (!key) return { ok: false, error: GEMINI_NOT_CONFIGURED_MESSAGE, status: 0 };

  const timeoutMs = options.timeoutMs ?? 60_000;
  let lastError = "Gemini 호출에 실패했어요.";
  let lastStatus: number | undefined;

  /** 한 번의 호출. 스키마가 거부되면(400) 스키마 없이 한 번 더 시도합니다. */
  const call = async (model: string, withSchema: boolean): Promise<Response> => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const generationConfig: Record<string, unknown> = {
        temperature: options.temperature ?? 0.1,
        responseMimeType: "application/json",
      };
      if (withSchema) generationConfig.responseSchema = options.schema;
      const body: Record<string, unknown> = {
        contents: [{ role: "user", parts: options.parts }],
        generationConfig,
      };
      if (options.systemInstruction) {
        body.systemInstruction = { parts: [{ text: options.systemInstruction }] };
      }
      return await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": key,
          },
          body: JSON.stringify(body),
          signal: controller.signal,
          cache: "no-store",
        },
      );
    } finally {
      clearTimeout(timer);
    }
  };

  for (const model of geminiModels()) {
    let withSchema = true;
    try {
      let response = await call(model, withSchema);

      if (response.status === 400) {
        const errorText = await response.text().catch(() => "");
        if (/api key|api_key|API_KEY_INVALID|permission/i.test(errorText)) {
          return {
            ok: false,
            error: "Gemini 키가 올바르지 않거나 사용할 수 없어요. GEMINI_API_KEY를 확인해 주세요.",
            status: 400,
            model,
          };
        }
        // 응답 스키마가 거부된 경우: 스키마 없이 JSON만 요청해 한 번 더.
        withSchema = false;
        response = await call(model, withSchema);
        if (response.status === 400) {
          const secondText = await response.text().catch(() => "");
          return {
            ok: false,
            error: /api key/i.test(secondText)
              ? "Gemini 키가 올바르지 않거나 사용할 수 없어요. GEMINI_API_KEY를 확인해 주세요."
              : "Gemini가 요청을 거부했어요. 잠시 뒤 다시 시도해 주세요.",
            status: 400,
            model,
          };
        }
      }

      if (!response.ok) {
        lastStatus = response.status;
        lastError =
          response.status === 401 || response.status === 403
            ? "Gemini 키가 올바르지 않거나 이 모델을 쓸 수 없어요. GEMINI_API_KEY를 확인해 주세요."
            : response.status === 404
              ? `Gemini 모델(${model})을 찾을 수 없어요.`
              : response.status === 429
                ? "Gemini 사용량이 잠시 초과했어요. 1분 뒤 다시 시도해 주세요."
                : `Gemini 응답 오류 (${response.status})`;
        if (response.status === 404) continue; // 다음 모델로
        return { ok: false, error: lastError, status: response.status, model };
      }

      const payload = (await response.json()) as {
        candidates?: Array<{
          content?: { parts?: Array<{ text?: string }> };
          finishReason?: string;
        }>;
        promptFeedback?: { blockReason?: string };
      };

      if (payload.promptFeedback?.blockReason) {
        return {
          ok: false,
          error: "사진이 안전 정책에 걸려 읽지 못했어요. 다른 사진으로 시도해 주세요.",
          status: 422,
          model,
        };
      }

      const text = (payload.candidates?.[0]?.content?.parts ?? [])
        .map((part) => part.text ?? "")
        .join("")
        .trim();

      if (!text) {
        lastError = "Gemini가 빈 응답을 보냈어요. 사진이 흐리면 다시 찍어 주세요.";
        continue;
      }

      const parsed = parseJsonLoose(text);
      if (!parsed.ok) {
        lastError = "Gemini 응답을 해석하지 못했어요.";
        continue;
      }
      return { ok: true, data: parsed.value, model };
    } catch (error) {
      const aborted = error instanceof Error && error.name === "AbortError";
      lastError = aborted
        ? "Gemini 응답이 너무 늦어요. 잠시 뒤 다시 시도해 주세요."
        : "Gemini에 연결하지 못했어요. 네트워크를 확인해 주세요.";
    }
  }

  // 모든 모델이 404였을 때는 마지막 모델만이 아니라 시도한 목록 전체를 알려 줍니다.
  if (lastStatus === 404) {
    lastError = `Gemini 모델(${geminiModels().join(", ")})을 찾을 수 없어요.`;
  }
  return { ok: false, error: lastError, status: lastStatus };
}

function parseJsonLoose(text: string): { ok: true; value: unknown } | { ok: false } {
  const cleaned = text
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();
  try {
    return { ok: true, value: JSON.parse(cleaned) };
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try {
        return { ok: true, value: JSON.parse(cleaned.slice(start, end + 1)) };
      } catch {
        /* noop */
      }
    }
    return { ok: false };
  }
}
