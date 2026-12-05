"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import type { BoardgameInput, CustomField } from "@/types/boardgame";
import { useGames } from "@/hooks/useGames";
import { DEFAULT_SPINE_COLOR } from "@/lib/colors";
import { fileToCompressedDataUrl } from "@/lib/image";
import {
  createClassLog,
  createPlayLog,
  normalizeKeyword,
  parsePriceInput,
  todayISO,
} from "@/lib/utils";
import {
  ArrowLeftIcon,
  CameraIcon,
  CheckIcon,
  ChevronDownIcon,
  SparklesIcon,
} from "@/components/icons";
import { ColorPicker } from "@/components/ColorPicker";
import { CustomFieldsEditor } from "@/components/CustomFieldsEditor";
import { NumberStepper, TagInput } from "@/components/form-fields";
import { Toast, type ToastData } from "@/components/Toast";

export function AddGameScreen() {
  const router = useRouter();
  const { addGame } = useGames();

  const [title, setTitle] = useState("");
  const [ownedCount, setOwnedCount] = useState(1);
  const [priceText, setPriceText] = useState("");
  const [spineColor, setSpineColor] = useState(DEFAULT_SPINE_COLOR);
  const [keywords, setKeywords] = useState<string[]>([]);
  const [customFields, setCustomFields] = useState<CustomField[]>([]);

  const [photo, setPhoto] = useState<string | null>(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);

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

  const titleRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const notify = (text: string) => setToast({ id: Date.now(), text });

  const handlePhoto = async (file: File | undefined) => {
    if (!file) return;
    setPhotoError(null);
    setPhotoBusy(true);
    try {
      const dataUrl = await fileToCompressedDataUrl(file);
      setPhoto(dataUrl);
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : "사진을 불러오지 못했어요.");
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError("게임 이름을 입력해 주세요. 상자에 적힌 이름이면 충분해요.");
      titleRef.current?.focus();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const playDraft =
      playOpen && (players.trim() || playNotes.trim())
        ? createPlayLog({ date: playDate, players, notes: playNotes })
        : null;
    const classDraft =
      classOpen && (institution.trim() || audience.trim() || session.trim() || classNotes.trim())
        ? createClassLog({
            date: classDate,
            institution,
            audience,
            session,
            notes: classNotes,
          })
        : null;

    const input: BoardgameInput = {
      title: trimmedTitle,
      ownedCount,
      purchasePrice: parsePriceInput(priceText),
      spineColor,
      keywords: keywords.map(normalizeKeyword).filter(Boolean),
      customFields: customFields
        .map((field) => ({ ...field, label: field.label.trim(), value: field.value.trim() }))
        .filter((field) => field.label),
      coverImage: photo,
      playLogs: playDraft ? [playDraft] : [],
      classLogs: classDraft ? [classDraft] : [],
    };

    setSaving(true);
    setError(null);
    try {
      const game = await addGame(input);
      router.push(`/?new=${encodeURIComponent(game.id)}`);
    } catch (err) {
      setSaving(false);
      const quotaError =
        err instanceof DOMException &&
        (err.name === "QuotaExceededError" || err.name === "NS_ERROR_DOM_QUOTA_REACHED");
      setError(
        quotaError
          ? "브라우저 저장 공간이 가득 찼어요. 사진을 지우고 다시 저장해 주세요."
          : err instanceof Error
            ? err.message
            : "저장하지 못했어요. 다시 시도해 주세요.",
      );
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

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
              {saving ? "저장 중..." : "책장에 꽂기"}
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
          <p className="section-kicker">새로운 게임</p>
          <h2 className="font-display mt-1.5 text-[25px] font-bold leading-tight tracking-tight sm:text-[30px]">
            책장에 꽂을 게임을 소개해 주세요
          </h2>
          <p className="mt-2 text-[12.5px] leading-relaxed text-muted">
            이름만 적어도 저장할 수 있어요. 사진과 기록은 나중에 상세 화면에서 더할 수 있어요.
          </p>
        </div>

        <form
          id="add-game-form"
          onSubmit={handleSubmit}
          className="mt-6 grid gap-5 lg:grid-cols-[330px_minmax(0,1fr)] lg:items-start"
        >
          {/* 사진 */}
          <div className="space-y-3 lg:sticky lg:top-24">
            <div className="surface-card p-4 shadow-card">
              <div className="flex items-center justify-between">
                <h2 className="text-[13.5px] font-bold text-ink">상자 사진</h2>
                <span className="text-[10px] font-medium text-faint">선택</span>
              </div>

              <input
                ref={fileRef}
                id="box-photo"
                type="file"
                accept="image/*"
                capture="environment"
                className="sr-only"
                onChange={(event) => {
                  void handlePhoto(event.target.files?.[0]);
                  event.target.value = "";
                }}
              />

              <label htmlFor="box-photo" className="group mt-3 block cursor-pointer">
                {photo ? (
                  <span className="relative block aspect-[4/3] overflow-hidden rounded-xl border border-line">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={photo} alt="고른 상자 사진" className="h-full w-full object-cover" />
                    <span className="absolute inset-0 flex items-end justify-center bg-gradient-to-t from-black/45 via-transparent p-3 opacity-0 transition group-hover:opacity-100">
                      <span className="rounded-full bg-[rgba(255,252,246,0.94)] px-3 py-1.5 text-[11px] font-semibold text-[#2b2119]">
                        사진 바꾸기
                      </span>
                    </span>
                  </span>
                ) : (
                  <span className="flex aspect-[4/3] flex-col items-center justify-center rounded-xl border-2 border-dashed border-[var(--line-strong)] bg-[var(--surface-2)] px-4 text-center transition group-hover:border-accent group-hover:bg-[var(--surface)]">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-surface text-muted shadow-sm ring-1 ring-[var(--line)]">
                      <CameraIcon className="h-5 w-5" />
                    </span>
                    <span className="mt-3 text-[12.5px] font-semibold text-ink">
                      상자를 찍거나 사진 고르기
                    </span>
                    <span className="mt-1 text-[10.5px] leading-relaxed text-faint">
                      휴대폰에서는 카메라가 바로 열려요
                    </span>
                  </span>
                )}
              </label>

              {photoBusy ? (
                <p className="mt-2 text-[11px] text-muted" role="status">
                  사진을 준비하는 중...
                </p>
              ) : null}
              {photoError ? (
                <p role="alert" className="mt-2 text-[11px] text-[color:var(--danger)]">
                  {photoError}
                </p>
              ) : null}
              {photo ? (
                <button
                  type="button"
                  onClick={() => {
                    setPhoto(null);
                    setPhotoError(null);
                  }}
                  className="mt-2 text-[11px] font-medium text-muted underline decoration-dotted underline-offset-4 hover:text-ink"
                >
                  사진 지우기
                </button>
              ) : null}

              <div className="mt-4 rounded-xl border border-line bg-[var(--surface-2)] p-1.5">
                <button
                  type="button"
                  onClick={() =>
                    notify(
                      "2단계에서 사진 속 게임명을 읽고 보드라이프·BGG의 인원·시간·연령을 자동으로 채워 드릴게요.",
                    )
                  }
                  className="flex w-full items-start gap-2.5 rounded-lg p-2 text-left transition hover:bg-surface"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface text-brass ring-1 ring-[var(--line)]">
                    <SparklesIcon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[12px] font-semibold text-ink">
                        사진에서 게임 정보 읽기
                      </span>
                      <span className="rounded-full bg-[var(--accent-soft)] px-1.5 py-0.5 text-[9px] font-bold text-accent-text">
                        2단계
                      </span>
                    </span>
                    <span className="mt-0.5 block text-[10.5px] leading-relaxed text-faint">
                      게임명 인식 · 보드라이프·BGG 인원·시간·연령
                    </span>
                  </span>
                </button>
              </div>
            </div>

            <p className="px-1 text-[10.5px] leading-relaxed text-faint">
              사진은 2단계에서 자동 인식에 쓰여요. 지금은 이 브라우저에만 저장되고 밖으로 나가지
              않아요.
            </p>
          </div>

          {/* 입력 */}
          <div className="space-y-4">
            <FormSection step="01" title="기본 정보" description="책장에 보이는 이름과 숫자예요.">
              <div>
                <label htmlFor="game-title" className="field-label">
                  게임 이름 <span className="text-[color:var(--danger)]">*</span>
                </label>
                <input
                  ref={titleRef}
                  id="game-title"
                  value={title}
                  onChange={(event) => {
                    setTitle(event.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="예: 스플렌더"
                  className="field-input text-[15px] font-medium"
                  maxLength={60}
                />
                <p className="field-hint">상자에 적힌 이름 그대로 적으면 나중에 찾기 쉬워요.</p>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <span className="field-label">보유 개수</span>
                  <NumberStepper
                    value={ownedCount}
                    onChange={setOwnedCount}
                    ariaLabel="보유 개수"
                  />
                  <p className="field-hint">같은 게임이 2개 이상이면 책등에 ×2로 보여요.</p>
                </div>
                <div>
                  <label htmlFor="game-price" className="field-label">
                    구입 가격
                  </label>
                  <div className="relative">
                    <input
                      id="game-price"
                      inputMode="numeric"
                      value={priceText}
                      onChange={(event) => {
                        const digits = event.target.value.replace(/[^\d]/g, "").slice(0, 9);
                        setPriceText(digits ? Number(digits).toLocaleString("ko-KR") : "");
                      }}
                      placeholder="45,000"
                      className="field-input pr-8"
                    />
                    <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[12px] text-faint">
                      원
                    </span>
                  </div>
                  <p className="field-hint">모르면 비워 두어도 괜찮아요.</p>
                </div>
              </div>
            </FormSection>

            <FormSection
              step="02"
              title="분류"
              description="책등 색과 키워드로 책장에서 바로 찾을 수 있어요."
            >
              <div>
                <span className="field-label">책등 색</span>
                <ColorPicker value={spineColor} onChange={setSpineColor} />
              </div>
              <div className="mt-5">
                <span className="field-label">키워드</span>
                <TagInput value={keywords} onChange={setKeywords} />
                <p className="field-hint">
                  수업용 게임이라면 #수업용, #사고력처럼 적어 두면 필터로 한 번에 모아 볼 수 있어요.
                </p>
              </div>
            </FormSection>

            <FormSection
              step="03"
              title="나만의 항목"
              description="보관 위치나 구성 상태처럼 직접 만드는 칸이에요."
            >
              <CustomFieldsEditor value={customFields} onChange={setCustomFields} />
            </FormSection>

            <FormSection
              step="04"
              title="첫 기록"
              description="이미 해 본 판이 있다면 지금 함께 남겨 두세요. 나중에도 추가할 수 있어요."
            >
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
            </FormSection>

            <div className="hidden items-center justify-end gap-2 pt-1 sm:flex">
              <Link href="/" className="btn-ghost">
                취소
              </Link>
              <button type="submit" disabled={saving} className="btn-primary min-w-[132px]">
                <CheckIcon className="h-4 w-4" />
                {saving ? "저장 중..." : "책장에 꽂기"}
              </button>
            </div>
          </div>
        </form>
      </main>

      {/* 모바일 저장 바 */}
      <div className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-line bg-[var(--header-bg)] px-4 pt-3 backdrop-blur-xl sm:hidden">
        <div className="flex gap-2">
          <Link href="/" className="btn-soft flex-1">
            취소
          </Link>
          <button
            type="submit"
            form="add-game-form"
            disabled={saving}
            className="btn-primary flex-[1.5]"
          >
            <CheckIcon className="h-4 w-4" />
            {saving ? "저장 중..." : "책장에 꽂기"}
          </button>
        </div>
      </div>

      <Toast toast={toast} onDone={() => setToast(null)} />
    </div>
  );
}

function FormSection({
  step,
  title,
  description,
  children,
}: {
  step: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="surface-card p-4 shadow-card sm:p-5">
      <div className="flex items-baseline gap-2.5">
        <span className="section-kicker">{step}</span>
        <div>
          <h2 className="font-display text-[17px] font-bold leading-tight text-ink">{title}</h2>
          <p className="mt-0.5 text-[11px] leading-relaxed text-faint">{description}</p>
        </div>
      </div>
      <div className="mt-4">{children}</div>
    </section>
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
