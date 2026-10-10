You commented "MONSTER" (or "PIXEL," "SLOP," "GENIUS," or "KILLER"), here's all five reels in one doc. Same system, five angles: the five plugins with real install commands, the taste folder, the prompt that turns a site you love into actual tokens, a full copy-paste design system, the five-variants workflow, the loop where Claude screenshots its own build and grades it against your reference, and the Figma add-on that turns a real design file into a tested page.

Worked example at the bottom takes a default page and shows the exact diff. Every command below was checked in August 2026, and where I couldn't verify something I say so instead of making it up.

---

## Why Claude's default UI looks the way it does

Claude isn't bad at design. It's ungrounded. Ask for "a clean landing page" and it has no reference, no constraints and no way to look at what it made, so it falls back to the statistical middle of every tutorial ever written: `Inter`, a purple-to-blue gradient, `rounded-lg`, three feature cards, a 24px gap everywhere, and shadows on things that don't need shadows.

Three fixes, and you need all three:

1. **Reference.** Real designs it can look at, in the repo.
2. **Vocabulary.** Named tokens and rules, so "more premium" becomes "`--tracking-hero: -0.03em`, section gap `128px`, drop the shadow."
3. **Feedback.** A way to see its own output and compare it to the reference.

Miss any one and you're back to guessing. The plugins below cover vocabulary and feedback. The taste folder covers reference.

> **Rule of thumb:** if you can't point at a file in the repo that Claude is designing _toward_, you are going to get the average of the internet.

---

## The five plugins, with the commands that actually work

Here's what each one is, what it's really for, and the verified install. Claude Code v2.x, run these inside your project.

**1. Impeccable (`pbakaus/impeccable`).** The design vocabulary. This is the one that gives Claude words for what it's doing, plus a set of slash commands that push a layout in a direction instead of rebuilding it.

```bash
/plugin marketplace add pbakaus/impeccable
/plugin install impeccable@pbakaus/impeccable
```

If you'd rather have it as plain skill files (works in Cursor, Codex CLI, Gemini CLI, Copilot too):

```bash
npx impeccable install
```

It ships 17 commands. The four you'll use constantly:

```
/audit      point it at a page, get a list of what's wrong
/polish     tighten spacing, type and alignment without changing layout
/bolder     push contrast, scale and confidence up
/quieter    strip decoration, reduce weight, calm it down
/simplify   remove elements that aren't earning their space
```

**2. Taste (`Leonxlnx/taste-skill`).** The anti-slop layer. It's a bundle of design skills (brand kits, motion rules, redesign audits, pre-flight checks) that fire before Claude writes markup, so it picks a direction rather than defaulting to one.

```bash
npx skills add Leonxlnx/taste-skill
```

That `npx skills` CLI is the open Agent Skills installer (the `skills` npm package). It drops the skill files into `.claude/skills/` for you. Works with Claude Code, Cursor, Codex, Gemini CLI and OpenCode from the same install.

**3. Playwright MCP.** This is the one people skip and it's the one that matters most. Without it Claude is writing CSS blind. With it, Claude opens a real Chromium, loads your page, screenshots it, and reads the screenshot back.

```bash
claude mcp add playwright npx @playwright/mcp@latest
```

Then install the browser binary once, or the first run fails with a confusing error:

```bash
npx playwright install chromium
```

Restart Claude Code, run `/mcp`, and you should see `playwright` connected. It gives Claude navigation, clicking, form filling, console output, network requests and screenshots, plus `browser_run_code_unsafe` if you want it running raw Playwright scripts.

**4. Awesome Design (`VoltAgent/awesome-design-md`).** Not a plugin. It's a library of 73 `DESIGN.md` files, each one a full teardown of a real brand's system: font stacks, complete type hierarchy tables, semantic colour roles with hex values, button and card and input states, spacing scale, grid, shadow system, breakpoints, plus explicit do's and don'ts. Apple, Vercel, Linear-adjacent tools, Stripe-adjacent tools, Figma, Framer, Nike, Tesla, Raycast, Supabase, and a couple of deliberately weird ones (Dell 1996, Nintendo 2001).

