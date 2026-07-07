/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './widget.html',
    './src/**/*.{js,jsx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Design system colors
        surface: {
          50:  'rgba(255,255,255,0.05)',
          100: 'rgba(255,255,255,0.08)',
          200: 'rgba(255,255,255,0.10)',
          300: 'rgba(255,255,255,0.14)',
          400: 'rgba(255,255,255,0.18)',
        },
        brand: {
          50:  '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
          800: '#3730a3',
          900: '#312e81',
        },
        // Status colors (for priority system)
        status: {
          safe:    '#22c55e',  // > 7 days
          warn:    '#eab308',  // 3-7 days
          danger:  '#f97316',  // < 24 hours
          urgent:  '#ef4444',  // < 12 hours
          expired: '#6b7280',
        },
        // Background layers
        bg: {
          base:   '#0a0a0f',
          raised: '#111118',
          float:  '#18181f',
          border: '#2a2a35',
        },
        text: {
          primary:   '#f1f5f9',
          secondary: '#94a3b8',
          muted:     '#4b5563',
          accent:    '#818cf8',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      fontSize: {
        '2xs': ['0.65rem', { lineHeight: '1rem' }],
      },
      backdropBlur: {
        xs: '2px',
        '4xl': '72px',
      },
      borderRadius: {
        '4xl': '2rem',
      },
      animation: {
        'blink':          'blink 1s ease-in-out infinite',
        'pulse-slow':     'pulse 3s ease-in-out infinite',
        'slide-in-right': 'slideInRight 0.3s ease-out',
        'slide-in-up':    'slideInUp 0.3s ease-out',
        'fade-in':        'fadeIn 0.2s ease-out',
        'scale-in':       'scaleIn 0.2s ease-out',
        'shimmer':        'shimmer 2s infinite',
        'float':          'float 6s ease-in-out infinite',
      },
      keyframes: {
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%':      { opacity: '0.1' },
        },
        slideInRight: {
          from: { transform: 'translateX(100%)', opacity: '0' },
          to:   { transform: 'translateX(0)',    opacity: '1' },
        },
        slideInUp: {
          from: { transform: 'translateY(20px)', opacity: '0' },
          to:   { transform: 'translateY(0)',    opacity: '1' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to:   { opacity: '1' },
        },
        scaleIn: {
          from: { transform: 'scale(0.95)', opacity: '0' },
          to:   { transform: 'scale(1)',    opacity: '1' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-1000px 0' },
          '100%': { backgroundPosition: '1000px 0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-8px)' },
        },
      },
      boxShadow: {
        'glass':    '0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.08)',
        'glass-sm': '0 4px 16px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.06)',
        'glass-lg': '0 24px 64px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.1)',
        'glow':     '0 0 20px rgba(99,102,241,0.4)',
        'glow-sm':  '0 0 10px rgba(99,102,241,0.3)',
        'status-safe':   '0 0 12px rgba(34,197,94,0.3)',
        'status-warn':   '0 0 12px rgba(234,179,8,0.3)',
        'status-danger': '0 0 12px rgba(249,115,22,0.3)',
        'status-urgent': '0 0 12px rgba(239,68,68,0.4)',
      },
      transitionTimingFunction: {
        'spring': 'cubic-bezier(0.175, 0.885, 0.32, 1.275)',
        'smooth': 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
    },
  },
  plugins: [],
}
