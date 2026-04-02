import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        "electric-blue": "#0055FF",
        "electric-blue-hover": "#0044EE",
        "electric-blue-light": "#EEF3FF",
      },
      fontFamily: {
        khand: ["Khand", "sans-serif"],
        switzer: ["Switzer", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
