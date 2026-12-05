"use client";

import { useState } from "react";
import { CloseIcon, MinusIcon, PlusIcon } from "@/components/icons";
import { addKeywords } from "@/lib/utils";
import { KEYWORD_SUGGESTIONS } from "@/lib/sample-games";

export function NumberStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  ariaLabel = "수량",
}: {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  ariaLabel?: string;
}) {
  const clamp = (n: number) => Math.min(max, Math.max(min, Math.round(n) || min));
  return (
    <div className="inline-flex h-11 items-stretch overflow-hidden rounded-xl border border-line bg-[var(--input-bg)]">
      <button
        type="button"
        onClick={() => onChange(clamp(value - 1))}
        aria-label={`${ariaLabel} 줄이기`}
        disabled={value <= min}
        className="flex w-9 items-center justify-center text-muted transition hover:bg-[var(--surface-2)] hover:text-ink disabled:opacity-35"
      >
        <MinusIcon className="h-4 w-4" />
      </button>
      <input
        type="text"
        inputMode="numeric"
        value={value}
        aria-label={ariaLabel}
        onChange={(event) => {
          const digits = event.target.value.replace(/[^\d]/g, "");
          if (!digits) return onChange(min);
          onChange(clamp(Number(digits)));
        }}
        className="w-11 border-x border-line bg-transparent text-center text-[14px] font-semibold tabular-nums text-ink outline-none"
      />
      <button
        type="button"
        onClick={() => onChange(clamp(value + 1))}
        aria-label={`${ariaLabel} 늘리기`}
        disabled={value >= max}
        className="flex w-9 items-center justify-center text-muted transition hover:bg-[var(--surface-2)] hover:text-ink disabled:opacity-35"
      >
        <PlusIcon className="h-4 w-4" />
      </button>
    </div>
  );
}

export function TagInput({
  value,
  onChange,
  suggestions = KEYWORD_SUGGESTIONS,
  placeholder = "키워드 입력 후 Enter",
}: {
  value: string[];
  onChange: (next: string[]) => void;
  suggestions?: string[];
  placeholder?: string;
}) {
  const [text, setText] = useState("");

  const commit = (raw: string) => {
    if (!raw.trim()) return;
    onChange(addKeywords(value, raw.split(/[,\n]/)));
    setText("");
  };

  const usable = suggestions.filter((s) => !value.some((k) => k.toLowerCase() === s.toLowerCase()));

  return (
    <div>
      <div className="flex min-h-[46px] flex-wrap items-center gap-1.5 rounded-xl border border-line bg-[var(--input-bg)] px-2.5 py-1.5 transition focus-within:border-accent focus-within:ring-[3px] focus-within:ring-[var(--focus-ring)]">
        {value.map((keyword) => (
          <span
            key={keyword}
            className="inline-flex items-center gap-1 rounded-full border border-line bg-[var(--surface-2)] py-1 pl-2.5 pr-1 text-[12px] font-medium text-ink"
          >
            <span>#{keyword}</span>
            <button
              type="button"
              onClick={() => onChange(value.filter((k) => k !== keyword))}
              aria-label={`${keyword} 키워드 지우기`}
              className="flex h-4 w-4 items-center justify-center rounded-full text-faint transition hover:bg-[var(--line)] hover:text-ink"
            >
              <CloseIcon className="h-2.5 w-2.5" />
            </button>
          </span>
        ))}
        <input
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === ",") {
              event.preventDefault();
              commit(text);
            } else if (event.key === "Backspace" && !text && value.length > 0) {
              onChange(value.slice(0, -1));
            }
          }}
          onBlur={() => commit(text)}
          placeholder={value.length === 0 ? placeholder : "추가"}
          aria-label="키워드 추가"
          className="min-w-[105px] flex-1 bg-transparent px-1 py-1.5 text-[13px] text-ink outline-none placeholder:text-faint"
        />
      </div>
      {usable.length > 0 ? (
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-faint">추천</span>
          {usable.slice(0, 7).map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => commit(suggestion)}
              className="rounded-full border border-line px-2 py-0.5 text-[11px] text-muted transition hover:border-[var(--line-strong)] hover:text-ink"
            >
              #{suggestion}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
