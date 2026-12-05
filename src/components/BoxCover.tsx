"use client";

import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { proxiedCoverUrl } from "@/lib/cover";

/**
 * 외부(네이버 이미지 검색·BGG) 상자 이미지를 그리는 <img>.
 * ─────────────────────────────────────────────────────────────
 * · next/image 대신 표준 <img>를 씁니다. 주소가 게임마다 달라 도메인을 미리
 *   등록할 수 없기 때문입니다(`next.config.mjs`의 images.unoptimized도 함께).
 * · 네이버 이미지는 Referer를 검사하는 경우가 있어 `referrerPolicy="no-referrer"`로
 *   보냅니다.
 * · 보드라이프 표의 박스 사진(img.boardlife.co.kr)은 우리 서버의 `/api/cover`를 거쳐
 *   같은 주소에서 받아, 교차 출처 이미지가 막히는 브라우저에서도 보이게 합니다(`lib/cover.ts`).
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
  const displaySrc = proxiedCoverUrl(src);
  const usable = displaySrc && failedSrc !== displaySrc ? displaySrc : null;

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
