"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useGames } from "@/hooks/useGames";
import { STORAGE_KEYS } from "@/lib/storage";
import { totalBoxes, totalClasses, totalPlays } from "@/lib/utils";
import {
  BookOpenIcon,
  DiceIcon,
  GoogleIcon,
  PlusIcon,
  SearchIcon,
} from "@/components/icons";
import { GameCard } from "@/components/GameCard";
import { GameDetail } from "@/components/GameDetail";
import { ShelfGrid } from "@/components/ShelfGrid";
import {
  SearchField,
  SortSelect,
  ViewToggle,
  type SortKey,
  type ViewMode,
} from "@/components/ShelfControls";
import { Toast, type ToastData } from "@/components/Toast";

export function ShelfScreen() {
  const { games, ready, error, updateGame, deleteGame, resetSamples } = useGames();

  const [query, setQuery] = useState("");
  const [activeKeywords, setActiveKeywords] = useState<string[]>([]);
  const [view, setView] = useState<ViewMode>("shelf");
  const [sort, setSort] = useState<SortKey>("recent");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [highlightIds, setHighlightIds] = useState<string[]>([]);

  const searchRef = useRef<HTMLInputElement>(null);

  const notify = (text: string) => setToast({ id: Date.now(), text });

  /* 보기 방식 기억 */
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEYS.view);
      if (saved === "shelf" || saved === "cards") setView(saved);
    } catch {
      /* noop */
    }
  }, []);

  const changeView = (next: ViewMode) => {
    setView(next);
    try {
      window.localStorage.setItem(STORAGE_KEYS.view, next);
    } catch {
      /* noop */
    }
  };

  /* 게임 추가 후 돌아왔을 때: 새 게임을 잠깐 강조 (한 개·여러 개 모두) */
  useEffect(() => {
    if (!ready) return;
    const params = new URLSearchParams(window.location.search);
    const newIds = (params.get("new") ?? "").split(",").map((id) => id.trim()).filter(Boolean);
    if (newIds.length === 0) return;
    const addedCount = Number(params.get("added")) || newIds.length;
    window.history.replaceState(null, "", window.location.pathname);
    const found = newIds.filter((id) => games.some((game) => game.id === id));
    if (found.length === 0) return;
    setHighlightIds(found);
    if (found.length === 1) {
      const game = games.find((item) => item.id === found[0]);
      notify(`‘${game?.title}’ 추가 완료! 책장에 꽂았어요.`);
    } else {
      notify(`${addedCount}종 추가 완료! 책장에 나란히 꽂았어요.`);
    }
    // URL에서 new를 지운 뒤에는 다시 실행되지 않습니다. (StrictMode 중복 실행 안전)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  useEffect(() => {
    if (highlightIds.length === 0) return;
    const timer = window.setTimeout(() => setHighlightIds([]), 4500);
    return () => window.clearTimeout(timer);
  }, [highlightIds]);

  const isHighlighted = (id: string) => highlightIds.includes(id);

  /* "/" 로 검색창 포커스 */
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);
      if (event.key === "/" && !typing) {
        event.preventDefault();
        searchRef.current?.focus();
      }
      if (event.key === "Escape" && document.activeElement === searchRef.current) {
        searchRef.current?.blur();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const keywordCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const game of games) {
      for (const keyword of game.keywords) {
        map.set(keyword, (map.get(keyword) ?? 0) + 1);
      }
    }
    return map;
  }, [games]);

  const chipEntries = useMemo(() => {
    const entries = [...keywordCounts.entries()].sort(
      (a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "ko"),
    );
    for (const active of activeKeywords) {
      if (!keywordCounts.has(active)) entries.push([active, 0]);
    }
    return entries;
  }, [keywordCounts, activeKeywords]);

  const filtered = useMemo(() => {
    const q = query.trim().replace(/^#+/, "").toLowerCase();
    const list = games.filter((game) => {
      if (q) {
        const haystack = [
          game.title,
          ...game.keywords,
          game.purchasePlace ?? "",
          ...game.customFields.flatMap((field) => [field.label, field.value]),
          ...game.classLogs.flatMap((log) => [log.institution ?? "", log.audience ?? ""]),
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (activeKeywords.length > 0) {
        const hasAll = activeKeywords.every((keyword) =>
          game.keywords.some((item) => item.toLowerCase() === keyword.toLowerCase()),
        );
        if (!hasAll) return false;
      }
      return true;
    });

    return list.sort((a, b) => {
      switch (sort) {
        case "title":
          return a.title.localeCompare(b.title, "ko");
        case "plays":
          return b.playLogs.length - a.playLogs.length || a.title.localeCompare(b.title, "ko");
        case "classes":
          return b.classLogs.length - a.classLogs.length || a.title.localeCompare(b.title, "ko");
        case "recent":
        default:
          return b.createdAt.localeCompare(a.createdAt);
      }
    });
  }, [games, query, activeKeywords, sort]);

  const filtersActive = query.trim().length > 0 || activeKeywords.length > 0;
  const clearFilters = () => {
    setQuery("");
    setActiveKeywords([]);
  };

  const toggleKeyword = (keyword: string) => {
    setActiveKeywords((prev) =>
      prev.includes(keyword) ? prev.filter((item) => item !== keyword) : [...prev, keyword],
    );
  };

  const selected = games.find((game) => game.id === selectedId) ?? null;

  const handleReset = async () => {
    setResetting(true);
    try {
      await resetSamples();
      setActiveKeywords([]);
      setQuery("");
      setConfirmReset(false);
      notify("예시 게임 6종으로 처음 상태를 되돌렸어요.");
    } catch (err) {
      notify(err instanceof Error ? err.message : "초기화하지 못했어요.");
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-40 border-b border-line bg-[var(--header-bg)] backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-2.5 px-4 sm:gap-3 sm:px-6">
          <Link href="/" className="flex min-w-0 items-center gap-2.5" aria-label="내 보드게임 책장 홈">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] bg-accent text-accent-ink shadow-[0_2px_0_rgba(0,0,0,0.18),inset_0_1px_0_rgba(255,255,255,0.22)]">
              <DiceIcon className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="font-display block truncate text-[18px] font-bold leading-tight tracking-tight sm:text-[20px]">
                내 보드게임 책장
              </span>
              <span className="hidden text-[10.5px] font-medium text-muted sm:block">
                플레이와 수업 기록을 한눈에
              </span>
            </span>
          </Link>

          <div className="ml-auto hidden w-[280px] md:block">
            <SearchField value={query} onChange={setQuery} inputRef={searchRef} />
          </div>

          <button
            type="button"
            onClick={() =>
              notify(
                "2단계에서 Google 로그인을 연결하면 어느 기기에서든 이어서 볼 수 있어요. 지금은 이 브라우저에 저장돼요.",
              )
            }
            aria-label="Google 로그인, 2단계 연동 예정"
            className="flex h-10 shrink-0 items-center gap-2 rounded-full border border-line bg-surface px-2.5 text-[12px] font-medium text-muted transition hover:border-[var(--line-strong)] hover:text-ink lg:px-3.5"
          >
            <GoogleIcon className="h-4 w-4" />
            <span className="hidden lg:inline">Google 로그인</span>
            <span className="hidden rounded-full bg-[var(--surface-2)] px-1.5 py-0.5 text-[9.5px] font-semibold text-faint lg:inline">
              2단계
            </span>
          </button>

          <Link href="/add" className="btn-primary h-10 shrink-0 gap-1 px-3 text-[13px] sm:gap-1.5 sm:px-4">
            <PlusIcon className="h-4 w-4" />
            <span className="hidden sm:inline">게임 추가</span>
            <span className="sm:hidden">추가</span>
          </Link>
        </div>

        <div className="px-4 pb-3 md:hidden">
          <SearchField value={query} onChange={setQuery} inputRef={searchRef} />
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-6 sm:px-6 sm:pt-8">
        {/* 요약 */}
        <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="section-kicker">My Collection</p>
            <h2 className="font-display mt-1.5 text-[25px] font-bold leading-tight tracking-tight sm:text-[32px]">
              {ready ? (
                <>
                  책장에 <span className="text-accent-text">{games.length}종</span>의 게임
                </>
              ) : (
                "책장을 여는 중"
              )}
            </h2>
          </div>

          <dl className="grid w-full grid-cols-4 divide-x divide-[var(--line)] rounded-2xl border border-line bg-surface py-2.5 shadow-card sm:w-auto">
            <Stat label="게임" value={games.length} unit="종" />
            <Stat label="상자" value={totalBoxes(games)} unit="개" />
            <Stat label="플레이" value={totalPlays(games)} unit="회" />
            <Stat label="수업" value={totalClasses(games)} unit="회" />
          </dl>
        </section>

        {error ? (
          <div className="mt-5 rounded-xl border border-[color:var(--danger)] bg-[var(--danger-soft)] px-4 py-3 text-[12.5px] text-[color:var(--danger)]">
            {error}
          </div>
        ) : null}

        {/* 필터 · 보기 */}
        <div className="mt-6 flex items-start gap-3">
          <div className="no-scrollbar -mx-1 flex flex-1 items-center gap-1.5 overflow-x-auto px-1 py-1 sm:flex-wrap sm:overflow-x-visible">
            <button
              type="button"
              onClick={() => setActiveKeywords([])}
              data-active={activeKeywords.length === 0}
              className="chip"
              aria-pressed={activeKeywords.length === 0}
            >
              전체
              <span className="text-[10px] font-semibold tabular-nums opacity-60">{games.length}</span>
            </button>
            {chipEntries.map(([keyword, count]) => {
              const active = activeKeywords.includes(keyword);
              return (
                <button
                  key={keyword}
                  type="button"
                  onClick={() => toggleKeyword(keyword)}
                  data-active={active}
                  aria-pressed={active}
                  className="chip"
                >
                  #{keyword}
                  <span className="text-[10px] font-semibold tabular-nums opacity-60">{count}</span>
                </button>
              );
            })}
          </div>

          <div className="hidden shrink-0 items-center gap-2 pt-0.5 sm:flex">
            <SortSelect value={sort} onChange={setSort} className="w-[124px]" />
            <ViewToggle view={view} onChange={changeView} />
          </div>
        </div>

        <div className="mt-1 flex items-center justify-between gap-3 sm:hidden">
          <p className="text-[11.5px] text-muted">
            {filtersActive ? `${filtered.length}종 찾음` : "키워드로 골라 보기"}
          </p>
          <ViewToggle view={view} onChange={changeView} />
        </div>

        {filtersActive ? (
          <div className="mt-4 flex flex-wrap items-center gap-2 text-[12px] text-muted">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-2)] px-2.5 py-1 font-medium text-ink">
              <SearchIcon className="h-3.5 w-3.5 text-faint" />
              {filtered.length}종의 게임
            </span>
            <button
              type="button"
              onClick={clearFilters}
              className="rounded-full px-2 py-1 text-[11.5px] font-medium text-accent-text transition hover:bg-[var(--accent-soft)]"
            >
              필터 해제
            </button>
          </div>
        ) : null}

        {/* 책장 / 카드 */}
        <section className="mt-3 sm:mt-5">
          {!ready ? (
            <ShelfSkeleton />
          ) : games.length === 0 ? (
            <EmptyShelf onAddHref="/add" />
          ) : filtered.length === 0 ? (
            <NoResults onClear={clearFilters} />
          ) : view === "shelf" ? (
            <ShelfGrid
              games={filtered}
              onOpen={setSelectedId}
              highlightIds={highlightIds}
              showDecor={games.length <= 6}
            />
          ) : (
            <div className="mt-5 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
              {filtered.map((game) => (
                <GameCard
                  key={game.id}
                  game={game}
                  onOpen={setSelectedId}
                  highlighted={isHighlighted(game.id)}
                />
              ))}
            </div>
          )}
        </section>

        <footer className="mt-12 border-t border-line pt-6 text-center">
          <p className="mx-auto max-w-lg text-[11.5px] leading-relaxed text-faint">
            기록은 이 브라우저에 저장돼요. 2단계에서 Google 로그인으로 연결하면 어느 기기에서든 이어서
            볼 수 있어요.
          </p>
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="mt-2 text-[11.5px] font-medium text-muted underline decoration-dotted underline-offset-4 transition hover:text-ink"
          >
            샘플 데이터 초기화
          </button>
        </footer>
      </main>

      {selected ? (
        <GameDetail
          key={selected.id}
          game={selected}
          onClose={() => setSelectedId(null)}
          onUpdate={async (patch) => {
            await updateGame(selected.id, patch);
          }}
          onDelete={async () => {
            await deleteGame(selected.id);
            setSelectedId(null);
          }}
          onNotify={notify}
        />
      ) : null}

      {confirmReset ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="animate-fade-in absolute inset-0 bg-[var(--overlay)] backdrop-blur-[2px]"
            onClick={() => !resetting && setConfirmReset(false)}
            aria-hidden
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="reset-title"
            className="animate-sheet-in relative w-full max-w-sm rounded-2xl border border-line bg-surface p-5 shadow-lift"
          >
            <h3 id="reset-title" className="font-display text-[19px] font-bold text-ink">
              예시 게임으로 되돌릴까요?
            </h3>
            <p className="mt-2 text-[12.5px] leading-relaxed text-muted">
              지금 책장의 게임과 플레이·수업 기록이 모두 사라지고, 예시 게임 6종으로 다시 채워져요.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                disabled={resetting}
                className="btn-ghost"
              >
                취소
              </button>
              <button type="button" onClick={handleReset} disabled={resetting} className="btn-danger">
                {resetting ? "초기화 중..." : "초기화"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <Toast toast={toast} onDone={() => setToast(null)} />
    </div>
  );
}

function Stat({ label, value, unit }: { label: string; value: number; unit: string }) {
  return (
    <div className="px-2 text-center sm:px-5">
      <dt className="text-[10.5px] font-medium tracking-wide text-faint">{label}</dt>
      <dd className="font-display mt-0.5 text-[17px] font-bold leading-none text-ink sm:text-[20px]">
        {value}
        <span className="ml-0.5 font-sans text-[10px] font-medium text-muted">{unit}</span>
      </dd>
    </div>
  );
}

function ShelfSkeleton() {
  return (
    <div className="mt-8 animate-pulse">
      <div className="h-[420px] rounded-[20px] bg-[var(--surface-2)] ring-1 ring-[var(--line)]" />
      <div className="mt-4 flex gap-2">
        <span className="h-3 w-24 rounded-full bg-[var(--surface-2)]" />
        <span className="h-3 w-16 rounded-full bg-[var(--surface-2)]" />
      </div>
    </div>
  );
}

function EmptyShelf({ onAddHref }: { onAddHref: string }) {
  return (
    <div className="mt-6 flex flex-col items-center rounded-3xl border border-dashed border-[var(--line-strong)] bg-surface px-6 py-14 text-center shadow-card">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-accent-text">
        <BookOpenIcon className="h-7 w-7" />
      </span>
      <h3 className="font-display mt-4 text-[21px] font-bold text-ink">아직 책장이 비어 있어요</h3>
      <p className="mt-1.5 max-w-[300px] text-[12.5px] leading-relaxed text-muted">
        첫 보드게임을 꽂아 볼까요? 상자 사진과 함께 가격·키워드·기록을 남길 수 있어요.
      </p>
      <Link href={onAddHref} className="btn-primary mt-5">
        <PlusIcon className="h-4 w-4" />
        첫 게임 추가하기
      </Link>
    </div>
  );
}

function NoResults({ onClear }: { onClear: () => void }) {
  return (
    <div className="mt-6 flex flex-col items-center rounded-3xl border border-dashed border-line bg-surface px-6 py-12 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--surface-2)] text-faint">
        <SearchIcon className="h-5 w-5" />
      </span>
      <h3 className="mt-3 text-[15px] font-bold text-ink">조건에 맞는 게임이 없어요</h3>
      <p className="mt-1 text-[12px] text-muted">검색어를 줄이거나 다른 키워드를 골라 보세요.</p>
      <button type="button" onClick={onClear} className="btn-soft mt-4 text-[12px]">
        필터 해제
      </button>
    </div>
  );
}
