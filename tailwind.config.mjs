/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,ts,tsx,md,mdx}'],
  // No dark mode toggle — the site is dark by design, single theme.
  theme: {
    // Border radius is 4px EVERYWHERE (CLAUDE.md rule 5). We override the whole
    // scale so any stray `rounded-xl` / `rounded-full` still resolves to 4px and
    // can never produce a pill or a large radius.
    borderRadius: {
      none: '0',
      sm: '4px',
      DEFAULT: '4px',
      md: '4px',
      lg: '4px',
      xl: '4px',
      '2xl': '4px',
      '3xl': '4px',
      full: '4px',
    },
    extend: {
      // Palette derived from IS 732 wiring conventions. Each colour keeps its
      // real electrical meaning — do not add colours here without design sign-off.
      colors: {
        base: '#0A0A0B', // page background
        raised: '#141416', // cards, form fields, table rows
        line: '#26262A', // all hairline borders and dividers
        ink: '#F5F5F0', // headings, primary text
        'ink-dim': '#8A8A85', // body copy, captions, labels
        live: '#FFB800', // phase/live conductor — primary CTA, active, links
        'live-dim': '#3D2C00', // accent backgrounds, badge fills
        'live-ink': '#412402', // text on `live` fills (design system, explicit)
        earth: '#4CAF50', // earth conductor — success / certified markers
        'neutral-wire': '#5A5A60', // neutral conductor — disabled / inactive
      },
      fontFamily: {
        display: ['Sora', 'system-ui', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      letterSpacing: {
        data: '0.12em', // mono data labels
        display: '-0.02em', // tight tracking on large display type
      },
      maxWidth: {
        content: '1200px',
        prose: '65ch',
      },
      spacing: {
        'section-y': '56px', // mobile section padding
        'section-y-lg': '96px', // desktop section padding
      },
      borderWidth: {
        hairline: '1px',
      },
    },
  },
  plugins: [],
};