There is no install command. You copy the file:

```bash
mkdir -p design/references
curl -sL https://raw.githubusercontent.com/VoltAgent/awesome-design-md/main/sites/vercel/DESIGN.md \
  -o design/references/vercel-DESIGN.md
```

Then tell Claude it exists. That's covered in the taste folder section below.

**5. img2threejs (`img2threejs/img2threejs`).** Takes a reference image of an object and rebuilds it as a procedural Three.js model in code. Not a mesh export, actual TypeScript: a factory function returning a `THREE.Group` with an editable hierarchy you can animate. 4.2k stars. Python 3.10+ only, no GPU.

```bash
git clone https://github.com/hoainho/img2threejs.git ~/.claude/skills/img2threejs
```

That clone path is the one in the project's own README (the repo lives at `img2threejs/img2threejs` and the README points the clone at `hoainho/img2threejs`, so if one 404s, try the other). Invoke it like this:

```
/img2threejs Rebuild this object as a Three.js model, keep proportions, angles, and colours.
```

> **Rule of thumb:** install Playwright first, Impeccable second, everything else when you have a specific job for it. Five plugins loaded and none of them used is just context tax.

---

## Step 1: build the taste folder

This is the part from the GENIUS reel and it's the best twenty minutes you will spend on this whole stack. You are building a folder of things you like, in your repo, that Claude can actually open.

Claude Code reads images. Screenshots are not decoration here, they're input.

```
your-project/
├── CLAUDE.md
├── design/
│   ├── TASTE.md                  <- the written rules, you write this once
│   ├── tokens.css                <- the system (Step 3)
│   ├── references/
│   │   ├── 01-hero-linear.png
│   │   ├── 02-pricing-stripe.png
│   │   ├── 03-nav-vercel.png
│   │   ├── 04-editorial-type.png
│   │   ├── 05-dark-dashboard.png
│   │   ├── vercel-DESIGN.md      <- from awesome-design-md
│   │   └── apple-DESIGN.md
│   └── screenshots/              <- Playwright writes here, you never touch it
│       ├── home-desktop.png
│       └── home-mobile.png
└── src/
```

Rules for the references folder, learned the annoying way:

- **8 to 15 images. Not 60.** Past about fifteen the set stops having a point of view and Claude averages them, which is exactly the problem you were solving.
- **Full-page screenshots, not crops.** A cropped button teaches nothing about spacing. The spacing is the design.
- **Name them by what you want from them.** `03-nav-vercel.png` tells Claude the file is about navigation. `Screenshot 2026-08-14 at 11.03.42.png` tells it nothing.
- **Include one you hate**, named `00-avoid-generic-saas.png`. Negative examples are load-bearing.

Pinterest, Dribbble, X, Mobbin, Godly, Land-book, Refero. Screenshot with Cmd+Shift+4 on Mac, or use the full-page capture in Chrome DevTools (`Cmd+Shift+P`, then "Capture full size screenshot").

Now the file that makes Claude actually read all of it. Put this in `design/TASTE.md`:

```markdown
# Taste

## Read this before writing any UI

Before you write markup or CSS for this project:

1. Open every image in `design/references/`. Look at them. Do not skip this.
2. Read `design/tokens.css`. Every value you use must come from it.
3. Read any `*-DESIGN.md` in `design/references/` for component and state rules.

## What this project looks like

- Editorial, not SaaS. Type-led. Big headline, real paragraph, generous air.
- One accent colour. It is used for actions only, never for decoration.
- Whitespace is the design. When in doubt, remove an element and add space.
- Motion explains a change of state. It never announces itself.

## Banned by default

- Gradient text and gradient backgrounds
- Emoji as icons
- Three-column feature card grids with an icon on top
- Drop shadows on anything that is not floating above the page
- `border-radius` above 16px on anything that is not a pill button or an avatar
- More than two font weights on one screen
- Centre-aligned body copy longer than two lines

If a brief genuinely requires one of these, say so and ask first.
```

