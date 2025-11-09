import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        dark: {
          bg: '#0E1217',
          'bg-end': '#101820',
          surface: 'rgba(255, 255, 255, 0.05)',
          text: '#EAF2F8',
          'text-secondary': '#A1AAB7',
        },
        light: {
          bg: '#F8FAFC',
          'bg-end': '#E8F0FF',
          text: '#121416',
          surface: 'rgba(255, 255, 255, 0.7)',
        },
        accent: {
          primary: '#00C6A7',
          secondary: '#1E90FF',
          glow: 'rgba(0, 255, 240, 0.25)',
          hover: 'rgba(0, 198, 167, 0.35)',
          violet: '#A855F7',
          pink: '#EC4899',
          cyan: '#22D3EE',
          teal: '#06B6D4',
          mint: '#34D399',
          lime: '#10B981',
          sky: '#3B82F6',
          blue: '#38BDF8',
          gold: '#F59E0B',
          amber: '#FBBF24',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Poppins', 'Inter', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-primary': 'linear-gradient(135deg, #00C6A7 0%, #1E90FF 100%)',
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-dark': 'linear-gradient(135deg, #0E1217 0%, #101820 100%)',
        'gradient-light': 'linear-gradient(135deg, #F8FAFC 0%, #E8F0F8 100%)',
      },
      boxShadow: {
        'glass': '0 8px 32px 0 rgba(0, 198, 167, 0.1)',
        'glass-lg': '0 12px 48px 0 rgba(0, 198, 167, 0.15)',
        'glow': '0 0 20px rgba(0, 198, 167, 0.3), 0 0 40px rgba(30, 144, 255, 0.2)',
        'glow-lg': '0 0 30px rgba(0, 198, 167, 0.4), 0 0 60px rgba(30, 144, 255, 0.3)',
        'orb': '0 0 60px rgba(0, 198, 167, 0.6), 0 0 120px rgba(30, 144, 255, 0.4)',
      },
      animation: {
        'breathe': 'breathe 4s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 3s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
        'drift': 'drift 20s linear infinite',
        'glow': 'glow 2s ease-in-out infinite',
        'shimmer': 'shimmer 2s linear infinite',
        'scan': 'scan 3s linear infinite',
      },
      keyframes: {
        breathe: {
          '0%, 100%': { transform: 'scale(0.98)', opacity: '0.9' },
          '50%': { transform: 'scale(1.03)', opacity: '1' },
        },
        pulseGlow: {
          '0%, 100%': { 
            boxShadow: '0 0 20px rgba(0, 198, 167, 0.3), 0 0 40px rgba(30, 144, 255, 0.2)',
          },
          '50%': { 
            boxShadow: '0 0 40px rgba(0, 198, 167, 0.6), 0 0 80px rgba(30, 144, 255, 0.4)',
          },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        drift: {
          '0%': { transform: 'translate(0, 0)' },
          '50%': { transform: 'translate(100px, 50px)' },
          '100%': { transform: 'translate(0, 0)' },
        },
        glow: {
          '0%, 100%': { opacity: '0.5' },
          '50%': { opacity: '1' },
        },
        shimmer: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
        scan: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(200%)' },
        },
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
};

export default config;
