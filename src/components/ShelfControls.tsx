"use client";

import type { RefObject } from "react";
import { ChevronDownIcon, CloseIcon, GridIcon, SearchIcon, ShelfIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

export type ViewMode = "shelf" | "cards";
export type SortKey = "recent" | "title" | "plays" | "classes";

export function SearchField({
  value,
  onChange,
  inputRef,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  inputRef?: RefObject<HTMLInputElement | null>;
  className?: string;
}) {
  return (
    <div className={cn("relative", className)}>
      <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" />
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="게임 이름, 키워드로 찾기"
        aria-label="보드게임 검색"
        enterKeyHint="search"
        className="field-input h-10 rounded-full pl-10 pr-10 text-[13px]"
      />
      {value ? (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="검색어 지우기"
          className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-faint transition hover:bg-[var(--surface-2)] hover:text-ink"
        >
          <CloseIcon className="h-3.5 w-3.5" />
        </button>
      ) : (
        <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-line px-1.5 py-0.5 text-[10px] text-faint lg:block">
          /
        </kbd>
      )}
    </div>
  );
}

export function ViewToggle({
  view,
  onChange,
}: {
  view: ViewMode;
  onChange: (view: ViewMode) => void;
}) {
  return (
    <div
      role="group"
      aria-label="보기 방식"
      className="flex h-9 items-center rounded-full border border-line bg-surface p-0.5"
    >
      <button
        type="button"
        onClick={() => onChange("shelf")}
        aria-pressed={view === "shelf"}
        aria-label="책장 보기"
        className={cn(
          "flex h-8 items-center gap-1.5 rounded-full px-2.5 text-[12px] font-semibold transition",
          view === "shelf"
            ? "bg-accent text-accent-ink shadow-sm"
            : "text-muted hover:text-ink",
        )}
      >
        <ShelfIcon className="h-4 w-4" />
        <span className="hidden md:inline">책장</span>
      </button>
      <button
        type="button"
        onClick={() => onChange("cards")}
        aria-pressed={view === "cards"}
        aria-label="카드 보기"
        className={cn(
          "flex h-8 items-center gap-1.5 rounded-full px-2.5 text-[12px] font-semibold transition",
          view === "cards"
            ? "bg-accent text-accent-ink shadow-sm"
            : "text-muted hover:text-ink",
        )}
      >
        <GridIcon className="h-4 w-4" />
        <span className="hidden md:inline">카드</span>
      </button>
    </div>
  );
}

const SORT_LABELS: Record<SortKey, string> = {
  recent: "최근 추가순",
  title: "이름순",
  plays: "플레이 많은 순",
  classes: "수업 많은 순",
};

export function SortSelect({
  value,
  onChange,
  className,
}: {
  value: SortKey;
  onChange: (value: SortKey) => void;
  className?: string;
}) {
  return (
    <div className={cn("relative", className)}>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value as SortKey)}
        aria-label="정렬 방식"
        className="h-9 w-full appearance-none rounded-full border border-line bg-surface pl-3.5 pr-8 text-[12px] font-medium text-muted outline-none transition hover:border-[var(--line-strong)] focus:border-accent"
      >
        {(Object.keys(SORT_LABELS) as SortKey[]).map((key) => (
          <option key={key} value={key}>
            {SORT_LABELS[key]}
          </option>
        ))}
      </select>
      <ChevronDownIcon className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-faint" />
    </div>
  );
}
