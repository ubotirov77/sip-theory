import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Anton"', "Impact", "sans-serif"],
        sans: ['"Inter Variable"', "system-ui", "sans-serif"],
        serif: ['"Fraunces Variable"', "Georgia", "serif"],
      },
      colors: {
        ink: "#14110f",
        paper: "#f7f3ec",
        brand: "#2f6b3a",
      },
    },
  },
  plugins: [],
};
export default config;
