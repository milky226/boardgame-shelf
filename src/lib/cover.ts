/**
 * 상자 이미지 주소를 화면에 걸기 좋은 모양으로 바꿉니다.
 * ─────────────────────────────────────────────────────────────
 * 표(`boardlife-index.ts`)의 보드라이프 박스 사진은 우리 서버의 통로(`/api/cover`)를 거쳐
 * 같은 주소에서 내려받습니다. 교차 출처 이미지가 막히는 브라우저에서도 상자가 그대로 보입니다.
 * 그 밖의 주소(네이버·BGG·내가 올린 사진 data URL)는 손대지 않고 그대로 씁니다.
 */
const BOARDLIFE_IMAGE_PREFIX = "https://img.boardlife.co.kr/";

export function proxiedCoverUrl(src?: string | null): string | undefined {
  if (!src) return undefined;
  if (src.startsWith(BOARDLIFE_IMAGE_PREFIX)) {
    return `/api/cover?url=${encodeURIComponent(src)}`;
  }
  return src;
}
