/**
 * NAVER API HUB 이미지 검색으로 한국판 보드게임 "상자(커버) 이미지"를 찾습니다. (서버 전용)
 * ─────────────────────────────────────────────────────────────
 * 2026년 네이버 검색 API가 **NAVER API HUB**(네이버 클라우드 플랫폼)로 이관되었습니다.
 * · 쇼핑 검색 API(`/v1/search/shop.json`)는 2026-07-31 종료되어 아예 쓰지 않습니다.
 * · 이미지 검색: `GET https://naverapihub.apigw.ntruss.com/search/v1/image`
 *   · 파라미터: `query`, `display`, `start`, `sort`, `filter`, `format=json`
 *   · 헤더: `X-NCP-APIGW-API-KEY-ID`(Client ID) · `X-NCP-APIGW-API-KEY`(Client Secret)
 *   · 응답 `items[]`: `title`, `link`(원본 이미지), `thumbnail`, `sizewidth`, `sizeheight`
 *
 * 흐름
 * 1) 게임 이름으로 이미지 검색을 합니다. ("{이름} 보드게임" → 결과가 없으면 "{이름}")
 * 2) 결과 문서 제목에 게임 이름이 들어 있으면서 부품·슬리브·가격비교 같은 잡음이 아닌
 *    항목만 점수순으로 남깁니다.
 * 3) 원제(영문)가 따로 있으면 그 이름으로도 한 번 더 시도합니다(`lookup.ts`에서).
 *
 * 인증은 `.env.local`의 `NAVER_CLIENT_ID` · `NAVER_CLIENT_SECRET` 값을 위 HUB 헤더로 보냅니다.
 * 키가 없으면 오류가 아니라 "건너뛰었다"는 안내(note)만 돌려줘 기존 흐름이 그대로 동작합니다.
 *
 * 이 파일은 Next.js 밖에서도 바로 검사할 수 있도록 다른 모듈을 import하지 않습니다.
 */

const NAVER_SEARCH_BASE = "https://naverapihub.apigw.ntruss.com";
/** NAVER API HUB 이미지 검색 경로 (끝에 `.json`을 붙이지 않습니다) */
const NAVER_IMAGE_PATH = "/search/v1/image";

/** 이미지 검색 응답의 items[] 한 줄 (쓰는 값만) */
export type NaverItem = {
  title?: string;
  /** 원본 이미지 주소 */
  link?: string;
  /** 섬네일 이미지 주소 (원본이 없을 때만 사용) */
  thumbnail?: string;
  sizeheight?: string;
  sizewidth?: string;
};

export type NaverImageResult = {
  /** 키가 설정되어 있는지 */
  configured: boolean;
  /** 가장 잘 맞는 상자 이미지 주소 */
  coverImage?: string;
  /** 화면에서 골라 쓸 수 있는 정리된 이미지 주소 (최대 5개) */
  imageCandidates: string[];
  /** 조회 과정에서 남길 안내 문구 */
  notes: string[];
};

export const NAVER_NOT_CONFIGURED_NOTE =
  "네이버 검색 API 키(NAVER_CLIENT_ID·NAVER_CLIENT_SECRET)가 없어 상자 이미지는 건너뛰었어요.";

export function naverCredentials(): { id: string; secret: string } | null {
  const id = process.env.NAVER_CLIENT_ID?.trim();
  const secret = process.env.NAVER_CLIENT_SECRET?.trim();
  return id && secret ? { id, secret } : null;
}

export function naverConfigured(): boolean {
  return naverCredentials() !== null;
}

/* ── 문자열 정리 ─────────────────────────────────────────── */
const ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&apos;": "'",
  "&nbsp;": " ",
};

