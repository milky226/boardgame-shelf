/**
 * 보드라이프 · BGG · Gemini로 게임 정보를 찾습니다. (서버 전용)
 * ─────────────────────────────────────────────────────────────
 * 0) 게임번호 표(`boardlife-index.ts`)에 있는 이름이면 보드라이프 `/game/{번호}`로 바로
 *    연결하고, 서버에서 차단되는 검색은 건너뜁니다.
 * 1) 표에 없으면 보드라이프 검색을 짧은 제한 시간으로 먼저 시도합니다.
 * 2) Cloudflare 차단·응답 없음이면 BGG XML API2로 넘어갑니다.
 * 3) 둘 다 안 되면 GEMINI_API_KEY가 있을 때만 AI 추정으로 채웁니다.
 * 4) 그래도 없으면 `manual`로 돌려주고, 사용자가 직접 확인할 수 있게
 *    보드라이프 검색 링크를 항상 함께 줍니다.
 * 5) 상자 이미지는 **보드라이프 표(`boardlife-index.ts`)에 확인된 박스 사진(coverImage)을 가장 먼저**
 *    씁니다. 표에 이미지가 없을 때만 NAVER API HUB 이미지 검색으로 한국판 상자 이미지를 찾아
 *    `coverImage`·`imageCandidates`에 담고, 그것도 없으면 보드라이프·BGG가 준 표지를 씁니다.
 *    (Gemini가 성공해도 이미지는 따로 채워야 정보와 사진이 같이 보입니다.)
 */
import type { GameMeta, LookupResult, MetaSource } from "@/types/boardgame";
import { geminiJson, geminiApiKey } from "@/lib/gemini";
import { naverBoxImages, type NaverImageResult } from "@/lib/naver";
import { boardlifeGameUrlById, findBoardlifeEntry } from "@/lib/boardlife-index";

export function boardlifeSearchUrl(title: string): string {
  return `https://boardlife.co.kr/search.php?query=${encodeURIComponent(title.trim())}`;
}

const BROWSER_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
  "Accept-Language": "ko-KR,ko;q=0.9,en;q=0.8",
  Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
};

