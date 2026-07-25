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
      // Light "paper" palette. Usage constraints (enforce in review):
      //  - copper only on light surfaces; copper-lt only on ink surfaces.
      //  - text on a copper fill is `paper`; text on copper-lt is `ink`.
      //  - one copper primary button per viewport; other buttons are `rule`-
      //    bordered with `ink` text. No gradients, no box shadows.
      colors: {
        paper: '#F7F5F0', // default section surface
        'paper-2': '#EDEAE3', // alternating section surface
        ink: '#16181C', // dark bands, footer, mobile bar, headings
        'ink-soft': '#57544D', // body copy, captions
        copper: '#A3532A', // primary CTA, links, mono eyebrows — light surfaces only (AA-tuned)
        'copper-lt': '#C97B45', // buttons and links on ink surfaces only
        rule: '#D8D4CA', // hairline borders on light surfaces
        'rule-ink': '#2E3238', // hairline borders inside ink bands
        earth: '#2F7D4F', // verified / licensed / form success only
        field: '#FFFFFF', // form input backgrounds only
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