Then one line in `CLAUDE.md` so it loads every session:

```markdown
## Design

Read `design/TASTE.md` before any UI work. It is not optional.
All values come from `design/tokens.css`. Never invent a hex, a px, or a duration.
```

> **Rule of thumb:** the taste folder is the only part of this stack you can't copy from someone else. The plugins are the same for everybody. The folder is why your sites won't look like theirs.

---

## Step 2: turn a site you love into a real token block

This is the SLOP reel. Don't ask Claude to "make it look like Linear." Have it extract the rules first, write them down, and then build from the written rules.

Screenshot the site (full page, desktop and mobile), drop both into `design/references/`, and run this:

```
Read these screenshots. I want the design rules behind them, not a description.

Produce a file at design/references/<sitename>-DESIGN.md with these sections and
nothing else:

## Typography
- Font families you can identify or your best guess with reasoning
- The full size scale in px, every distinct size you can see, smallest to largest
- The ratio between steps if there is one
- Line height for headings and for body, as unitless numbers
- Letter spacing for hero, headings, body and small caps labels, in em
- Weights used, and where each one appears

## Spacing
- The base unit (4px or 8px, tell me which and how you can tell)
- Vertical gap between sections, desktop and mobile
- Padding inside cards and buttons
- Max content width, and the measure of body text in ch

## Colour
Give me roles, not names. bg, surface, surface-sunken, border, border-strong,
text, text-muted, text-faint, accent, accent-hover, accent-contrast, focus.
Hex for each. If you are estimating from a screenshot, mark it "approx".

## Shape and depth
- Border radius values in use, and which components get which
- Border widths and colours
- Shadow values, written as real CSS. If there are no shadows, say so.

## Motion
- What animates, and what does not
- Durations in ms and easing curves as cubic-bezier
- Anything that is scroll-driven

## Rules
Ten short imperative rules that would let someone rebuild this look from scratch
without ever seeing it. Things like "the hero headline is the only element above
64px" or "borders do the work shadows would normally do".

## Do not copy
Three things about this site that are specific to their brand and would look
wrong on ours.

Where you are inferring rather than measuring, write (inferred). Do not fill gaps
with plausible values.
```

That last paragraph is the whole trick. Without it you get a beautiful, confident, entirely invented document.

> **Rule of thumb:** extract to a file, then build from the file. Never build straight from the screenshot. The file is what you edit when the output is off, and it's what makes the second page match the first.

---

## Step 3: the design system, filled in and ready to paste

Here's a complete working system. Real values, not placeholders. Drop it at `design/tokens.css`, then edit the colour roles and the font stack to be yours. The scales you can mostly leave alone.

