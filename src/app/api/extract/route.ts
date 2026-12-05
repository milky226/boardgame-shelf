import { NextResponse } from "next/server";
import { extractFromPhotos, MAX_PHOTOS, type PhotoInput } from "@/lib/extract";
import { geminiApiKey, GEMINI_NOT_CONFIGURED_MESSAGE } from "@/lib/gemini";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * POST /api/extract
 * body: { images: Array<{ dataUrl: string; index?: number } | string> }
 *
 * GEMINI_API_KEY가 없으면 200으로 { configured: false, message } 를 돌려주고,
 * 화면은 직접 입력·예시 채우기로 계속 진행할 수 있습니다.
 */
export async function POST(request: Request) {
  if (!geminiApiKey()) {
    return NextResponse.json({
      configured: false,
      message: GEMINI_NOT_CONFIGURED_MESSAGE,
      items: [],
    });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { configured: true, error: "요청을 읽지 못했어요.", items: [] },
      { status: 400 },
    );
  }

  const rawImages = (body as { images?: unknown })?.images;
  if (!Array.isArray(rawImages) || rawImages.length === 0) {
    return NextResponse.json(
      { configured: true, error: "사진을 먼저 올려 주세요.", items: [] },
      { status: 400 },
    );
  }
  if (rawImages.length > MAX_PHOTOS) {
    return NextResponse.json(
      { configured: true, error: `사진은 한 번에 ${MAX_PHOTOS}장까지 읽을 수 있어요.`, items: [] },
      { status: 400 },
    );
  }

  const photos: PhotoInput[] = rawImages.map((item, index) => {
    if (typeof item === "string") return { dataUrl: item, index };
    const record = item as { dataUrl?: string; index?: number };
    return {
      dataUrl: typeof record.dataUrl === "string" ? record.dataUrl : "",
      index: typeof record.index === "number" ? record.index : index,
    };
  });

  if (photos.some((photo) => !photo.dataUrl)) {
    return NextResponse.json(
      { configured: true, error: "사진 데이터가 비어 있어요.", items: [] },
      { status: 400 },
    );
  }

  const outcome = await extractFromPhotos(photos);
  if (!outcome.ok) {
    return NextResponse.json(
      { configured: true, error: outcome.message, items: [] },
      { status: outcome.status && outcome.status >= 400 && outcome.status < 600 ? outcome.status : 502 },
    );
  }

  return NextResponse.json({
    configured: true,
    model: outcome.model,
    kind: outcome.kind,
    items: outcome.items,
    warnings: outcome.warnings,
  });
}
