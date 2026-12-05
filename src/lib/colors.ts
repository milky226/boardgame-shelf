/** hex 색을 밝게(amount>0) 또는 어둡게(amount<0) 섞습니다. amount는 -1..1 */
export function shade(hex: string, amount: number): string {
  const fallback = "#8C2F39";
  const clean = /^#?[0-9a-fA-F]{6}$/.test(hex) ? hex.replace("#", "") : fallback.slice(1);
  const num = parseInt(clean, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  const mix = (channel: number) => {
    const target = amount >= 0 ? 255 : 0;
    const t = Math.abs(amount);
    return Math.round(channel + (target - channel) * t);
  };
  return `rgb(${mix(r)}, ${mix(g)}, ${mix(b)})`;
}

export function hexToRgba(hex: string, alpha: number): string {
  const clean = /^#?[0-9a-fA-F]{6}$/.test(hex) ? hex.replace("#", "") : "8C2F39";
  const num = parseInt(clean, 16);
  return `rgba(${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}, ${alpha})`;
}

/** 책등에 쓸 밝은 글자 / 어두운 글자 결정 */
export function isLightColor(hex: string): boolean {
  const clean = /^#?[0-9a-fA-F]{6}$/.test(hex) ? hex.replace("#", "") : "8C2F39";
  const num = parseInt(clean, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  // 상대 휘도 (sRGB 근사)
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62;
}

/** 책등(박스 옆면) 질감: 왼쪽 하이라이트 → 가운데 원색 → 오른쪽 그늘 */
export function spineGradient(hex: string): string {
  return [
    `linear-gradient(180deg, ${hexToRgba("#FFFFFF", 0.16)} 0%, ${hexToRgba("#FFFFFF", 0)} 14%, ${hexToRgba("#000000", 0)} 82%, ${hexToRgba("#000000", 0.18)} 100%)`,
    `linear-gradient(90deg, ${shade(hex, 0.22)} 0%, ${shade(hex, 0.06)} 9%, ${hex} 22%, ${hex} 72%, ${shade(hex, -0.14)} 92%, ${shade(hex, -0.28)} 100%)`,
  ].join(", ");
}

/** 카드/표지 배경: 부드러운 빛 얼룩이 있는 색면 */
export function coverGradient(hex: string): string {
  return [
    `radial-gradient(120% 90% at 85% 0%, ${hexToRgba("#FFFFFF", 0.22)} 0%, ${hexToRgba("#FFFFFF", 0)} 55%)`,
    `linear-gradient(135deg, ${shade(hex, 0.16)} 0%, ${hex} 45%, ${shade(hex, -0.24)} 100%)`,
  ].join(", ");
}

export const SPINE_COLORS = [
  { hex: "#8C2F39", name: "루비" },
  { hex: "#A34A2A", name: "테라코타" },
  { hex: "#C0762E", name: "호박" },
  { hex: "#B08A3E", name: "황동" },
  { hex: "#3E5C3A", name: "이끼" },
  { hex: "#2F5D46", name: "숲" },
  { hex: "#1F4E5F", name: "청록" },
  { hex: "#2B4C7E", name: "남색" },
  { hex: "#4B3A6B", name: "보라" },
  { hex: "#6E4B3A", name: "월넛" },
  { hex: "#2E3A3F", name: "먹" },
  { hex: "#B5646E", name: "로즈" },
];

export const DEFAULT_SPINE_COLOR = "#2F5D46";
