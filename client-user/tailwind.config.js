/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        base: "rgb(var(--color-base) / <alpha-value>)",
        panel: "rgb(var(--color-panel) / <alpha-value>)",
        surface: "rgb(var(--color-surface) / <alpha-value>)",
        stroke: "var(--color-stroke)",
        brand: {
          indigo: "rgb(var(--color-brand-indigo) / <alpha-value>)",
          purple: "rgb(var(--color-brand-purple) / <alpha-value>)",
          cyan: "rgb(var(--color-brand-cyan) / <alpha-value>)"
        },
        accent: {
          teal: "rgb(var(--color-accent-teal) / <alpha-value>)",
          sky: "rgb(var(--color-accent-sky) / <alpha-value>)",
          lavender: "rgb(var(--color-accent-lavender) / <alpha-value>)"
        },
        text: {
          main: "rgb(var(--color-text-main) / <alpha-value>)",
          muted: "rgb(var(--color-text-muted) / <alpha-value>)",
          subtle: "rgb(var(--color-text-subtle) / <alpha-value>)"
        },
        status: {
          success: "#10B981",
          error: "#EF4444"
        }
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
        display: ["Space Grotesk", "sans-serif"]
      },
      boxShadow: {
        glow: "var(--shadow-glow)",
        soft: "var(--shadow-soft)",
        premium: "var(--shadow-premium)"
      },
      backgroundImage: {
        "hero-grid": "var(--bg-hero-grid)"
      },
      animation: {
        "spin-slow": "spin 8s linear infinite",
        "pulse-slow": "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      }
    }
  },
  plugins: []
};