```css
/* design/tokens.css */

:root {
  /* ---- Type ---------------------------------------------------------- */
  /* Scale: 1.25 major third, base 17px. Every size below is on the scale
     or is a deliberate exception, noted inline. */
  --font-sans: "Inter Tight", Inter, system-ui, -apple-system, sans-serif;
  --font-mono: ui-monospace, "SF Mono", "Berkeley Mono", monospace;

  --text-xs: 0.75rem; /* 12px  labels, captions, legal */
  --text-sm: 0.875rem; /* 14px  secondary body, table cells */
  --text-base: 1.0625rem; /* 17px  body. not 16. 17 reads calmer */
  --text-lg: 1.3125rem; /* 21px  lead paragraph, card titles */
  --text-xl: 1.625rem; /* 26px  h3 */
  --text-2xl: 2.0625rem; /* 33px  h2 */
  --text-3xl: 2.5625rem; /* 41px  h1 on mobile */
  --text-4xl: 4rem; /* 64px  hero, desktop only */

  --leading-hero: 1.02;
  --leading-tight: 1.15;
  --leading-snug: 1.3;
  --leading-body: 1.55;

  --tracking-hero: -0.032em; /* big type always needs negative tracking */
  --tracking-head: -0.018em;
  --tracking-body: 0;
  --tracking-label: 0.08em; /* small caps labels only */

  --weight-body: 400;
  --weight-medium: 500;
  --weight-head: 620; /* not 700. 700 is heavy on most sans */

  /* ---- Space --------------------------------------------------------- */
  /* 4px base, 8px rhythm. Nothing between steps. */
  --space-1: 0.25rem; /*   4px */
  --space-2: 0.5rem; /*   8px */
  --space-3: 0.75rem; /*  12px */
  --space-4: 1rem; /*  16px */
  --space-5: 1.5rem; /*  24px */
  --space-6: 2rem; /*  32px */
  --space-7: 3rem; /*  48px */
  --space-8: 4rem; /*  64px */
  --space-10: 6rem; /*  96px */
  --space-12: 8rem; /* 128px  section gap, desktop */
  --space-16: 12rem; /* 192px  hero top/bottom, desktop */

  /* ---- Colour, by role ----------------------------------------------- */
  --bg: #fbfbf9;
  --surface: #ffffff;
  --surface-sunken: #f2f1ed;
  --border: #e4e2dc;
  --border-strong: #c8c5bc;
  --text: #14140f;
  --text-muted: #5b5951;
  --text-faint: #8a877d;
  --accent: #1b4d3e;
  --accent-hover: #143a2e;
  --accent-contrast: #ffffff;
  --focus: #2f6fed;
  --danger: #b3261e;

  /* ---- Shape --------------------------------------------------------- */
  --radius-sm: 6px; /* inputs, small buttons */
  --radius-md: 10px; /* cards, panels */
  --radius-lg: 16px; /* modals, media */
  --radius-pill: 999px; /* pills, avatars */
  --border-hairline: 1px;

  /* ---- Depth --------------------------------------------------------- */
  /* Two levels. If you need a third, you have a layout problem. */
  --shadow-1: 0 1px 2px rgb(20 20 15 / 0.05), 0 1px 1px rgb(20 20 15 / 0.04);
  --shadow-2: 0 8px 24px rgb(20 20 15 / 0.08), 0 2px 6px rgb(20 20 15 / 0.05);

  /* ---- Motion -------------------------------------------------------- */
  --dur-fast: 120ms; /* hover, focus, colour */
  --dur-base: 220ms; /* reveal, expand, transform */
  --dur-slow: 420ms; /* page and route transitions only */
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);

  /* ---- Layout -------------------------------------------------------- */
  --measure: 68ch; /* max body line length */
  --container: 1180px;
  --gutter: var(--space-5);
}

@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    --bg: #0e0e0c;
    --surface: #171715;
    --surface-sunken: #0a0a09;
    --border: #262622;
    --border-strong: #3a3a34;
    --text: #f5f4f0;
    --text-muted: #a9a69c;
    --text-faint: #726f67;
    --accent: #4fd1a5;
    --accent-hover: #66e0b8;
    --accent-contrast: #0e0e0c;
    --shadow-1: 0 1px 2px rgb(0 0 0 / 0.4);
    --shadow-2: 0 8px 24px rgb(0 0 0 / 0.5);
  }
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

Add the usage rules underneath, in the same file, as a comment block. Claude reads comments:

```css
/* ---- How to use this file -------------------------------------------
 *
 * 1. No raw values in components. If you need a value that isn't here,
 *    add it here first with a comment saying why.
 * 2. Section rhythm: --space-12 between sections on desktop, --space-8 on
 *    mobile. Never a value in between.
 * 3. Only one element on a page uses --text-4xl. Usually the hero h1.
 * 4. Body copy is capped at --measure. Wide text is the fastest way to
 *    make a page feel cheap.
 * 5. Borders before shadows. --shadow-1 for cards that lift on hover,
 *    --shadow-2 only for things floating over the page. Nothing else.
 * 6. --accent is for actions. A heading is never the accent colour.
 * 7. Focus is always visible: 2px solid var(--focus), 2px offset.
 * ------------------------------------------------------------------- */
