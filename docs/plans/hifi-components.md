# Hi-fi components: a guide for page builders

The shared parts of the hi-fi look (`docs/plans/2026-12-01-hifi-redesign.md`). Components live in
`components/hifi/`, their CSS in the hi-fi layer of `app/globals.css`, ported from the approved spike
with its values unchanged unless a comment there says why. Use them as they are; if something is missing, report it rather than
patching a copy locally.

## Ground rules

- **Wrap hi-fi content in `.hifi`.** It sets the graphite ink and 17px/1.6 (16px on phones); Geist is
  the whole page's font already.
  Header, Footer, the PageShell top and the home `<main>` already carry it; sections you migrate
  under PageShell's `children` need it too (`<section className="hifi …">`). The wall is the page
  background (on `<html>`), so a section without a ground shows it.
- **Frame:** `.rack` (max 1340px, side margin `--m`).
- **Type:** `.heading` (h1 and h2 size, `clamp(32px, 3.9vw, 58px)`), `.subheading` (h3, 21px),
  `.lede` (intro), `.print` (printed panel labels). Keep every h1/h2/h3 text as it is; only the class
  changes.
- **Rooms:** `.room` gives a section the home page's vertical rhythm; `.split` is the 12-column grid
  the home uses for words beside a unit.
- **Tokens** (Tailwind `@theme`, so `bg-ivory`, `text-graphite-2` work): wall `--color-wall*`, ivory
  `--color-ivory*`, `--color-cream`, ink `--color-graphite`, `--color-graphite-2`, `--color-label`,
  LCD `--color-lcd`, `--color-lcd-ink`, `--color-lcd-soft`, `--color-lcd-dim`, amber `--color-amber`,
  `--color-amber-lit`, orange `--color-orange`, `--color-orange-key`, `--color-orange-ink` (link
  hover), back panel `--color-back*`; fonts `font-sans` (Geist) and `font-mono` (Geist Mono); easing
  `ease-out`, `ease-spring`. `<code>`, `<kbd>`, `<samp>` and `<pre>` are Geist Mono at the surrounding
  size.
- **Motion:** first-screen parts get `.enter` (with `style={{ '--i': n }}` to stagger); parts below the
  first screen get `data-rise` (components/reveal.js). Both honour Reduce Motion. The dot matrix, LEDs,
  the caret and the tuner's needle play anyway (the owner's choice).
- **Focus:** orange `:focus-visible` outline everywhere; don't remove it.
- **Text size:** nothing meant to be read under 13px, except printed labels (12–12.5px, uppercase,
  a word or two).

## What goes where

- **Unit** (ivory faceplate) holds a working component: a tool, a module, a form.
- **LCD** holds what the machine shows: inputs, results, snippets, lists of output. Light text on it;
  amber (`text-amber-lit` or `.out.live`) only for what the machine *puts out*. No running prose on an
  LCD, and no ivory controls inside one.
- **Copy key** (orange) is the one main action of a unit: copy, send, open. One per unit, at most.
  Every other copy action is a **compact key** (`CopyButton`) beside its screen.
- **Keycap** (white) for a set of choices that each go somewhere or do something (apps, formats);
  orange keycap only to single out the "any other" or main one in such a set.
- **Push button** for "go to" actions: links to another page or part ("Open the checker").
- **Knob** for a two-way setting with a consequence (Open / Ask). **Slide switch** for an on/off option
  (Shorten) or an A/B view. **Transport keys** for picking one of a few presets (examples).
- **Printed labels** (`.print`) name panels, screens and controls: "Your app link", "Monitor",
  "Try an example". Short, uppercase by CSS, written in sentence case in the source. Never for
  sentences or for text that changes.
- **LED** shows state (on, current page, ready, error in `#ff5a3c`). Never the only signal: pair it
  with text or `aria-*`.

## Components

Server components unless marked *client*. Client ones take event handlers, so use them inside a
client component.

### Unit — `components/hifi/unit.js`
Ivory faceplate, radius 16, grain, long shadow, four screws. Class `.unit` (+ `.screw`).
Props: `as` (tag, default `div`), `seed` (turns the screws; give neighbours different seeds),
`className`, any other prop passes through (`data-rise`, `style`).
```jsx
<Unit as="li" seed={i} className="module" data-rise>…</Unit>
```

### Led — `components/hifi/led.js`
Class `.led`, `.led.on`, `.led.power`. Props: `on`, `power`, `color` (lit colour), `className`.
```jsx
<Led on={here} />  <Led on={error} color="#ff5a3c" />
```

