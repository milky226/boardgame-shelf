/**
 * 사진(상자·영수증)에서 게임 목록을 읽는 로직 (서버 전용 · Gemini)
 */
import type { ExtractedGame } from "@/types/boardgame";
import { geminiJson } from "@/lib/gemini";

export type PhotoInput = { dataUrl: string; index: number };

export const MAX_PHOTOS = 8;
const MAX_BASE64_CHARS = 5_500_000; // 사진 한 장당 약 4MB

const EXTRACT_SCHEMA: Record<string, unknown> = {
  type: "OBJECT",
  properties: {
    kind: {
      type: "STRING",
      enum: ["box", "receipt", "mixed"],
      description: "사진 종류: 상자 사진(box), 영수증(receipt), 섞여 있음(mixed)",
    },
    items: {
      type: "ARRAY",
      description: "사진에서 읽은 게임 목록",
      items: {
        type: "OBJECT",
        properties: {
          title: { type: "STRING", description: "게임 이름 (상자에 적힌 이름, 한국어 우선)" },
          originalTitle: { type: "STRING", nullable: true, description: "원제(영문 등)" },
          price: { type: "INTEGER", nullable: true, description: "구입 가격(원). 모르면 null" },
          quantity: { type: "INTEGER", description: "수량 (기본 1)" },
          purchasePlace: { type: "STRING", nullable: true, description: "구입처 상호명" },
          purchaseDate: {
            type: "STRING",
            nullable: true,
            description: "구매 날짜 YYYY-MM-DD",
          },
          sourcePhotoIndex: { type: "INTEGER", description: "이 항목을 읽은 사진 번호 (0부터)" },
          kind: {
            type: "STRING",
            enum: ["box", "receipt"],
            description: "이 항목의 출처: 상자 사진이면 box, 영수증이면 receipt",
          },
        },
        required: ["title", "quantity", "sourcePhotoIndex"],
      },
    },
  },
  required: ["kind", "items"],
};

const SYSTEM_PROMPT = `너는 보드게임 수집가의 사진 정리 도우미다.
사진은 두 종류다.
1) 보드게임 상자 사진: 상자 앞면·옆면에 적힌 게임 이름을 읽는다. 한 사진에 여러 상자가 있으면 각각 한 항목으로 만든다.
2) 영수증 사진: 구입한 게임 이름, 가격, 수량, 구입처(가게 이름), 구매 날짜를 읽는다.

규칙:
- 사진에 실제로 보이는 게임만 적는다. 추측으로 게임을 추가하지 않는다.
- 게임 이름은 상자나 영수증에 적힌 그대로 적고, 한국어 정식 이름이 보이면 그것을 title로 쓴다. 영문 이름만 보이면 title에 그대로 쓰고 originalTitle도 같은 값으로 둔다.
- 영수증에서 봉투값·배송비·할인·적립·포인트 같은 게임이 아닌 줄은 넣지 않는다.
- 가격은 원 단위 정수(예: 45000). 할인 후 실제 결제 금액을 쓴다. 알 수 없으면 null.
- 수량은 영수증에 적힌 개수, 없으면 1.
- 구입처는 영수증에 찍힌 상호명(예: 보드게임몰, 교보문고 광주점, 쿠팡). 모르면 null.
- 구매 날짜는 영수증에 적힌 날짜를 YYYY-MM-DD로. 모르면 null.
- sourcePhotoIndex는 그 항목을 읽은 사진의 번호(0부터)다.
- 읽을 수 있는 게임이 없으면 items를 빈 배열로 둔다.`;

function parseDataUrl(dataUrl: string): { mimeType: string; data: string } | null {
  const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/.exec(dataUrl.trim());
  if (!match) return null;
  return { mimeType: match[1], data: match[2] };
}

