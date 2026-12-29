import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/context/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        obsidian: "#0B0B0B",
        charcoal: "#1C1B19",
        bone: "#F7F5F0",
        canvas: "#FAF9F6",
        stone: "#E8E4DC",
        taupe: "#B8AEA2",
        espresso: "#382C25",
        sand: "#D4C8B8",
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
      },
      letterSpacing: {
        editorial: "0.18em",
        wide2: "0.24em",
      },
    },
  },
  plugins: [],
};

export default config;
