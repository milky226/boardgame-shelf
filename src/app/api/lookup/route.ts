import { NextResponse } from "next/server";
import { boardlifeSearchUrl, lookupGame } from "@/lib/lookup";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 45;

/**
 * POST /api/lookup   body: { title: string }
 * GET  /api/lookup?title=스플렌더
 *
 * 보드라이프 → BGG → Gemini 순서로 시도하고, 어디서 가져왔는지(source)와
 * 보드라이프 검색 링크를 함께 돌려줍니다. NAVER API HUB 이미지 검색은 정보 조회와
 * 별개로 함께 돌아서 한국판 상자 이미지(`coverImage`·`imageCandidates`)를 담습니다.
 * 실패해도 200으로 manual을 돌려줘 화면이 막히지 않습니다.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "요청을 읽지 못했어요." }, { status: 400 });
  }
  const title = typeof (body as { title?: unknown })?.title === "string"
    ? String((body as { title: string }).title)
    : "";
  if (!title.trim()) {
    return NextResponse.json(
      { error: "게임 이름을 먼저 적어 주세요.", boardlifeUrl: boardlifeSearchUrl("") },
      { status: 400 },
    );
  }
  const result = await lookupGame(title);
  return NextResponse.json(result);
}

export async function GET(request: Request) {
  const title = new URL(request.url).searchParams.get("title") ?? "";
  if (!title.trim()) {
    return NextResponse.json(
      { error: "게임 이름을 먼저 적어 주세요.", boardlifeUrl: boardlifeSearchUrl("") },
      { status: 400 },
    );
  }
  const result = await lookupGame(title);
  return NextResponse.json(result);
}
