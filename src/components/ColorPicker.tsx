"use client";

import { CheckIcon } from "@/components/icons";
import { SPINE_COLORS, isLightColor, spineGradient } from "@/lib/colors";
import { cn } from "@/lib/utils";

export function ColorPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (hex: string) => void;
}) {
  const isCustom = !SPINE_COLORS.some((color) => color.hex.toLowerCase() === value.toLowerCase());
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        {SPINE_COLORS.map((color) => {
          const selected = color.hex.toLowerCase() === value.toLowerCase();
          return (
            <button
              key={color.hex}
              type="button"
              onClick={() => onChange(color.hex)}
              aria-label={`책등 색 ${color.name}`}
              aria-pressed={selected}
              title={color.name}
              className={cn(
                "relative h-9 w-9 rounded-full transition",
                selected
                  ? "ring-2 ring-[var(--ink)] ring-offset-2 ring-offset-[var(--surface)]"
                  : "ring-1 ring-black/10 hover:-translate-y-0.5",
              )}
              style={{ background: spineGradient(color.hex) }}
            >
              {selected ? (
                <CheckIcon
                  className={cn(
                    "absolute left-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2",
                    isLightColor(color.hex) ? "text-[#2b2119]" : "text-white",
                  )}
                />
              ) : null}
            </button>
          );
        })}

        <label
          className={cn(
            "relative flex h-9 w-9 cursor-pointer items-center justify-center overflow-hidden rounded-full text-[#fff8ec] shadow-sm ring-1 ring-black/10 transition hover:-translate-y-0.5",
            isCustom && "ring-2 ring-[var(--ink)] ring-offset-2 ring-offset-[var(--surface)]",
          )}
          style={{
            background:
              "conic-gradient(from 20deg, #d96b5f, #d9a45f, #8fae63, #5f9fa8, #6c74b8, #a86cae, #d96b5f)",
          }}
          title="직접 색 고르기"
        >
          <span className="absolute inset-1 rounded-full bg-[var(--surface)]" />
          <span
            className="relative h-4 w-4 rounded-full ring-1 ring-black/20"
            style={{ backgroundColor: value }}
          />
          <input
            type="color"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            aria-label="책등 색 직접 선택"
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
        </label>
      </div>
      <p className="mt-2 text-[11.5px] text-faint">
        책장에 꽂혔을 때 보이는 책등 색이에요. <span className="font-mono uppercase">{value}</span>
      </p>
    </div>
  );
}