```

> **Rule of thumb:** the system is not the pretty part. The system is the constraint that stops the twentieth component from being invented from scratch.

---

## Step 4: stop one-shotting. Build five.

The GENIUS reel's third step, and the reason people's sites plateau. You are not going to prompt your way to the right design in one go, because you don't know what you want until you see three wrong ones.

```
Build five distinct versions of the hero section for <one-line description of the
product>. Read design/TASTE.md and design/tokens.css first.

Rules:
- Write them to src/variants/hero-01.html through hero-05.html, self-contained,
  each importing design/tokens.css. No framework, no build step.
- Every version uses only tokens. No new values.
- They must differ in STRUCTURE, not just colour:
  01  type-led, no image, left aligned, one line of copy under a huge headline
  02  split, copy left, single product visual right, hard vertical rule between
  03  centred, narrow measure, small eyebrow label above the headline
  04  full-bleed dark section, headline reversed out, single CTA
  05  editorial, headline overlapping the media, asymmetric grid
- One primary action per version. No secondary CTA anywhere.
- Each file gets an HTML comment at the top: the idea in one sentence, and what
  it is trading off.

Then use Playwright to screenshot all five at 1440x900 and 390x844, save to
design/screenshots/variants/, and show me the desktop set.
```

Pick one. Then this:

```
hero-03 is the direction. Generate four variations of it only:
- one with tighter vertical rhythm (drop one step on every gap)
- one with the headline one size larger and the measure one step narrower
- one with the eyebrow label removed and the CTA moved above the fold line
- one with the accent used on the eyebrow instead of the button

Same screenshot pass. Show me all four side by side.
```

Two rounds of that and you're at something nobody would guess was generated.

> **Rule of thumb:** five versions costs about the same as one careful prompt and gets you somewhere a careful prompt can't. Divergence first, then convergence. Never both at once.

---

## Step 5: the design loop

This is the part that makes the whole stack work, and it needs the Playwright MCP from earlier. Claude builds, screenshots what it built, opens both its screenshot and your reference, scores the gap, fixes the biggest item, and repeats.

Paste this whole thing:

```
Run a design loop on http://localhost:3000 until it passes or you hit 5 rounds.

Setup, once:
- Read design/TASTE.md and design/tokens.css.
- Open design/references/03-nav-vercel.png and 01-hero-linear.png. These are the
  standard. We are matching their discipline, not their brand.

Each round:
1. Use Playwright to navigate to the page. Screenshot at 1440x900 and at
   390x844. Save to design/screenshots/round-N-desktop.png and -mobile.png.
2. Open both screenshots and look at them.
3. Score the build out of 5 on each of these, and write one specific sentence of
   evidence per score. No score without evidence.
   - Type: is there a real hierarchy, or three sizes that are all nearly the same?
   - Rhythm: are vertical gaps on the scale, and is section spacing consistent?
   - Density: is there enough air, and is the air distributed or all in one place?
   - Restraint: how many colours, weights, radii and shadow levels are in play?
   - Alignment: does everything sit on a shared grid, or is it close-but-not?
   - Focus: is there exactly one primary action visible?
4. Take the single lowest score. Fix only that. Say what you are changing and
   what token value you are changing it to before you edit.
5. Re-screenshot and re-score. If the score did not move, revert the change and
   try a different fix. Do not stack failed fixes.

Stop when every category is 4 or higher, or after 5 rounds. Then print a table of
round-by-round scores so I can see what moved.