function normalizeDate(value: string | null | undefined): string | undefined {
  if (!value) return undefined;
  const cleaned = value.trim();
  const iso = cleaned.match(/^(\d{4})[-./년\s]+(\d{1,2})[-./월\s]+(\d{1,2})/);
  if (!iso) return undefined;
  const [, y, m, d] = iso;
  const month = m.padStart(2, "0");
  const day = d.padStart(2, "0");
  const year = Number(y);
  const monthNum = Number(month);
  const dayNum = Number(day);
  if (year < 1980 || year > 2100 || monthNum < 1 || monthNum > 12 || dayNum < 1 || dayNum > 31) {
    return undefined;
  }
  return `${y}-${month}-${day}`;
}

export type ExtractOutcome =
  | { ok: true; model: string; kind: "box" | "receipt" | "mixed"; items: ExtractedGame[]; warnings: string[] }
  | { ok: false; message: string; status?: number };

export async function extractFromPhotos(photos: PhotoInput[]): Promise<ExtractOutcome> {
  if (photos.length === 0) {
    return { ok: false, message: "사진을 먼저 올려 주세요.", status: 400 };
  }
  if (photos.length > MAX_PHOTOS) {
    return { ok: false, message: `사진은 한 번에 ${MAX_PHOTOS}장까지 읽을 수 있어요.`, status: 400 };
  }

  const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [
    { text: `사진 ${photos.length}장을 읽어 게임 목록을 만들어 줘.` },
  ];

  for (const photo of photos) {
    const parsed = parseDataUrl(photo.dataUrl);
    if (!parsed) {
      return { ok: false, message: "사진 형식을 읽지 못했어요. JPG·PNG 사진으로 다시 올려 주세요.", status: 400 };
    }
    if (parsed.data.length > MAX_BASE64_CHARS) {
      return { ok: false, message: "사진 한 장이 너무 커요. 조금 작게 찍어 다시 올려 주세요.", status: 413 };
    }
    parts.push({ text: `사진 ${photo.index}:` });
    parts.push({ inlineData: { mimeType: parsed.mimeType, data: parsed.data } });
  }

  const result = await geminiJson({
    systemInstruction: SYSTEM_PROMPT,
    parts,
    schema: EXTRACT_SCHEMA,
    temperature: 0.1,
    timeoutMs: 55_000,
  });

  if (!result.ok) {
    return {
      ok: false,
      message: result.error,
      status: result.status && result.status >= 400 ? result.status : 502,
    };
  }

  const data = result.data as {
    kind?: string;
    items?: Array<{
      title?: string;
      originalTitle?: string | null;
      price?: number | null;
      quantity?: number | null;
      purchasePlace?: string | null;
      purchaseDate?: string | null;
      sourcePhotoIndex?: number | null;
      kind?: string | null;
    }>;
  };

  const kind: "box" | "receipt" | "mixed" =
    data.kind === "receipt" ? "receipt" : data.kind === "mixed" ? "mixed" : "box";

  const items: ExtractedGame[] = [];
  for (const raw of data.items ?? []) {
    const title = (raw.title ?? "").trim().slice(0, 80);
    if (!title) continue;
    const quantity = Math.min(99, Math.max(1, Math.round(Number(raw.quantity) || 1)));
    const price =
      typeof raw.price === "number" && Number.isFinite(raw.price) && raw.price > 0
        ? Math.round(raw.price)
        : null;
    const photoIndex = Math.min(
      photos.length - 1,
      Math.max(0, Math.round(Number(raw.sourcePhotoIndex) || 0)),
    );
    items.push({
      title,
      originalTitle: raw.originalTitle?.trim() || undefined,
      price,
      quantity,
      purchasePlace: raw.purchasePlace?.trim().slice(0, 40) || undefined,
      purchaseDate: normalizeDate(raw.purchaseDate),
      sourcePhotoIndex: photoIndex,
      kind: raw.kind === "receipt" ? "receipt" : "box",
    });
  }

  const warnings: string[] = [];
  if (items.length === 0) {
    warnings.push("사진에서 게임 이름을 찾지 못했어요. 이름이 잘 보이게 다시 찍거나 직접 입력해 주세요.");
  }
  if (items.length >= 2 && items.filter((item) => item.price === null).length === items.length) {
    warnings.push("가격이 사진에 없어 비워 두었어요. 필요한 항목만 직접 채워 주세요.");
  }

  return { ok: true, model: result.model, kind, items, warnings };
}
