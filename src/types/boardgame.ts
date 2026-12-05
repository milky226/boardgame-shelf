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

/** 게임 정보를 어디서 가져왔는지 */
export type MetaSource = "boardlife" | "bgg" | "ai" | "manual";

/**
 * 보드라이프 / BGG / 사진 인식에서 가져온 게임 정보.
 * 값이 없으면 화면에서 "—"로 보입니다.
 */
export interface GameMeta {
  minPlayers?: number;
  maxPlayers?: number;
  /** 한 판에 걸리는 시간(분) */
  playTimeMinutes?: number;
  /** 권장 연령(세) */
  minAge?: number;
  /** 원제 (예: Splendor) */
  originalTitle?: string;
  /** 표지 이미지 주소 (BGG CDN · 네이버 이미지 검색 등 외부 URL) */
  imageUrl?: string;
  /** 골라 쓸 수 있는 상자 이미지 후보 (네이버 이미지 검색 결과) */
  imageCandidates?: string[];
  /** 보드라이프 검색/상세 링크 */
  boardlifeUrl?: string;
  /** 보드라이프 게임번호 (https://boardlife.co.kr/game/{번호}) */
  boardlifeGameId?: number;
  /** 게임 분류 키워드 (예: 전략, 파티) */
  keywords?: string[];
  /** 값을 어디서 가져왔는지 */
  source?: MetaSource;
  /** 마지막으로 정보를 채운 시각 */
  lookedUpAt?: Timestamp;
}

export interface Boardgame {
  id: string;
  title: string;
  /** 보유 개수 (같은 게임을 여러 개 가진 경우) */
  ownedCount: number;
  /** 구입 가격 (원). 모르면 null */
  purchasePrice: number | null;
  /** 구입처 (예: "보드게임몰", "쿠팡", "광주 교보문고") */
  purchasePlace?: string;
  /** 구매 날짜 (YYYY-MM-DD) */
  purchaseDate?: DateString;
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
  purchasePlace?: string;
  purchaseDate?: DateString;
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

/** 사진에서 읽은(또는 직접 넣은) 등록 후보 한 줄 */
export interface ExtractedGame {
  title: string;
  originalTitle?: string;
  /** 구입 가격 (원) */
  price: number | null;
  /** 수량 (기본 1) */
  quantity: number;
  /** 구입처 */
  purchasePlace?: string;
  /** 구매 날짜 (YYYY-MM-DD) */
  purchaseDate?: string;
  /** 이 항목을 읽어 낸 사진의 순서 (0부터) */
  sourcePhotoIndex?: number;
  /** 어떤 사진에서 읽었는지 (box | receipt) */
  kind?: "box" | "receipt";
}

/** /api/extract 응답 */
export type ExtractResponse =
  | {
      configured: false;
      message: string;
      items: [];
    }
  | {
      configured: true;
      model: string;
      kind: "box" | "receipt" | "mixed";
      items: ExtractedGame[];
      warnings?: string[];
    };

/** /api/lookup 응답 */
export interface LookupResult {
  title: string;
  originalTitle?: string;
  minPlayers?: number;
  maxPlayers?: number;
  playTimeMinutes?: number;
  minAge?: number;
  /** 기존 표지 이미지 (보드라이프·BGG가 준 주소) */
  imageUrl?: string;
  /** 네이버 이미지 검색에서 고른 상자 이미지 (가장 잘 맞는 한 장) */
  coverImage?: string;
  /** 화면에서 골라 쓸 수 있는 상자 이미지 후보 (최대 5개) */
  imageCandidates?: string[];
  keywords?: string[];
  source: MetaSource;
  /** 보드라이프에서 검색한 링크 (번호를 알면 게임 페이지 https://boardlife.co.kr/game/{번호}) */
  boardlifeUrl: string;
  /** 표에서 찾은 보드라이프 게임번호 (없으면 검색 링크로 넘어갑니다) */
  boardlifeGameId?: number;
  /** 조회 과정에서 남긴 안내 (예: 보드라이프 차단 → BGG로 대체) */
  notes?: string[];
  /** 사용자에게 보여 줄 한 줄 안내 */
  message?: string;
}