### Lcd — `components/hifi/lcd.js`
Dark recessed screen in a bezel ring. Class `.lcd`; `.print` inside it turns dim. Props: `as`,
`className`, passthrough. Content classes for screens: `.ask`, `.rows` + `.chip` / `.chip.lit`,
`.tabs`, `.lab` + `.inp`, `.res`, `.md`, `.reg`, `.term` (`.p`, `.ok`, `.dim`, `.gap`), `.badgebox`,
`.palette`; for a live field `.entry` (input), `.out` / `.out.live` (output), `.status` (message line),
`.entry-line` + `.clear` (a clear key at the end of the field). A `<label>` on an LCD spreads its text
and LED across the screen (flex); a `.lab` label stays a block. Placeholders (`.entry`, `.inp`) and an
empty `.out` are `--color-lcd-dim`, 5.4:1 on the screen and well under what's typed.
```jsx
<Lcd><span className="print">Your link</span><output className="out live">{link}</output></Lcd>
```

### PrintLabel — `components/hifi/print-label.js`
Class `.print`. Props: `as` (default `span`), `className`, passthrough.
```jsx
<PrintLabel>Monitor</PrintLabel>
```

### Keycap — `components/hifi/keycap.js`
Sculpted cap with 20px facet walls (14px on phones), soft dish, printed legends. Classes `.cap`,
`.cap.hot` (orange), `.cap.live` (pressed, legend and LED lit). Props: `href` (link; button without),
`orange`, `name`, `note`, `legend` (small orange line), `led`, `live`, `className`, `children` (extra
face content), passthrough (`onClick`, `data-*`). Minimum height 160px (128 on phones); override with
a utility (`min-h-…`) for smaller keys.
```jsx
<Keycap href="/tools/url-scheme-registry" name="Slack" note="Channels, DMs and files" legend="slack://" led />
```

### CopyKey — *client* — `components/hifi/copy-key.js`
The orange PBT key in a cut-out: glyph, hazard stripes, label, spec line; legends shine through when
`ready`, flare once when it acts; press 70ms down, springy 550ms release. The label wraps when it
doesn't fit (the home key keeps COPY LINK on one line). Classes `.copy`,
`.copy.ready`, `[data-pressed]`, `[data-flash]`. Props: `label`, `spec` (small line, e.g. "Enter ↵"),
`glyph` (`'copy'` | `'arrow'`), `ready`, `href` (link) or `onClick`, `press` and `flare` (counters:
raise `press` when the action starts, `flare` when it worked), `className`, passthrough. Size comes
from its container (the home page's `.result` sets only the width, 196 px or full width on phones,
and the key keeps the height its walls and legends need, about 128 px; the footer 220×136). A key
with a spec line, like the home one, needs about 128 px (116 on phones); below that the cap's front
wall is cut off.
```jsx
<CopyKey ready={!!link} label={copied ? 'Copied' : 'Copy link'} spec="Enter ↵" onClick={copy} press={press} flare={flare} className="w-[170px] h-[170px]" />
```

### TransportKeys — *client* — `components/hifi/transport-keys.js`
Latching keys in a dark frame, with a printed label. Classes `.transport`, `.keys`, `.tkey`. Props:
`label`, `keys` (`[{ value, label, legend }]`), `value` (the pressed one), `onPress(value)`. All keys in
one row on a desktop; below 1080px at most three to a row, the rows as even as they can be (six go
3 + 3, four go 2 + 2); two to a row on phones. It sets `--keys` and `--keys-md` on `.keys` for that.
```jsx
<TransportKeys label="Try an example" keys={EXAMPLES} value={url} onPress={setUrl} />
```

### Knob — *client* — `components/hifi/knob.js`
Two-position knob on a printed tick scale, an LED per position; a `role="switch"` (right = checked),
arrow keys set it, it springs between positions. Classes `.dial`, `.scale.ticks`, `.knob`. Props:
`checked`, `onChange(bool)`, `label` (accessible name, says what "on" means), `labels` (`[left,
right]`, printed), `disabled`, `children` (under the scale: a short note, `<p>`).
```jsx
<Knob checked={ask} onChange={setAsk} label="Ask first, with an Open button" labels={['Open', 'Ask']}>
    <p aria-live="polite">{ask ? 'Asks first, with an Open button.' : 'Opens the app right away.'}</p>
</Knob>
```

