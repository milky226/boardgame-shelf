import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "Pretendard Variable",
          "Pretendard",
          "-apple-system",
          "BlinkMacSystemFont",
          "Apple SD Gothic Neo",
          "Malgun Gothic",
          "sans-serif",
        ],
        serif: ["Nanum Myeongjo", "Apple SD Gothic Neo", "serif"],
      },
      colors: {
        paper: "var(--paper)",
        "paper-deep": "var(--paper-deep)",
        surface: "var(--surface)",
        "surface-2": "var(--surface-2)",
        ink: "var(--ink)",
        muted: "var(--muted)",
        faint: "var(--faint)",
        line: "var(--line)",
        accent: {
          DEFAULT: "var(--accent)",
          deep: "var(--accent-deep)",
          soft: "var(--accent-soft)",
          ink: "var(--accent-ink)",
        },
        brass: "var(--brass)",
        "accent-text": "var(--accent-text)",
        danger: "var(--danger)",
        "danger-soft": "var(--danger-soft)",
      },
      boxShadow: {
        card: "0 1px 2px rgba(43, 33, 25, 0.05), 0 12px 28px -18px rgba(43, 33, 25, 0.35)",
        lift: "0 24px 48px -28px rgba(43, 33, 25, 0.55)",
        sheet: "0 -24px 64px -24px rgba(30, 20, 12, 0.45)",
      },
      borderRadius: {
        "4xl": "2rem",
      },
      maxWidth: {
        "6.5xl": "78rem",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "sheet-in": {
          "0%": { opacity: "0", transform: "translateY(24px) scale(0.99)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        "toast-in": {
          "0%": { opacity: "0", transform: "translate(-50%, 12px)" },
          "100%": { opacity: "1", transform: "translate(-50%, 0)" },
        },
        "pulse-soft": {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(47, 93, 70, 0.35)" },
          "50%": { boxShadow: "0 0 0 6px rgba(47, 93, 70, 0)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.45s cubic-bezier(0.22, 1, 0.36, 1) both",
        "fade-in": "fade-in 0.25s ease-out both",
        "sheet-in": "sheet-in 0.32s cubic-bezier(0.22, 1, 0.36, 1) both",
        "toast-in": "toast-in 0.3s cubic-bezier(0.22, 1, 0.36, 1) both",
        "pulse-soft": "pulse-soft 1.8s ease-out 2",
      },
    },
  },
  plugins: [],
};

export default config;
