import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#101828",
        slate: "#475467",
        line: "#d9e2f2",
        surface: "#ffffff",
        canvas: "#f5f7fb",
        primary: "#4f46e5",
        accent: "#0f8bff",
        success: "#17b26a",
        warning: "#f79009",
        danger: "#f04438"
      },
      boxShadow: {
        panel: "0 20px 60px rgba(18, 38, 63, 0.08)"
      },
      borderRadius: {
        "2xl": "1.5rem"
      }
    }
  },
  plugins: []
};

export default config;
