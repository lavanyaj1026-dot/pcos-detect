/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          900: '#0A0A0C',
          800: '#121216',
          700: '#1A1A22',
          600: '#262633',
        },
        pink: {
          hot: '#FF2E92',
          magenta: '#E6007A',
          glow: 'rgba(255, 46, 146, 0.4)',
        },
        metallic: {
          light: '#E8E8E8',
          mid: '#C0C0C0',
          dark: '#7A7A8C',
          border: 'rgba(192, 192, 192, 0.25)',
        }
      },
      fontFamily: {
        sans: ['Space Grotesk', 'Inter', 'sans-serif'],
        heading: ['Space Grotesk', 'sans-serif'],
      },
      boxShadow: {
        'pink-glow': '0 0 25px rgba(255, 46, 146, 0.35)',
        'pink-glow-lg': '0 0 45px rgba(255, 46, 146, 0.5)',
        'metallic-glow': '0 4px 30px rgba(0, 0, 0, 0.5)',
      },
      backgroundImage: {
        'metallic-gradient': 'linear-gradient(135deg, #C0C0C0 0%, #E8E8E8 50%, #9A9A9A 100%)',
        'pink-metallic-gradient': 'linear-gradient(135deg, #FF2E92 0%, #E6007A 50%, #C0C0C0 100%)',
        'glass-card': 'linear-gradient(135deg, rgba(255, 255, 255, 0.04) 0%, rgba(255, 46, 146, 0.02) 100%)',
      },
      animation: {
        'pulse-glow': 'pulseGlow 3s infinite ease-in-out',
        'float-slow': 'float 6s infinite ease-in-out',
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 15px rgba(255, 46, 146, 0.3)' },
          '50%': { boxShadow: '0 0 35px rgba(255, 46, 146, 0.6)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        }
      }
    },
  },
  plugins: [],
}
