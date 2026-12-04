# A simpler first screen: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The home page's first screen reads as three numbered steps (paste, copy, paste it
anywhere), and the dot-matrix display moves down to the apps section, where it cycles in step
with the keycap board.

**Architecture:** The converter's pure logic (`readInput`, `schemeLabel`) moves to a tested
module in `utils/`. `components/home/converter.js` keeps its state and behaviour but renders the
three steps. A new client component, `components/home/app-board.js`, draws the display and the
board; the converter tells it which app is typed through a small shared store
(`components/home/typed-app.js`), so the board's keys are React props instead of DOM toggles.

**Tech Stack:** Next.js 15 (app router), React 19, Tailwind 4 with the hand-written `hifi` layer
in `app/globals.css`, vitest.

**Spec:** `docs/plans/2026-12-04-simple-home.md`

## Global Constraints

- Behaviour that must not change: `readInput` messages, the 2048 limit, blocked schemes, website
  links always ask first, Shorten and its "already shorter" note, Enter copies, the clipboard
  fallback that selects the link, prefill from `/?url=…&mode=manual`, focus on `#converter`,
  `trackLinkMade`, "Open it to test".
- The h1, now visible, says "Make any app link clickable" (changed after the preview: the old
  "Make slack:// links clickable" read as Slack only); JSON-LD unchanged.
- Sections below the first screen stay as they are, except that the apps section gets the display.
- `.entry`, `.status`, `.out`, `.strip`, `.bezel`, `.glass`, `Knob` and `TransportKeys` are used by
  other pages (tools, brand kit, contact, shared-link pages): do not change them; add new classes.
- Decorative motion (the dot matrix) plays even with Reduce Motion; `.enter` and `data-rise`
  honour it.
