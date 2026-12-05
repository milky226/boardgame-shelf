import type {
  Boardgame,
  ClassLog,
  ClassLogDraft,
  CustomField,
  PlayLog,
  PlayLogDraft,
} from "@/types/boardgame";

/** crypto.randomUUID가 없는 환경(구형 Safari)을 위한 대체 id */
export function uid(prefix = "id"): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
}

/** 오늘 날짜를 YYYY-MM-DD로 (기기 시간대 기준) */
export function todayISO(): string {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

/** "2026-11-18" → "2026.11.18" */
export function formatDateDot(iso: string): string {
  if (!iso) return "";
  return iso.slice(0, 10).replaceAll("-", ".");
}

/** "2026-11-18" → "11월 18일 (화)" */
export function formatDateKorean(iso: string): string {
  if (!iso) return "";
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  if (!y || !m || !d) return iso;
  const date = new Date(y, m - 1, d);
  const week = ["일", "월", "화", "수", "목", "금", "토"][date.getDay()];
  return `${m}월 ${d}일 (${week})`;
}

export function formatWon(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "미입력";
  return `${value.toLocaleString("ko-KR")}원`;
}

export function formatPriceInput(value: number | null | undefined): string {
  if (value === null || value === undefined) return "";
  return value.toLocaleString("ko-KR");
}

/** 가격 입력 문자열("45,000원")에서 숫자만 뽑기 */
export function parsePriceInput(raw: string): number | null {
  const digits = raw.replace(/[^\d]/g, "");
  if (!digits) return null;
  const n = Number(digits);
  return Number.isFinite(n) ? n : null;
}

/** 배열을 얕게 복제 (샘플 데이터가 원본과 섞이지 않도록) */
export function cloneGames(games: Boardgame[]): Boardgame[] {
  return JSON.parse(JSON.stringify(games)) as Boardgame[];
}

export function totalBoxes(games: Boardgame[]): number {
  return games.reduce((sum, g) => sum + Math.max(1, g.ownedCount || 1), 0);
}

export function totalPlays(games: Boardgame[]): number {
  return games.reduce((sum, g) => sum + g.playLogs.length, 0);
}

export function totalClasses(games: Boardgame[]): number {
  return games.reduce((sum, g) => sum + g.classLogs.length, 0);
}

export function createPlayLog(draft: PlayLogDraft): PlayLog {
  return {
    id: uid("play"),
    date: draft.date || todayISO(),
    players: draft.players?.trim() || undefined,
    notes: draft.notes?.trim() || undefined,
    createdAt: new Date().toISOString(),
  };
}

export function createClassLog(draft: ClassLogDraft): ClassLog {
  return {
    id: uid("class"),
    date: draft.date || todayISO(),
    institution: draft.institution?.trim() || undefined,
    audience: draft.audience?.trim() || undefined,
    session: draft.session?.trim() || undefined,
    notes: draft.notes?.trim() || undefined,
    createdAt: new Date().toISOString(),
  };
}

export function createCustomField(label = "", value = ""): CustomField {
  return { id: uid("field"), label, value };
}

/** 날짜 내림차순 (최근 기록이 위로) */
export function byDateDesc<T extends { date: string }>(a: T, b: T): number {
  return b.date.localeCompare(a.date);
}

/** 키워드 정규화: 앞의 # 제거, 공백 정리, 중복 제거 */
export function normalizeKeyword(raw: string): string {
  return raw.trim().replace(/^#+/, "").trim().slice(0, 16);
}

export function addKeywords(existing: string[], incoming: string[]): string[] {
  const seen = new Set(existing.map((k) => k.toLowerCase()));
  const next = [...existing];
  for (const raw of incoming) {
    const k = normalizeKeyword(raw);
    if (!k) continue;
    const key = k.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    next.push(k);
  }
  return next;
}

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}
