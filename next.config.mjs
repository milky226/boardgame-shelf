/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    // 상자 이미지는 네이버 쇼핑·BGG처럼 게임마다 다른 외부 주소에서 옵니다.
    // 지금은 표준 <img referrerPolicy="no-referrer">로 그리지만,
    // 나중에 next/image로 바꿔도 도메인(remotePatterns) 오류 없이 동작하도록
    // 이미지 최적화를 끕니다.
    unoptimized: true,
  },
};

export default nextConfig;
