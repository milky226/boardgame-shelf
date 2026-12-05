import type { Metadata } from "next";
import { AddGameScreen } from "@/components/AddGameScreen";

export const metadata: Metadata = {
  title: "게임 추가 · 내 보드게임 책장",
};

export default function AddGamePage() {
  return <AddGameScreen />;
}
