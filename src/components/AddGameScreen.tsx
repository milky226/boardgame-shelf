"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import type { CustomField, ExtractedGame, ExtractResponse, LookupResult } from "@/types/boardgame";
import { useGames } from "@/hooks/useGames";
import {
  addKeywords,
  createClassLog,
  createPlayLog,
  formatWon,
  todayISO,
} from "@/lib/utils";
import { fileToCompressedDataUrl, fileToExtractionDataUrl } from "@/lib/image";
import { createRow, nextSpineColor, rowToInput, type BatchRow } from "@/lib/batch";
import {
  ArrowLeftIcon,
  CameraIcon,
  CheckIcon,
  ChevronDownIcon,
  SparklesIcon,
} from "@/components/icons";
import { BatchEditor } from "@/components/BatchEditor";
import { CustomFieldsEditor } from "@/components/CustomFieldsEditor";
import { PhotoPicker, type PhotoItem } from "@/components/PhotoPicker";
import { Toast, type ToastData } from "@/components/Toast";

const MAX_PHOTOS = 8;

type Notice = { tone: "info" | "warn" | "error" | "ok"; text: string };

export function AddGameScreen() {
  const router = useRouter();
  const { addGames } = useGames();

  /* 사진 */
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [extracting, setExtracting] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [demoOffered, setDemoOffered] = useState(false);

  /* 등록 목록 */
  const [rows, setRows] = useState<BatchRow[]>([]);
  const [lookingUpAll, setLookingUpAll] = useState(false);

  /* 한 개만 등록할 때의 추가 정보 */
  const [customFields, setCustomFields] = useState<CustomField[]>([]);
  const [playOpen, setPlayOpen] = useState(false);
  const [playDate, setPlayDate] = useState(todayISO());
  const [players, setPlayers] = useState("");
  const [playNotes, setPlayNotes] = useState("");
  const [classOpen, setClassOpen] = useState(false);
  const [classDate, setClassDate] = useState(todayISO());
  const [institution, setInstitution] = useState("");
  const [audience, setAudience] = useState("");
  const [session, setSession] = useState("");
  const [classNotes, setClassNotes] = useState("");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastData | null>(null);

  const notify = (text: string) => setToast({ id: Date.now(), text });

  const checkedRows = useMemo(
    () => rows.filter((row) => row.checked && row.title.trim().length > 0),
    [rows],
  );

  /* ── 사진 ─────────────────────────────────────────────── */
  const handlePick = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setPhotoError(null);
    setPhotoBusy(true);
    const room = MAX_PHOTOS - photos.length;
    const picked = Array.from(files).slice(0, Math.max(0, room));
    try {
      const prepared = await Promise.all(
        picked.map(async (file) => {
          const [dataUrl, extractUrl] = await Promise.all([
            fileToCompressedDataUrl(file),
            fileToExtractionDataUrl(file),
          ]);
          return {
            id: `photo_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
            dataUrl,
            extractUrl,
            name: file.name,
          } satisfies PhotoItem;
        }),
      );
      setPhotos((prev) => [...prev, ...prepared].slice(0, MAX_PHOTOS));
      if (prepared.length > 0) notify(`사진 ${prepared.length}장을 담았어요.`);
      if (files.length > picked.length) {
        setNotice({
          tone: "warn",
          text: `사진은 한 번에 ${MAX_PHOTOS}장까지 올릴 수 있어요. 앞의 ${picked.length}장만 담았어요.`,
        });
      }
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : "사진을 불러오지 못했어요.");
    } finally {
      setPhotoBusy(false);
    }
  };

  const removePhoto = (id: string) => setPhotos((prev) => prev.filter((photo) => photo.id !== id));

  const handleExtract = async () => {
    if (photos.length === 0) {
      setNotice({ tone: "warn", text: "먼저 상자나 영수증 사진을 올려 주세요." });
      return;
    }
    setExtracting(true);
    setNotice(null);
    setError(null);
    try {
      const response = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ images: photos.map((photo) => ({ dataUrl: photo.extractUrl })) }),
      });
      const data = (await response.json()) as ExtractResponse & { error?: string };

      if (!response.ok || data.error) {
        setNotice({
          tone: "error",
          text: data.error || `사진을 읽지 못했어요. (${response.status})`,
        });
        return;
      }

      if (data.configured === false) {
        setDemoOffered(true);
        setNotice({ tone: "info", text: data.message });
        return;
      }

      const extracted = data.items ?? [];
      if (extracted.length === 0) {
        setDemoOffered(true);
        setNotice({
          tone: "warn",
          text:
            data.warnings?.[0] ||
            "사진에서 게임 이름을 찾지 못했어요. 직접 입력하거나 예시로 채워 확인해 보세요.",
        });
        return;
      }

      appendExtractedRows(extracted);
      setNotice({
        tone: "ok",
        text: `사진 ${photos.length}장에서 게임 ${extracted.length}종을 읽었어요. 내용을 확인하고 등록해 주세요.`,
      });
    } catch (err) {
      setNotice({
        tone: "error",
        text: err instanceof Error ? err.message : "사진 인식 서버에 연결하지 못했어요.",
      });
    } finally {
      setExtracting(false);
    }
  };

  const appendExtractedRows = (items: ExtractedGame[]) => {
    setRows((prev) => {
      const existing = new Set(prev.map((row) => `${row.title.trim().toLowerCase()}|${row.purchaseDate ?? ""}`));
      const next = [...prev];
      for (const item of items) {
        const key = `${item.title.trim().toLowerCase()}|${item.purchaseDate ?? ""}`;
        if (existing.has(key)) continue;
        existing.add(key);
        const cover = photos[item.sourcePhotoIndex ?? 0]?.dataUrl ?? null;
        next.push(
          createRow({
            title: item.title,
            originalTitle: item.originalTitle,
            priceText: item.price ? item.price.toLocaleString("ko-KR") : "",
            quantity: item.quantity || 1,
            purchasePlace: item.purchasePlace ?? "",
            purchaseDate: item.purchaseDate ?? "",
            coverImage: cover,
            photoIndex: item.sourcePhotoIndex,
            spineColor: nextSpineColor(next.length),
          }),
        );
      }
      return next;
    });
  };

  const demoFill = () => {
    const today = todayISO();
    setRows((prev) => [
      ...prev,
      createRow({
        title: "스플렌더: 포켓몬",
        priceText: "35,000",
        quantity: 1,
        purchasePlace: "보드게임몰",
        purchaseDate: today,
        spineColor: nextSpineColor(prev.length),
        keywords: ["전략", "가족", "초등"],
      }),
      createRow({
        title: "윙스팬 포켓",
        priceText: "28,000",
        quantity: 2,
        purchasePlace: "광주 교보문고",
        purchaseDate: today,
        spineColor: nextSpineColor(prev.length + 1),
        keywords: ["숫자", "가족"],
      }),
    ]);
    setNotice({
      tone: "info",
      text: "예시 두 줄을 넣었어요. 이름·가격·구입처·구매 날짜를 고쳐서 등록 흐름을 확인해 보세요.",
    });
  };

  /* ── 목록 편집 ────────────────────────────────────────── */
  const patchRow = (key: string, patch: Partial<BatchRow>) =>
    setRows((prev) => prev.map((row) => (row.key === key ? { ...row, ...patch } : row)));

  const removeRow = (key: string) => setRows((prev) => prev.filter((row) => row.key !== key));

  const addRow = () => {
    setRows((prev) => [...prev, createRow({ spineColor: nextSpineColor(prev.length) })]);
    window.setTimeout(() => {
      const inputs = document.querySelectorAll<HTMLInputElement>('[data-field="title"]');
      inputs[inputs.length - 1]?.focus();
    }, 40);
  };

  const toggleAll = (checked: boolean) =>
    setRows((prev) => prev.map((row) => ({ ...row, checked })));

  const applyLookup = (key: string, result: LookupResult) => {
    setRows((prev) =>
      prev.map((row) => {
        if (row.key !== key) return row;
        const meta = {
          ...row.meta,
          minPlayers: result.minPlayers ?? row.meta.minPlayers,
          maxPlayers: result.maxPlayers ?? row.meta.maxPlayers,
          playTimeMinutes: result.playTimeMinutes ?? row.meta.playTimeMinutes,
          minAge: result.minAge ?? row.meta.minAge,
          originalTitle: result.originalTitle ?? row.meta.originalTitle,
          // 네이버에서 찾은 상자 이미지를 먼저 쓰고, 없으면 기존 표지 이미지를 그대로 둡니다.
          // 내가 올린 상자 사진(coverImage)이 있으면 조회 결과로 덮지 않습니다.
          imageUrl: row.coverImage
            ? row.meta.imageUrl
            : (result.coverImage ?? result.imageUrl ?? row.meta.imageUrl),
          imageCandidates: result.imageCandidates ?? row.meta.imageCandidates,
          keywords: result.keywords ?? row.meta.keywords,
          boardlifeUrl: result.boardlifeUrl ?? row.meta.boardlifeUrl,
          boardlifeGameId: result.boardlifeGameId ?? row.meta.boardlifeGameId,
          source: result.source,
          lookedUpAt: new Date().toISOString(),
        };
        return {
          ...row,
          meta,
          originalTitle: result.originalTitle ?? row.originalTitle,
          keywords:
            result.source === "manual"
              ? row.keywords
              : addKeywords(row.keywords, result.keywords ?? []),
          lookup: "done",
          lookupSource: result.source,
          lookupMessage: [result.message, ...(result.notes ?? [])].filter(Boolean).join(" "),
          boardlifeUrl: result.boardlifeUrl,
        };
      }),
    );
  };

  const handleLookup = async (key: string) => {
    const row = rows.find((item) => item.key === key);
    const title = row?.title.trim();
    if (!title) return;
    patchRow(key, {
      lookup: "loading",
      lookupMessage: "보드라이프 → BGG → AI 정보와 네이버 상자 이미지를 찾는 중...",
    });
    try {
      const response = await fetch("/api/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });
      if (!response.ok) {
        patchRow(key, { lookup: "error", lookupMessage: "정보를 조회하지 못했어요." });
        return;
      }
      const result = (await response.json()) as LookupResult;
      applyLookup(key, result);
    } catch {
      patchRow(key, { lookup: "error", lookupMessage: "조회 서버에 연결하지 못했어요." });
    }
  };

  const handleLookupAll = async () => {
    const targets = rows.filter(
      (row) => row.checked && row.title.trim() && row.lookup !== "done" && row.lookup !== "loading",
    );
    if (targets.length === 0) return;
    setLookingUpAll(true);
    try {
      for (const row of targets) {
        // 한 번에 하나씩 — 사이트에 부담을 주지 않도록 순서대로 조회합니다.
        // eslint-disable-next-line no-await-in-loop
        await handleLookup(row.key);
      }
    } finally {
      setLookingUpAll(false);
    }
  };

  /* ── 저장 ─────────────────────────────────────────────── */
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (checkedRows.length === 0) {
      setError("책장에 꽂을 게임을 한 개 이상 체크하고 이름을 적어 주세요.");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const playDraft =
      checkedRows.length === 1 && playOpen && (players.trim() || playNotes.trim())
        ? createPlayLog({ date: playDate, players, notes: playNotes })
        : null;
    const classDraft =
      checkedRows.length === 1 &&
      classOpen &&
      (institution.trim() || audience.trim() || session.trim() || classNotes.trim())
        ? createClassLog({ date: classDate, institution, audience, session, notes: classNotes })
        : null;

    const extras =
      checkedRows.length === 1
        ? {
            customFields: customFields
              .map((field) => ({
                ...field,
                label: field.label.trim(),
                value: field.value.trim(),
              }))
              .filter((field) => field.label),
            playLogs: playDraft ? [playDraft] : [],
            classLogs: classDraft ? [classDraft] : [],
          }
        : {};

    setSaving(true);
    try {
      const created = await addGames(checkedRows.map((row) => rowToInput(row, extras)));
      const ids = created.map((game) => game.id).join(",");
      router.push(`/?new=${encodeURIComponent(ids)}&added=${created.length}`);
    } catch (err) {
      setSaving(false);
      const quotaError =
        err instanceof DOMException &&
        (err.name === "QuotaExceededError" || err.name === "NS_ERROR_DOM_QUOTA_REACHED");
      setError(
        quotaError
          ? "브라우저 저장 공간이 가득 찼어요. 사진을 줄이거나 지우고 다시 저장해 주세요."
          : err instanceof Error
            ? err.message
            : "저장하지 못했어요. 다시 시도해 주세요.",
      );
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const totalText = formatWon(
    checkedRows.reduce((sum, row) => {
      const digits = row.priceText.replace(/[^\d]/g, "");
      return sum + (digits ? Number(digits) : 0) * Math.max(1, row.quantity);
    }, 0),
  );

  return (
    <div className="min-h-dvh pb-28 sm:pb-16">
      <header className="sticky top-0 z-40 border-b border-line bg-[var(--header-bg)] backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-2.5 px-4 sm:gap-3 sm:px-6">
          <Link href="/" aria-label="책장으로 돌아가기" className="icon-btn -ml-1">
            <ArrowLeftIcon className="h-5 w-5" />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="text-[9.5px] font-semibold uppercase tracking-[0.2em] text-brass">
              New Boardgame
            </p>
            <h1 className="font-display truncate text-[18px] font-bold leading-tight sm:text-[20px]">
              게임 추가
            </h1>
          </div>
          <div className="hidden items-center gap-1.5 sm:flex">
            <Link href="/" className="btn-ghost h-10">
              취소
            </Link>
            <button
              type="submit"
              form="add-game-form"
              disabled={saving}
              className="btn-primary h-10 px-4"
            >
              <CheckIcon className="h-4 w-4" />
              {saving ? "저장 중..." : `책장에 꽂기${checkedRows.length ? ` (${checkedRows.length})` : ""}`}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 pt-6 sm:px-6 sm:pt-8">
        {error ? (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-[color:var(--danger)] bg-[var(--danger-soft)] px-4 py-3 text-[12.5px] leading-relaxed text-[color:var(--danger)]"
          >
            {error}
          </div>
        ) : null}

        <div className="max-w-2xl">
          <p className="section-kicker">사진 한 장이면 충분해요</p>
          <h2 className="font-display mt-1.5 text-[25px] font-bold leading-tight tracking-tight sm:text-[30px]">
            상자와 영수증으로 책장을 채워요
          </h2>
          <p className="mt-2 text-[12.5px] leading-relaxed text-muted">
            상자 사진에서 게임 이름을, 영수증에서 이름·가격·구입처·구매 날짜를 읽어 목록으로
            만들어 드려요. 이름만 직접 적어 한 개만 등록할 수도 있어요.
          </p>
        </div>

        <form
          id="add-game-form"
          onSubmit={handleSubmit}
          className="mt-6 grid gap-5 lg:grid-cols-[340px_minmax(0,1fr)] lg:items-start"
        >
          <div className="space-y-3 lg:sticky lg:top-24">
            <div className="surface-card p-4 shadow-card sm:p-5">
              <PhotoPicker
                photos={photos}
                onPick={handlePick}
                onRemove={removePhoto}
                busy={photoBusy}
                max={MAX_PHOTOS}
              />

              {photoError ? (
                <p role="alert" className="mt-2 text-[11px] text-[color:var(--danger)]">
                  {photoError}
                </p>
              ) : null}

              <button
                type="button"
                onClick={handleExtract}
                disabled={extracting || photoBusy || photos.length === 0}
                className="btn-primary mt-3 w-full"
              >
                <SparklesIcon className="h-4 w-4" />
                {extracting ? "사진 읽는 중..." : "사진에서 게임 읽기"}
              </button>
              <p className="mt-1.5 text-[10.5px] leading-relaxed text-faint">
                읽은 결과는 아래 목록에 채워져요. 저장 전에 얼마든지 고칠 수 있어요.
              </p>

              {notice ? (
                <div
                  role="status"
                  data-testid="photo-notice"
                  className={`mt-3 rounded-xl border px-3 py-2.5 text-[11.5px] leading-relaxed ${
                    notice.tone === "error"
                      ? "border-[color:var(--danger)] bg-[var(--danger-soft)] text-[color:var(--danger)]"
                      : notice.tone === "ok"
                        ? "border-[var(--accent)] bg-[var(--accent-soft)] text-accent-text"
                        : notice.tone === "warn"
                          ? "border-[color:var(--brass)] bg-[var(--surface-2)] text-ink"
                          : "border-line bg-[var(--surface-2)] text-muted"
                  }`}
                >
                  {notice.text}
                  {demoOffered ? (
                    <div className="mt-2 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={demoFill}
                        className="rounded-full bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink ring-1 ring-[var(--line-strong)]"
                      >
                        예시로 채워 보기 (테스트)
                      </button>
                      <button
                        type="button"
                        onClick={addRow}
                        className="rounded-full bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink ring-1 ring-[var(--line-strong)]"
                      >
                        직접 입력하기
                      </button>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>

            <p className="px-1 text-[10.5px] leading-relaxed text-faint">
              사진은 이 브라우저에만 저장되고, 읽을 때만 서버로 잠깐 전송돼요.
            </p>
          </div>

          <div className="space-y-4">
            <div className="surface-card p-4 shadow-card sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="section-kicker">01 · Photos</p>
                  <h2 className="font-display mt-1 text-[17px] font-bold leading-tight text-ink">
                    한 번에 여러 개도 괜찮아요
                  </h2>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--accent-soft)] text-accent-text">
                  <CameraIcon className="h-5 w-5" />
                </span>
              </div>
              <ul className="mt-3 space-y-1.5 text-[11.5px] leading-relaxed text-muted">
                <li>· 상자 여러 개가 한 사진에 있어도 각각 읽어요.</li>
                <li>· 영수증 사진이면 가격·구입처·구매 날짜까지 채워요.</li>
                <li>· 읽지 못한 값은 비워 두니 직접 채우면 돼요.</li>
              </ul>
            </div>

            <BatchEditor
              rows={rows}
              onPatch={patchRow}
              onRemove={removeRow}
              onToggleAll={toggleAll}
              onAddRow={addRow}
              onLookup={handleLookup}
              onLookupAll={handleLookupAll}
              lookingUpAll={lookingUpAll}
            />

            <section className="surface-card p-4 shadow-card sm:p-5">
              <div className="flex items-baseline gap-2.5">
                <span className="section-kicker">03</span>
                <div>
                  <h2 className="font-display text-[17px] font-bold leading-tight text-ink">
                    추가 정보 · 첫 기록
                  </h2>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-faint">
                    {checkedRows.length === 1
                      ? "한 개만 등록할 때는 나만의 항목과 첫 기록도 함께 남길 수 있어요."
                      : "여러 개를 한 번에 등록할 때는 나만의 항목·첫 기록을 비워 두고, 등록 후 상세 화면에서 채워 주세요."}
                  </p>
                </div>
              </div>

              {checkedRows.length === 1 ? (
                <div className="mt-4 space-y-4">
                  <div>
                    <span className="field-label">나만의 항목</span>
                    <CustomFieldsEditor value={customFields} onChange={setCustomFields} />
                  </div>
                  <div className="divide-y divide-[var(--line)]">
                    <Accordion
                      title="첫 플레이 기록"
                      hint="날짜 · 함께한 사람 · 메모"
                      open={playOpen}
                      onToggle={() => setPlayOpen((prev) => !prev)}
                    >
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <input
                          type="date"
                          value={playDate}
                          onChange={(event) => setPlayDate(event.target.value)}
                          aria-label="첫 플레이 날짜"
                          className="field-input h-10 py-0 text-[13px]"
                        />
                        <input
                          value={players}
                          onChange={(event) => setPlayers(event.target.value)}
                          placeholder="함께한 사람 (예: 가족 3명)"
                          aria-label="함께한 사람"
                          className="field-input h-10 py-0 text-[13px]"
                        />
                      </div>
                      <textarea
                        value={playNotes}
                        onChange={(event) => setPlayNotes(event.target.value)}
                        placeholder="어땠는지 짧게 적어 두세요 (선택)"
                        aria-label="첫 플레이 메모"
                        rows={2}
                        className="field-input mt-2.5 resize-none text-[13px]"
                      />
                    </Accordion>
                    <Accordion
                      title="첫 수업 기록"
                      hint="기관 · 대상 · 회기"
                      open={classOpen}
                      onToggle={() => setClassOpen((prev) => !prev)}
                    >
                      <div className="grid grid-cols-2 gap-2.5">
                        <input
                          type="date"
                          value={classDate}
                          onChange={(event) => setClassDate(event.target.value)}
                          aria-label="첫 수업 날짜"
                          className="field-input h-10 py-0 text-[13px]"
                        />
                        <input
                          value={institution}
                          onChange={(event) => setInstitution(event.target.value)}
                          placeholder="기관 (예: 광주시립도서관)"
                          aria-label="기관"
                          className="field-input h-10 py-0 text-[13px]"
                        />
                        <input
                          value={audience}
                          onChange={(event) => setAudience(event.target.value)}
                          placeholder="대상 (예: 초등 4~5학년)"
                          aria-label="대상"
                          className="field-input h-10 py-0 text-[13px]"
                        />
                        <input
                          value={session}
                          onChange={(event) => setSession(event.target.value)}
                          placeholder="회기 (예: 2차시 / 12명)"
                          aria-label="회기"
                          className="field-input h-10 py-0 text-[13px]"
                        />
                      </div>
                      <textarea
                        value={classNotes}
                        onChange={(event) => setClassNotes(event.target.value)}
                        placeholder="수업 메모 (선택)"
                        aria-label="첫 수업 메모"
                        rows={2}
                        className="field-input mt-2.5 resize-none text-[13px]"
                      />
                    </Accordion>
                  </div>
                </div>
              ) : (
                <p className="mt-4 rounded-xl border border-dashed border-line px-3.5 py-3 text-[11.5px] leading-relaxed text-faint">
                  지금은 <b className="text-muted">{checkedRows.length}종</b>을 등록할 준비가 되어 있어요.
                  등록한 뒤 책장에서 게임을 열면 나만의 항목과 기록을 한 개씩 남길 수 있어요.
                </p>
              )}
            </section>

            <div className="hidden items-center justify-between gap-2 pt-1 sm:flex">
              <p className="text-[11.5px] text-faint">
                선택 {checkedRows.length}종 · 합계 <b className="text-ink">{totalText}</b>
              </p>
              <div className="flex items-center gap-2">
                <Link href="/" className="btn-ghost">
                  취소
                </Link>
                <button type="submit" disabled={saving} className="btn-primary min-w-[132px]">
                  <CheckIcon className="h-4 w-4" />
                  {saving
                    ? "저장 중..."
                    : `책장에 꽂기${checkedRows.length ? ` (${checkedRows.length})` : ""}`}
                </button>
              </div>
            </div>
          </div>
        </form>
      </main>

      {/* 모바일 저장 바 */}
      <div className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-line bg-[var(--header-bg)] px-4 pt-3 backdrop-blur-xl sm:hidden">
        <div className="flex items-center gap-2">
          <span className="min-w-0 flex-1 truncate text-[11px] text-muted">
            {checkedRows.length}종 · {totalText}
          </span>
          <Link href="/" className="btn-soft px-3">
            취소
          </Link>
          <button type="submit" form="add-game-form" disabled={saving} className="btn-primary">
            <CheckIcon className="h-4 w-4" />
            {saving ? "저장 중..." : `꽂기 (${checkedRows.length})`}
          </button>
        </div>
      </div>

      <Toast toast={toast} onDone={() => setToast(null)} />
    </div>
  );
}

function Accordion({
  title,
  hint,
  open,
  onToggle,
  children,
}: {
  title: string;
  hint: string;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <div className="py-1.5">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 rounded-lg py-2 text-left"
      >
        <span>
          <span className="flex items-center gap-1.5">
            <span className="text-[13px] font-semibold text-ink">{title}</span>
            <span className="rounded-full bg-[var(--surface-2)] px-1.5 py-0.5 text-[9.5px] font-medium text-faint">
              선택
            </span>
          </span>
          <span className="mt-0.5 block text-[10.5px] text-faint">{hint}</span>
        </span>
        <span
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line text-muted transition ${
            open ? "rotate-180 bg-[var(--surface-2)]" : ""
          }`}
        >
          <ChevronDownIcon className="h-3.5 w-3.5" />
        </span>
      </button>
      {open ? <div className="mt-2.5 pb-1">{children}</div> : null}
    </div>
  );
}