### SlideSwitch — *client* — `components/hifi/slide-switch.js`
Ribbed slider in a slot. Classes `.toggle`, `.bat`. Props: `checked`, `onChange(bool)`, `label`
(accessible name), `left` / `right` (printed labels, decoration), `disabled`, `className`,
passthrough (`aria-describedby`).
```jsx
<SlideSwitch checked={shorten} onChange={setShorten} label="Shorten the link" right="Shorten" />
```

### PushButton — `components/hifi/push-button.js`
Round cap in a recessed well, label printed beside it. Class `.push`. Props: `href` (link; button
without), `className`, `children` (the label), passthrough.
```jsx
<PushButton href="/tools/deep-link-builder">Open the builder</PushButton>
```

### DotMatrix — *client* — `components/hifi/dot-matrix.js`
Canvas, 5×7 font (A–Z, 0–9, `: / . - + ? ! ,` and space), every dot drawn, lit dots amber with glow,
column sweep on change. Class `.dots`; put it in `.bezel > .glass` (home) or `.sign > .glass`
(footer). Props: `lines` (array of lines, or `{ [lineCount]: lines }` when the wording depends on the
layout), `layouts` (exports `HEADLINE`: 2 lines × 100 columns wide, 4 × 70 below 650px; `SIGN`: 1 ×
51; custom `[{ cols, lines, min }]`, fixed for the display's life; a line holds `(cols − 3) / 6`
characters), `sweep` (ms per column of the next change), `startInView` (light up once seen),
`className`. It is `aria-hidden`: give the same words as text beside it, or use it only as decoration
(the apps board on the home page, whose h2 says it in words).
```jsx
<div className="bezel"><div className="glass"><DotMatrix layouts={[{ cols: 81, lines: 1, min: 0 }]} lines={['OPENING SLACK']} /></div></div>
```

