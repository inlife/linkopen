# Hi-fi redesign of the whole site

Status: approved by the owner on 2026-12-01 ("переносимо весь сайт"), built on branch
`feat/hifi-redesign` (worktree `.claude/worktrees/hifi`). Nothing is pushed, merged or deployed
without the owner's explicit yes.

## Intent

The owner found the green site generic and heavy. Over several spikes they chose a new look:
LinkOpen as a piece of premium hi-fi equipment. Ivory faceplates with screws, dark displays with
amber dot-matrix type, brushed-aluminium knobs, sculpted keycaps whose legends light up, LEDs,
smooth presses. Light, physical, with air around each component. Every page of the site moves to
this look in one branch.

**The reference is the approved spike**, a single static page kept outside the repo (spikes are
never committed). Its CSS and JS are the source of truth for every material and motion below;
port them, do not reinvent them. The
owner tuned the keycaps over many rounds: copy their values exactly (20px equal walls drawn as
facets, the soft dish, matte orange `#f6731f`, shine-through legends, the press timings).

## Goals

- Every page uses the new visual system: home, tools (index and five tools), integrations (index
  and each integration), Obsidian guide, about, contact, privacy, terms, brand, and the pages
  people land on from a shared link (`/s/[data]`, `/[type]/[url]`).
- One shared set of components and CSS, so pages read as one product.
- Same content, same URLs, same SEO, same behaviour.

## Non-goals

- No copy changes, beyond the few printed panel labels a component needs ("Signal", "Try an
  example").
- No new features, routes or dependencies (Geist comes from `next/font/google`).
- The Lottie loops are dropped from the pages; the files stay in `public/` for now.
- The Open Graph image (`public/preview.png`) and favicon are a follow-up, not this branch.

## Constraints (must hold)

- **SEO unchanged:** every page's `metadata` (title, description, canonical, OG), JSON-LD, the
  text of every h1/h2/h3, FAQ text, and all internal links. The home h1 keeps the pattern
  `<h1><span class="sr-only">Make slack:// links clickable</span><canvas aria-hidden …></h1>`:
  the dot-matrix display draws the visible headline.
- **Behaviour unchanged:** converter rules (max length, readInput messages, blocked schemes,
  website links always ask, shorten checkbox and "already shorter" state, Enter copies, clipboard
  fallback), analytics calls (`utils/analytics.js`, copy pattern events), shared-link pages'
  auto-open / ask-first / website confirmation, analytics exclusions on shared-link pages.
- **Never submit the contact form** while testing: it posts to web3forms with a real key.
- `npx vitest run` and `npx next build` pass.
- Accessibility: real labels on inputs, visible focus (`:focus-visible` orange outline), running
  text ≥ 4.5:1, nothing meant to be read under 13px except printed panel labels (12–12.5px,
  uppercase, short).
- Motion: decorative motion (the dot matrix, LEDs, the caret, the tuner's needle following the
  scroll) plays even with Reduce Motion, by the owner's choice; entrance motion (`.enter`,
  `data-rise`) honours `prefers-reduced-motion`.
- Server components by default; client components only for what is interactive.

## Visual system

