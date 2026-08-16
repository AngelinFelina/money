/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: '#12172A',
          surface: '#1A2035',
          elevated: '#222942',
          border: '#2E3654',
          subtle: '#161B30'
        },
        gold: {
          DEFAULT: '#C9A227',
          hover: '#E4C766',
          muted: '#8A7120',
          light: 'rgba(201, 162, 39, 0.12)'
        },
        positive: {
          DEFAULT: '#3FA796',
          hover: '#52C2B0',
          light: 'rgba(63, 167, 150, 0.15)'
        },
        marketplace: {
          DEFAULT: '#8B78C9',
          hover: '#A493DF',
          light: 'rgba(139, 120, 201, 0.15)'
        },
        risk: {
          DEFAULT: '#B23A48',
          hover: '#CD4C5B',
          light: 'rgba(178, 58, 72, 0.15)'
        },
        slateText: {
          primary: '#EDEAE0',
          secondary: '#9EA3C4',
          muted: '#636985'
        }
      },
      fontFamily: {
        serif: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      borderWidth: {
        hairline: '1px',
      }
    },
  },
  plugins: [],
}
