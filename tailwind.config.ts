/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          blue: '#2563EB',
          'dark-blue': '#0F1D40',
          cobalt: '#1D4ED8',
          sky: '#EFF6FF',
        },
        accent: {
          orange: '#F97316',
          'orange-deep': '#EA580C',
          'orange-soft': '#FFF7ED',
          amber: '#FB923C',
        },
        neutral: {
          background: '#F6F8FC',
          surface: '#FFFFFF',
          'main-text': '#0F172A',
          'secondary-text': '#64748B',
          border: '#E2E8F0',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        soft: '0 10px 30px -12px rgba(15, 29, 64, 0.08)',
        card: '0 1px 2px rgba(15, 29, 64, 0.04), 0 12px 32px -16px rgba(15, 29, 64, 0.1)',
        solar: '0 12px 28px -8px rgba(249, 115, 22, 0.42)',
        cobalt: '0 12px 28px -8px rgba(37, 99, 235, 0.35)',
      },
      animation: {
        'subtle-float': 'subtle-float 4s ease-in-out infinite',
        'scan-sweep': 'scan-sweep 2.4s ease-in-out infinite',
        'pulse-soft': 'pulse-soft 2.2s ease-in-out infinite',
      },
      keyframes: {
        'subtle-float': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        'scan-sweep': {
          '0%, 100%': { transform: 'translateY(-54px)', opacity: '0.65' },
          '50%': { transform: 'translateY(54px)', opacity: '1' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.65', transform: 'scale(1.15)' },
        },
      },
    },
  },
  plugins: [],
}
