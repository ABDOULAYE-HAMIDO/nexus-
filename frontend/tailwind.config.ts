import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  darkMode: ['attribute', '[data-theme="dark"]'],
  theme: {
    screens: {
      'xs': '375px',
      'sm': '640px',
      'tp': '768px',
      'md': '768px',
      'tl': '1024px',
      'lg': '1024px',
      'dm': '1280px',
      'xl': '1280px',
      'dl': '1536px',
      '2xl': '1536px',
    },
    extend: {
      colors: {
        'primary-dark': '#1A1A2E',
        'secondary-dark': '#16213E',
        'accent-red': '#E94560',
        'accent-blue': '#0F3460',
        'gold': '#F5A623',
        'text-primary': '#F0F4FF',
        'text-secondary': '#A0AEC0',
        'success': '#38A169',
        'warning': '#D69E2E',
        'error': '#E53E3E',
        'light-bg': '#F7F9FC',
        'light-card': '#FFFFFF',
      },
      borderRadius: {
        sm: '4px',
        md: '8px',
        lg: '12px',
        xl: '24px',
        full: '9999px',
      },
      boxShadow: {
        'light': '0 2px 8px rgba(0,0,0,0.08)',
        'dark': '0 4px 16px rgba(0,0,0,0.32)',
        'card': '0 2px 12px rgba(0,0,0,0.12)',
        'elevated': '0 8px 32px rgba(0,0,0,0.24)',
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        body: ['Inter', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Fira Code"', 'monospace'],
        quote: ['Lora', 'Georgia', 'serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'scale-in': 'scaleIn 0.2s ease-out',
        'float-up': 'floatUp 2s ease-out forwards',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp: { '0%': { transform: 'translateY(10px)', opacity: '0' }, '100%': { transform: 'translateY(0)', opacity: '1' } },
        scaleIn: { '0%': { transform: 'scale(0.95)', opacity: '0' }, '100%': { transform: 'scale(1)', opacity: '1' } },
        floatUp: { '0%': { transform: 'translateY(0) scale(0.5)', opacity: '1' }, '100%': { transform: 'translateY(-120px) scale(1.2)', opacity: '0' } },
      },
    },
  },
  plugins: [],
}

export default config
