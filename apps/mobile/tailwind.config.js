const { colors } = require("../../packages/shared/src/tokens.ts");

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        zinc: colors.zinc,
        emerald: colors.emerald,
        rose: colors.rose,
        amber: colors.amber,
        sky: colors.sky,
        indigo: colors.indigo,
      },
      fontFamily: {
        sans: ["Inter_400Regular", "sans-serif"],
        "sans-medium": ["Inter_500Medium", "sans-serif"],
        "sans-semibold": ["Inter_600SemiBold", "sans-serif"],
        "sans-bold": ["Inter_700Bold", "sans-serif"],
        "sans-extrabold": ["Inter_800ExtraBold", "sans-serif"],
        mono: ["JetBrainsMono_500Medium", "monospace"],
        "mono-bold": ["JetBrainsMono_700Bold", "monospace"],
      },
    },
  },
  plugins: [],
};
