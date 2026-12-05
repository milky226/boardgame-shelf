import type { Boardgame, BoardgameInput, GamePatch } from "@/types/boardgame";
import { SAMPLE_GAMES } from "@/lib/sample-games";
import { cloneGames, uid } from "@/lib/utils";
import { DEFAULT_SPINE_COLOR } from "@/lib/colors";

/**
 * 저장소 추상화
 * ─────────────────────────────────────────────────────────────
 * 화면 코드는 이 인터페이스만 알고, 실제 저장은 아래 어댑터가 맡습니다.
 * 2단계에서 Firebase Auth + Firestore를 붙일 때는
 * `FirestoreBoardgameStorage`를 하나 더 만들고
 * `getBoardgameStorage()`가 그것을 돌려주게만 바꾸면 됩니다.
 * (사용자 uid별 컬렉션: users/{uid}/games/{gameId})
 */
export interface BoardgameStorage {
  list(): Promise<Boardgame[]>;
  get(id: string): Promise<Boardgame | null>;
  create(input: BoardgameInput): Promise<Boardgame>;
  /** 여러 게임을 한 번에 등록합니다(사진에서 읽은 일괄 등록용). */
  createMany(inputs: BoardgameInput[]): Promise<Boardgame[]>;
  update(id: string, patch: GamePatch): Promise<Boardgame>;
  remove(id: string): Promise<void>;
  /** 예시 게임 6종으로 되돌립니다. */
  resetToSamples(): Promise<Boardgame[]>;
}

export const STORAGE_KEYS = {
  games: "boardgame-shelf.games.v1",
  view: "boardgame-shelf.view.v1",
} as const;

const now = () => new Date().toISOString();

function normalizeGame(raw: Partial<Boardgame>): Boardgame | null {
  if (!raw || typeof raw !== "object") return null;
  if (typeof raw.id !== "string" || typeof raw.title !== "string" || !raw.title.trim()) return null;
  return {
    id: raw.id,
    title: raw.title.trim(),
    ownedCount: Math.max(1, Math.round(Number(raw.ownedCount) || 1)),
    purchasePrice:
      typeof raw.purchasePrice === "number" && Number.isFinite(raw.purchasePrice)
        ? Math.max(0, Math.round(raw.purchasePrice))
        : null,
    purchasePlace:
      typeof raw.purchasePlace === "string" && raw.purchasePlace.trim()
        ? raw.purchasePlace.trim()
        : undefined,
    purchaseDate:
      typeof raw.purchaseDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(raw.purchaseDate)
        ? raw.purchaseDate
        : undefined,
    spineColor: typeof raw.spineColor === "string" && raw.spineColor ? raw.spineColor : DEFAULT_SPINE_COLOR,
    keywords: Array.isArray(raw.keywords) ? raw.keywords.filter((k): k is string => typeof k === "string") : [],
    customFields: Array.isArray(raw.customFields)
      ? raw.customFields.filter((f) => f && typeof f.label === "string")
      : [],
    meta: raw.meta && typeof raw.meta === "object" ? raw.meta : {},
    coverImage: typeof raw.coverImage === "string" ? raw.coverImage : null,
    playLogs: Array.isArray(raw.playLogs) ? raw.playLogs : [],
    classLogs: Array.isArray(raw.classLogs) ? raw.classLogs : [],
    createdAt: raw.createdAt || now(),
    updatedAt: raw.updatedAt || raw.createdAt || now(),
  };
}

