/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/modules/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: { 950: '#0A0A0A', 900: '#141413' },
        paper: { 50: '#F2F0EB', 100: '#E8E6E0' },
        concrete: { 700: '#3D3D3A', 500: '#6A6A66', 400: '#8C8C87', 200: '#D6D5D0' },
        olive: { 600: '#5E6B3C', 700: '#4A5630', 100: '#E6E9DD' },
        danger: { 600: '#B83A2D', 100: '#F6E4E2' },
        success: { 600: '#3F6A4A', 100: '#E3ECE5' },
        warn: { 600: '#A06A1A' }
      },
      fontFamily: {
        display: ['var(--font-display)', 'Impact', 'Arial Black', 'sans-serif'],
        body: ['var(--font-body)', 'Arial', 'Helvetica', 'sans-serif'],
        mono: ['var(--font-mono)', 'Courier New', 'monospace']
      },
      boxShadow: {
        hard: '4px 4px 0 0 #0A0A0A'
      },
      borderRadius: {
        none: '0px',
        sm: '2px'
      },
      maxWidth: {
        store: '1280px',
        admin: '1440px'
      }
    }
  },
  plugins: []
};
