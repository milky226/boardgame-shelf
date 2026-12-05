"use client";

import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * 외부(네이버 이미지 검색·BGG) 상자 이미지를 그리는 <img>.
 * ─────────────────────────────────────────────────────────────
 * · next/image 대신 표준 <img>를 씁니다. 주소가 게임마다 달라 도메인을 미리
 *   등록할 수 없기 때문입니다(`next.config.mjs`의 images.unoptimized도 함께).
 * · 네이버 이미지는 Referer를 검사하는 경우가 있어 `referrerPolicy="no-referrer"`로
 *   보냅니다.
 * · 주소가 깨졌거나 404면 조용히 placeholder(책등 색 등)로 돌아가 화면이 깨지지 않습니다.
 */
export function BoxCover({
  src,
  alt = "",
  className,
  placeholder = null,
  testId,
}: {
  src?: string | null;
  alt?: string;
  className?: string;
  placeholder?: ReactNode;
  testId?: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const usable = src && failedSrc !== src ? src : null;

  if (!usable) return <>{placeholder}</>;

  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={usable}
      alt={alt}
      className={cn(className)}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      data-testid={testId}
      onError={() => setFailedSrc(usable)}
    />
  );
}
