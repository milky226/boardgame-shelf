import type { BoardgameInput, GameMeta, MetaSource } from "@/types/boardgame";
import { DEFAULT_SPINE_COLOR, SPINE_COLORS } from "@/lib/colors";
import { parsePriceInput } from "@/lib/utils";
import { uid } from "@/lib/utils";

/** 등록 전 편집하는 한 줄 */
export type BatchRow = {
  key: string;
  checked: boolean;
  title: string;
  originalTitle?: string;
  priceText: string;
  quantity: number;
  purchasePlace: string;
  purchaseDate: string;
  spineColor: string;
  keywords: string[];
  meta: GameMeta;
  coverImage: string | null;
  photoIndex?: number;
  lookup: "idle" | "loading" | "done" | "error";
  lookupMessage?: string;
  lookupSource?: MetaSource;
  boardlifeUrl?: string;
};

export function nextSpineColor(seed = 0): string {
  if (SPINE_COLORS.length === 0) return DEFAULT_SPINE_COLOR;
  return SPINE_COLORS[seed % SPINE_COLORS.length].hex;
}

export function createRow(partial: Partial<BatchRow> = {}): BatchRow {
  return {
    key: uid("row"),
    checked: true,
    title: "",
    priceText: "",
    quantity: 1,
    purchasePlace: "",
    purchaseDate: "",
    spineColor: DEFAULT_SPINE_COLOR,
    keywords: [],
    meta: {},
    coverImage: null,
    lookup: "idle",
    ...partial,
  };
}

export function rowToInput(
  row: BatchRow,
  extras: Partial<Pick<BoardgameInput, "customFields" | "playLogs" | "classLogs">> = {},
): BoardgameInput {
  const meta: GameMeta = { ...row.meta };
  if (row.originalTitle) meta.originalTitle = row.originalTitle;
  if (row.lookupSource) meta.source = row.lookupSource;
  if (row.lookupSource && row.lookupSource !== "manual") meta.lookedUpAt = new Date().toISOString();
  return {
    title: row.title.trim(),
    ownedCount: row.quantity,
    purchasePrice: parsePriceInput(row.priceText),
    purchasePlace: row.purchasePlace.trim() || undefined,
    purchaseDate: row.purchaseDate || undefined,
    spineColor: row.spineColor,
    keywords: row.keywords,
    meta,
    coverImage: row.coverImage,
    ...extras,
  };
}

export function rowsTotal(rows: BatchRow[]): number {
  return rows.reduce((sum, row) => {
    if (!row.checked) return sum;
    const price = parsePriceInput(row.priceText) ?? 0;
    return sum + price * Math.max(1, row.quantity);
  }, 0);
}