Tokens (CSS custom properties, Tailwind 4 `@theme` in `app/globals.css`; names are the
builder's call, values from the spike):

| Role | Value |
|---|---|
| Wall (page backdrop) | radial `#e5e2db` → `#cfcbc3` |
| Ivory faceplate | `#f4f0e7` → `#ebe5d8` → `#e6dfd1`, with grain |
| Display / LCD | `#131416`, bezel `#34353a` → `#26272a` |
| Ink / secondary ink / label | `#1c1d1f` / `#45474b` / `#55575b` |
| Amber (lit dots, LEDs, glow) | `#ffad33` |
| Orange (the one action) | `#f6731f` face, `#ff6a1a` family |
| Back panel (footer) | `#2a2b2e` → `#1f2022` |

Type: Geist 400/500/600 for everything, Geist Mono 400/500 for links, schemes and code. Printed
panel labels: uppercase 12.5px, weight 500, letter-spacing .14em. Headings Geist 500, tight
letter-spacing (-.04em), h2 `clamp(32px, 3.9vw, 58px)`.

Materials and components (all from the spike):

- **Unit**: an ivory faceplate, radius 16px, grain, soft long shadow, a screw in each corner.
- **LED**: a lens in a bezel ring; lit, it glows in its colour (`--lit`).
- **LCD**: a dark recessed screen in a dark bezel ring; light text, amber for output.
- **Dot matrix**: canvas, 5×7 font, every dot drawn, lit dots amber with glow, column sweep on
  change, wide (2-line) and narrow (4-line) layouts.
- **Knob**: knurled black skirt that turns, spun-aluminium cap whose light stays put, engraved
  pointer, printed tick scale; springs between positions.
- **Keycap** (white and orange): facet walls 20px on every side (top lit, sides mid, front dark,
  mitred corners), soft dish, legends grouped and printed; orange legends shine through warm
  white when the key has something to do, flare once when it acts. Press: fast down (70ms),
  springy release (~550ms).
- **Transport keys**: latching tape-deck keys in a dark frame (the examples).
- **Push button**: round cap in a recessed well, printed label beside it (links to tools).
- **Slide switch**: ribbed slider in a slot (A/B on the home monitor).
- **Tuner**: dark dial band with an orange needle that follows scrolling.
- **Back panel**: the dark footer with the invitation, LED links, small print and a dot-matrix
  "LINKOPEN" sign.

## Page mapping

- **Header** (all pages): wordmark left; links right as printed labels, each with its LED, lit
  for the current page. Phone: wordmark row, links row under it. Contact stays reachable
  (footer, and the header on phones as now).
- **Footer**: the back panel. A compact variant for shared-link pages (links and small print,
  no invitation or sign).
- **PageShell** (inner pages): wall backdrop; breadcrumb as a printed label row; h1 at heading
  size; intro as lede; `aside` in a small Unit; `band` (the page's working tool) in a large Unit.
- **Home**: the spike, on the real converter logic and analytics.
- **Tools index and tool pages**: each tool's working UI inside a Unit: inputs and results on LCD
  screens, primary actions as keycaps (Copy as the orange key), options as switches or transport
  keys where they are a choice; tool rows as modules with push buttons; FAQ as the manual
  (two-column text).
- **Integrations**: index as a grid of modules (Unit each, push button to the page); each
  integration page: the steps and snippets on LCDs, install/download actions as keycaps.
- **Obsidian guide, about, privacy, terms**: manual-style text pages on the wall: generous
  measure, h2s, the product fragments they already show placed in Units/LCDs.
- **Contact**: the form as a Unit, fields as LCD inputs, the send action as the orange key.
- **Brand**: rewritten for the new identity (palette as swatches, Geist specimens, logo, a dot
  matrix sample, materials); downloadable files updated or removed consistently with
  `app/brand/[file]/route.js`.
- **Shared-link pages** (`/s/[data]`, `/[type]/[url]`): one small Unit: a dot-matrix line naming
  the app ("OPENING SLACK"), the link shown on an LCD, the Open action as the orange keycap,
  compact footer. Same behaviour and analytics as now.

## How the work is split

1. **Foundation** (one builder, first): tokens and fonts, the `hifi` CSS layer, the shared
   components in `components/hifi/`, new Header, Footer, PageShell, and the home page.
2. **Pages** (four builders in parallel, after the foundation, each owning only its files):
   tools; integrations + Obsidian guide; about/contact/privacy/terms/brand; shared-link pages.
   They use the shared components and do not edit them; anything missing there is reported
   back, not patched locally.
3. **Integration** (controller): remove the old tokens, classes and components nothing uses,
   run tests and build, screenshot every page at 1440, 768 and 390, fix, then show the owner.

## Verification

- `npx vitest run`, `npx next build`.
- Dev server for the worktree on port 3300.
- Screenshots of every page at 1440, 768 and 390 (the design-taste inspector,
  `node ~/.claude/skills/design-taste-frontend/scripts/inspect.mjs <url> --out <dir>`); its
  gradient/shadow/mono/micro-label findings are expected for this style and the owner's choice.
