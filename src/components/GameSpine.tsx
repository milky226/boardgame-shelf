"use client";

import type { Boardgame } from "@/types/boardgame";
import { isLightColor, spineGradient, hexToRgba } from "@/lib/colors";
import { cn } from "@/lib/utils";

function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) % 100_000;
  }
  return hash;
}

/** 제목 길이와 id로 책등 높이를 조금씩 다르게 (진짜 책장처럼) */
function spineHeight(game: Boardgame): number {
  const letters = [...game.title.replace(/\s/g, "")].length;
  const base = 148 + Math.min(letters, 15) * 4.3;
  const jitter = hashString(game.id) % 10;
  return Math.round(Math.min(186, Math.max(156, base + jitter)));
}

export function GameSpine({
  game,
  onOpen,
  highlighted,
}: {
  game: Boardgame;
  onOpen: (id: string) => void;
  highlighted?: boolean;
}) {
  const height = spineHeight(game);
  const light = isLightColor(game.spineColor);
  const textColor = light ? "#2B2119" : "#FFF8EC";
  const badgeText = "#2B2119";
  const purchaseLabel = [game.purchasePlace, game.purchaseDate?.slice(0, 10).replaceAll("-", ".")]
    .filter(Boolean)
    .join(" · ");
  const detailLabel = `${game.title}${purchaseLabel ? ` — 구입 ${purchaseLabel}` : ""}, 보유 ${game.ownedCount}개. 상세 보기`;

  return (
    <button
      type="button"
      onClick={() => onOpen(game.id)}
      aria-label={detailLabel}
      className={cn(
        "group block w-full rounded-[4px] text-left focus-visible:outline-offset-4",
        highlighted && "animate-pulse-soft rounded-[4px] outline outline-2 outline-offset-3 outline-[var(--accent-text)]",
      )}
      style={{ height }}
      title={`${game.title}${purchaseLabel ? ` · ${purchaseLabel}` : ""}`}
    >
      <span
        className="spine flex h-full w-full flex-col items-center px-1 pb-2.5 pt-3"
        style={{ background: spineGradient(game.spineColor) }}
      >
        <span
          className="mb-2 h-[2px] w-5 shrink-0 rounded-full"
          style={{ backgroundColor: hexToRgba(light ? "#2B2119" : "#FFFFFF", 0.32) }}
        />
        <span className="flex min-h-0 flex-1 items-center justify-center overflow-hidden">
          <span
            className="spine-title text-[12.5px] font-semibold sm:text-[13px]"
            style={{ color: textColor }}
          >
            {game.title}
          </span>
        </span>
        {game.ownedCount > 1 ? (
          <span
            className="mt-1.5 shrink-0 rounded-full px-1.5 py-[1.5px] text-[9.5px] font-bold leading-none shadow-sm ring-1 ring-black/5"
            style={{ backgroundColor: "rgba(255, 252, 246, 0.94)", color: badgeText }}
            aria-hidden
          >
            ×{game.ownedCount}
          </span>
        ) : (
          <span className="mt-1.5 h-[13px] shrink-0" aria-hidden />
        )}
      </span>
    </button>
  );
}
