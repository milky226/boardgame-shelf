"use client";

import { useEffect, useRef } from "react";
import { CheckIcon } from "@/components/icons";

export type ToastData = { id: number; text: string };

export function Toast({ toast, onDone }: { toast: ToastData | null; onDone: () => void }) {
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => onDoneRef.current(), 3600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="animate-toast-in fixed bottom-[calc(1.25rem+env(safe-area-inset-bottom))] left-1/2 z-[80] flex max-w-[min(92vw,30rem)] items-start gap-2.5 rounded-2xl bg-[#2b2119] px-4 py-3 text-[13px] leading-snug text-[#fbf5ea] shadow-lift"
    >
      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/12">
        <CheckIcon className="h-3.5 w-3.5" />
      </span>
      <span>{toast.text}</span>
    </div>
  );
}
