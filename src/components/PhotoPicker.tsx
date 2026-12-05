"use client";

import { CameraIcon, CloseIcon, PlusIcon } from "@/components/icons";

export type PhotoItem = {
  id: string;
  /** 책장 커버용(720px) */
  dataUrl: string;
  /** 사진 인식용(1100px) */
  extractUrl: string;
  name: string;
};

/**
 * 게임 추가 화면의 사진 올리기.
 * 카메라 촬영(capture=environment)과 앨범 선택(multiple)을 따로 둡니다.
 */
export function PhotoPicker({
  photos,
  onPick,
  onRemove,
  busy,
  max = 8,
}: {
  photos: PhotoItem[];
  onPick: (files: FileList | null) => void;
  onRemove: (id: string) => void;
  busy: boolean;
  max?: number;
}) {
  const full = photos.length >= max;

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[13.5px] font-bold text-ink">사진으로 등록</h2>
        <span className="text-[10.5px] font-medium text-faint tabular-nums">
          {photos.length}/{max}장
        </span>
      </div>
      <p className="mt-1 text-[11.5px] leading-relaxed text-faint">
        상자 사진은 게임 이름을, 영수증 사진은 게임 이름·가격·구입처·구매 날짜를 읽어요.
      </p>

      {/* 카메라 (한 장씩 바로 촬영) */}
      <input
        id="photo-camera"
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        disabled={busy || full}
        onChange={(event) => {
          onPick(event.target.files);
          event.target.value = "";
        }}
      />
      {/* 앨범 (여러 장) */}
      <input
        id="photo-gallery"
        type="file"
        accept="image/*"
        multiple
        className="sr-only"
        disabled={busy || full}
        onChange={(event) => {
          onPick(event.target.files);
          event.target.value = "";
        }}
      />

      <div className="mt-3 grid grid-cols-2 gap-2">
        <label
          htmlFor="photo-camera"
          aria-disabled={busy || full}
          className={`btn-soft h-[46px] cursor-pointer gap-1.5 ${
            busy || full ? "pointer-events-none opacity-45" : ""
          }`}
        >
          <CameraIcon className="h-4 w-4" />
          카메라로 찍기
        </label>
        <label
          htmlFor="photo-gallery"
          aria-disabled={busy || full}
          className={`btn-soft h-[46px] cursor-pointer gap-1.5 ${
            busy || full ? "pointer-events-none opacity-45" : ""
          }`}
        >
          <PlusIcon className="h-4 w-4" />
          앨범에서 고르기
        </label>
      </div>
      <p className="mt-1.5 text-[10.5px] leading-relaxed text-faint">
        앨범에서는 여러 장을 한 번에 고를 수 있어요. 카메라는 상자를 하나씩 찍을 때 편해요.
      </p>

      {photos.length > 0 ? (
        <ul className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-5" aria-label="올린 사진">
          {photos.map((photo, index) => (
            <li key={photo.id} className="relative">
              <span className="block aspect-square overflow-hidden rounded-xl border border-line bg-[var(--surface-2)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo.dataUrl} alt={photo.name || `사진 ${index + 1}`} className="h-full w-full object-cover" />
              </span>
              <span className="absolute left-1 top-1 rounded-full bg-[rgba(43,33,25,0.72)] px-1.5 py-0.5 text-[9px] font-bold text-[#fff8ec]">
                {index + 1}
              </span>
              <button
                type="button"
                onClick={() => onRemove(photo.id)}
                aria-label={`${index + 1}번 사진 지우기`}
                className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full border border-line bg-surface text-muted shadow-sm transition hover:text-danger"
              >
                <CloseIcon className="h-3 w-3" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {busy ? (
        <p className="mt-2 text-[11px] text-muted" role="status">
          사진을 준비하는 중...
        </p>
      ) : null}
    </div>
  );
}
