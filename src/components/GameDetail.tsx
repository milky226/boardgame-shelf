"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type {
  Boardgame,
  ClassLog,
  ClassLogDraft,
  GamePatch,
  PlayLog,
  PlayLogDraft,
} from "@/types/boardgame";
import {
  addKeywords,
  byDateDesc,
  cn,
  createClassLog,
  createPlayLog,
  formatDateDot,
  formatDateKorean,
  formatPriceInput,
  formatWon,
  normalizeKeyword,
  parsePriceInput,
  todayISO,
} from "@/lib/utils";
import { isLightColor, spineGradient } from "@/lib/colors";
import { boardlifeGameUrl } from "@/lib/boardlife-index";
import {
  CalendarIcon,
  CheckIcon,
  ClockIcon,
  CloseIcon,
  PencilIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
  UsersIcon,
} from "@/components/icons";
import { ColorPicker } from "@/components/ColorPicker";
import { BoxCover } from "@/components/BoxCover";
import { CustomFieldsEditor } from "@/components/CustomFieldsEditor";
import { NumberStepper, TagInput } from "@/components/form-fields";

type Tab = "info" | "play" | "class";

type Draft = {
  title: string;
  ownedCount: number;
  purchasePrice: number | null;
  purchasePlace: string;
  purchaseDate: string;
  spineColor: string;
  keywords: string[];
  customFields: Boardgame["customFields"];
};

function makeDraft(game: Boardgame): Draft {
  return {
    title: game.title,
    ownedCount: game.ownedCount,
    purchasePrice: game.purchasePrice,
    purchasePlace: game.purchasePlace ?? "",
    purchaseDate: game.purchaseDate ?? "",
    spineColor: game.spineColor,
    keywords: [...game.keywords],
    customFields: game.customFields.map((field) => ({ ...field })),
  };
}

