import { NextResponse } from "next/server";

/**
 * 보드라이프 박스 이미지 대신 내려주는 통로
 * ─────────────────────────────────────────────────────────────
 * 표(`boardlife-index.ts`)에 있는 박스 사진은 `https://img.boardlife.co.kr/...` 주소입니다.
 * 그 주소를 브라우저에서 <img>로 바로 걸면 사이트에 따라 보이지 않을 수 있어
 * (교차 출처 이미지 차단·리퍼러 검사 등), 서버가 대신 받아 같은 주소(우리 도메인)에서 내려줍니다.
 * · 허용 주소: https://img.boardlife.co.kr/ 아래만 (열린 프록시가 되지 않도록 호스트를 고정)
 * · 이미지가 아니면 415, 받지 못하면 404 → 화면(BoxCover)은 조용히 placeholder로 돌아갑니다.
 * · 한 번 받은 이미지는 CDN·브라우저가 오래 보관합니다(주소가 판본별로 고정).
 *
 * GET /api/cover?url=https%3A%2F%2Fimg.boardlife.co.kr%2F...
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_HOSTS = new Set(["img.boardlife.co.kr"]);
const ALLOWED_PREFIX = "https://img.boardlife.co.kr/";

const UPSTREAM_HEADERS = {
  // 보드라이프가 리퍼러를 보는 경우를 대비해 게임 페이지를 가리킵니다.
  Referer: "https://boardlife.co.kr/",
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
  Accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
};

function badRequest(message: string, status: number) {
  return new NextResponse(message, {
    status,
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}

export async function GET(request: Request) {
  const target = new URL(request.url).searchParams.get("url")?.trim() ?? "";
  if (!target.startsWith(ALLOWED_PREFIX)) return badRequest("보드라이프 이미지 주소만 받습니다.", 400);

  let parsed: URL;
  try {
    parsed = new URL(target);
  } catch {
    return badRequest("주소를 읽지 못했어요.", 400);
  }
  if (parsed.protocol !== "https:" || !ALLOWED_HOSTS.has(parsed.hostname)) {
    return badRequest("보드라이프 이미지 주소만 받습니다.", 400);
  }

  let upstream: Response;
  try {
    upstream = await fetch(parsed.toString(), {
      headers: UPSTREAM_HEADERS,
      signal: AbortSignal.timeout(8_000),
      cache: "no-store",
      redirect: "follow",
    });
  } catch {
    return badRequest("이미지를 받지 못했어요.", 502);
  }

  if (!upstream.ok || !upstream.body) return badRequest("이미지를 찾지 못했어요.", 404);

  const contentType = upstream.headers.get("content-type") ?? "";
  if (!contentType.startsWith("image/")) return badRequest("이미지가 아니에요.", 415);

  return new NextResponse(upstream.body, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Content-Length": upstream.headers.get("content-length") ?? "",
      // 주소마다 내용이 고정된 박스 사진이라 오래 보관합니다.
      "Cache-Control": "public, max-age=604800, s-maxage=2592000, stale-while-revalidate=86400, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
