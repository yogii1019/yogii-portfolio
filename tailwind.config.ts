import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "#05070d",
        ink: "#e9eef8",
        muted: "#94a0b8",
        cyan: "#5ee7ff",
        violet: "#8f7dff",
        "nx-a": "#a58bff",
        "nx-b": "#4f8bff",
      },
      fontFamily: {
        display: ["var(--font-display)", '"Arial Black"', "system-ui", "sans-serif"],
        body: ["var(--font-body)", "system-ui", '"Segoe UI"', "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "Menlo", "Consolas", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
