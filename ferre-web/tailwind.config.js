/** @type {import('tailwindcss').Config} */
const config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  darkMode: "class",
  theme: {
    extend: {
      neutral: {
        25: "#FFFFFF",
        50: "#F8FAFC",
        100: "#EEF2F6",
        200: "#E3E8EF",
        300: "#CDD5DF",
        400: "#9AA4B2",
        500: "#697586",
        600: "#4B5565",
        700: "#364152",
        800: "#202939",
        900: "#121926"
      }
    },
    colors: {
      transparent: "transparent",
      current: "currentColor",
      white: "#ffffff",
      neutral: {
        25: "#FFFFFF",
        50: "#F8FAFC",
        100: "#EEF2F6",
        200: "#E3E8EF",
        300: "#CDD5DF",
        400: "#9AA4B2",
        500: "#697586",
        600: "#4B5565",
        700: "#364152",
        800: "#202939",
        900: "#121926"
      },
      primary: {
        50: "#EFF4FF",
        100: "#004EEB",
        200: "#0042C7",
        300: "#00359E"
      },
      info: {
        50: "#EFF4FF",
        100: "#004EEB",
        200: "#00359E"
      },
      warning: {
        50: "#FFFBEB",
        100: "#F59E0B",
        200: "#D97706"
      },
      error: {
        50: "#FEF2F2",
        100: "#EF4444",
        200: "#DC2626",
        300: "#C62020"
      },
      success: {
        50: "#ECFDF5",
        100: "#10B981",
        200: "#059669",
        300: "#04855D"
      }
    }
  },
  variants: {
    extend: {}
  },
  plugins: [require("@tailwindcss/typography"), require("@tailwindcss/forms"), "prettier-plugin-tailwindcss"]
};

export default config;
