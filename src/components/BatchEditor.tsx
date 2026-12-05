"use client";

import { useState } from "react";
import type { BatchRow } from "@/lib/batch";
import { SPINE_COLORS, isLightColor } from "@/lib/colors";
import { cn, formatWon } from "@/lib/utils";
import { BoxCover } from "@/components/BoxCover";
import {
  CheckIcon,
  PlusIcon,
  SearchIcon,
  SparklesIcon,
  TrashIcon,
} from "@/components/icons";
import { TagInput } from "@/components/form-fields";

const SOURCE_LABEL: Record<string, string> = {
  boardlife: "보드라이프",
  bgg: "BGG",
  ai: "AI 추정",
  manual: "직접 입력",
};

function metaLine(row: BatchRow): string | null {
  const { meta } = row;
  const parts: string[] = [];
  if (meta.minPlayers && meta.maxPlayers) {
    parts.push(
      meta.minPlayers === meta.maxPlayers
        ? `${meta.minPlayers}명`
        : `${meta.minPlayers}~${meta.maxPlayers}명`,
    );
  } else if (meta.minPlayers) {
    parts.push(`${meta.minPlayers}명~`);
  }
  if (meta.playTimeMinutes) parts.push(`약 ${meta.playTimeMinutes}분`);
  if (meta.minAge) parts.push(`${meta.minAge}세+`);
  return parts.length > 0 ? parts.join(" · ") : null;
}