export function GameDetail({
  game,
  onClose,
  onUpdate,
  onDelete,
  onNotify,
}: {
  game: Boardgame;
  onClose: () => void;
  onUpdate: (patch: GamePatch) => Promise<void>;
  onDelete: () => Promise<void>;
  onNotify: (text: string) => void;
}) {
  const [tab, setTab] = useState<Tab>("info");
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Draft>(() => makeDraft(game));
  const [priceText, setPriceText] = useState(() => formatPriceInput(game.purchasePrice));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [metaBusy, setMetaBusy] = useState(false);
  const [metaMessage, setMetaMessage] = useState<string | null>(null);

  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (editing) {
        setEditing(false);
        setError(null);
      } else if (confirmDelete) {
        setConfirmDelete(false);
      } else {
        closeRef.current();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [editing, confirmDelete]);

  const startEdit = () => {
    setDraft(makeDraft(game));
    setPriceText(formatPriceInput(game.purchasePrice));
    setError(null);
    setConfirmDelete(false);
    setTab("info");
    setEditing(true);
  };

  const cancelEdit = () => {
    setEditing(false);
    setError(null);
  };

  const saveEdit = async () => {
    const title = draft.title.trim();
    if (!title) {
      setError("게임 이름을 입력해 주세요.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onUpdate({
        title,
        ownedCount: Math.max(1, draft.ownedCount),
        purchasePrice: parsePriceInput(priceText),
        purchasePlace: draft.purchasePlace.trim() || undefined,
        purchaseDate: draft.purchaseDate || undefined,
        spineColor: draft.spineColor,
        keywords: draft.keywords.map(normalizeKeyword).filter(Boolean),
        customFields: draft.customFields
          .map((field) => ({
            ...field,
            label: field.label.trim(),
            value: field.value.trim(),
          }))
          .filter((field) => field.label),
      });
      setEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "저장하지 못했어요. 다시 시도해 주세요.");
    } finally {
      setSaving(false);
    }
  };

  const refreshMeta = async () => {
    setMetaBusy(true);
    setMetaMessage(null);
    try {
      const response = await fetch("/api/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: draft.title.trim() || game.title }),
      });
      if (!response.ok) {
        setMetaMessage("정보를 조회하지 못했어요. 잠시 뒤 다시 시도해 주세요.");
        return;
      }
      const result = (await response.json()) as {
        source: "boardlife" | "bgg" | "ai" | "manual";
        message?: string;
        notes?: string[];
        originalTitle?: string;
        minPlayers?: number;
        maxPlayers?: number;
        playTimeMinutes?: number;
        minAge?: number;
        imageUrl?: string;
        coverImage?: string;
        imageCandidates?: string[];
        keywords?: string[];
        boardlifeUrl?: string;
        boardlifeGameId?: number;
      };
      if (result.source === "manual" && !result.coverImage) {
        setMetaMessage(
          [result.message, ...(result.notes ?? [])].filter(Boolean).join(" ") ||
            "자동으로 찾지 못했어요. 직접 입력해 주세요.",
        );
        return;
      }
      await onUpdate({
        meta: {
          ...game.meta,
          originalTitle: result.originalTitle ?? game.meta.originalTitle,
          minPlayers: result.minPlayers ?? game.meta.minPlayers,
          maxPlayers: result.maxPlayers ?? game.meta.maxPlayers,
          playTimeMinutes: result.playTimeMinutes ?? game.meta.playTimeMinutes,
          minAge: result.minAge ?? game.meta.minAge,
          imageUrl: result.coverImage ?? result.imageUrl ?? game.meta.imageUrl,
          imageCandidates: result.imageCandidates ?? game.meta.imageCandidates,
          keywords: result.keywords ?? game.meta.keywords,
          boardlifeUrl: result.boardlifeUrl ?? game.meta.boardlifeUrl,
          boardlifeGameId: result.boardlifeGameId ?? game.meta.boardlifeGameId,
          source: result.source === "manual" ? game.meta.source : result.source,
          lookedUpAt: new Date().toISOString(),
        },
        keywords: addKeywords(game.keywords, result.keywords ?? []),
      });
      setMetaMessage(
        [result.message, ...(result.notes ?? [])].filter(Boolean).join(" ") || "게임 정보를 채웠어요.",
      );
    } catch {
      setMetaMessage("조회 서버에 연결하지 못했어요.");
    } finally {
      setMetaBusy(false);
    }
  };

  const addPlayLog = async (logDraft: PlayLogDraft) => {
    setSaving(true);
    setError(null);
    try {
      const next = [createPlayLog(logDraft), ...game.playLogs].sort(byDateDesc);
      await onUpdate({ playLogs: next });
    } catch (err) {
      setError(err instanceof Error ? err.message : "기록을 저장하지 못했어요.");
    } finally {
      setSaving(false);
    }
  };

  const removePlayLog = async (log: PlayLog) => {
    setSaving(true);
    try {
      await onUpdate({ playLogs: game.playLogs.filter((item) => item.id !== log.id) });
    } catch (err) {
      setError(err instanceof Error ? err.message : "기록을 지우지 못했어요.");
    } finally {
      setSaving(false);
    }
  };

  const addClassLog = async (logDraft: ClassLogDraft) => {
    setSaving(true);
    setError(null);
    try {
      const next = [createClassLog(logDraft), ...game.classLogs].sort(byDateDesc);
      await onUpdate({ classLogs: next });
    } catch (err) {
      setError(err instanceof Error ? err.message : "수업 기록을 저장하지 못했어요.");
    } finally {
      setSaving(false);
    }
  };

  const removeClassLog = async (log: ClassLog) => {
    setSaving(true);
    try {
      await onUpdate({ classLogs: game.classLogs.filter((item) => item.id !== log.id) });
    } catch (err) {
      setError(err instanceof Error ? err.message : "수업 기록을 지우지 못했어요.");
    } finally {
      setSaving(false);
    }
  };

  const deleteGame = async () => {
    setSaving(true);
    try {
      await onDelete();
      onNotify(`‘${game.title}’ 삭제 완료. 책장에서 내렸어요.`);
    } catch (err) {
      setSaving(false);
      setError(err instanceof Error ? err.message : "게임을 지우지 못했어요.");
    }
  };

  const tabs: Array<{ key: Tab; label: string; count?: number }> = [
    { key: "info", label: "게임 정보" },
    { key: "play", label: "플레이 기록", count: game.playLogs.length },
    { key: "class", label: "수업 기록", count: game.classLogs.length },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
      <div
        className="animate-fade-in absolute inset-0 bg-[var(--overlay)] backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="game-detail-title"
        tabIndex={-1}
        className="animate-sheet-in relative flex h-[92dvh] w-full flex-col overflow-hidden rounded-t-[26px] border border-line bg-surface shadow-[0_-20px_60px_-20px_rgba(20,12,6,0.5)] outline-none sm:h-auto sm:max-h-[88vh] sm:max-w-[640px] sm:rounded-[26px] sm:shadow-lift"
      >
        <div className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-[var(--line-strong)] sm:hidden" />

        {/* 헤더 */}
        <div className="shrink-0">
          <div className="h-1.5 w-full" style={{ background: spineGradient(game.spineColor) }} />
          <div className="flex items-start gap-3.5 px-4 pb-4 pt-4 sm:gap-4 sm:px-6">
            <div
              className="relative hidden h-[92px] w-[66px] shrink-0 flex-col items-center justify-center overflow-hidden rounded-[5px] px-1 py-2.5 shadow-md sm:flex"
              style={{ background: spineGradient(game.spineColor) }}
              aria-hidden
            >
              <BoxCover
                src={game.meta?.imageUrl || game.coverImage}
                testId="detail-cover"
                className="absolute inset-0 h-full w-full object-cover"
                placeholder={
                  <span
                    className="text-center text-[10.5px] font-semibold leading-tight"
                    style={{
                      color: isLightColor(game.spineColor) ? "#2b2119" : "#fff8ec",
                      writingMode: "vertical-rl",
                      maxHeight: "68px",
                      overflow: "hidden",
                    }}
                  >
                    {game.title}
                  </span>
                }
              />
              {game.meta?.imageUrl || game.coverImage ? (
                <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0)_45%,rgba(10,6,2,0.45)_100%)]" />
              ) : null}
            </div>

            <div className="min-w-0 flex-1">
              <p className="section-kicker">Boardgame</p>
              <h2
                id="game-detail-title"
                className="font-display mt-1 break-keep text-[23px] font-bold leading-tight text-ink sm:text-[27px]"
              >
                {game.title}
              </h2>
              <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] text-muted">
                <span className="font-semibold text-ink">보유 {game.ownedCount}개</span>
                <span className="h-1 w-1 rounded-full bg-[var(--line-strong)]" aria-hidden />
                <span>{formatWon(game.purchasePrice)}</span>
                {game.keywords.length > 0 ? (
                  <>
                    <span className="h-1 w-1 rounded-full bg-[var(--line-strong)]" aria-hidden />
                    <span className="truncate text-faint">
                      {game.keywords.slice(0, 3).map((k) => `#${k}`).join(" ")}
                    </span>
                  </>
                ) : null}
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="닫기"
              className="icon-btn -mr-1.5 -mt-1"
            >
              <CloseIcon className="h-5 w-5" />
            </button>
          </div>

          {/* 탭 */}
          <div className="no-scrollbar flex items-center gap-0.5 overflow-x-auto border-b border-line px-3 sm:px-5">
            {tabs.map((item) => {
              const active = tab === item.key;
              const disabled = editing && item.key !== "info";
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => !disabled && setTab(item.key)}
                  aria-disabled={disabled}
                  aria-selected={active}
                  role="tab"
                  className={cn(
                    "relative shrink-0 px-3 pb-2.5 pt-1 text-[12.5px] font-semibold transition sm:px-3.5",
                    active ? "text-ink" : "text-muted hover:text-ink",
                    disabled && "cursor-not-allowed opacity-40",
                  )}
                >
                  {item.label}
                  {typeof item.count === "number" ? (
                    <span
                      className={cn(
                        "ml-1 rounded-full px-1.5 py-0.5 text-[10px] tabular-nums",
                        active ? "bg-[var(--accent-soft)] text-accent-text" : "bg-[var(--surface-2)] text-faint",
                      )}
                    >
                      {item.count}
                    </span>
                  ) : null}
                  {active ? (
                    <span className="absolute inset-x-2 -bottom-px h-[2px] rounded-full bg-accent" />
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        {/* 본문 */}
        <div
          key={`${tab}-${editing ? "edit" : "view"}`}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-[calc(1.75rem+env(safe-area-inset-bottom))] pt-5 sm:px-6"
        >
          {error ? (
            <div
              role="alert"
              className="mb-4 rounded-xl border border-[color:var(--danger)] bg-[var(--danger-soft)] px-3.5 py-2.5 text-[12.5px] text-[color:var(--danger)]"
            >
              {error}
            </div>
          ) : null}

          {tab === "info" ? (
            editing ? (
              <div className="space-y-5">
                <div>
                  <label htmlFor="edit-title" className="field-label">
                    게임 이름 <span className="text-[color:var(--danger)]">*</span>
                  </label>
                  <input
                    id="edit-title"
                    value={draft.title}
                    onChange={(event) => setDraft({ ...draft, title: event.target.value })}
                    className="field-input"
                    autoFocus
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <span className="field-label">보유 개수</span>
                    <NumberStepper
                      value={draft.ownedCount}
                      onChange={(ownedCount) => setDraft({ ...draft, ownedCount })}
                      ariaLabel="보유 개수"
                    />
                  </div>
                  <div>
                    <label htmlFor="edit-price" className="field-label">
                      구입 가격
                    </label>
                    <div className="relative">
                      <input
                        id="edit-price"
                        inputMode="numeric"
                        value={priceText}
                        onChange={(event) => setPriceText(event.target.value.replace(/[^\d]/g, ""))}
                        placeholder="45000"
                        className="field-input pr-8"
                      />
                      <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[12px] text-faint">
                        원
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="edit-place" className="field-label">
                      구입처
                    </label>
                    <input
                      id="edit-place"
                      value={draft.purchasePlace}
                      onChange={(event) => setDraft({ ...draft, purchasePlace: event.target.value })}
                      placeholder="예: 보드게임몰"
                      maxLength={40}
                      className="field-input"
                    />
                  </div>
                  <div>
                    <label htmlFor="edit-date" className="field-label">
                      구매 날짜
                    </label>
                    <input
                      id="edit-date"
                      type="date"
                      value={draft.purchaseDate}
                      onChange={(event) => setDraft({ ...draft, purchaseDate: event.target.value })}
                      className="field-input"
                    />
                  </div>
                </div>

                <div>
                  <span className="field-label">책등 색</span>
                  <ColorPicker
                    value={draft.spineColor}
                    onChange={(spineColor) => setDraft({ ...draft, spineColor })}
                  />
                </div>

                <div>
                  <span className="field-label">키워드</span>
                  <TagInput
                    value={draft.keywords}
                    onChange={(keywords) => setDraft({ ...draft, keywords })}
                  />
                </div>

                <div>
                  <span className="field-label">나만의 항목</span>
                  <CustomFieldsEditor
                    value={draft.customFields}
                    onChange={(customFields) => setDraft({ ...draft, customFields })}
                    compact
                  />
                </div>

                <div className="flex items-center justify-end gap-2 border-t border-line pt-4">
                  <button type="button" onClick={cancelEdit} className="btn-ghost">
                    취소
                  </button>
                  <button type="button" onClick={saveEdit} disabled={saving} className="btn-primary">
                    <CheckIcon className="h-4 w-4" />
                    {saving ? "저장 중..." : "저장"}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-2.5">
                  <InfoTile label="보유 개수" value={`${game.ownedCount}개`} />
                  <InfoTile label="구입 가격" value={formatWon(game.purchasePrice)} />
                  <InfoTile label="구입처" value={game.purchasePlace || "—"} />
                  <InfoTile
                    label="구매 날짜"
                    value={game.purchaseDate ? formatDateDot(game.purchaseDate) : "—"}
                  />
                  <InfoTile
                    label="책등 색"
                    value={
                      <span className="flex items-center gap-2">
                        <span
                          className="inline-block h-4 w-4 rounded-full ring-1 ring-black/10"
                          style={{ background: spineGradient(game.spineColor) }}
                        />
                        <span className="font-mono text-[12px] uppercase">{game.spineColor}</span>
                      </span>
                    }
                  />
                  <InfoTile label="등록일" value={formatDateDot(game.createdAt.slice(0, 10))} />
                </div>

                <MetaPanel
                  meta={game.meta}
                  title={game.title}
                  hasOwnPhoto={Boolean(game.coverImage)}
                  busy={metaBusy}
                  message={metaMessage}
                  onRefresh={refreshMeta}
                  onPickImage={(url) => {
                    void onUpdate({
                      meta: { ...game.meta, imageUrl: url },
                    });
                  }}
                />

                <section>
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-[13px] font-bold text-ink">키워드</h3>
                    <button
                      type="button"
                      onClick={startEdit}
                      className="text-[11.5px] font-medium text-accent-text hover:underline"
                    >
                      수정
                    </button>
                  </div>
                  {game.keywords.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {game.keywords.map((keyword) => (
                        <span key={keyword} className="tag">
                          #{keyword}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[12px] text-faint">아직 키워드가 없어요. 수정에서 추가할 수 있어요.</p>
                  )}
                </section>

                <section>
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-[13px] font-bold text-ink">나만의 항목</h3>
                    <button
                      type="button"
                      onClick={startEdit}
                      className="text-[11.5px] font-medium text-accent-text hover:underline"
                    >
                      수정
                    </button>
                  </div>
                  {game.customFields.length > 0 ? (
                    <dl className="divide-y divide-[var(--line)] overflow-hidden rounded-xl border border-line">
                      {game.customFields.map((field) => (
                        <div key={field.id} className="flex gap-3 px-3.5 py-2.5 text-[12.5px]">
                          <dt className="w-24 shrink-0 text-muted">{field.label}</dt>
                          <dd className="min-w-0 flex-1 break-words text-ink">{field.value || "—"}</dd>
                        </div>
                      ))}
                    </dl>
                  ) : (
                    <p className="text-[12px] text-faint">
                      보관 위치, 구성 상태처럼 필요한 항목을 자유롭게 추가할 수 있어요.
                    </p>
                  )}
                </section>

                {confirmDelete ? (
                  <div className="rounded-xl border border-[color:var(--danger)] bg-[var(--danger-soft)] p-3.5">
                    <p className="text-[12.5px] font-semibold text-[color:var(--danger)]">
                      이 게임과 기록 {game.playLogs.length + game.classLogs.length}개가 함께 사라져요.
                    </p>
                    <p className="mt-1 text-[11.5px] leading-relaxed text-[color:var(--danger)] opacity-80">
                      되돌릴 수 없어요. 정말 책장에서 내릴까요?
                    </p>
                    <div className="mt-3 flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(false)}
                        className="btn-ghost text-[12px]"
                      >
                        취소
                      </button>
                      <button
                        type="button"
                        onClick={deleteGame}
                        disabled={saving}
                        className="btn-danger px-3.5 py-2 text-[12px]"
                      >
                        삭제
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(true)}
                      className="inline-flex items-center gap-1.5 rounded-full px-1 py-2 text-[12px] font-medium text-muted transition hover:text-danger"
                    >
                      <TrashIcon className="h-4 w-4" />
                      이 게임 삭제
                    </button>
                    <button type="button" onClick={startEdit} className="btn-soft">
                      <PencilIcon className="h-4 w-4" />
                      게임 정보 수정
                    </button>
                  </div>
                )}
              </div>
            )
          ) : null}

          {tab === "play" ? (
            <PlayLogSection
              logs={game.playLogs}
              busy={saving}
              onAdd={addPlayLog}
              onRemove={removePlayLog}
            />
          ) : null}

          {tab === "class" ? (
            <ClassLogSection
              logs={game.classLogs}
              busy={saving}
              onAdd={addClassLog}
              onRemove={removeClassLog}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}

function InfoTile({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="rounded-xl border border-line bg-[var(--surface-2)] px-3.5 py-2.5">
      <p className="text-[10.5px] font-medium text-faint">{label}</p>
      <div className="mt-1 text-[13.5px] font-semibold text-ink">{value}</div>
    </div>
  );
}

function MetaPanel({
  meta,
  title,
  hasOwnPhoto,
  busy,
  message,
  onRefresh,
  onPickImage,
}: {
  meta: Boardgame["meta"];
  title: string;
  hasOwnPhoto: boolean;
  busy: boolean;
  message: string | null;
  onRefresh: () => void;
  onPickImage: (url: string | undefined) => void;
}) {
  const candidates = meta.imageCandidates ?? [];
  const [showCandidates, setShowCandidates] = useState(false);
  const [urlText, setUrlText] = useState("");

  const players =
    meta.minPlayers && meta.maxPlayers
      ? meta.minPlayers === meta.maxPlayers
        ? `${meta.minPlayers}명`
        : `${meta.minPlayers}~${meta.maxPlayers}명`
      : meta.minPlayers
        ? `${meta.minPlayers}명~`
        : "—";

  const hasInfo = Boolean(meta.minPlayers || meta.playTimeMinutes || meta.minAge);
  const sourceLabel =
    meta.source === "boardlife"
      ? "보드라이프"
      : meta.source === "bgg"
        ? "BGG"
        : meta.source === "ai"
          ? "AI 추정"
          : meta.source === "manual"
            ? "직접 입력"
            : null;
  // 표에 게임번호가 있으면 /game/{번호}로 바로, 없으면 저장된 링크·검색 링크로 엽니다.
  const boardlifeUrl = boardlifeGameUrl(title, meta.boardlifeUrl);

  return (
    <div className="rounded-2xl border border-line bg-[var(--surface-2)] p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex min-w-0 items-start gap-2.5">
          {meta.imageUrl ? (
            <span className="relative h-16 w-[52px] shrink-0 overflow-hidden rounded-lg border border-line bg-surface">
              <BoxCover
                src={meta.imageUrl}
                testId="meta-cover"
                className="h-full w-full object-cover"
              />
            </span>
          ) : null}
          <div className="min-w-0">
            <h3 className="text-[13px] font-bold text-ink">게임 정보</h3>
            <p className="mt-0.5 text-[11px] text-faint">인원 · 시간 · 권장 연령</p>
            {meta.originalTitle && meta.originalTitle !== title ? (
              <p className="mt-0.5 truncate text-[11px] text-muted">{meta.originalTitle}</p>
            ) : null}
          </div>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-line bg-surface px-2 py-1 text-[10px] font-semibold text-muted">
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              sourceLabel ? "bg-brass" : "bg-[var(--line-strong)]"
            }`}
            aria-hidden
          />
          {sourceLabel ?? "정보 없음"}
        </span>
      </div>

      <div className="mt-3.5 grid grid-cols-3 gap-2">
        <MetaItem icon={<UsersIcon className="h-4 w-4" />} label="인원" value={players} />
        <MetaItem
          icon={<ClockIcon className="h-4 w-4" />}
          label="시간"
          value={meta.playTimeMinutes ? `약 ${meta.playTimeMinutes}분` : "—"}
        />
        <MetaItem
          icon={<CalendarIcon className="h-4 w-4" />}
          label="연령"
          value={meta.minAge ? `${meta.minAge}세+` : "—"}
        />
      </div>

      <div className="mt-3 rounded-xl border border-line bg-surface p-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-semibold text-muted">상자 이미지</span>
          <div className="flex flex-wrap items-center gap-1.5">
            {candidates.length > 1 ? (
              <button
                type="button"
                onClick={() => setShowCandidates((prev) => !prev)}
                aria-expanded={showCandidates}
                className="rounded-full bg-[var(--surface-2)] px-2.5 py-1 text-[11px] font-semibold text-ink transition hover:opacity-80"
              >
                다른 이미지 {candidates.length}장
              </button>
            ) : null}
            {meta.imageUrl ? (
              <button
                type="button"
                onClick={() => onPickImage(undefined)}
                className="rounded-full border border-line px-2.5 py-1 text-[11px] font-medium text-muted transition hover:text-ink"
              >
                지우기
              </button>
            ) : null}
          </div>
        </div>

        {showCandidates && candidates.length > 0 ? (
          <div className="mt-2 grid grid-cols-5 gap-1.5">
            {candidates.map((url, index) => {
              const selected = meta.imageUrl === url;
              return (
                <button
                  key={url}
                  type="button"
                  onClick={() => {
                    onPickImage(url);
                    setShowCandidates(false);
                  }}
                  aria-label={`상자 이미지 ${index + 1}번으로 바꾸기`}
                  aria-pressed={selected}
                  data-testid="cover-candidate"
                  className={`relative aspect-[3/4] overflow-hidden rounded-lg border transition ${
                    selected
                      ? "border-accent ring-2 ring-[var(--accent)]"
                      : "border-line hover:-translate-y-0.5"
                  }`}
                >
                  <BoxCover src={url} className="h-full w-full object-cover" />
                </button>
              );
            })}
          </div>
        ) : null}

        <div className="mt-2 flex items-center gap-1.5">
          <input
            value={urlText}
            onChange={(event) => setUrlText(event.target.value)}
            placeholder="이미지 주소 붙여넣기 (https://...)"
            aria-label="상자 이미지 주소"
            data-field="cover-url"
            className="field-input h-9 flex-1 py-0 text-[11.5px]"
          />
          <button
            type="button"
            onClick={() => {
              const url = urlText.trim();
              if (!/^https?:\/\//i.test(url)) return;
              onPickImage(url);
              setUrlText("");
            }}
            disabled={!/^https?:\/\//i.test(urlText.trim())}
            className="btn-soft h-9 shrink-0 px-3 text-[11.5px] disabled:opacity-40"
          >
            적용
          </button>
        </div>
        <p className="mt-1.5 text-[10px] leading-relaxed text-faint">
          {hasOwnPhoto
            ? "‘지우기’를 누르면 내가 올린 상자 사진으로 돌아가고, 둘 다 없으면 책등 색으로 보여요."
            : candidates.length > 0
              ? "네이버 검색에서 찾은 한국판 상자 이미지예요. 마음에 드는 걸 고르세요."
              : "이미지가 없으면 책등 색으로 보여요. 주소를 붙여넣어 직접 지정할 수도 있어요."}
        </p>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onRefresh}
          disabled={busy}
          className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-soft)] px-2.5 py-1 text-[11px] font-semibold text-accent-text transition hover:opacity-80 disabled:opacity-50"
        >
          <SearchIcon className="h-3 w-3" />
          {busy ? "찾는 중..." : hasInfo ? "정보 다시 조회" : "게임 정보 자동 채우기"}
        </button>
        <a
          href={boardlifeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full border border-line bg-surface px-2.5 py-1 text-[11px] font-medium text-muted transition hover:text-ink"
        >
          보드라이프에서 보기 ↗
        </a>
      </div>

      {message ? (
        <p className="mt-2 text-[10.5px] leading-relaxed text-faint">{message}</p>
      ) : (
        <p className="mt-2 text-[10.5px] leading-relaxed text-faint">
          비어 있는 값은 직접 수정하거나 보드라이프에서 확인해 채울 수 있어요.
        </p>
      )}
    </div>
  );
}

function MetaItem({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl bg-surface px-2.5 py-2 text-center ring-1 ring-[var(--line)]">
      <span className="mx-auto flex h-6 w-6 items-center justify-center rounded-full bg-[var(--surface-2)] text-muted">
        {icon}
      </span>
      <p className="mt-1 text-[10px] text-faint">{label}</p>
      <p className="text-[12px] font-semibold tabular-nums text-ink">{value}</p>
    </div>
  );
}

function PlayLogSection({
  logs,
  busy,
  onAdd,
  onRemove,
}: {
  logs: PlayLog[];
  busy: boolean;
  onAdd: (draft: PlayLogDraft) => Promise<void>;
  onRemove: (log: PlayLog) => Promise<void>;
}) {
  const [adding, setAdding] = useState(false);

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h3 className="text-[14px] font-bold text-ink">플레이 기록</h3>
          <p className="mt-0.5 text-[11.5px] text-faint">함께한 사람과 그날의 기억을 남겨 보세요.</p>
        </div>
        {!adding ? (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="btn-soft shrink-0 px-3 py-2 text-[12px]"
          >
            <PlusIcon className="h-4 w-4" />
            기록 추가
          </button>
        ) : null}
      </div>

      {adding ? (
        <PlayLogForm
          busy={busy}
          onCancel={() => setAdding(false)}
          onSubmit={async (draft) => {
            await onAdd(draft);
            setAdding(false);
          }}
        />
      ) : null}

      {logs.length === 0 ? (
        <EmptyLog
          icon={<CalendarIcon className="h-5 w-5" />}
          title="아직 플레이 기록이 없어요"
          description="한 판 해 보셨다면 날짜와 함께한 사람을 남겨 보세요."
        />
      ) : (
        <ul className="divide-y divide-[var(--line)]">
          {logs.map((log) => (
            <PlayLogRow key={log.id} log={log} busy={busy} onRemove={() => onRemove(log)} />
          ))}
        </ul>
      )}
    </div>
  );
}

function PlayLogRow({
  log,
  busy,
  onRemove,
}: {
  log: PlayLog;
  busy: boolean;
  onRemove: () => Promise<void>;
}) {
  const [confirming, setConfirming] = useState(false);
  useEffect(() => {
    if (!confirming) return;
    const timer = window.setTimeout(() => setConfirming(false), 4000);
    return () => window.clearTimeout(timer);
  }, [confirming]);

  return (
    <li className="flex gap-3 py-3.5">
      <DateBadge iso={log.date} />
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-semibold text-ink">{log.players || "플레이 기록"}</p>
        {log.notes ? (
          <p className="mt-1 whitespace-pre-line text-[12.5px] leading-relaxed text-muted">{log.notes}</p>
        ) : null}
      </div>
      {confirming ? (
        <div className="flex shrink-0 items-center gap-1.5 self-center">
          <button
            type="button"
            onClick={onRemove}
            disabled={busy}
            className="text-[11px] font-semibold text-[color:var(--danger)]"
          >
            지우기
          </button>
          <button
            type="button"
            onClick={() => setConfirming(false)}
            className="text-[11px] text-muted"
          >
            취소
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          aria-label="플레이 기록 지우기"
          className="icon-btn h-8 w-8 shrink-0 self-center text-faint hover:text-danger"
        >
          <TrashIcon className="h-4 w-4" />
        </button>
      )}
    </li>
  );
}

function PlayLogForm({
  onSubmit,
  onCancel,
  busy,
}: {
  onSubmit: (draft: PlayLogDraft) => Promise<void>;
  onCancel: () => void;
  busy: boolean;
}) {
  const [date, setDate] = useState(todayISO());
  const [players, setPlayers] = useState("");
  const [notes, setNotes] = useState("");
  const [working, setWorking] = useState(false);

  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();
        if (!date) return;
        setWorking(true);
        try {
          await onSubmit({ date, players, notes });
        } finally {
          setWorking(false);
        }
      }}
      className="mb-4 space-y-2.5 rounded-xl border border-line bg-[var(--surface-2)] p-3.5"
    >
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <input
          type="date"
          value={date}
          onChange={(event) => setDate(event.target.value)}
          aria-label="플레이 날짜"
          className="field-input h-10 py-0 text-[13px]"
          required
        />
        <input
          value={players}
          onChange={(event) => setPlayers(event.target.value)}
          placeholder="함께한 사람 (예: 가족 3명)"
          aria-label="함께한 사람"
          className="field-input h-10 py-0 text-[13px]"
        />
      </div>
      <textarea
        value={notes}
        onChange={(event) => setNotes(event.target.value)}
        placeholder="어땠는지 짧게 적어 두세요 (선택)"
        aria-label="플레이 메모"
        rows={2}
        className="field-input resize-none text-[13px]"
      />
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onCancel} className="btn-ghost text-[12px]">
          취소
        </button>
        <button type="submit" disabled={working || busy} className="btn-primary px-3.5 py-2 text-[12px]">
          {working ? "저장 중..." : "기록 추가"}
        </button>
      </div>
    </form>
  );
}

function ClassLogSection({
  logs,
  busy,
  onAdd,
  onRemove,
}: {
  logs: ClassLog[];
  busy: boolean;
  onAdd: (draft: ClassLogDraft) => Promise<void>;
  onRemove: (log: ClassLog) => Promise<void>;
}) {
  const [adding, setAdding] = useState(false);

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h3 className="text-[14px] font-bold text-ink">수업 기록</h3>
          <p className="mt-0.5 text-[11.5px] text-faint">어디서, 누구와, 몇 차시에 썼는지 남겨 두세요.</p>
        </div>
        {!adding ? (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="btn-soft shrink-0 px-3 py-2 text-[12px]"
          >
            <PlusIcon className="h-4 w-4" />
            기록 추가
          </button>
        ) : null}
      </div>

      {adding ? (
        <ClassLogForm
          busy={busy}
          onCancel={() => setAdding(false)}
          onSubmit={async (draft) => {
            await onAdd(draft);
            setAdding(false);
          }}
        />
      ) : null}

      {logs.length === 0 ? (
        <EmptyLog
          icon={<UsersIcon className="h-5 w-5" />}
          title="아직 수업 기록이 없어요"
          description="이 게임으로 수업한 적이 있다면 기관과 학년을 남겨 보세요."
        />
      ) : (
        <ul className="divide-y divide-[var(--line)]">
          {logs.map((log) => (
            <ClassLogRow key={log.id} log={log} busy={busy} onRemove={() => onRemove(log)} />
          ))}
        </ul>
      )}
    </div>
  );
}

function ClassLogRow({
  log,
  busy,
  onRemove,
}: {
  log: ClassLog;
  busy: boolean;
  onRemove: () => Promise<void>;
}) {
  const [confirming, setConfirming] = useState(false);
  useEffect(() => {
    if (!confirming) return;
    const timer = window.setTimeout(() => setConfirming(false), 4000);
    return () => window.clearTimeout(timer);
  }, [confirming]);

  const subtitle = [log.audience, log.session].filter(Boolean).join(" · ");

  return (
    <li className="flex gap-3 py-3.5">
      <DateBadge iso={log.date} />
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-semibold text-ink">{log.institution || "수업 기록"}</p>
        {subtitle ? <p className="mt-0.5 text-[11.5px] text-muted">{subtitle}</p> : null}
        {log.notes ? (
          <p className="mt-1 whitespace-pre-line text-[12.5px] leading-relaxed text-muted">{log.notes}</p>
        ) : null}
      </div>
      {confirming ? (
        <div className="flex shrink-0 items-center gap-1.5 self-center">
          <button
            type="button"
            onClick={onRemove}
            disabled={busy}
            className="text-[11px] font-semibold text-[color:var(--danger)]"
          >
            지우기
          </button>
          <button
            type="button"
            onClick={() => setConfirming(false)}
            className="text-[11px] text-muted"
          >
            취소
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          aria-label="수업 기록 지우기"
          className="icon-btn h-8 w-8 shrink-0 self-center text-faint hover:text-danger"
        >
          <TrashIcon className="h-4 w-4" />
        </button>
      )}
    </li>
  );
}

function ClassLogForm({
  onSubmit,
  onCancel,
  busy,
}: {
  onSubmit: (draft: ClassLogDraft) => Promise<void>;
  onCancel: () => void;
  busy: boolean;
}) {
  const [date, setDate] = useState(todayISO());
  const [institution, setInstitution] = useState("");
  const [audience, setAudience] = useState("");
  const [session, setSession] = useState("");
  const [notes, setNotes] = useState("");
  const [working, setWorking] = useState(false);

  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();
        if (!date) return;
        setWorking(true);
        try {
          await onSubmit({ date, institution, audience, session, notes });
        } finally {
          setWorking(false);
        }
      }}
      className="mb-4 space-y-2.5 rounded-xl border border-line bg-[var(--surface-2)] p-3.5"
    >
      <div className="grid grid-cols-2 gap-2.5">
        <input
          type="date"
          value={date}
          onChange={(event) => setDate(event.target.value)}
          aria-label="수업 날짜"
          className="field-input h-10 py-0 text-[13px]"
          required
        />
        <input
          value={institution}
          onChange={(event) => setInstitution(event.target.value)}
          placeholder="기관 (예: 광주시립도서관)"
          aria-label="수업 기관"
          className="field-input h-10 py-0 text-[13px]"
        />
        <input
          value={audience}
          onChange={(event) => setAudience(event.target.value)}
          placeholder="대상 (예: 초등 4~5학년)"
          aria-label="수업 대상"
          className="field-input h-10 py-0 text-[13px]"
        />
        <input
          value={session}
          onChange={(event) => setSession(event.target.value)}
          placeholder="회기 (예: 2차시 / 12명)"
          aria-label="회기 정보"
          className="field-input h-10 py-0 text-[13px]"
        />
      </div>
      <textarea
        value={notes}
        onChange={(event) => setNotes(event.target.value)}
        placeholder="수업 메모 (선택)"
        aria-label="수업 메모"
        rows={2}
        className="field-input resize-none text-[13px]"
      />
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onCancel} className="btn-ghost text-[12px]">
          취소
        </button>
        <button type="submit" disabled={working || busy} className="btn-primary px-3.5 py-2 text-[12px]">
          {working ? "저장 중..." : "기록 추가"}
        </button>
      </div>
    </form>
  );
}

function DateBadge({ iso }: { iso: string }) {
  const [, month, day] = iso.slice(0, 10).split("-");
  return (
    <div
      className="flex h-[52px] w-[54px] shrink-0 flex-col items-center justify-center rounded-xl border border-line bg-[var(--surface-2)]"
      title={formatDateKorean(iso)}
    >
      <span className="font-display text-[16px] font-bold leading-none text-ink">
        {month}.{day}
      </span>
      <span className="mt-1 text-[9px] font-medium tracking-wide text-faint">{iso.slice(0, 4)}</span>
    </div>
  );
}

function EmptyLog({
  icon,
  title,
  description,
}: {
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-line px-5 py-9 text-center">
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--surface-2)] text-faint">
        {icon}
      </span>
      <p className="mt-3 text-[13px] font-semibold text-ink">{title}</p>
      <p className="mt-1 max-w-[260px] text-[11.5px] leading-relaxed text-faint">{description}</p>
    </div>
  );
}
