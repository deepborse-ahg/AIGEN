/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        base: "#050816",
        panel: "#0B1120",
        surface: "#111827",
        stroke: "rgba(148, 163, 184, 0.15)",
        brand: {
          indigo: "#6366F1",
          purple: "#8B5CF6",
          cyan: "#06B6D4"
        },
        accent: {
          teal: "#00F5D4",
          sky: "#38BDF8",
          lavender: "#A78BFA"
        },
        text: {
          main: "#FFFFFF",
          muted: "#CBD5E1",
          subtle: "#94A3B8"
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
        glow: "0 0 0 1px rgba(99, 102, 241, 0.15), 0 24px 72px rgba(99, 102, 241, 0.25)",
        soft: "0 20px 64px rgba(5, 8, 22, 0.5)",
        premium: "0 10px 40px -10px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.05)"
      },
      backgroundImage: {
        "hero-grid":
          "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)"
      },
      animation: {
        "spin-slow": "spin 8s linear infinite",
        "pulse-slow": "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      }
    }
  },
  plugins: []
};