- Running text ≥ 4.5:1; orange text on ivory uses `--color-orange-ink` (#c94a08), never `#f6731f`.
- Never run `next build` in the worktree; build in a copy.

## Review Focus

1. A website link (https://…): the "Ask first" option is selected and locked, with the note;
   switching back to an app link restores the person's own choice.
2. An error or a half-typed scheme: the message shows under the field, where the problem is, and
   step 2 stays dim (not an error inside a dimmed step).
3. A scheme that is not on the board (`spotify:`): the display names it, "Any other app" goes down,
   and the cycling stays stopped while it's typed.
4. Long links: the result line ellipsizes inside the display and never pushes the Copy key off
   the row, at 390 px too.
5. Clearing the field: the board goes back to cycling, step 2 dims, the copied state resets.

---

### Task 1: Move the input logic into a tested module

**Files:**
- Create: `utils/link-input.js`
- Test: `utils/link-input.test.js`

**Interfaces:**
- Produces: `MAX_LENGTH = 2048`; `readInput(url: string) -> { state: 'empty'|'typing'|'error'|'web'|'app', scheme?: string, message?: string }`
  with today's messages verbatim (`components/home/converter.js:44-55`);
  `schemeLabel(scheme: string, url = '//') -> string` (today's rule: scheme + colon + the link's
  0–3 slashes, uppercased; `'APP://'` past 11 characters).

- [ ] **Step 1: Write the failing tests** — `readInput('')` is `{ state: 'empty' }`; `'sla'` is
  `typing`; `'hello world'` is `error` starting "Start with the app’s scheme"; a 2049-character
  link is `error` "That link is 2049 characters long. LinkOpen takes up to 2048."; `'javascript:alert(1)'`
  is `error` "javascript: links can’t be shared through LinkOpen."; `'https://example.com'` is
  `web`; `'slack://open'` is `{ state: 'app', scheme: 'slack', message: 'Opens in Slack.' }`;
  `schemeLabel('slack')` is `'SLACK://'`, `schemeLabel('things', 'things:///')` is
  `'THINGS:///'`, `schemeLabel('spotify', 'spotify:track:1')` is `'SPOTIFY:'`,
  `schemeLabel('com.example.longapp')` is `'APP://'`.
- [ ] **Step 2: Run** `npx vitest run utils/link-input.test.js`. Expected: FAIL, module not found.
- [ ] **Step 3: Move** `MAX_LENGTH`, `readInput` and `schemeLabel` from the converter into
  `utils/link-input.js` unchanged.
- [ ] **Step 4: Run** the same command. Expected: PASS.

### Task 2: The three-step converter

**Files:**
- Create: `components/home/typed-app.js`
- Modify: `components/home/converter.js` (whole render; state and handlers stay)
- Modify: `app/globals.css` (the `/* ── The converter ── */` block and its media-query lines)

**Interfaces:**
- Consumes: `readInput`, `schemeLabel` from Task 1.
- Produces: `setTypedApp(app: { scheme: string, label: string } | null)` and
  `useTypedApp() -> { scheme, label } | null` (a `useSyncExternalStore` store; `setTypedApp`
  ignores a value equal to the current one, so the snapshot is stable). The converter calls
  `setTypedApp` with the ready app link's scheme and `schemeLabel(scheme, url)`, else `null`.

- [ ] **Step 1: Render** inside the existing `Unit.converter.enter`:
  - `.intro`: `h1#hero-title.heading` "Make any app link clickable", `p.lede` (naming slack://, obsidian:// and vscode://),
    `small` "Free, no account, nothing stored."
  - `ol.steps`, three `li.step`, each with a printed `.step-label` whose number is a small orange
    disc (`b`), grey while that step waits: step 1 always lit, step 2 lit when there is a link,
    step 3 lit once the current link has been copied (my call: same rule as step 2, and it says
    "done").
  - Step 1 "Paste your app link": `label[for=link-input]`; `input#link-input.inlet` (light,
    recessed ivory field, mono, autofocus, placeholder "slack://…, obsidian://… or any app
    link", `aria-describedby="field-message"`); the ✕ clear button; `p#field-message` for the
    `typing` and `error` messages only (red `#b42318` for errors); a "Try:" row of four text
    buttons (`slack://`, `obsidian://`, `zoommtg://`, `vscode://`, today's `EXAMPLES` values) in
    a `role="group"` labelled "Try an example", `aria-pressed` on the one filled in.
  - Step 2 "Copy your LinkOpen link": a `.result` row of `Lcd.main` (the `output`, then `.status`
    with `p#link-message` for the app/web/copied/failed messages, the shorten note, "Open it to
    test ↗") and `CopyKey` (label, `Enter ↵`, press, flare as today). Under it `.options`: a
    `fieldset` "When someone clicks it" with two radios, "Open the app right away" and
    "Ask first" (LED as the indicator, native input kept for keyboard and screen readers;
    disabled with "Website links always ask first." for website links), and the `SlideSwitch`
    for Shorten as today.
  - Step 3: the printed line "Paste it in Notion, GitHub or an email. It stays clickable."
  - Remove: the strip, the bezel/DotMatrix headline, the Knob, `TransportKeys`, `SLOTS`,
    `COLOURS`, `RED`, `headline`, `COPIED`, the cycling effect, the `hold` and `screenTimer`
    refs, the `.cap[data-scheme]` effect.
- [ ] **Step 2: CSS** — replace `.converter h1`, `.say`, `.deck`, `.deck .copy` and the
  converter-only phone rules with `.intro`, `.steps`, `.step-label`, `.inlet`, `.hint`, `.try`,
  `.result`, `.options`, `.choice`. Desktop: one column; `.result` is `1fr auto` with the Copy key
  196 px wide at its natural height (about 128 px; 110 cut off its front wall). Phone (≤720 px): the Copy key full width under the display; options wrap.
- [ ] **Step 3: Check in the dev server** (`hifi-site`, port 3300): type `slack://open`, the
  board's Slack key does not need to work yet; no console errors.

### Task 3: The display on the apps board

**Files:**
- Create: `components/home/app-board.js`
- Modify: `app/page.js` (the apps section's `ul.board` → `<AppBoard apps={APPS} />`)
- Modify: `app/globals.css` (apps section)

**Interfaces:**
- Consumes: `useTypedApp()` from Task 2, `schemeLabel` from Task 1, `DotMatrix` (default
  `HEADLINE` layouts, `startInView`), `Keycap`.
- Produces: `AppBoard({ apps })`, where `apps` is page.js's `APPS` (`{ app, key, scheme, opens }`).

- [ ] **Step 1: Build** `AppBoard`: a `.console` holding `.bezel > .glass > DotMatrix` (aria-hidden
  by itself) above the existing `ul.board`. It cycles every 3000 ms through the apps whose `key`
  isn't `'*'`, showing `{ 2: ['MAKE ' + label, 'LINKS CLICKABLE'], 4: ['MAKE', label, 'LINKS',
  'CLICKABLE'] }` with `label = schemeLabel(key, scheme)`; the keycap whose `key` is shown gets
  `live`. A typed app wins: its label, its key ("Any other app" when it isn't on the board),
  cycling paused until it's cleared.
- [ ] **Step 2: CSS** — `.apps .console` takes the board's grid column (1 / span 8); the board
  keeps its look under the display.
- [ ] **Step 3: Check** — the display cycles and the matching key goes down; type an Obsidian link
  in the converter, scroll down: OBSIDIAN:// and its key stay; clear it: cycling resumes.

### Task 4: Verify and hand over

- [ ] **Step 1:** `npx vitest run`. Expected: all pass (146 + the new ones).
- [ ] **Step 2:** Build in a copy: rsync the worktree to `scratchpad/build-simple` without
  `node_modules`, `.next`, `.git`; symlink `node_modules`; `npx next build`. Expected: success,
  `/` static.
- [ ] **Step 3:** Screenshots at 1440, 768 and 390 of: empty, typing a scheme, error, app link
  ready, website link, already shorter, copied, clipboard failed, prefill with `mode=manual`,
  the apps display cycling, and with a typed Obsidian link. Fix what looks wrong; keep rounds.
- [ ] **Step 4:** Update the spec's status line and `docs/plans/hifi-components.md` if a shared
  component's use changed. Self-review the diff; show the owner the shots. Commit only when asked.
