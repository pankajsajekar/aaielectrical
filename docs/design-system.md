# Design system

## Direction

The competitive point is that Vijay is a qualified engineer (BE Electrical, CDAC
IoT post-grad), not a general handyman. Every competing local electrician site
uses bright blue, white backgrounds, and clipart lightning bolts. This site
should read as **technical documentation** — a spec sheet, a panel schedule, an
electrical drawing.

Dark surfaces, hairline rules, monospace data labels, and a palette taken from
the Indian electrical wiring colour code. The photographs of copper wiring and
distribution boards are the only saturated colour on the page; everything around
them stays disciplined and quiet.

## Colour

The palette is derived from IS 732 wiring conventions. This is not decoration —
each colour keeps its real electrical meaning wherever it appears.

Add to `tailwind.config.mjs` under `theme.extend.colors`:

| Token | Hex | Origin | Use |
|---|---|---|---|
| `base` | `#0A0A0B` | — | Page background |
| `raised` | `#141416` | — | Cards, form fields, table rows |
| `line` | `#26262A` | — | All hairline borders and dividers |
| `ink` | `#F5F5F0` | — | Headings, primary text |
| `ink-dim` | `#8A8A85` | — | Body copy, captions, labels |
| `live` | `#FFB800` | Phase / live conductor | Primary CTA, active state, links |
| `live-dim` | `#3D2C00` | — | Accent backgrounds, badge fills |
| `earth` | `#4CAF50` | Earth conductor | Success states, "certified" markers |
| `neutral-wire` | `#5A5A60` | Neutral conductor | Disabled and inactive states |

Rules:
- `live` is the only bright colour on the page. One primary CTA per viewport.
  Everything else is a bordered secondary button.
- `earth` appears only where something is verified or complete — licence badges,
  form success state, certification ticks. Never decoratively.
- Text on `live` fills is `#412402`, never black and never white.
- Contrast check `ink-dim` on `raised` before shipping; it is the tightest pair.

## Typography

Three faces, three jobs. All free via Google Fonts. Self-host with
`@fontsource` so there is no third-party request on load.

| Role | Face | Weights | Usage |
|---|---|---|---|
| Display | `Sora` | 500, 600 | h1–h3. Tight tracking (`-0.02em`) at large sizes. |
| Body | `Inter` | 400, 500 | Paragraphs, form labels, buttons. `line-height: 1.7`. |
| Data | `JetBrains Mono` | 400, 500 | Section eyebrows, spec values, phone number, stats, portfolio captions, licence numbers. Uppercase, `letter-spacing: 0.12em`. |

The monospace face is the personality of the site. It carries anything that is a
measurement, an identifier, a quantity, or a technical term — the way it would
appear on an actual panel label. Do not use it for prose.

Type scale (mobile → desktop):
- h1: 32px → 52px, Sora 600
- h2: 24px → 34px, Sora 500
- h3: 18px → 21px, Sora 500
- body: 15px → 16px, Inter 400
- data label: 10px → 11px, JetBrains Mono 500, uppercase
- caption: 13px, Inter 400, `ink-dim`

## Layout and spacing

- 8px base unit. Use Tailwind's default scale, which matches it.
- Section vertical padding: `56px` mobile → `96px` desktop.
- Content max width `1200px`; prose max width `65ch`.
- **Sections are separated by a 1px `line` border, not by whitespace.** This
  produces the drafted, technical rhythm the whole design depends on.
- Two-column splits are divided by a vertical `line` border with no gutter gap.
- Border radius: `4px`. Nothing else.
- No box shadows anywhere. Depth comes from the `raised` surface, not from blur.
- No gradients.

## The signature element

**The spec-sheet block.** Recurring throughout the site: a bordered block with a
monospace two-column key/value list, styled like the label plate inside a
distribution board.

```
┌─────────────────────────────────┐
│ CONCEALED WIRING                │
├─────────────────────────────────┤
│ CONFIG          3 BHK           │
│ AREA            1,150 SQ FT     │
│ CIRCUITS        14              │
│ DB              12-WAY, DP MCB  │
│ EARTHING        CHEMICAL, 2M    │
└─────────────────────────────────┘
```

Build this once as a `SpecList` component and reuse it for: service detail
pages, portfolio lightbox captions, the credentials list on About, and the
automation protocol list. It is the one memorable device on the site — so keep
everything around it plain. If a section could use either a decorated card or a
spec block, use the spec block.

## Motion

Deliberately minimal. Over-animation is the fastest way to make this look
generated rather than designed.

Permitted:
1. Fade-up on scroll into view — 400ms, 60px offset, `ease-out`, 80ms stagger
   between siblings. Fires once, never on scroll-back.
2. Section heading underline animating from 0 to full width, 300ms, on entry.
3. Portfolio tile hover — `scale(1.02)` and caption fade in, 200ms.
4. Button hover — background or border colour transition, 150ms.

Forbidden: parallax, counting-up numbers, typewriter text, carousels,
auto-playing anything, scroll-jacking, entrance animation on the hero (it must
paint instantly).

Wrap everything in `prefers-reduced-motion: no-preference`.

## Photography treatment

The portfolio photos are the only source of colour, so protect them:
- No filters, no colour overlays, no duotone.
- 1px `line` border on every image so it sits inside the technical grid.
- Consistent aspect ratios within a grid row.
- Every image through Astro's `<Image>` component. WebP, `loading="lazy"`
  below the fold, explicit width and height to prevent layout shift.

## Background texture

A circuit-trace SVG at **3% opacity** behind the hero only. It should be almost
invisible. If you can clearly see it in a screenshot, reduce the opacity. Do not
repeat it on other sections.