export function BatchEditor({
  rows,
  onPatch,
  onRemove,
  onToggleAll,
  onAddRow,
  onLookup,
  onLookupAll,
  lookingUpAll,
}: {
  rows: BatchRow[];
  onPatch: (key: string, patch: Partial<BatchRow>) => void;
  onRemove: (key: string) => void;
  onToggleAll: (checked: boolean) => void;
  onAddRow: () => void;
  onLookup: (key: string) => void;
  onLookupAll: () => void;
  lookingUpAll: boolean;
}) {
  const checkedCount = rows.filter((row) => row.checked && row.title.trim()).length;
  const [coverKey, setCoverKey] = useState<string | null>(null);
  const allChecked = rows.length > 0 && rows.every((row) => row.checked);
  const pendingLookup = rows.filter(
    (row) => row.checked && row.title.trim() && row.lookup !== "loading",
  );

  return (
    <section className="surface-card p-4 shadow-card sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="section-kicker">02 · Batch</p>
          <h2 className="font-display mt-1 text-[17px] font-bold leading-tight text-ink">
            등록할 게임 목록
          </h2>
          <p className="mt-0.5 text-[11px] leading-relaxed text-faint">
            읽어 온 내용을 고치고, 체크한 게임만 책장에 꽂아요.
          </p>
        </div>
        <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-1 text-[11px] font-semibold text-accent-text tabular-nums">
          {checkedCount}종 선택
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => onToggleAll(true)}
          className="rounded-full border border-line px-2.5 py-1 text-[11.5px] font-medium text-muted transition hover:border-[var(--line-strong)] hover:text-ink"
        >
          전체 선택
        </button>
        <button
          type="button"
          onClick={() => onToggleAll(false)}
          className="rounded-full border border-line px-2.5 py-1 text-[11.5px] font-medium text-muted transition hover:border-[var(--line-strong)] hover:text-ink"
        >
          전체 해제
        </button>
        <button
          type="button"
          onClick={onAddRow}
          className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1 text-[11.5px] font-semibold text-accent-text transition hover:border-[var(--line-strong)]"
        >
          <PlusIcon className="h-3.5 w-3.5" />
          직접 추가
        </button>
        {pendingLookup.length > 0 ? (
          <button
            type="button"
            onClick={onLookupAll}
            disabled={lookingUpAll}
            className="ml-auto inline-flex items-center gap-1 rounded-full bg-[var(--surface-2)] px-2.5 py-1 text-[11.5px] font-semibold text-ink transition hover:bg-[var(--surface)] disabled:opacity-50"
          >
            <SparklesIcon className="h-3.5 w-3.5 text-brass" />
            {lookingUpAll ? "정보 조회 중..." : `모두 정보 조회 (${pendingLookup.length})`}
          </button>
        ) : null}
      </div>

      {rows.length === 0 ? (
        <p className="mt-4 rounded-xl border border-dashed border-line px-3.5 py-6 text-center text-[12px] leading-relaxed text-faint">
          아직 등록할 게임이 없어요. 위에서 사진을 올려 읽거나 <b className="text-muted">직접 추가</b>로
          한 개부터 적어 보세요.
        </p>
      ) : (
        <ul className="mt-3 space-y-2.5">
          {rows.map((row, index) => {
            const meta = metaLine(row);
            return (
              <li
                key={row.key}
                data-testid="batch-row"
                data-checked={row.checked}
                className={cn(
                  "rounded-2xl border p-3 sm:p-3.5",
                  row.checked
                    ? "border-[var(--line-strong)] bg-[var(--surface)]"
                    : "border-line bg-[var(--surface-2)] opacity-70",
                )}
              >
                <div className="flex items-start gap-2">
                  <label className="mt-2 flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center">
                    <input
                      type="checkbox"
                      checked={row.checked}
                      onChange={(event) => onPatch(row.key, { checked: event.target.checked })}
                      aria-label={`${index + 1}번 게임 등록하기`}
                      className="peer sr-only"
                    />
                    <span
                      aria-hidden
                      className={cn(
                        "flex h-[18px] w-[18px] items-center justify-center rounded-[5px] border transition",
                        row.checked
                          ? "border-accent bg-accent text-accent-ink"
                          : "border-[var(--line-strong)] bg-surface text-transparent",
                      )}
                    >
                      <CheckIcon className="h-3 w-3" />
                    </span>
                  </label>

                  <button
                    type="button"
                    onClick={() => setCoverKey((prev) => (prev === row.key ? null : row.key))}
                    aria-expanded={coverKey === row.key}
                    aria-label={`${index + 1}번 상자 이미지 고르기`}
                    data-testid="row-cover"
                    className={cn(
                      "relative mt-0.5 h-11 w-11 shrink-0 overflow-hidden rounded-lg border bg-[var(--surface-2)] transition sm:h-12 sm:w-12",
                      coverKey === row.key
                        ? "border-accent ring-2 ring-[var(--accent)]"
                        : "border-line hover:border-[var(--line-strong)]",
                    )}
                  >
                    <BoxCover
                      src={row.meta.imageUrl || row.coverImage}
                      className="h-full w-full object-cover"
                      placeholder={
                        <span className="flex h-full w-full items-center justify-center text-[9.5px] leading-tight text-faint">
                          이미지
                        </span>
                      }
                    />
                    {(row.meta.imageCandidates?.length ?? 0) > 1 ? (
                      <span className="absolute bottom-0 right-0 rounded-tl-md bg-[rgba(20,12,6,0.62)] px-1 text-[8.5px] font-semibold leading-4 text-white">
                        {row.meta.imageCandidates?.length}
                      </span>
                    ) : null}
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start gap-1.5">
                      <input
                        value={row.title}
                        onChange={(event) => onPatch(row.key, { title: event.target.value })}
                        placeholder={index === 0 ? "예: 스플렌더" : "게임 이름"}
                        aria-label={`게임 이름 ${index + 1}`}
                        data-field="title"
                        maxLength={60}
                        className="field-input h-10 flex-1 py-0 text-[14.5px] font-semibold"
                      />
                      <button
                        type="button"
                        onClick={() => onRemove(row.key)}
                        aria-label={`${index + 1}번 목록에서 지우기`}
                        className="icon-btn mt-0.5 h-10 w-9 shrink-0 text-faint hover:text-danger"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-2 grid grid-cols-2 gap-2">
                      <div className="relative">
                        <input
                          inputMode="numeric"
                          value={row.priceText}
                          onChange={(event) => {
                            const digits = event.target.value.replace(/[^\d]/g, "").slice(0, 9);
                            onPatch(row.key, {
                              priceText: digits ? Number(digits).toLocaleString("ko-KR") : "",
                            });
                          }}
                          placeholder="구입 가격"
                          aria-label={`구입 가격 ${index + 1}`}
                          data-field="price"
                          className="field-input h-10 py-0 pr-7 text-[13px]"
                        />
                        <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] text-faint">
                          원
                        </span>
                      </div>
                      <div className="flex h-10 items-center gap-1 rounded-xl border border-line bg-[var(--input-bg)] px-1.5">
                        <span className="pl-1 text-[11px] text-faint">수량</span>
                        <button
                          type="button"
                          onClick={() =>
                            onPatch(row.key, { quantity: Math.max(1, row.quantity - 1) })
                          }
                          aria-label={`수량 줄이기 ${index + 1}`}
                          className="flex h-7 w-7 items-center justify-center rounded-lg text-muted transition hover:bg-[var(--surface-2)]"
                        >
                          −
                        </button>
                        <input
                          inputMode="numeric"
                          value={row.quantity}
                          onChange={(event) => {
                            const digits = event.target.value.replace(/[^\d]/g, "");
                            onPatch(row.key, {
                              quantity: Math.min(99, Math.max(1, Number(digits) || 1)),
                            });
                          }}
                          aria-label={`수량 ${index + 1}`}
                          data-field="quantity"
                          className="w-7 bg-transparent text-center text-[13px] font-semibold tabular-nums text-ink outline-none"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            onPatch(row.key, { quantity: Math.min(99, row.quantity + 1) })
                          }
                          aria-label={`수량 늘리기 ${index + 1}`}
                          className="flex h-7 w-7 items-center justify-center rounded-lg text-muted transition hover:bg-[var(--surface-2)]"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="mt-2 grid grid-cols-2 gap-2">
                      <input
                        value={row.purchasePlace}
                        onChange={(event) => onPatch(row.key, { purchasePlace: event.target.value })}
                        placeholder="구입처 (예: 보드게임몰)"
                        aria-label={`구입처 ${index + 1}`}
                        data-field="place"
                        maxLength={40}
                        className="field-input h-10 py-0 text-[12.5px]"
                      />
                      <input
                        type="date"
                        value={row.purchaseDate}
                        onChange={(event) => onPatch(row.key, { purchaseDate: event.target.value })}
                        aria-label={`구매 날짜 ${index + 1}`}
                        data-field="date"
                        className="field-input h-10 py-0 text-[12.5px]"
                      />
                    </div>

                    <details className="group mt-2 rounded-xl border border-line bg-[var(--surface-2)] px-2.5 py-1.5">
                      <summary className="flex cursor-pointer items-center justify-between gap-2 text-[11.5px] font-medium text-muted">
                        <span className="flex items-center gap-1.5">
                          책등 색
                          <span
                            className="inline-block h-3.5 w-3.5 rounded-full ring-1 ring-black/10"
                            style={{ backgroundColor: row.spineColor }}
                          />
                          {row.keywords.length > 0 ? (
                            <span className="text-faint">· 키워드 {row.keywords.length}</span>
                          ) : null}
                        </span>
                        <span className="text-[10.5px] text-faint group-open:hidden">펼치기</span>
                        <span className="hidden text-[10.5px] text-faint group-open:inline">접기</span>
                      </summary>
                      <div className="mt-2 space-y-2 pb-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {SPINE_COLORS.map((color) => {
                            const selected =
                              color.hex.toLowerCase() === row.spineColor.toLowerCase();
                            return (
                              <button
                                key={color.hex}
                                type="button"
                                onClick={() => onPatch(row.key, { spineColor: color.hex })}
                                aria-label={`책등 색 ${color.name} (${index + 1}번)`}
                                aria-pressed={selected}
                                title={color.name}
                                className={cn(
                                  "flex h-6 w-6 items-center justify-center rounded-full transition",
                                  selected
                                    ? "ring-2 ring-[var(--ink)] ring-offset-1 ring-offset-[var(--surface-2)]"
                                    : "ring-1 ring-black/10 hover:-translate-y-0.5",
                                )}
                                style={{ backgroundColor: color.hex }}
                              >
                                {selected ? (
                                  <CheckIcon
                                    className={cn(
                                      "h-3 w-3",
                                      isLightColor(color.hex) ? "text-[#2b2119]" : "text-white",
                                    )}
                                  />
                                ) : null}
                              </button>
                            );
                          })}
                        </div>
                        <TagInput
                          value={row.keywords}
                          onChange={(keywords) => onPatch(row.key, { keywords })}
                          placeholder="키워드 입력 후 Enter"
                        />
                      </div>
                    </details>

                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onLookup(row.key)}
                        disabled={row.lookup === "loading" || !row.title.trim()}
                        className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-soft)] px-2.5 py-1 text-[11px] font-semibold text-accent-text transition hover:opacity-80 disabled:opacity-40"
                      >
                        <SearchIcon className="h-3 w-3" />
                        {row.lookup === "loading" ? "조회 중..." : "게임 정보 조회"}
                      </button>
                      {row.boardlifeUrl ? (
                        <a
                          href={row.boardlifeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-full border border-line px-2.5 py-1 text-[11px] font-medium text-muted transition hover:text-ink"
                        >
                          보드라이프에서 보기 ↗
                        </a>
                      ) : null}
                      {row.lookup !== "idle" && row.lookupSource ? (
                        <span className="rounded-full bg-[var(--surface-2)] px-2 py-0.5 text-[10px] font-semibold text-muted">
                          {SOURCE_LABEL[row.lookupSource] ?? row.lookupSource}
                        </span>
                      ) : null}
                      {meta ? (
                        <span className="text-[11px] text-muted tabular-nums">{meta}</span>
                      ) : null}
                    </div>
                    {row.lookupMessage ? (
                      <p
                        className={cn(
                          "mt-1 text-[10.5px] leading-relaxed",
                          row.lookup === "error" ? "text-[color:var(--danger)]" : "text-faint",
                        )}
                      >
                        {row.lookupMessage}
                      </p>
                    ) : null}

                    {coverKey === row.key ? (
                      <CoverPanel row={row} index={index} onPatch={onPatch} onClose={() => setCoverKey(null)} />
                    ) : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {rows.length > 0 ? (
        <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-3 text-[12px]">
          <span className="text-muted">
            선택한 {checkedCount}종 합계{" "}
            <b className="text-ink">
              {formatWon(
                rows.reduce((sum, row) => {
                  if (!row.checked) return sum;
                  const digits = row.priceText.replace(/[^\d]/g, "");
                  return sum + (digits ? Number(digits) : 0) * Math.max(1, row.quantity);
                }, 0),
              )}
            </b>
          </span>
          <button
            type="button"
            onClick={onAddRow}
            className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-accent-text"
          >
            <PlusIcon className="h-3.5 w-3.5" />
            한 줄 더
          </button>
        </div>
      ) : null}

    </section>
  );
}

