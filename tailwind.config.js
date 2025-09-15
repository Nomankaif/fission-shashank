module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,html,mdx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        global: {
          background1: 'var(--global-bg-1)',
          background3: 'var(--global-bg-3)',
          background4: 'var(--global-bg-4)',
          background5: 'var(--global-bg-5)',
          background6: 'var(--global-bg-6)',
          background7: 'var(--global-bg-7)',
          background8: 'var(--global-bg-8)',
          background9: 'var(--global-bg-9)',
          background10: 'var(--global-bg-10)',
          text1: 'var(--global-text-1)',
          text2: 'var(--global-text-2)',
          text3: 'var(--global-text-3)',
          text4: 'var(--global-text-4)',
          text5: 'var(--global-text-5)',
          text6: 'var(--global-text-6)',
          text7: 'var(--global-text-7)',
          text8: 'var(--global-text-8)',
          text9: 'var(--global-text-9)',
          text10: 'var(--global-text-10)',
        },
      },
      fontFamily: {
        'dm-sans': ['DM Sans', 'sans-serif'],
        anton: ['Anton', 'sans-serif'],
        'francois-one': ['"Francois One"', 'sans-serif'],
      },
    },
  },
  plugins: [
    // 👇 Add delay utilities
    function ({ addUtilities }) {
      const delays = {
        '.delay-75': { 'animation-delay': '75ms' },
        '.delay-150': { 'animation-delay': '150ms' },
        '.delay-300': { 'animation-delay': '300ms' },
        '.delay-500': { 'animation-delay': '500ms' },
      };
      addUtilities(delays, ['responsive']);
    },
    // 👇 Add purge-safe width/height/gap utilities you’re using for dots
    function ({ addUtilities }) {
      const sizes = {
        '.w-2\\.5': { width: '0.625rem' },   // 2.5 * 0.25rem
        '.h-2\\.5': { height: '0.625rem' },
        '.w-3\\.5': { width: '0.875rem' },
        '.h-3\\.5': { height: '0.875rem' },
      };
      const gaps = {
        '.gap-1\\.5': { gap: '0.375rem' },
        '.gap-2\\.5': { gap: '0.625rem' },
      };
      addUtilities(sizes, ['responsive']);
      addUtilities(gaps, ['responsive']);
    },
  ],
  safelist: [
    // 👇 optional safety net if you’re dynamically composing class strings
    { pattern: /(w|h)-(2|2\.5|3|3\.5|4|5)/ },
    { pattern: /gap-(1|1\.5|2|2\.5|3|4)/ },
    { pattern: /delay-(75|150|300|500)/ },
  ],
};
