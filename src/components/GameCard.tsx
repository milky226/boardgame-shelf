"use client";

import type { Boardgame } from "@/types/boardgame";
import { coverGradient } from "@/lib/colors";
import { formatDateDot, formatWon } from "@/lib/utils";
import { BoxCover } from "@/components/BoxCover";

export function GameCard({
  game,
  onOpen,
  highlighted,
}: {
  game: Boardgame;
  onOpen: (id: string) => void;
  highlighted?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={() => onOpen(game.id)}
      aria-label={`${game.title} 상세 보기`}
      className={`group block overflow-hidden rounded-2xl border border-line bg-surface text-left shadow-card outline-offset-4 transition duration-300 hover:-translate-y-1 hover:shadow-lift ${
        highlighted ? "animate-pulse-soft ring-2 ring-[var(--accent-text)]" : ""
      }`}
    >
      <div
        className="card-cover relative h-36 w-full sm:h-40"
        style={{ background: coverGradient(game.spineColor) }}
      >
        {/* 고른 상자 이미지(네이버·직접 주소)가 있으면 그것, 없으면 내가 올린 사진 */}
        <BoxCover
          src={game.meta?.imageUrl || game.coverImage}
          testId="game-cover"
          className="absolute inset-0 h-full w-full object-cover opacity-95 transition duration-500 group-hover:scale-[1.04]"
        />
        <span className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-2 p-4">
          <span className="font-display line-clamp-2 text-[20px] font-bold leading-tight text-[#fffaf0] drop-shadow-[0_1px_6px_rgba(0,0,0,0.35)]">
            {game.title}
          </span>
        </span>
        {game.ownedCount > 1 ? (
          <span className="absolute right-3 top-3 z-10 rounded-full bg-[rgba(255,252,246,0.92)] px-2 py-0.5 text-[10px] font-bold text-[#2b2119] shadow-sm">
            ×{game.ownedCount}
          </span>
        ) : null}
      </div>

      <div className="px-4 pb-4 pt-3.5">
        <div className="flex min-h-[22px] flex-wrap items-center gap-1">
          {game.keywords.length > 0 ? (
            game.keywords.slice(0, 3).map((keyword) => (
              <span key={keyword} className="tag">
                #{keyword}
              </span>
            ))
          ) : (
            <span className="text-[11.5px] text-faint">키워드 없음</span>
          )}
          {game.keywords.length > 3 ? (
            <span className="text-[11px] text-faint">+{game.keywords.length - 3}</span>
          ) : null}
        </div>
        <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-3 text-[11.5px] text-muted">
          <span className="truncate">{formatWon(game.purchasePrice)}</span>
          <span className="shrink-0 tabular-nums">
            플레이 {game.playLogs.length} · 수업 {game.classLogs.length}
          </span>
        </div>
        {game.purchasePlace || game.purchaseDate ? (
          <p className="mt-1.5 truncate text-[10.5px] text-faint">
            {game.purchasePlace ? `구입처 ${game.purchasePlace}` : null}
            {game.purchasePlace && game.purchaseDate ? " · " : null}
            {game.purchaseDate ? formatDateDot(game.purchaseDate) : null}
          </p>
        ) : null}
      </div>
    </button>
  );
}
