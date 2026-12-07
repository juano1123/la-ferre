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
      colors: {
        white: "#ffffff",
        black: "#000000",
        paper: "#F4F4F1",
        ink: {
          50: "#F7F7F5",
          100: "#EDEDEA",
          200: "#DCDCD7",
          300: "#BFBFB8",
          400: "#8C8C85",
          500: "#5C5C56",
          600: "#3D3D38",
          700: "#262622",
          800: "#141412",
          900: "#0A0A09",
          950: "#050504"
        },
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
          50: "#F5F5F3",
          100: "#0A0A09",
          200: "#262622",
          300: "#000000"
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
          200: "#B42318",
          300: "#8F1D14"
        },
        success: {
          50: "#ECFDF5",
          100: "#10B981",
          200: "#047857",
          300: "#035E46"
        }
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"]
      },
      boxShadow: {
        panel:
          "0 1px 2px rgba(10, 10, 9, 0.05), 0 18px 40px -24px rgba(10, 10, 9, 0.35)",
        lift: "0 24px 60px -20px rgba(10, 10, 9, 0.45)"
      },
      keyframes: {
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" }
        },
        "fade-up": {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" }
        },
        "slide-in": {
          from: { opacity: "0", transform: "translateX(-12px)" },
          to: { opacity: "1", transform: "translateX(0)" }
        },
        shimmer: {
          "0%": { backgroundPosition: "-400px 0" },
          "100%": { backgroundPosition: "400px 0" }
        }
      },
      animation: {
        "fade-in": "fade-in 180ms ease-out both",
        "fade-up": "fade-up 220ms ease-out both",
        "slide-in": "slide-in 220ms ease-out both",
        shimmer: "shimmer 1.4s linear infinite"
      }
    }
  },
  variants: {
    extend: {}
  },
  plugins: [require("@tailwindcss/typography"), require("@tailwindcss/forms")]
};

export default config;
