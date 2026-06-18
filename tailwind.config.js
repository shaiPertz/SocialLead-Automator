/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"IBM Plex Sans Hebrew"', "system-ui", "sans-serif"],
        mono: ['"IBM Plex Mono"', "ui-monospace", "monospace"],
      },
      colors: {
        // Aurora palette (from ui-design handoff)
        base: "#09090f",
        ink: "#e8e8ee",
        indigo: { brand: "#6366f1" },
        purple: { brand: "#a855f7" },
      },
      backgroundImage: {
        "brand-gradient": "linear-gradient(120deg, #6366f1, #a855f7)",
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(6px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "slide-in-right": {
          "0%": { transform: "translateX(100%)" },
          "100%": { transform: "translateX(0)" },
        },
        "spin-slow": {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
        "spin-slow-reverse": {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(-360deg)" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.25s ease-out",
        "slide-in-right": "slide-in-right 0.28s cubic-bezier(0.22,1,0.36,1)",
        "spin-slow": "spin-slow 7s linear infinite",
        "spin-slow-reverse": "spin-slow-reverse 9s linear infinite",
      },
    },
  },
  plugins: [],
};
