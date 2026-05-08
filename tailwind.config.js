/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'bg-primary': '#0f172a',
        'bg-secondary': '#1a1a2e',
        'royal-blue': '#1e40af',
        'nequi': '#6366f1',
        'bancolombia': '#3b82f6',
        'nu': '#ec4899',
        'cash': '#f59e0b',
      },
    },
  },
  plugins: [],
}
