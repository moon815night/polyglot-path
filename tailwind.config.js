/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        ink: {
          900: "#0B0B12",
          800: "#101019",
          700: "#15151F",
          600: "#1B1B26",
          500: "#22222F",
          400: "#2A2A38",
          300: "#3A3A4D",
        },
        cream: {
          50: "#FBF7EE",
          100: "#F5F1E8",
          200: "#E8E2D2",
        },
        mute: {
          400: "#9A9AA8",
          500: "#7A7A88",
          600: "#5A5A68",
        },
        en: "#FF6B4A",
        ja: "#E94B6A",
        ko: "#7C5CFF",
        gold: "#F5C66A",
      },
      fontFamily: {
        display: ['"Fraunces"', '"Cormorant Garamond"', "Georgia", "serif"],
        sans: ['"Manrope"', "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "SFMono-Regular", "monospace"],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      boxShadow: {
        glow: "0 0 40px -8px rgba(255, 107, 74, 0.45)",
        'glow-ko': "0 0 40px -8px rgba(124, 92, 255, 0.45)",
        'glow-ja': "0 0 40px -8px rgba(233, 75, 106, 0.45)",
        soft: "0 12px 40px -16px rgba(0, 0, 0, 0.6)",
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        pulseRing: {
          '0%': { transform: 'scale(0.95)', opacity: '0.7' },
          '70%': { transform: 'scale(1.6)', opacity: '0' },
          '100%': { transform: 'scale(1.6)', opacity: '0' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        pulseRing: 'pulseRing 1.8s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        shimmer: 'shimmer 3s linear infinite',
      },
    },
  },
  plugins: [],
};
