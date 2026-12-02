/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        ink: "#172033",
        muted: "#778198",
        brand: "#5268e8",
      },
      boxShadow: {
        card: "0 16px 45px rgba(34, 48, 80, 0.07)",
      },
    },
  },
  plugins: [],
};