/** 네이버가 제목에 넣는 <b> 강조 태그와 HTML 엔티티를 걷어 냅니다. */
export function cleanNaverText(value: string | undefined | null): string {
  if (!value) return "";
  return value
    // 엔티티를 먼저 풀고 태그를 지웁니다. (&lt;b&gt;처럼 이스케이프된 태그도 함께 사라짐)
    .replace(/&(?:amp|lt|gt|quot|#39|apos|nbsp);/g, (entity) => ENTITIES[entity] ?? " ")
    .replace(/<\/?[^>]*>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** 비교용: 소문자로 바꾸고 글자·숫자만 남깁니다. */
export function normalizeNaverText(value: string): string {
  return value.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
}

/* ── 관련도 판단 ─────────────────────────────────────────── */
/** 상자 이미지로 쓰기 어려운(부품·액세서리·가격비교 등) 문서 제목 표시 */
const NOISE_WORDS = [
  "부품",
  "슬리브",
  "sleeve",
  "정리함",
  "정리박스",
  "수납",
  "보관함",
  "액세서리",
  "악세사리",
  "플레이매트",
  "매트",
  "다이스타워",
  "주머니",
  "룰북",
  "설명서",
  "번역",
  "한글화",
  "스티커",
  "중고",
  "리퍼",
  "반품",
  "예약판매",
  "입고예정",
  // 가격만 비교하는 페이지는 상자 사진 위에 가격·순위가 덮여 있습니다.
  "가격비교",
  "최저가",
  "판매순위",
];

function noisePenalty(title: string): number {
  const lower = title.toLowerCase();
  let penalty = 0;
  for (const word of NOISE_WORDS) {
    if (lower.includes(word)) penalty += 20;
  }
  return penalty;
}

function isHttpUrl(value: string | undefined): value is string {
  return typeof value === "string" && /^https?:\/\/[^\s]+$/i.test(value);
}

/** 원본(link)을 우선 쓰고, 없을 때만 섬네일로 대신합니다. */
function candidateImageUrl(item: NaverItem): string {
  const original = cleanNaverText(item.link);
  if (isHttpUrl(original)) return original;
  const thumbnail = cleanNaverText(item.thumbnail);
  return isHttpUrl(thumbnail) ? thumbnail : "";
}

function queryKeys(query: string): string[] {
  const keys = new Set<string>();
  const full = normalizeNaverText(query);
  if (full.length >= 2) keys.add(full);
  // "스플렌더: 포켓몬" 처럼 부제가 붙은 이름은 앞부분도 함께 봅니다.
  const base = normalizeNaverText(query.split(/[:：\-–—(（[]/)[0] ?? "");
  if (base.length >= 2) keys.add(base);
  return [...keys];
}

function relevanceScore(item: NaverItem, query: string): number {
  const title = cleanNaverText(item.title);
  const flat = normalizeNaverText(title);
  if (flat.length < 2) return 0;

  const keys = queryKeys(query);
  if (keys.length === 0) return 0;

  const full = normalizeNaverText(query);
  const base = keys[keys.length - 1] ?? full;

  let score = 0;
  if (full.length >= 2 && flat.includes(full)) score = 6;
  else if (base.length >= 2 && flat.includes(base)) score = 4;
  else if (flat.length >= 3 && full.includes(flat)) score = 1; // 문서 제목이 더 짧은 경우
  if (score === 0) return 0;

  if (flat.includes("보드게임")) score += 2;

  // 상자 앞면을 크게 보여 줄 수 있는 이미지에 가산점 (세로가 긴 사진이 앞면인 경우가 많음)
  const width = Number(item.sizewidth);
  const height = Number(item.sizeheight);
  if (Number.isFinite(width) && Number.isFinite(height) && width >= 300 && height >= 300) {
    score += 1;
    if (height > width) score += 1;
  }

  return score - noisePenalty(title);
}

export type RankedNaverImage = { image: string; title: string; score: number };

/**
 * 이미지 검색 결과에서 상자 이미지로 쓸 만한 주소만 골라 점수순으로 돌려줍니다.
 * (중복 주소 제거 · 잡음 문서 제외 · 최대 limit개)
 */
export function rankNaverItems(items: NaverItem[], query: string, limit = 5): RankedNaverImage[] {
  const seen = new Set<string>();
  const ranked: RankedNaverImage[] = [];

  for (const item of items) {
    const url = candidateImageUrl(item);
    if (!url) continue;
    if (seen.has(url)) continue;

    const score = relevanceScore(item, query);
    if (score <= 0) continue;

    seen.add(url);
    ranked.push({ image: url, title: cleanNaverText(item.title), score });
  }

  ranked.sort((a, b) => b.score - a.score);
  return ranked.slice(0, limit);
}

/* ── HTTP ─────────────────────────────────────────────────── */
type NaverResponse =
  | { ok: true; items: NaverItem[] }
  | { ok: false; status?: number; message: string; fatal: boolean };

async function naverImageSearch(
  query: string,
  creds: { id: string; secret: string },
): Promise<NaverResponse> {
  const params = new URLSearchParams({
    query,
    display: "20",
    start: "1",
    sort: "sim",
    filter: "all",
    format: "json",
  });
  const url = `${NAVER_SEARCH_BASE}${NAVER_IMAGE_PATH}?${params.toString()}`;

  try {
    const response = await fetch(url, {
      headers: {
        "X-NCP-APIGW-API-KEY-ID": creds.id,
        "X-NCP-APIGW-API-KEY": creds.secret,
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(6_000),
      cache: "no-store",
    });

    if (!response.ok) {
      const status = response.status;
      if (status === 401 || status === 403) {
        return {
          ok: false,
          status,
          fatal: true,
          message:
            "네이버 API HUB 키가 올바르지 않아 상자 이미지를 가져오지 못했어요(NAVER_CLIENT_ID·NAVER_CLIENT_SECRET 확인).",
        };
      }
      if (status === 429) {
        return {
          ok: false,
          status,
          fatal: true,
          message: "네이버 API HUB 호출 한도(하루 25,000회)를 넘었어요. 잠시 뒤 다시 시도해 주세요.",
        };
      }
      if (status === 300) {
        return {
          ok: false,
          status,
          fatal: true,
          message: "네이버 API HUB 주소가 맞지 않아 상자 이미지를 가져오지 못했어요.",
        };
      }
      return { ok: false, status, fatal: false, message: `네이버 이미지 검색이 응답하지 않았어요(HTTP ${status}).` };
    }

    const data = (await response.json()) as { items?: NaverItem[] };
    return { ok: true, items: Array.isArray(data.items) ? data.items : [] };
  } catch (error) {
    const timedOut = error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError");
    return {
      ok: false,
      fatal: false,
      message: timedOut
        ? "네이버 이미지 검색 응답이 늦어 상자 이미지를 건너뛰었어요."
        : "네이버 이미지 검색에 연결하지 못했어요.",
    };
  }
}

/* ── 공개 API ─────────────────────────────────────────────── */
/**
 * 게임 이름으로 상자 이미지 후보를 찾습니다. 실패해도 예외를 던지지 않습니다.
 */
export async function naverBoxImages(
  title: string,
  options: { altTitle?: string } = {},
): Promise<NaverImageResult> {
  const creds = naverCredentials();
  if (!creds) {
    return { configured: false, imageCandidates: [], notes: [NAVER_NOT_CONFIGURED_NOTE] };
  }

  const queries = [...new Set(
    [title, options.altTitle ?? ""].map((value) => value.trim()).filter(Boolean),
  )].slice(0, 2);
  if (queries.length === 0) {
    return { configured: true, imageCandidates: [], notes: ["게임 이름이 없어 상자 이미지를 찾지 못했어요."] };
  }

  const notes: string[] = [];

  for (const query of queries) {
    // 1) "{이름} 보드게임" → 2) 결과가 없으면 "{이름}" (잡음이 많은 경우를 대비)
    for (const searchQuery of [`${query} 보드게임`, query]) {
      const response = await naverImageSearch(searchQuery, creds);

      if (!response.ok) {
        notes.push(response.message);
        if (response.fatal) return { configured: true, imageCandidates: [], notes };
        continue;
      }

      const ranked = rankNaverItems(response.items, query);
      if (ranked.length > 0) {
        const candidates = ranked.map((item) => item.image);
        notes.push(`네이버 이미지 검색에서 상자 이미지 후보 ${candidates.length}장을 찾았어요.`);
        return { configured: true, coverImage: candidates[0], imageCandidates: candidates, notes };
      }
    }
  }

  if (notes.length === 0) {
    notes.push("네이버 이미지 검색에서 이 게임의 상자 이미지를 찾지 못했어요.");
  }
  return { configured: true, imageCandidates: [], notes };
}
