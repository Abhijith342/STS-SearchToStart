/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bgPrimary: "#0D0D1A",
        bgSurface: "#13132A",
        bgCard: "#1A1A35",
        accentPurple: "#6C5CE7",
        accentTeal: "#00B894",
        accentAmber: "#FDCB6E",
        accentBlue: "#0984E3",
        accentRed: "#D63031",
        textPrimary: "#E0E0E0",
        textSecondary: "#A0A0B8",
        textMuted: "#606080",
        borderColor: "#2A2A4A",
      },
      fontFamily: {
        heading: ['Sora', 'sans-serif'],
        body: ['"DM Sans"', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