Do not add features. Do not add sections. Do not add copy. This loop only changes
type, space, colour and shape.
```

The "fix only the lowest score" constraint is doing real work. Without it Claude changes eleven things per round, the score goes up, and neither of you knows which change did it.

Save it as a project skill so you don't paste it again:

```bash
mkdir -p .claude/skills/design-loop
```

```markdown
---
description: Screenshot the running app with Playwright, score it against design/references, fix the single worst category, repeat. Use when the user asks to polish, audit, or improve how a page looks.
allowed-tools: Read, Edit, Glob, Grep
---

<paste the loop prompt above here as the body>
```

Save that as `.claude/skills/design-loop/SKILL.md`. Claude Code picks up new skill files inside the running session, no restart needed. Then it's just `/design-loop`.

> **Rule of thumb:** a design loop without screenshots is a code review. The whole point is that Claude sees the thing.

---

## Worked example: the default page, and the same page after

Here's an actual before and after. The before is what you get from "build me a landing page for a scheduling tool" with nothing installed.

**Before.** The generated CSS, abbreviated to the parts that matter:

```css
body {
  font-family: Inter, sans-serif;
  background: #fff;
  color: #111827;
}
.hero {
  padding: 80px 24px;
  text-align: center;
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
}
.hero h1 {
  font-size: 48px;
  font-weight: 700;
  color: #fff;
  margin-bottom: 16px;
}
.hero p {
  font-size: 18px;
  color: #e0e7ff;
  margin-bottom: 32px;
}
.btn {
  background: #fff;
  color: #6366f1;
  padding: 12px 24px;
  border-radius: 8px;
  font-weight: 600;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}
.features {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
  padding: 64px 24px;
}
.card {
  background: #f9fafb;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  text-align: center;
}
.card h3 {
  font-size: 20px;
  font-weight: 600;
  margin-bottom: 8px;
}
.card p {
  font-size: 16px;
  color: #6b7280;
}
```

What the loop scored it: Type 2 (48 / 20 / 18 / 16 is four sizes with no relationship), Rhythm 2 (80, 64, 32, 24, 16, 8 with no base unit), Density 2 (all the air is vertical padding, none is inside elements), Restraint 1 (gradient plus two shadow levels plus centred everything), Alignment 3, Focus 3.

**The prompt that fixed it**, given after `design/tokens.css` existed:

```
Rebuild this page against design/tokens.css. Structure stays. Nothing new gets added.

Specifically:
- Kill the gradient. Hero background is var(--bg). The page has one accent and it
  is only on the primary button.
- Hero: left aligned, not centred. Headline var(--text-4xl) at
  var(--leading-hero) and var(--tracking-hero). Subhead var(--text-lg),
  var(--text-muted), capped at var(--measure).
- Vertical rhythm: var(--space-16) above and below the hero, var(--space-12)
  between sections, var(--space-5) between elements inside a section. Nothing
  off the scale.
- Feature cards: remove the shadow. One hairline border, var(--border), radius
  var(--radius-md), padding var(--space-5). Left align the text. Remove the icons.
- Card title var(--text-lg) at var(--weight-head), body var(--text-base) at
  var(--text-muted). Two weights on the page total.
- Button: var(--accent) background, var(--accent-contrast) text, radius
  var(--radius-sm), padding var(--space-3) var(--space-5). Hover is
  var(--accent-hover) over var(--dur-fast) var(--ease-out). No shadow, no scale.
- Add a visible focus ring: 2px solid var(--focus), 2px offset, on every
  interactive element.

Then run the design loop.
```

**After.** Same structure, different object:

```css
body {
  font-family: var(--font-sans);
  background: var(--bg);
  color: var(--text);
}

.hero {
  padding: var(--space-16) var(--gutter);
  max-width: var(--container);
  margin-inline: auto;
}
.hero h1 {
  font-size: var(--text-4xl);
  line-height: var(--leading-hero);
  letter-spacing: var(--tracking-hero);
  font-weight: var(--weight-head);
  max-width: 14ch;
  margin: 0 0 var(--space-5);
}
.hero p {
  font-size: var(--text-lg);
  line-height: var(--leading-body);
  color: var(--text-muted);
  max-width: var(--measure);
  margin: 0 0 var(--space-6);
}

