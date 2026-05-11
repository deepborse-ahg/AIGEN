/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        base: "#0b1020",
        panel: "#121a30",
        stroke: "rgba(148, 163, 184, 0.24)",
        brand: {
          pink: "#0ea5e9",
          purple: "#2563eb",
          blue: "#22d3ee"
        }
      },
      fontFamily: {
        sans: ["Plus Jakarta Sans", "sans-serif"],
        display: ["Space Grotesk", "sans-serif"]
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(148,163,184,0.18), 0 24px 72px rgba(30, 64, 175, 0.28)",
        soft: "0 20px 64px rgba(2, 8, 23, 0.45)"
      },
      backgroundImage: {
        "hero-grid":
          "linear-gradient(rgba(148,163,184,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.12) 1px, transparent 1px)"
      }
    }
  },
  plugins: []
};
