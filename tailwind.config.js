/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        ivory: "#FBF8EF",
        champagne: "#FCE8F1",
        forest: {
          DEFAULT: "#4CAF50",
          light: "#EAF8DD",
          dark: "#168B20",
          deep: "#176B2B",
        },
        gold: {
          DEFAULT: "#D4A017",
          light: "#E9C158",
          dark: "#A87A0E",
        },
        rose: {
          DEFAULT: "#EC168C",
          light: "#FFF4F9",
          soft: "#FCE8F1",
          dark: "#B8106F",
        },
        terracotta: {
          DEFAULT: "#EC168C",
          light: "#FFF4F9",
        },
        ink: "#202020",
        muted: "#666666",
        border: "#E9E5DB",
      },
      fontFamily: {
        display: ["var(--font-display)", "serif"],
        body: ["var(--font-body)", "sans-serif"],
      },
      backgroundImage: {
        "leaf-corner": "radial-gradient(circle at top left, rgba(76,175,80,0.06), transparent 60%)",
      },
      boxShadow: {
        soft: "0 8px 30px rgba(76,175,80,0.08)",
        card: "0 4px 20px rgba(42,38,32,0.06)",
      },
      borderRadius: {
        xl2: "1.25rem",
      },
    },
  },
  plugins: [],
};