/** 등록 목록 한 줄의 상자 이미지 고르기 (네이버 후보 · 직접 주소 · 내 사진) */
function CoverPanel({
  row,
  index,
  onPatch,
  onClose,
}: {
  row: BatchRow;
  index: number;
  onPatch: (key: string, patch: Partial<BatchRow>) => void;
  onClose: () => void;
}) {
  const [urlText, setUrlText] = useState("");
  const candidates = row.meta.imageCandidates ?? [];
  const selected = row.meta.imageUrl;
  const urlValid = /^https?:\/\//i.test(urlText.trim());

  const choose = (url: string | undefined) => {
    onPatch(row.key, { meta: { ...row.meta, imageUrl: url } });
  };

  return (
    <div
      className="mt-2 rounded-xl border border-line bg-surface p-2.5"
      data-testid="cover-panel"
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-[10.5px] font-semibold text-muted">상자 이미지 고르기</p>
        <button
          type="button"
          onClick={onClose}
          className="text-[10.5px] text-faint transition hover:text-ink"
        >
          닫기
        </button>
      </div>

      {candidates.length > 0 ? (
        <div className="mt-1.5 grid grid-cols-5 gap-1.5">
          {candidates.map((url, candidateIndex) => {
            const isSelected = selected === url;
            return (
              <button
                key={url}
                type="button"
                onClick={() => choose(url)}
                aria-label={`${index + 1}번 게임 상자 이미지 ${candidateIndex + 1}번으로 바꾸기`}
                aria-pressed={isSelected}
                data-testid="row-cover-candidate"
                className={cn(
                  "aspect-[3/4] overflow-hidden rounded-lg border transition",
                  isSelected
                    ? "border-accent ring-2 ring-[var(--accent)]"
                    : "border-line hover:-translate-y-0.5",
                )}
              >
                <BoxCover src={url} className="h-full w-full object-cover" />
              </button>
            );
          })}
        </div>
      ) : (
        <p className="mt-1.5 text-[10px] leading-relaxed text-faint">
          {selected
            ? "직접 넣은 주소를 쓰고 있어요. 지우면 내 사진(있을 때)으로 돌아가요."
            : "‘게임 정보 조회’를 누르면 네이버 검색에서 상자 이미지를 찾아 와요."}
        </p>
      )}

      <div className="mt-1.5 flex items-center gap-1.5">
        <input
          value={urlText}
          onChange={(event) => setUrlText(event.target.value)}
          placeholder="이미지 주소 붙여넣기 (https://...)"
          aria-label={`상자 이미지 주소 ${index + 1}`}
          data-field="cover-url"
          className="field-input h-9 flex-1 py-0 text-[11px]"
        />
        <button
          type="button"
          onClick={() => {
            if (!urlValid) return;
            choose(urlText.trim());
            setUrlText("");
          }}
          disabled={!urlValid}
          className="btn-soft h-9 shrink-0 px-2.5 text-[11px] disabled:opacity-40"
        >
          적용
        </button>
      </div>

      {selected || row.coverImage ? (
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
          {row.coverImage ? (
            <button
              type="button"
              onClick={() => choose(undefined)}
              className="rounded-full border border-line px-2 py-1 text-[10.5px] font-medium text-muted transition hover:text-ink"
            >
              내가 올린 사진 쓰기
            </button>
          ) : null}
          {selected ? (
            <button
              type="button"
              onClick={() => choose(undefined)}
              className="rounded-full border border-line px-2 py-1 text-[10.5px] font-medium text-muted transition hover:text-ink"
            >
              이미지 지우기
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
