/**
 * 보드게임 책장 — 핵심 데이터 모델
 *
 * 2단계(Firestore)로 옮겨도 이 타입들은 그대로 씁니다.
 * 저장소 어댑터(`src/lib/storage.ts`)만 바꾸면 되도록,
 * 화면 코드는 항상 이 모델만 바라봅니다.
 */

/** ISO 날짜 문자열 (YYYY-MM-DD) */
export type DateString = string;
/** ISO 타임스탬프 (new Date().toISOString()) */
export type Timestamp = string;

export interface PlayLog {
  id: string;
  /** 플레이한 날 (YYYY-MM-DD) */
  date: DateString;
  /** 함께한 사람 / 인원 (예: "가족 3명") */
  players?: string;
  notes?: string;
  createdAt: Timestamp;
}

export interface ClassLog {
  id: string;
  /** 수업한 날 (YYYY-MM-DD) */
  date: DateString;
  /** 기관 (예: "광주시립도서관") */
  institution?: string;
  /** 대상 (예: "초등 4~5학년") */
  audience?: string;
  /** 회기 정보 (예: "2차시 / 12명") */
  session?: string;
  notes?: string;
  createdAt: Timestamp;
}

/** 사용자가 자유롭게 만드는 항목 (예: 보관 위치 / 구성 상태) */
export interface CustomField {
  id: string;
  label: string;
  value: string;
}

/**
 * 보드라이프 / BGG에서 가져올 게임 정보.
 * 1단계에서는 샘플 값 또는 비어 있는 자리표시자로만 쓰고,
 * 2단계에서 사진 인식 + 게임 DB 조회로 자동으로 채웁니다.
 */
export interface GameMeta {
  minPlayers?: number;
  maxPlayers?: number;
  /** 한 판에 걸리는 시간(분) */
  playTimeMinutes?: number;
  /** 권장 연령(세) */
  minAge?: number;
  /** 값을 어디서 가져왔는지 (2단계에서 사용) */
  source?: "boardlife" | "bgg" | "manual";
}

export interface Boardgame {
  id: string;
  title: string;
  /** 보유 개수 (같은 게임을 여러 개 가진 경우) */
  ownedCount: number;
  /** 구입 가격 (원). 모르면 null */
  purchasePrice: number | null;
  /** 책장에 꽂혔을 때 보이는 책등 색 (hex) */
  spineColor: string;
  keywords: string[];
  customFields: CustomField[];
  meta: GameMeta;
  /** 상자 사진 (압축된 data URL). 2단계에서는 Storage URL로 교체 */
  coverImage?: string | null;
  playLogs: PlayLog[];
  classLogs: ClassLog[];
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

/** 새 게임을 만들 때 넘기는 값. 나머지는 저장소가 채웁니다. */
export interface BoardgameInput {
  title: string;
  ownedCount?: number;
  purchasePrice?: number | null;
  spineColor?: string;
  keywords?: string[];
  customFields?: CustomField[];
  meta?: GameMeta;
  coverImage?: string | null;
  playLogs?: PlayLog[];
  classLogs?: ClassLog[];
}

/** 기존 게임을 고칠 때 넘기는 값 */
export type GamePatch = Partial<Omit<Boardgame, "id" | "createdAt" | "updatedAt">>;

/** 새 기록을 만들 때 쓰는 draft (id/createdAt은 헬퍼가 채움) */
export type PlayLogDraft = Omit<PlayLog, "id" | "createdAt">;
export type ClassLogDraft = Omit<ClassLog, "id" | "createdAt">;
