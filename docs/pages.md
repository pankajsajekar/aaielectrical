# Page specifications

Build order: shared layout and primitives → home → about → electrical services →
smart automation → portfolio → contact → form function → SEO → deploy.

## Shared

### Layout
- **Header:** sticky, `base` background, 1px bottom `line` border. Left: wordmark
  set in type — `AAI` in Sora 600 beside `ELECTRICAL` in mono, uppercase,
  letter-spaced. Right: nav links, then one `live` CTA button, "Get a quote".
  Mobile: hamburger opening a full-screen `base` overlay panel.
- **Footer:** four columns desktop, stacked mobile. Contact details, service
  links, service areas, licence number in mono. Copyright line.
- **Mobile sticky bar:** fixed to the bottom below 768px, two equal halves split
  by a vertical `line`. Left "Call now" in `live`, right "WhatsApp" in `ink`.
  This is the highest-converting element on the site — build it early and never
  let it overlap page content (add bottom padding to `main`).

### Primitives to build before any page
`Section` (handles padding and the bottom border), `SectionHeading` (mono
eyebrow + h2 + animated underline), `Button` (primary / secondary variants),
`SpecList` (the signature block), `StatBlock` (mono number + mono label).

## Home

Six sections, in this order. Nothing else — resist adding a "why choose us"
icon grid.

1. **Hero.** Mono eyebrow `LICENSED CONTRACTOR · PUNE`, h1, one paragraph, two
   buttons (primary "Get a free quote", secondary "View our work"), then a
   4-item stat row separated from the copy by a `line` border. Circuit-trace
   texture at 3%. No entrance animation.
2. **Service split.** Two columns, divided by a vertical `line`, no cards. Each
   side: mono index (`01 / CONTRACTING`, `02 / AUTOMATION`), h3, a four-item
   spec-style list, and a `live` text link. These are two genuinely different
   businesses, so the split is structural, not decorative.
3. **Portfolio strip.** Filter pills (All / Wiring / Automation), then eight
   images in a 4×2 grid desktop, 2×4 mobile. Links to the full portfolio page.
4. **Credentials band.** `raised` background. Three items with `earth` tick
   markers: the degree, the CDAC diploma, the contractor licence. Licence number
   in mono. This section is the differentiator — give it real presence.
5. **Testimonials.** Three, in bordered blocks. Quote in Inter, attribution in
   mono. No star ratings, no avatars.
6. **CTA band.** `raised` background. One line of copy, one mono sub-line, one
   primary button.

## About

Split layout, and the timeline is the design feature — it puts the
qualifications first rather than burying them in prose.

- Left column (or top on mobile): vertical timeline, hairline rule with nodes.
  Each entry has a mono year, a title, and an institution. Education, then the
  CDAC diploma, then the licence, then years in business.
- Right column: one portrait photo (`about-portrait.jpg`, currently temp stock),
  then two or three paragraphs, then a `SpecList` of certifications.
- Below: service area list, rendered as mono pills.

## Electrical services

Four blocks, alternating image side row by row (image left / text right / image
left / text right).

Each block: mono index `01`–`04`, h3, one-line description, then a `SpecList` of
what's included. Numbering is justified here because it maps to the order the
work actually happens in on site — wiring, then piping, then the DB, then
earthing. Say so in a mono caption above the first block.

Ends with a CTA band linking to the contact form with the electrical service
type pre-selected.

## Smart automation

Give this page the most design attention. It is what no competitor has.

- Hero band distinct from the electrical page — mono eyebrow, h1, short intro.
- **Protocol row:** `MODBUS` / `RS485` / `WI-FI` / `WEBSOCKETS` as mono pills
  with `line` borders. Quiet, but it signals competence immediately.
- **System diagram:** a simple inline SVG, controller → sensors → lighting →
  phone app. Hairline strokes, mono labels, `live` used only for the active
  signal path. Static, not animated. This is the page's centrepiece.
- Four capability blocks: controllers, scene lighting, sensor integration,
  control logic. Use `SpecList` for each.
- CTA band linking to the form with the automation service type pre-selected.

## Portfolio

- Filter pills at the top: All photos / Electrical wiring / Smart automation.
  Filtering is client-side and must not reload the page.
- Masonry or CSS columns grid, driven entirely by `src/content/portfolio.json`
  (fields: `filename`, `caption`, `category`, `alt`, plus optional `specs`
  object for the lightbox).
- Hover: `scale(1.02)` plus caption fade-in.
- Click opens a lightbox — a React island, `client:visible`. Full-screen image,
  caption in mono, and if the entry has a `specs` object, render it through
  `SpecList` beside the image. Keyboard: arrows to move, Escape to close, focus
  trapped inside, focus returned to the trigger on close.
- Lazy-load everything below the fold.

## Contact

- Two columns divided by a vertical `line`. Left: form. Right: phone, WhatsApp
  link, email, service areas, working hours, licence number — all in mono.
- **One form**, with a service-type toggle at the top (Electrical / Automation)
  that reveals the relevant fields. Not two separate forms.
  - Shared: name, phone, email, location, message.
  - Electrical branch: flat configuration (1RK–4BHK+), approximate square
    footage, project stage (new / renovation / repair).
  - Automation branch: property type, automation scope (multi-select),
    control preference.
- Fields are `raised` background, 1px `line` border, `live` focus ring.
- Cloudflare Turnstile above the submit button.
- Submit posts to the Pages Function. Show inline states: submitting, success
  (`earth`), error with a retry. On success, replace the form with a confirmation
  block and a WhatsApp button reading "Send your floorplan on WhatsApp" — this
  is how floorplans reach Vijay in v1, since there is no file upload.
- Validate on the server as well as the client. Never trust the client.

## Form function

Single Cloudflare Pages Function. Responsibilities: verify the Turnstile token,
validate and length-cap every field, reject on honeypot fill, send via Resend to
Vijay's address with a plain-text and HTML body, return a JSON result. Rate-limit
by IP. Log failures but never log field contents. API keys come from Cloudflare
environment variables — never committed, never in client-side code.

## SEO and launch

- Unique title and meta description per page. Titles include "Pune".
- `LocalBusiness` JSON-LD on the home page: name, phone, address, geo,
  `areaServed`, `openingHours`, `sameAs`.
- `sitemap.xml` and `robots.txt` via `@astrojs/sitemap`.
- One OG image, 1200×630, generated from the wordmark and palette.
- Cloudflare Web Analytics snippet.
- Lighthouse: 95+ mobile performance, 100 accessibility, before handover.
