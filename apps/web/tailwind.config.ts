import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "../../packages/ui/src/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        biomind: {
          50: "#effefb",
          100: "#c8fff4",
          200: "#91fee9",
          300: "#53f5dc",
          400: "#1fe0ca",
          500: "#07c4b1",
          600: "#029e92",
          700: "#067e76",
          800: "#0a635f",
          900: "#0d524f",
          950: "#003332",
        },
      },
    },
  },
  plugins: [],
};

export default config;
