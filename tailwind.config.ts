import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Cormorant Garamond"', "serif"],
        hand: ["Caveat", "cursive"],
        sans: ["Montserrat", "system-ui", "sans-serif"],
      },
      colors: {
        night: "#05030f",
        starlight: "#f5ecff",
        moon: "#c9bfff",
        rose: "#ff7eb6",
      },
    },
  },
  plugins: [],
} satisfies Config;