.btn {
  background: var(--accent);
  color: var(--accent-contrast);
  padding: var(--space-3) var(--space-5);
  border-radius: var(--radius-sm);
  font-weight: var(--weight-medium);
  border: 0;
  transition: background var(--dur-fast) var(--ease-out);
}
.btn:hover {
  background: var(--accent-hover);
}
.btn:focus-visible {
  outline: 2px solid var(--focus);
  outline-offset: 2px;
}

.features {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-5);
  padding: var(--space-12) var(--gutter);
  max-width: var(--container);
  margin-inline: auto;
}
.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: var(--space-5);
}
.card h3 {
  font-size: var(--text-lg);
  font-weight: var(--weight-head);
  letter-spacing: var(--tracking-head);
  margin: 0 0 var(--space-2);
}
.card p {
  font-size: var(--text-base);
  line-height: var(--leading-body);
  color: var(--text-muted);
  margin: 0;
}

@media (max-width: 720px) {
  .hero {
    padding: var(--space-10) var(--gutter);
  }
  .hero h1 {
    font-size: var(--text-3xl);
  }
  .features {
    grid-template-columns: 1fr;
    padding: var(--space-8) var(--gutter);
  }
}
```

Scores after two rounds: Type 5, Rhythm 5, Density 4, Restraint 5, Alignment 4, Focus 5.

Count what changed. No new sections. No new copy. No illustration. Zero shadows. The page went from generated-looking to designed-looking on spacing, type and restraint alone, and every single value in the after block is a token.

> **Rule of thumb:** the fix is almost never "add something." It's nearly always remove a colour, remove a shadow, remove a font weight, and double a gap.

---

## Figma to working site (the KILLER add-on)

Everything above builds toward screenshots you collected. If you (or your designer) already have the design in Figma, skip the guessing. Figma runs an official MCP server, so Claude reads the actual frame (layers, variables, spacing) instead of a picture of it.

**The install (checked September 2026).** Figma's remote server, one line:

```bash
claude mcp add --scope user --transport http figma https://mcp.figma.com/mcp
```

Then run `/mcp` inside Claude Code, select `figma`, hit Authenticate and allow access in the browser. The remote server works from a link to a frame (right-click the frame, Copy link to selection). The desktop Dev Mode server can read your live selection instead, but the link route works from anywhere.

**Plan reality check.** Real use needs a paid plan with a Dev or Full seat. Professional gets 200 tool calls a day. View and Collab seats get a handful a month (6 on paid plans), which one build will eat. Check your seat before you blame the setup.

**The prompt.** Frame link in, tested page out:

```
Figma frame: <paste the link, it must include node-id>

1. Use the Figma MCP. Call get_design_context and get_variable_defs on this frame,
   then get_screenshot and save it to design/references/figma-frame.png.
2. Map every Figma variable and style to design/tokens.css. Where a Figma value
   matches an existing token, reuse the token. Where it doesn't, add a new token
   with a comment naming the Figma variable it came from. No raw values in
   components.
3. Build the page in <stack and file path> using only tokens. Match the frame's
   layout, not Figma's absolute positioning: use flex and grid.
4. Use Playwright to screenshot the build at the frame's width. Save to
   design/screenshots/figma-round-N.png.
5. Open the Figma screenshot and yours side by side. List every visible
   difference in type, spacing, colour and alignment, with the measured value
   from each. Fix the biggest one only, then re-screenshot.
6. Stop when no difference is over 4px, or after 5 rounds. Print a table of
   what changed per round.

