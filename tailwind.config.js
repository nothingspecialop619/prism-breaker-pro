/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        vault: '#050712',
        slab: '#0D1326',
        edge: '#1F2E54',
        cyanfx: '#22D3EE',
        prism: '#F472B6',
        amberfx: '#FBBF24',
        emeraldfx: '#34D399',
        violetfx: '#A78BFA',
      },
      fontFamily: {
        display: ['"Orbitron"', '"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
