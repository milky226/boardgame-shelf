"use client";

import { CloseIcon, PlusIcon } from "@/components/icons";
import type { CustomField } from "@/types/boardgame";
import { createCustomField } from "@/lib/utils";

export function CustomFieldsEditor({
  value,
  onChange,
  compact = false,
}: {
  value: CustomField[];
  onChange: (next: CustomField[]) => void;
  compact?: boolean;
}) {
  const update = (id: string, patch: Partial<CustomField>) => {
    onChange(value.map((field) => (field.id === id ? { ...field, ...patch } : field)));
  };

  return (
    <div className="space-y-2">
      {value.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line px-3.5 py-3 text-[12px] leading-relaxed text-faint">
          보관 위치, 구성 상태, 같이 산 확장판처럼 필요한 항목을 자유롭게 만들어 보세요.
        </p>
      ) : null}

      {value.map((field) => (
        <div key={field.id} className="flex items-start gap-2">
          <input
            value={field.label}
            onChange={(event) => update(field.id, { label: event.target.value })}
            placeholder="항목 이름 (예: 보관 위치)"
            aria-label="항목 이름"
            className={`field-input ${compact ? "h-10 flex-[0.85] py-0" : "flex-[0.85]"}`}
          />
          <input
            value={field.value}
            onChange={(event) => update(field.id, { value: event.target.value })}
            placeholder="값"
            aria-label="항목 값"
            className={`field-input ${compact ? "h-10 flex-1 py-0" : "flex-1"}`}
          />
          <button
            type="button"
            onClick={() => onChange(value.filter((item) => item.id !== field.id))}
            aria-label="항목 지우기"
            className={`icon-btn shrink-0 self-center text-faint hover:text-danger ${compact ? "h-9 w-9" : ""}`}
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>
      ))}

      <button
        type="button"
        onClick={() => onChange([...value, createCustomField()])}
        className="inline-flex items-center gap-1 rounded-full py-1 pr-2 text-[12px] font-semibold text-accent-text transition hover:opacity-80"
      >
        <PlusIcon className="h-3.5 w-3.5" />
        항목 추가
      </button>
    </div>
  );
}
