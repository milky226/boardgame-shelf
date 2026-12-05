/**
 * 상자 사진을 브라우저에 저장할 수 있는 크기로 줄입니다.
 * localStorage 용량(약 5MB)을 아끼기 위해 긴 변 720px, JPEG 0.72로 압축합니다.
 * 사진 인식용으로는 글자가 읽히도록 조금 더 큰 해상도를 씁니다.
 */
export async function fileToDataUrl(
  file: File,
  { maxSize = 720, quality = 0.72, background = "#F6EEE1" }: {
    maxSize?: number;
    quality?: number;
    background?: string;
  } = {},
): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("이미지 파일만 올릴 수 있어요.");
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("사진을 읽지 못했어요."));
    reader.readAsDataURL(file);
  });

  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("이 사진 형식은 브라우저에서 열 수 없어요."));
    img.src = dataUrl;
  });

  const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
  const width = Math.max(1, Math.round(image.width * scale));
  const height = Math.max(1, Math.round(image.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return dataUrl;

  // 투명 PNG가 검게 변하지 않도록 종이색 배경을 먼저 깔아 둡니다.
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(image, 0, 0, width, height);

  return canvas.toDataURL("image/jpeg", quality);
}

export async function fileToCompressedDataUrl(file: File, maxSize = 720): Promise<string> {
  return fileToDataUrl(file, { maxSize, quality: 0.72 });
}

/** 영수증·상자 사진 인식용: 긴 변 1100px, JPEG 0.8 */
export async function fileToExtractionDataUrl(file: File): Promise<string> {
  return fileToDataUrl(file, { maxSize: 1100, quality: 0.8 });
}
