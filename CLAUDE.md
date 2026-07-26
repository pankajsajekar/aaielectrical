# AAI Electrical Contractor — project rules

Marketing website for a one-person electrical contracting business in Pune, India.
Owner: Vijay Patil. BE Electrical + PG Diploma in IoT (CDAC).

Read `docs/design-system.md` before writing any UI.
Read `docs/pages.md` before building any page.
All copy comes from `docs/content.md`.

## Non-negotiable rules

1. **No hex values in components.** Every colour comes from the Tailwind config
   token names defined in `tailwind.config.mjs` (the "paper/charcoal/copper"
   redesign palette). If a colour you need isn't a token, stop and ask — don't
   invent one. (The one decorative exception is the faint blueprint-grid rgba in
   `GridBg.astro`.)
2. **Astro components by default.** The contact form (`ContactForm.tsx`) is the
   only React island. Nothing else. (The portfolio is now a static gallery.)
3. **All copy lives in `src/content/`** as markdown or JSON. Never hardcode
   user-facing text inside a `.astro` or `.jsx` file.
4. **All portfolio images are driven by `src/content/portfolio.json`.** Never
   hardcode an image path in markup.
5. **Border radius is 2px, everywhere.** No exceptions. Near-sharp corners are
   the design. Pills, fully-rounded buttons, and `rounded-xl` are wrong here.
6. **Borders are hairlines** — `1px solid` using the `line` token. Sections are
   separated by borders, not by whitespace gaps.
7. **Mobile first.** Over 85% of traffic will be Android phones on mobile data.
   Build the mobile layout first, then widen.
8. **No new dependencies without asking.** The stack is fixed (see below).

## Placeholder state — read this before "fixing" anything

The client has not supplied photos, his logo, or his certificates yet.

- Images in `public/images/` are temporary Unsplash stock, deliberately named
  with their **final** filenames (`wiring-01.jpg`, `db-panel-01.jpg`, etc.).
  **Do not rename them, do not "correct" the paths, do not swap them for
  placeholder services.** They will be overwritten with real photos later.
- Copy marked `<!-- TODO -->` in `docs/content.md` is invented placeholder text.
  Use it as-is. Don't flag it, don't improve it, don't replace it with lorem
  ipsum.
- There is no logo. The wordmark is set in type. Do not generate a logo.

## Stack

- Astro (static output) + Tailwind CSS
- React only for the two islands named above
- Deployed to Cloudflare Pages
- Contact form: Cloudflare Pages Function → Resend API
- Spam protection: Cloudflare Turnstile
- Analytics: Cloudflare Web Analytics

Explicitly **out of scope for v1**: file uploads, WhatsApp Business API,
any CMS, any database, any authentication, any serverless anything beyond the
single form-handler function.

## Working style

- One page per task. Commit between pages.
- Build shared layout and primitives (`Section`, `SectionHeading`, `Button`,
  `SpecList`) before building any page. Every page composes from these.
- After each page, check it at 375px, 768px, and 1440px.
- Run a Lighthouse pass before declaring anything done. Mobile performance
  target is 95+.
- Respect `prefers-reduced-motion` in every animation you write.

## Accessibility floor

Visible keyboard focus rings on every interactive element. Real alt text on
every portfolio image (from `portfolio.json`, not the filename). Colour is never
the only signal for state. Minimum body text size 15px on mobile.
