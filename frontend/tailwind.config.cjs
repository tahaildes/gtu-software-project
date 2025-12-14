/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // Design system colors
        primary: "#469088",
        accent: "#558f9e",
        "light-green": "#b2c89d",
        "light-beige": "#e0e1c6",
        "background-light": "#f9f9f9",
        "background-dark": "#101922",

        // Light theme
        bg: "#f9f9f9",
        surface: "#ffffff", // artık input arka planı bembeyaz
        border: "#636a74ff", // input kenarı koyu, siyaha yakın
        "primary-contrast": "#f9f9f9",
        muted: "#6b7280", // yardımcı text griye çekildi
        text: "#0f172a",

        // Dark theme
        "bg-dark": "#0b1220",
        "surface-dark": "#09202a",
        "border-dark": "#565a5eff", // dark modda da koyu
        "primary-dark": "#558f9e",
        "accent-dark": "#469088",
        "text-dark": "#f8fafc",
        "muted-dark": "#9ca3af",
      },
      fontFamily: {
        display: ["Public Sans"],
      },
      borderRadius: {
        DEFAULT: "0.25rem",
        lg: "0.5rem",
        xl: "0.75rem",
        full: "9999px",
      },
    },
  },
  plugins: [],
};
