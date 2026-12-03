import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Dark theme: the slate scale is flipped, so light greys become dark and
        // dark text becomes light. Panels that use bg-white are set in globals.css.
        slate: {
          50: '#0f172a',
          100: '#273449',
          200: '#334155',
          300: '#475569',
          400: '#64748b',
          500: '#94a3b8',
          600: '#b4c0d0',
          700: '#cbd5e1',
          800: '#e2e8f0',
          900: '#f1f5f9',
          950: '#f8fafc',
        },
        columbia: {
          50: '#f0f7ff',
          100: '#e0efff',
          200: '#b9dfff',
          300: '#7cc4ff',
          400: '#36a5ff',
          500: '#0c87f2',
          600: '#006fcf',
          700: '#0058a7',
          800: '#004a8a',
          900: '#003d72',
        },
      },
    },
  },
  plugins: [],
};

export default config;
