import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "내 보드게임 책장",
  description:
    "보유한 보드게임을 책장처럼 한눈에 보고, 구입 가격·플레이 기록·수업 기록을 함께 관리하는 나만의 보드게임 서재.",
  applicationName: "내 보드게임 책장",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F6EEE1" },
    { media: "(prefers-color-scheme: dark)", color: "#17110D" },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
