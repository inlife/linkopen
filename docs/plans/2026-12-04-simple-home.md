# A simpler first screen on the home page

Status: approved by the owner on 2026-12-04 ("Так, будуй"), built on branch `feat/simple-home`;
the plan is `docs/plans/2026-12-04-simple-home-plan.md`.

## Why

People who tried the site say that when the home page opens it isn't clear what to do: there
are too many things on it, and it mixes a hero with the working tool. The owner wants it to read
as three steps: paste this, press this, get this. Of two directions, they chose to keep the hi-fi
look and cut the first screen down to those three steps (direction A below).

## What's wrong today (`components/home/converter.js`)

- The biggest thing on the screen is the dot-matrix headline. It looks like the screen you type
  into, or where the result will appear, but it's only the headline.
- The field is a dark screen too, and its placeholder is a real link (`slack://channel?…`) with
  the caret before it, so it reads as already filled in.
- Before there is any link, eight things compete at the same weight: the Open/Ask knob, the
  Shorten switch, the Copy key, four example keys, and the Signal and Power lamps. The knob means
  nothing until you have a link.
- The result sits inside the same screen ("appears here as you type"), so there's no visible
  step where you get something.

## How others do it

Squoosh, TinyPNG and DeepL make the tool the first screen: one field that looks like a field, one
main action, examples as "try one of these", and the explanation further down. TinyURL puts a
short pitch beside a one-field form.

## Approaches

- **A, chosen:** keep the hi-fi unit, but put only the three steps on it. The field becomes an
  obvious input, the result shows on the display, the orange key copies; options shrink to one
  small row.
- **B:** a plain light form like TinyURL's on the first screen, hi-fi only from the second
  section down. Clearest, but the site loses its character where everyone sees it.
- **C:** the tool alone, no headline (Squoosh). Rejected: the page needs its h1 and one sentence
  to say what this is, for people and for search.

## Goals

- At first glance: where to paste, what to press, what you get, as numbered steps 1–3.
- One main action, the orange Copy key, lit only when there's a link to copy.
- Same hi-fi materials (Unit, display, keycap) and the same behaviour.

## Non-goals

- The sections below the first screen (why, apps, how it works, tools, FAQ) stay as they are,
  except that the apps section takes the dot-matrix display (below). If they still feel busy,
  that's a separate pass.
- No change to how links are made, to routes, analytics, or the page's SEO text.

## Design

One Unit, top to bottom (desktop):

```
Make any app link clickable                                     ← h1, Geist, heading size
Paste a link like slack://, obsidian:// or vscode:// and get an https link that Notion, …
Free, no account, nothing stored.                               ← small

1  PASTE YOUR APP LINK
   [ slack://…, obsidian://… or any app link                   ✕ ]   ← ivory field, mono
   Try: slack://  obsidian://  zoommtg://  vscode://                 ← small text buttons

2  COPY YOUR LINKOPEN LINK
   [ linkopen.app/s/…  (display, amber when ready) ]  [ COPY LINK ]  ← orange key
   Opens in Slack.                                     Open it to test ↗
   When someone clicks it:  (•) Open the app  ( ) Ask first     Shorten [switch]

3  PASTE IT IN NOTION, GITHUB OR AN EMAIL. IT STAYS CLICKABLE.
```

- **Step labels:** printed panel labels with the number in orange. Step 2 stays dim until there
  is a link, then lights, so the eye moves down by itself.
- **Field (step 1):** a light, recessed ivory field with a visible edge, clearly an input, with
  the orange focus ring. It keeps `autofocus`, so on load the ring says "type here". Placeholder
  is a sentence, not a real link.
- **Examples:** small text buttons under the field that fill it, as the example keys do now.
- **Result (step 2):** the dark display, the only dark screen on the first screen: dim "Your link
  appears here" before, the amber link after. The message line under it is the one we have today
  (Opens in Slack, the errors, Copied).
- **Copy key:** the existing orange `CopyKey`, smaller, beside the display; unlit until ready,
  flares on copy as now.
- **Options:** one quiet row under step 2. A two-position selector ("Open the app right away" /
  "Ask first") replaces the knob; website links show "Ask first", locked, with today's note.
  The existing slide switch stays for Shorten.
- **Removed from the first screen:** the dot-matrix headline, the "LinkOpen · Link converter"
  strip with the Signal and Power lamps, the knob, and the four example keycaps. No dot-matrix
  line stays on the first screen: every extra display is one more thing to read, and the step
  labels and the Copy key's light already show the state.
- **Phone:** one column. Copy key full width under the display; the options row wraps.

### The dot-matrix display moves to "Works with any app link"

The owner wants to keep the display, so it gets a job further down instead of being dropped. In
the apps section, a wide dot-matrix display sits above the keycap board and spells
MAKE SLACK:// LINKS CLICKABLE, then OBSIDIAN://, ZOOMMTG://, … through the board's apps, every
few seconds, with the same column sweep as today. The keycap of the app it names goes down in
step, so the display and the board read as one instrument. When someone has typed an app link in
the converter, the display names that app instead, and its key stays down, as the board already
does. On phones it uses the narrow four-line layout.

It's decoration there: hidden from screen readers (`aria-hidden`), not a heading; the section's
h2 stays "Works with any app link". The scheme-cycling and narrow-layout code moves with it from
`converter.js`; the "COPIED. PASTE ANYWHERE." screen goes, since the display is no longer next
to the Copy key.

## Behaviour that must not change

`readInput` messages, the 2048 limit, blocked schemes, website links always ask first, Shorten and
its "already shorter" note, Enter copies, the clipboard fallback that selects the link, prefill
from `/?url=…&mode=manual`, focus on `#converter`, `trackLinkMade`, "Open it to test".

## SEO

The h1 is visible text instead of a screen-reader span beside a canvas. It was to keep
"Make slack:// links clickable", but on the preview the owner found that it read as a
service for Slack only, so it says "Make any app link clickable" and the lede names
slack://, obsidian:// and vscode:// as examples. The brand images' display
(`app/brand/[file]/route.js`) says the same. The JSON-LD doesn't change.

## Verification

- Every state rendered and looked at, at 1440, 768 and 390: empty, typing a scheme, error, app
  link ready, website link, already shorter, copied, clipboard failed, prefilled with
  `mode=manual`; and the apps section with the display cycling and with a typed Obsidian link.
- `npx vitest run`; `npx next build` in a copy (never in this worktree).
- The owner sees the states before anything is merged.