### Tuner — *client* — `components/hifi/tuner.js`
A unit with a dark dial band of stages and an orange needle that follows scrolling through its
section, plus a tuning knob. It follows the scroll with Reduce Motion too (the owner's choice). Each
stage is as wide as its `grow`, never narrower than its name, and the one under the needle is lit;
below 860px the knob goes and the band turns on its side. Classes
`.tuner`, `.band`, `.needle`, `.tune`. Props: `stages` (`[{ grow, time, text }]`), `label` (the list's
name), `seed`, passthrough.

### dot-font — `components/hifi/dot-font.js`
The dot matrix's 5×7 font as a plain module (default export `FONT`: a character → 7 rows of 5 bits).
`DotMatrix` draws with it, and so do the brand kit's images (`app/brand/[file]/route.js`); add a
character here and both have it.

### Page frame
- `components/header.js` — `Header({ current })`: wordmark, index with LEDs (lit for `current`);
  on phones the index takes its own row and Contact joins the wordmark row. Also exports `Logo`.
- `components/footer.js` — `Footer({ compact, invite })`: the back panel (invitation + copy key to
  `/#converter`, links as jacks, small print, dot-matrix sign). `compact`: links and small print only.
- `components/page-shell.js` — `PageShell({ current, crumbs, title, intro, aside, band, children })`:
  header; breadcrumb as printed labels; h1 at heading size; intro as lede; `aside` in a small unit
  beside the title; `band` (the page's working tool) in a large unit (`.bench`) under it; then
  `children`; footer. Header, main and footer are siblings.
- `components/tool-rows.js` — `ToolRows({ rows })`: the tools as modules (`.catalogue`, `.module`,
  `.module.wide`), each with its screen, h3, sentence and push button. The catalogue keeps its distance
  from a `.heading` right above it, and none otherwise (on /tools it follows the shell).
- `components/home-fragments.js` — the product's pieces: `CheckerFragment`, `BuilderFragment`,
  `MarkdownFragment`, `RegistryFragment`, `BadgeFragment`, `PluginFragment`, `ApiFragment` render a
  whole LCD each; `PastedDoc` is a page on a monitor screen (`.paper`, both cases unless inside the
  home monitor's A/B switch); `ReadmeBadge` a GitHub README (`.readme`).

## Tool and page pieces

Built by the page builders on top of the parts above; reuse them before writing a new one.

### CopyButton, MainCopyKey — *client* — `components/tools/copy-button.js`
`CopyButton` is the **compact key**: a white keycap at a smaller scale (`.cap.key`), glyph, label and
LED in a row; once it has copied it stays down for two seconds with its LED lit, red when it couldn't.
`MainCopyKey` is the unit's orange `CopyKey` for a tool's one main output. Both copy through `useCopy`
in the same file (idle → copied or failed → idle after two seconds, announced to screen readers).
Props: `value`, `label` (default "Copy"), `describedBy` (the id of the output's printed name, so it's
read as "Copy, Markdown"), `onCopy` (runs on each click with something to copy), `className`;
`CopyButton` also `disabled`. Size `MainCopyKey` with width/height utilities, as `CopyKey`.
```jsx
<CopyButton value={snippet} describedBy="snippet-label" />
```
The badge maker's "Use an example" is a `.cap.key` button drawn the same way.

### Readout — `components/tools/readout.js`
One output of a tool: an LCD with its name printed on it and the value in amber (or, while there is
none, the `empty` line, dim), its copy key beside it and a hint under it. On phones the screen takes
the full width and the key sits under it. Props: `id`, `label`, `value`, `empty`, `hint`, `main` (the
orange `MainCopyKey` instead of `CopyButton`), `onCopy`, `className`; other props (`data-*`) go on the
value.

### Snippet — `components/tools/snippet.js`
A block of code on an LCD, its name printed on it and a `CopyButton` beside it (under it on phones).
Props: `label`, `value`, `response` (what a server sent back: named "Response", amber, no copy key).

### DocSection — `components/doc-section.js`
One section of an inner page, on the wall. Props: `id` (the heading gets `${id}-title`), `title`,
`aside`, `children` (running text, set in `.prose`). With an `aside` the heading runs the full width
and the text and its proof sit side by side; without, it reads like the manual: heading left, text
right.

### Faq — `components/tools/faq.js`
The manual (`.manual`) as a section: the heading left, every question and answer open on the right.
Props: `items` (`[{ q, a }]`), `heading` (default "Questions").

### TableSection — `components/tools/table-section.js`
A reference table of a tool page: heading, a sentence, then `children` (the table, in a
`.data-table`). Props: `titleId`, `title`, `intro`, `children`. On phones a table's rows stack rather
than scroll sideways: `thead` `max-sm:sr-only`, each `tr` a `max-sm:grid` with the last cell
`max-sm:col-span-full`, and `role="row"` / `"cell"` / `"rowheader"` kept on them (the tool pages and
`Table` in `components/integrations.js` do this).

### Steps — `components/integrations.js`
Numbered steps, each number on a small screen of its own. Props: `items` (nodes). Also in that file:
`IntegrationModules` (the integration modules, `.module.bare`), `IntegrationFacts` (the plate beside an
integration's title), `SectionBody` and `SectionAside` (an integration section's text and pictures from
`utils/data/integrations.js`).

### Also
- `components/tools/tool-shell.js` — `ToolShell({ slug, title, intro, tool, children })`: a tool page on
  `PageShell`, the tool as the `band`, then `children`, then the other tools as keycaps on a board.
  Exports `ALL_TOOLS`.
- `components/text-sections.js` — `TextSections({ label, sections })` for About, Privacy and Terms (a
  sticky heading left, the text right), and `Facts({ items })`, short facts on an LCD beside a title.
- `components/redirect-view.js` — the page a shared link lands on: one unit with a dot-matrix line, the
  link on an LCD, the orange key to open it, and the compact footer.

## Other classes in the layer

`.bezel`, `.glass` (display housings), `.strip` (a unit's top row: label left, lamps right),
`.converter` (the home page's three steps: `.intro`, `.steps`, `.step-label`, `.inlet`, `.try`,
`.result`, `.options`, `.choice`), `.console` (the apps board's display over its keys), `.monitor`, `.paper`, `.readme`, `.manual` (FAQ as two
columns: sticky `.heading` left, `dl` right), `.more` (underlined text link with an arrow), `.back`
(back panel), `.shell`, `.shell-head`, `.crumbs`, `.bench`.

- `.board`: keycaps on a board, `--cols` to a row (3 unless set, e.g. `[--cols:2] lg:[--cols:4]`); two
  to a row on phones, where a last key on its own takes the whole row.
- `.module.bare`: a module without a screen (a printed label, the title right under it, the push
  button at the foot).
- `.prose`: running text on the wall (secondary ink, underlined links, code chips, round list
  markers). `.link`: an underlined link anywhere, light on an LCD. `.data-table`: a reference table
  with a tinted header and rules, lighter on an LCD.
