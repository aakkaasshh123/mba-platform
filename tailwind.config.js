/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#14213D",
          light: "#1F3A5F",
          soft: "#2C4A73",
        },
        paper: {
          DEFAULT: "#F7F5EF",
          dark: "#EDE9DD",
        },
        gold: {
          DEFAULT: "#C89B3C",
          light: "#E0BE6B",
          dark: "#9C7826",
        },
        maroon: {
          DEFAULT: "#7A2E2E",
          light: "#9C4141",
        },
      },
      fontFamily: {
        display: ["'Source Serif 4'", "Georgia", "serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["'IBM Plex Mono'", "monospace"],
      },
      backgroundImage: {
        "grid-paper":
          "linear-gradient(rgba(20,33,61,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(20,33,61,0.04) 1px, transparent 1px)",
      },
      backgroundSize: {
        "grid-sm": "24px 24px",
      },
    },
  },
  plugins: [],
};