function buildGame(input: BoardgameInput): Boardgame {
  const title = input.title.trim();
  if (!title) throw new Error("게임 이름을 입력해 주세요.");
  const timestamp = now();
  const purchasePlace = input.purchasePlace?.trim();
  const purchaseDate = input.purchaseDate?.trim();
  return {
    id: uid("game"),
    title,
    ownedCount: Math.max(1, Math.round(input.ownedCount ?? 1)),
    purchasePrice:
      input.purchasePrice === null || input.purchasePrice === undefined
        ? null
        : Math.max(0, Math.round(input.purchasePrice)),
    purchasePlace: purchasePlace || undefined,
    purchaseDate: purchaseDate && /^\d{4}-\d{2}-\d{2}$/.test(purchaseDate) ? purchaseDate : undefined,
    spineColor: input.spineColor || DEFAULT_SPINE_COLOR,
    keywords: (input.keywords ?? []).filter(Boolean),
    customFields: (input.customFields ?? []).filter((f) => f.label.trim()),
    meta: input.meta ?? {},
    coverImage: input.coverImage ?? null,
    playLogs: input.playLogs ?? [],
    classLogs: input.classLogs ?? [],
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

export class LocalBoardgameStorage implements BoardgameStorage {
  private read(): Boardgame[] | null {
    if (typeof window === "undefined") return null;
    const raw = window.localStorage.getItem(STORAGE_KEYS.games);
    if (raw === null) return null;
    try {
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .map((item) => normalizeGame(item as Partial<Boardgame>))
        .filter((item): item is Boardgame => item !== null);
    } catch {
      // 저장된 값이 깨진 경우: 복구를 위해 원문을 따로 남겨 두고 새로 시작합니다.
      try {
        window.localStorage.setItem(`${STORAGE_KEYS.games}.broken.${Date.now()}`, raw);
      } catch {
        /* noop */
      }
      return null;
    }
  }

  private write(games: Boardgame[]): void {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(STORAGE_KEYS.games, JSON.stringify(games));
  }

  /** 동시에 눌러도 저장이 엇갈리지 않도록 쓰기를 줄 세웁니다. */
  private queue: Promise<unknown> = Promise.resolve();

  private enqueue<T>(task: () => T): Promise<T> {
    const run = this.queue.then(task, task);
    this.queue = run.catch(() => undefined);
    return run;
  }

  async list(): Promise<Boardgame[]> {
    const existing = this.read();
    if (existing !== null) return existing;
    // 처음 실행(또는 저장값 손상) → 예시 게임으로 책장을 채웁니다.
    const seeded = cloneGames(SAMPLE_GAMES);
    this.write(seeded);
    return seeded;
  }

  async get(id: string): Promise<Boardgame | null> {
    const games = await this.list();
    return games.find((g) => g.id === id) ?? null;
  }

  async create(input: BoardgameInput): Promise<Boardgame> {
    return this.enqueue(() => {
      const game = buildGame(input);
      const games = this.read() ?? cloneGames(SAMPLE_GAMES);
      this.write([game, ...games]);
      return game;
    });
  }

  async createMany(inputs: BoardgameInput[]): Promise<Boardgame[]> {
    return this.enqueue(() => {
      const built = inputs.map((input) => buildGame(input));
      if (built.length === 0) return [];
      const games = this.read() ?? cloneGames(SAMPLE_GAMES);
      // 마지막에 넣은 게임이 책장 맨 앞에 오도록 순서를 유지합니다.
      this.write([...built, ...games]);
      return built;
    });
  }

  async update(id: string, patch: GamePatch): Promise<Boardgame> {
    return this.enqueue(() => {
      const games = this.read() ?? [];
      const index = games.findIndex((g) => g.id === id);
      if (index < 0) throw new Error("게임을 찾을 수 없어요.");
      const next: Boardgame = {
        ...games[index],
        ...patch,
        id: games[index].id,
        createdAt: games[index].createdAt,
        updatedAt: now(),
      };
      games[index] = next;
      this.write(games);
      return next;
    });
  }

  async remove(id: string): Promise<void> {
    return this.enqueue(() => {
      const games = this.read() ?? [];
      this.write(games.filter((g) => g.id !== id));
    });
  }

  async resetToSamples(): Promise<Boardgame[]> {
    return this.enqueue(() => {
      const seeded = cloneGames(SAMPLE_GAMES);
      this.write(seeded);
      return seeded;
    });
  }
}

/**
 * 2단계:
 *   const useFirestore = Boolean(process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID);
 *   return useFirestore ? new FirestoreBoardgameStorage() : new LocalBoardgameStorage();
 */
export function getBoardgameStorage(): BoardgameStorage {
  return new LocalBoardgameStorage();
}
