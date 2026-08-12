import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "#F4F7F5",
        surface: "#FFFFFF",
        ink: "#1C2521",
        muted: "#58635E",
        line: "#DCE3DE",
        brand: "#0F766E",
        "brand-dark": "#115E59",
        "brand-soft": "#E7F5F1",
        accent: "#C2410C",
        success: "#15803D",
        warning: "#B45309",
        danger: "#B91C1C",
      },
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          "Noto Sans TC",
          "PingFang TC",
          "Microsoft JhengHei",
          "ui-sans-serif",
          "system-ui",
          "sans-serif",
        ],
      },
      boxShadow: {
        soft: "0 1px 2px rgba(20, 42, 33, 0.05), 0 8px 20px rgba(20, 42, 33, 0.04)",
      },
    },
  },
  plugins: [],
};

export default config;
