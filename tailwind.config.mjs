/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,ts,tsx,md,mdx}'],
  theme: {
    // Redesign radius is 2px everywhere (was 4px). Sharp, technical corners.
    borderRadius: {
      none: '0',
      sm: '2px',
      DEFAULT: '2px',
      md: '2px',
      lg: '2px',
      xl: '2px',
      '2xl': '2px',
      '3xl': '2px',
      full: '2px',
    },
    extend: {
      // "Prototype" palette: charcoal canvas + alternating warm-paper bands + copper.
      colors: {
        night: '#101215', // darkest page background (hero, work, footer, sticky bar)
        ink: '#16181C', // dark surface (cards, aside) + primary text on light
        'ink-2': '#171A1E', // dark hover surface
        'ink-3': '#2C2F35', // dark button hover
        paper: '#F5F3EF', // light section surface + primary text on dark
        'paper-2': '#EFEBE2', // warm light band (testimonials)
        card: '#FFFFFF', // white cards / form fields
        copper: '#C6602B', // accent, primary CTA, links
        'copper-hi': '#E2853F', // accent hover
        // text on light
        body: '#55524B', // body copy on light
        'body-2': '#2A2A28', // stronger body (form values)
        muted: '#8C8578', // mono labels on light
        'muted-2': '#A9A49A', // fainter mono on light
        placeholder: '#9A968C',
        // text on dark
        dim: '#B0B5BC', // body copy on dark
        nav: '#B9BDC4', // nav links on dark
        'dim-2': '#7E848E', // muted mono on dark
        'dim-3': '#8A9098', // muted mono on dark (alt)
        'dim-4': '#9AA0A8', // eyebrow mono on dark
        // hairlines on light (dark hairlines use paper/opacity utilities)
        line: '#D8D4CB',
        'line-2': '#E2DED5',
        'line-3': '#C9C4B8',
        disabled: '#C3BDB2',
      },
      fontFamily: {
        sans: ['Archivo', 'system-ui', 'sans-serif'],
        display: ['Archivo', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      letterSpacing: {
        data: '0.14em', // mono data labels / eyebrows
        tight: '-0.03em', // display headings
        tighter: '-0.035em', // hero
      },
      maxWidth: {
        content: '1240px',
        prose: '54ch',
      },
      screens: {
        nav: '880px', // header nav collapses below this
      },
    },
  },
  plugins: [],
};
