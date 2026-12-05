"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Boardgame, BoardgameInput, GamePatch } from "@/types/boardgame";
import { getBoardgameStorage, STORAGE_KEYS, type BoardgameStorage } from "@/lib/storage";

/**
 * 화면에서 쓰는 보드게임 목록 훅.
 * 저장 방식(localStorage → Firestore)이 바뀌어도 이 훅의 사용법은 그대로입니다.
 */
export function useGames() {
  const storageRef = useRef<BoardgameStorage | null>(null);
  if (storageRef.current === null) storageRef.current = getBoardgameStorage();
  const storage = storageRef.current;

  const [games, setGames] = useState<Boardgame[]>([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const mounted = useRef(true);

  const load = useCallback(async () => {
    try {
      const next = await storage.list();
      if (!mounted.current) return;
      setGames(next);
      setError(null);
    } catch (err) {
      if (!mounted.current) return;
      setError(err instanceof Error ? err.message : "책장을 불러오지 못했어요.");
    } finally {
      if (mounted.current) setReady(true);
    }
  }, [storage]);

  useEffect(() => {
    mounted.current = true;
    void load();

    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEYS.games) void load();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      mounted.current = false;
      window.removeEventListener("storage", onStorage);
    };
  }, [load]);

  const addGame = useCallback(
    async (input: BoardgameInput) => {
      const game = await storage.create(input);
      setGames((prev) => [game, ...prev.filter((g) => g.id !== game.id)]);
      return game;
    },
    [storage],
  );

  const addGames = useCallback(
    async (inputs: BoardgameInput[]) => {
      if (inputs.length === 0) return [];
      const created = await storage.createMany(inputs);
      setGames((prev) => [...created, ...prev.filter((g) => !created.some((c) => c.id === g.id))]);
      return created;
    },
    [storage],
  );

  const updateGame = useCallback(
    async (id: string, patch: GamePatch) => {
      const game = await storage.update(id, patch);
      setGames((prev) => prev.map((g) => (g.id === id ? game : g)));
      return game;
    },
    [storage],
  );

  const deleteGame = useCallback(
    async (id: string) => {
      await storage.remove(id);
      setGames((prev) => prev.filter((g) => g.id !== id));
    },
    [storage],
  );

  const resetSamples = useCallback(async () => {
    const next = await storage.resetToSamples();
    setGames(next);
    return next;
  }, [storage]);

  return {
    games,
    ready,
    error,
    addGame,
    addGames,
    updateGame,
    deleteGame,
    resetSamples,
    reload: load,
  };
}
