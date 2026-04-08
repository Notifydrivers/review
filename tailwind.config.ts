import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        primary: "#4948d1", "primary-dark": "#322ebc", tertiary: "#923492",
        "on-background": "#061d32", "on-surface": "#061d32", "on-surface-variant": "#464554",
        surface: "#f8f9ff", "surface-container": "#e5efff", "surface-container-low": "#eef4ff",
        "surface-container-lowest": "#ffffff", "surface-container-high": "#dbe9ff",
        outline: "#777586", "outline-variant": "#c7c4d7",
        emergency: "#dc2626", urgent: "#f59e0b", safe: "#22c55e",
      },
      fontFamily: { headline: ["Inter"], body: ["Inter"], label: ["Manrope"] },
    },
  },
  plugins: [require("@tailwindcss/forms")],
};
export default config;
