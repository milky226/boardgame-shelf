"use client";

import type { Boardgame } from "@/types/boardgame";
import { GameSpine } from "@/components/GameSpine";

export function ShelfGrid({
  games,
  onOpen,
  highlightIds,
  showDecor = false,
}: {
  games: Boardgame[];
  onOpen: (id: string) => void;
  highlightIds: string[];
  showDecor?: boolean;
}) {
  return (
    <div className="relative mt-7 pt-2">
      {/* 책장 상판의 놋쇠 명판 */}
      <div className="pointer-events-none absolute left-7 top-0 z-20 flex items-center gap-2 rounded-[4px] border border-[#8a6a35] bg-[linear-gradient(180deg,#e3c184_0%,#c49a56_48%,#a87f3d_100%)] px-3 py-1 text-[#3a2a10] shadow-[0_2px_4px_rgba(60,40,10,0.35),inset_0_1px_0_rgba(255,255,255,0.45)] sm:left-10">
        <span className="h-1 w-1 rounded-full bg-[#6d5222] shadow-inner" aria-hidden />
        <span className="text-[9.5px] font-semibold tracking-[0.24em]">나의 보드게임 서재</span>
        <span className="h-1 w-1 rounded-full bg-[#6d5222] shadow-inner" aria-hidden />
      </div>

      <div className="shelf-frame">
        <div className="shelf-wall">
          <div className="shelf-grid">
            {games.map((game) => (
              <div className="shelf-slot" key={game.id}>
                <GameSpine game={game} onOpen={onOpen} highlighted={highlightIds.includes(game.id)} />
              </div>
            ))}
          </div>

          {showDecor ? <ShelfDecor /> : null}
        </div>
      </div>
    </div>
  );
}

/** 게임이 적을 때 아래 선반을 채우는 소품 (넓은 화면에서만) */
function ShelfDecor() {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-[14px] z-[1] hidden lg:block" aria-hidden>
      <div className="relative h-[132px]">
        {/* 나무 수납함 */}
        <div className="absolute bottom-0 left-10 h-[52px] w-[164px]">
          <div className="absolute inset-x-0 bottom-0 h-[44px] rounded-[4px] bg-[linear-gradient(180deg,#7a5638_0%,#684529_55%,#4f331d_100%)] shadow-[0_8px_12px_-8px_rgba(24,13,5,0.6),inset_0_1px_0_rgba(255,255,255,0.18)]">
            <span className="absolute inset-x-2 top-[13px] h-px bg-[rgba(255,248,236,0.22)]" />
            <span className="absolute left-1/2 top-[18px] h-[11px] w-[46px] -translate-x-1/2 rounded-[2px] border border-[#8a6a35] bg-[linear-gradient(180deg,#d9b878,#b48c4c)] text-center text-[6.5px] font-semibold leading-[10px] tracking-[0.18em] text-[#3a2a10]">
              GAMES
            </span>
          </div>
          <div className="absolute inset-x-[6px] bottom-[40px] h-[12px] rounded-t-[3px] bg-[linear-gradient(180deg,#8a6444,#6b472c)] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]" />
        </div>

        {/* 마른 가지가 꽂힌 화병 */}
        <svg
          viewBox="0 0 108 132"
          className="absolute bottom-0 right-12 h-[128px] w-[104px] opacity-90"
          fill="none"
        >
          <g stroke="#B7A084" strokeWidth="1.7" strokeLinecap="round">
            <path d="M54 98C53 72 44 50 30 27" />
            <path d="M54 98C58 68 66 47 81 23" />
            <path d="M54 98C54 76 56 56 54 38" />
            <path d="M54 98C51 82 43 70 34 62" />
          </g>
          <g fill="#CBB28C">
            <ellipse cx="30" cy="26" rx="5" ry="12" transform="rotate(-24 30 26)" />
            <ellipse cx="81" cy="22" rx="5" ry="12" transform="rotate(24 81 22)" />
            <ellipse cx="54" cy="36" rx="4.6" ry="11" />
            <ellipse cx="33" cy="61" rx="4" ry="9" transform="rotate(-48 33 61)" />
          </g>
          <path
            d="M40 96h28c4.4 0 7 3 7 7.4v17.4c0 6.6-5.2 11.2-12 11.2H45c-6.8 0-12-4.6-12-11.2V103.4c0-4.4 2.6-7.4 7-7.4z"
            fill="#E7DAC6"
          />
          <path d="M33 104h42" stroke="#C9B79C" strokeWidth="1.4" />
          <path d="M40 96h28" stroke="#F4EBDD" strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="54" cy="126" rx="26" ry="4" fill="rgba(40,24,12,0.12)" />
        </svg>
      </div>
    </div>
  );
}
