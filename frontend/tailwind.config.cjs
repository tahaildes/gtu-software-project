/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // Light theme
        bg: "#f9f9f9",
        surface: "#ffffff", // artık input arka planı bembeyaz
        border: "#636a74ff", // input kenarı koyu, siyaha yakın
        primary: "#469088",
        "primary-contrast": "#f9f9f9",
        accent: "#558f9e",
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
    },
  },
  plugins: [],
};