Do not invent content that isn't in the frame. If an asset is missing, use
download_assets or leave a labelled placeholder and tell me.
```

Same loop as Step 5, except the reference is the source file instead of a screenshot you took.

**When the Figma part breaks:**

- **Tools stop responding or you get a rate limit error mid-build.** You've hit your seat's quota. Every loop round costs calls, so either get a Dev seat or run `get_design_context` once, save the output to `design/references/figma-context.md`, and point later rounds at that file.
- **The build is a pile of absolutely positioned divs.** The frame has no auto layout, so Claude copied coordinates. Add auto layout to the frame in Figma first, or add "convert every absolute position to flex or grid" to step 3.

> **Rule of thumb:** Figma gives Claude the exact values, Playwright makes it prove it hit them. Either one alone is still guessing.

---

## Troubleshooting

**The plugin installed but Claude never uses it.** Run `/plugins` and check it's enabled, not just installed. If it's a skill rather than a plugin, run `/skills` and look for it in the list. If it's there and still not firing, the description isn't matching your phrasing. Invoke it explicitly by name once (`/audit`, `/polish`) and Claude will keep it in context for the rest of the session. If you added the skill file by hand while Claude Code was running, `SKILL.md` edits get picked up live, but if you created the top-level `.claude/skills/` directory for the first time this session, restart so Claude Code starts watching it.

**Playwright fails with "browser not found" or "Executable doesn't exist."** The MCP server installed, the browser binary didn't. Run `npx playwright install chromium`. On Linux you may also need `npx playwright install-deps`. Confirm the server is actually connected with `/mcp` before blaming the browser.

**Playwright connects but screenshots come back blank or half-rendered.** Your page is rendering after Playwright captured. Tell Claude to wait for a real element rather than a timeout:

```
Before screenshotting, wait for the h1 in the hero to be visible, then wait 300ms
for fonts to settle. If the screenshot is blank, check the console output and
tell me the error instead of retrying.
```

Blank on a Next.js or Vite dev server usually means the dev server isn't running. Claude will happily screenshot a connection error page and score it.

**Claude keeps ignoring the design system.** Three causes, in order of likelihood. One: `tokens.css` isn't imported in the file it's editing, so the variables resolve to nothing and it silently falls back to raw values. Two: the reference to `TASTE.md` is in a chat message from forty turns ago, not in `CLAUDE.md`. Three: you asked for a feature, not a design change, and it reached for defaults. The fix that works every time is making the rule checkable:

```
Before you finish, grep your own diff for raw values. Any hex code, any px value,
any ms duration that is not inside design/tokens.css is a bug. List every one you
find and replace it with the nearest token. If there is no nearest token, tell me
and stop.
```

**Everything still looks like a template.** Almost always one of these four:

- Your reference folder is all the same kind of site. Fifteen SaaS landing pages average out to a SaaS landing page.
- You're using three or more font weights. Drop to two.
- Your section gaps are all the same value. Rhythm needs variation: a hero gets `--space-16`, a body section gets `--space-12`, a tight related pair gets `--space-5`.
- Your body text is running full width. Cap it at `--measure`. This one alone fixes more pages than any other single change.

**Impeccable's `/polish` made it worse.** It's tightening toward its own defaults, not yours. Give it the constraint first: "run /polish but every value must come from design/tokens.css and you may not change the layout."

**img2threejs produces a blob that doesn't resemble the reference.** It's built for hard-surface objects with clear geometry, photographed straight on. A dark, cluttered, or heavily angled photo gives it nothing to work with. Reshoot or re-crop on a plain background before you blame the skill.

---

## Try this in the next 10 minutes

- [ ] Make `design/references/`, drop 8 full-page screenshots in it, and write the 20-line `TASTE.md` from Step 1
- [ ] Run `claude mcp add playwright npx @playwright/mcp@latest` then `npx playwright install chromium`, and ask Claude to screenshot any page you own
- [ ] Paste `tokens.css` into your project and run the design loop on one existing page

Do those three and the plugins are just conveniences. The folder, the tokens and the loop are the actual system.