async function fetchText(url: string, timeoutMs: number, headers: Record<string, string>): Promise<string> {
  const response = await fetch(url, {
    headers,
    signal: AbortSignal.timeout(timeoutMs),
    cache: "no-store",
    redirect: "follow",
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.text();
}

function stripTags(html: string): string {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

function toInt(value: string | undefined | null): number | undefined {
  if (!value) return undefined;
  const n = Number(value.replace(/[^\d]/g, ""));
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

function similarity(a: string, b: string): number {
  const norm = (value: string) => value.toLowerCase().replace(/[\s:·\-–—()[\]]/g, "");
  const x = norm(a);
  const y = norm(b);
  if (!x || !y) return 0;
  if (x === y) return 1;
  if (x.includes(y) || y.includes(x)) return 0.8;
  let hits = 0;
  for (const ch of new Set(y)) if (x.includes(ch)) hits += 1;
  return hits / Math.max(1, new Set(y).size) * 0.6;
}

/** ── 보드라이프 ───────────────────────────────────────────── */
type BoardlifeHit = { id: string; label: string };

async function boardlifeSearch(title: string): Promise<{ hits: BoardlifeHit[]; html: string }> {
  const html = await fetchText(boardlifeSearchUrl(title), 3500, BROWSER_HEADERS);
  const hits: BoardlifeHit[] = [];
  const linkRe = /href="(?:https?:\/\/boardlife\.co\.kr)?\/game\/(\d+)"[^>]*>([\s\S]{0,200}?)<\/a>/g;
  let match: RegExpExecArray | null;
  while ((match = linkRe.exec(html)) !== null) {
    const label = stripTags(match[2]);
    if (!label) continue;
    if (hits.some((hit) => hit.id === match![1])) continue;
    hits.push({ id: match[1], label });
    if (hits.length >= 20) break;
  }
  return { hits, html };
}

async function boardlifeGame(id: string): Promise<Partial<GameMeta> & { title?: string }> {
  const html = await fetchText(`https://boardlife.co.kr/game/${id}`, 3500, BROWSER_HEADERS);
  const text = stripTags(html);
  const titleMatch = html.match(/<h1[^>]*>([\s\S]{0,120}?)<\/h1>/);
  const originalMatch = html.match(/<h2[^>]*>([\s\S]{0,160}?)<\/h2>/);
  const players = text.match(/인원\s*(\d+)\s*[-~]\s*(\d+)\s*명/);
  const playersOne = text.match(/인원\s*(\d+)\s*명/);
  const time = text.match(/시간\s*(\d+)\s*분/);
  const age = text.match(/연령\s*(\d+)\s*세/);
  const image = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i);
  return {
    title: titleMatch ? stripTags(titleMatch[1]) : undefined,
    originalTitle: originalMatch ? stripTags(originalMatch[1]) : undefined,
    minPlayers: toInt(players?.[1] ?? playersOne?.[1]),
    maxPlayers: toInt(players?.[2] ?? playersOne?.[1]),
    playTimeMinutes: toInt(time?.[1]),
    minAge: toInt(age?.[1]),
    imageUrl: image?.[1],
  };
}

/** ── BGG ──────────────────────────────────────────────────── */
function bggHeaders(): Record<string, string> {
  const token = process.env.BGG_API_TOKEN?.trim();
  return token ? { ...BROWSER_HEADERS, Authorization: `Bearer ${token}` } : BROWSER_HEADERS;
}

function xmlAttr(xml: string, tag: string, attr = "value"): string | undefined {
  const m = xml.match(new RegExp(`<${tag}[^>]*${attr}="([^"]*)"`, "i"));
  return m?.[1];
}

async function bggLookup(title: string): Promise<Partial<GameMeta> & { title?: string }> {
  const searchXml = await fetchText(
    `https://boardgamegeek.com/xmlapi2/search?query=${encodeURIComponent(title)}&type=boardgame`,
    4500,
    bggHeaders(),
  );

  type Candidate = { id: string; name: string };
  const candidates: Candidate[] = [];
  const itemRe = /<item\s+type="boardgame"\s+id="(\d+)"[^>]*>([\s\S]*?)<\/item>/g;
  let match: RegExpExecArray | null;
  while ((match = itemRe.exec(searchXml)) !== null) {
    const nameMatch = match[2].match(/<name\s+type="primary"\s+value="([^"]*)"/i);
    if (!nameMatch) continue;
    candidates.push({ id: match[1], name: nameMatch[1] });
  }
  if (candidates.length === 0) throw new Error("BGG 검색 결과 없음");

  const best = [...candidates].sort(
    (a, b) => similarity(title, b.name) - similarity(title, a.name),
  )[0];

  const thingXml = await fetchText(
    `https://boardgamegeek.com/xmlapi2/thing?id=${best.id}&stats=1`,
    5000,
    bggHeaders(),
  );
  const primary = thingXml.match(/<name\s+type="primary"\s+value="([^"]*)"/i);
  const keywords = [...thingXml.matchAll(/<link\s+type="boardgamemechanic"[^>]*value="([^"]*)"/gi)]
    .map((m) => m[1])
    .slice(0, 6);
  const categories = [...thingXml.matchAll(/<link\s+type="boardgamecategory"[^>]*value="([^"]*)"/gi)]
    .map((m) => m[1])
    .slice(0, 4);

  return {
    title: primary?.[1] ?? best.name,
    originalTitle: primary?.[1] ?? best.name,
    minPlayers: toInt(xmlAttr(thingXml, "minplayers")),
    maxPlayers: toInt(xmlAttr(thingXml, "maxplayers")),
    playTimeMinutes: toInt(xmlAttr(thingXml, "playingtime")),
    minAge: toInt(xmlAttr(thingXml, "minage")),
    imageUrl: thingXml.match(/<image>([^<]+)<\/image>/i)?.[1],
    keywords: [...keywords, ...categories].slice(0, 8),
  };
}

/** ── Gemini 추정 ──────────────────────────────────────────── */
const LOOKUP_SCHEMA: Record<string, unknown> = {
  type: "OBJECT",
  properties: {
    matchedTitle: { type: "STRING" },
    originalTitle: { type: "STRING", nullable: true },
    minPlayers: { type: "INTEGER", nullable: true },
    maxPlayers: { type: "INTEGER", nullable: true },
    playTimeMinutes: { type: "INTEGER", nullable: true },
    minAge: { type: "INTEGER", nullable: true },
    keywords: { type: "ARRAY", items: { type: "STRING" } },
    confidence: { type: "NUMBER" },
  },
  required: ["matchedTitle", "confidence"],
};

async function aiLookup(title: string): Promise<Partial<GameMeta> & { title?: string; confidence?: number }> {
  const result = await geminiJson({
    systemInstruction:
      "너는 보드게임 정보 큐레이터다. 실제로 존재하는 보드게임의 인원·시간·권장 연령을 정확히 안다. 확실하지 않은 값은 null로 둔다.",
    parts: [
      {
        text: `보드게임 "${title}"의 기본 정보를 알려 줘.
- matchedTitle: 한국에서 통용되는 정식 이름
- originalTitle: 원제(영문)
- minPlayers/maxPlayers: 최소·최대 인원
- playTimeMinutes: 한 판 소요 시간(분)
- minAge: 권장 연령(만 나이)
- keywords: 분류 키워드 2~5개 (예: 전략, 파티, 사고력, 협력)
- confidence: 네가 이 게임을 정확히 아는 정도 0~1
모르는 게임이면 matchedTitle에 입력값을 그대로 넣고 confidence를 0으로 둬.`,
      },
    ],
    schema: LOOKUP_SCHEMA,
    temperature: 0.1,
    timeoutMs: 25_000,
  });
  if (!result.ok) throw new Error(result.error);
  const data = result.data as {
    matchedTitle?: string;
    originalTitle?: string | null;
    minPlayers?: number | null;
    maxPlayers?: number | null;
    playTimeMinutes?: number | null;
    minAge?: number | null;
    keywords?: string[];
    confidence?: number;
  };
  return {
    title: data.matchedTitle?.trim() || undefined,
    originalTitle: data.originalTitle?.trim() || undefined,
    minPlayers: data.minPlayers ?? undefined,
    maxPlayers: data.maxPlayers ?? undefined,
    playTimeMinutes: data.playTimeMinutes ?? undefined,
    minAge: data.minAge ?? undefined,
    keywords: (data.keywords ?? []).filter(Boolean).slice(0, 8),
    confidence: data.confidence ?? 0,
  };
}

/** ── 합치기 ───────────────────────────────────────────────── */
const cache = new Map<string, { at: number; value: LookupResult }>();
const CACHE_TTL = 1000 * 60 * 60 * 12; // 12시간

function hasNumbers(value: Partial<GameMeta>): boolean {
  return Boolean(value.minPlayers || value.maxPlayers || value.playTimeMinutes || value.minAge);
}

export async function lookupGame(rawTitle: string): Promise<LookupResult> {
  const title = rawTitle.trim().slice(0, 80);
  // 표에 게임번호가 있으면 그 게임 페이지로 바로 연결합니다(검색 링크 대신).
  // 표에 확인된 박스 이미지가 있으면 그것을 가장 먼저 씁니다.
  const entry = title ? findBoardlifeEntry(title) : null;
  const boardlifeGameId = entry?.id ?? null;
  const tableCoverImage = entry?.coverImage ?? null;
  const boardlifeUrl = boardlifeGameId ? boardlifeGameUrlById(boardlifeGameId) : boardlifeSearchUrl(title);
  if (!title) {
    return {
      title,
      source: "manual",
      boardlifeUrl,
      message: "게임 이름을 먼저 적어 주세요.",
    };
  }

  const cached = cache.get(title.toLowerCase());
  if (cached && Date.now() - cached.at < CACHE_TTL) return cached.value;

  const notes: string[] = [];
  let found: (Partial<GameMeta> & { title?: string; confidence?: number }) | null = null;

  // 상자 이미지는 정보 조회와 따로, 동시에 찾기 시작합니다(키가 없으면 바로 안내만 돌려줍니다).
  // 표에 보드라이프 박스 사진이 있으면 네이버 검색은 건너뜁니다(호출·시간을 아낍니다).
  const naverPromise = tableCoverImage ? null : naverBoxImages(title);

  // 1) 보드라이프 — 표에 번호가 있으면 서버에서 차단되는 검색·상세 조회를 건너뜁니다.
  //    (번호는 이미 알고 있으니 링크는 정확하고, 응답만 빨라집니다. 차단 안내도 남기지 않습니다.)
  if (!boardlifeGameId) {
    try {
      const { hits } = await boardlifeSearch(title);
      const best = [...hits].sort((a, b) => similarity(title, b.label) - similarity(title, a.label))[0];
      if (best && similarity(title, best.label) >= 0.5) {
        const detail = await boardlifeGame(best.id);
        if (hasNumbers(detail)) {
          found = { ...detail, title: detail.title || best.label, confidence: 1 };
        } else {
          notes.push("보드라이프에서 게임은 찾았지만 인원·시간 정보를 읽지 못했어요.");
        }
      } else {
        notes.push("보드라이프 검색 결과에서 같은 이름의 게임을 찾지 못했어요.");
      }
    } catch (error) {
      notes.push(
        error instanceof Error && error.name === "TimeoutError"
          ? "보드라이프 응답이 없어 BGG로 넘어갔어요."
          : "보드라이프가 접속을 막고 있어(Cloudflare) BGG로 넘어갔어요.",
      );
    }
  }

  let source: MetaSource = "boardlife";

  // 2) BGG
  if (!found) {
    try {
      const detail = await bggLookup(title);
      if (hasNumbers(detail)) {
        found = { ...detail, confidence: 0.9 };
        source = "bgg";
      } else {
        notes.push("BGG에서 게임은 찾았지만 정보가 비어 있었어요.");
      }
    } catch (error) {
      const status = error instanceof Error ? error.message : "";
      notes.push(
        status.includes("401") || status.includes("403")
          ? "BGG API가 인증 토큰을 요구해 조회하지 못했어요(선택: BGG_API_TOKEN)."
          : "BGG에서도 정보를 가져오지 못했어요.",
      );
    }
  }

  // 3) AI
  if (!found && geminiApiKey()) {
    try {
      const detail = await aiLookup(title);
      if ((detail.confidence ?? 0) >= 0.45 && hasNumbers(detail)) {
        found = detail;
        source = "ai";
        notes.push("AI가 아는 정보로 채웠어요. 보드라이프에서 한 번 확인해 주세요.");
      } else {
        notes.push("AI도 이 게임을 확실히 알지 못했어요.");
      }
    } catch (error) {
      notes.push(error instanceof Error ? error.message : "AI 조회에 실패했어요.");
    }
  } else if (!found && !geminiApiKey()) {
    notes.push("GEMINI_API_KEY가 없어 AI 추정은 건너뛰었어요.");
  }

  // 4) 상자 이미지 — 표에 있으면 그 사진, 없으면 네이버 이미지 검색(원제(영문)로도 한 번 더 시도)
  let naver: NaverImageResult = tableCoverImage
    ? {
        configured: true,
        coverImage: tableCoverImage,
        imageCandidates: [tableCoverImage],
        notes: ["보드라이프 표에 있는 박스 이미지를 썼어요."],
      }
    : await naverPromise!;
  if (
    !tableCoverImage &&
    naver.imageCandidates.length === 0 &&
    found?.originalTitle &&
    found.originalTitle.trim() !== title
  ) {
    const alt = await naverBoxImages(found.originalTitle);
    if (alt.imageCandidates.length > 0) naver = alt;
  }
  notes.push(...naver.notes);

  const base: LookupResult = found
    ? {
        title: found.title?.trim() || title,
        originalTitle: found.originalTitle,
        minPlayers: found.minPlayers,
        maxPlayers: found.maxPlayers,
        playTimeMinutes: found.playTimeMinutes,
        minAge: found.minAge,
        imageUrl: tableCoverImage ?? naver.coverImage ?? found.imageUrl,
        coverImage: naver.coverImage,
        imageCandidates: naver.imageCandidates,
        keywords: found.keywords,
        source,
        boardlifeUrl,
        boardlifeGameId: boardlifeGameId ?? undefined,
        notes,
        message:
          source === "boardlife"
            ? "보드라이프에서 정보를 가져왔어요."
            : source === "bgg"
              ? "보드라이프 대신 BGG에서 정보를 가져왔어요."
              : "AI가 아는 정보로 채웠어요. 값은 한 번 확인해 주세요.",
      }
    : {
        title,
        source: "manual",
        boardlifeUrl,
        boardlifeGameId: boardlifeGameId ?? undefined,
        coverImage: naver.coverImage,
        imageCandidates: naver.imageCandidates,
        notes,
        message:
          boardlifeGameId
            ? "자동으로 찾지 못했어요. 아래 보드라이프 게임 페이지에서 확인하고 직접 적어 주세요."
            : "자동으로 찾지 못했어요. 아래 보드라이프 검색에서 확인하고 직접 적어 주세요.",
      };

  cache.set(title.toLowerCase(), { at: Date.now(), value: base });
  if (cache.size > 200) {
    const oldest = [...cache.entries()].sort((a, b) => a[1].at - b[1].at)[0];
    if (oldest) cache.delete(oldest[0]);
  }
  return base;
}
