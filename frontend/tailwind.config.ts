import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        base: "#0f0f0f",
        surface: "#1a1a1a",
        raised: "#242424",
        inset: "#141414",
        "border-default": "#2a2a2a",
        "border-hover": "#3a3a3a",
        "border-active": "#444444",
        "accent-green": "#00ff88",
        "accent-amber": "#ffaa00",
        "accent-red": "#ff4444",
        "accent-blue": "#4488ff",
        "text-primary": "#e8e8e8",
        "text-secondary": "#888888",
        "text-muted": "#444444",
      },
      fontFamily: {
        mono: ["'Geist Mono'", "'JetBrains Mono'", "monospace"],
        sans: ["'Inter'", "'Geist'", "sans-serif"],
      },
      keyframes: {
        pulse_border: {
          "0%, 100%": { borderColor: "#ffaa00" },
          "50%": { borderColor: "transparent" },
        },
      },
      animation: {
        "pulse-border": "pulse_border 2s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
