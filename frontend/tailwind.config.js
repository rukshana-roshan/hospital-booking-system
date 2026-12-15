/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    container: { center: true, padding: { DEFAULT: '1.25rem', md: '2rem' }, screens: { '2xl': '1280px' } },
    extend: {
      colors: {
        royal: { DEFAULT: '#1645D7', 600: '#1645D7', 700: '#1238B0', 50: '#EEF3FF' },
        navy: { DEFAULT: '#0B1D45', 800: '#12285C', 900: '#0B1D45' },
        sky: { DEFAULT: '#3975ED' },
        mist: '#EAF2FF',
        canvas: '#F7F9FC',
        ink: '#111827',
        slate: { DEFAULT: '#64748B' },
        success: '#16A34A',
        emergency: { DEFAULT: '#DC2626', 700: '#B91C1C', 50: '#FEF2F2' },
      },
      fontFamily: {
        display: ['"Manrope Variable"', 'Manrope', 'system-ui', 'sans-serif'],
        sans: ['"Inter Variable"', 'Inter', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        // Base 17px for comfortable reading by older visitors.
        base: ['1.0625rem', { lineHeight: '1.7' }],
      },
      borderRadius: { xl: '0.875rem', '2xl': '1.25rem' },
      boxShadow: {
        card: '0 1px 2px rgba(11,29,69,0.04), 0 8px 24px -12px rgba(11,29,69,0.12)',
        lift: '0 2px 4px rgba(11,29,69,0.04), 0 24px 48px -20px rgba(11,29,69,0.25)',
      },
    },
  },
  plugins: [],
}
