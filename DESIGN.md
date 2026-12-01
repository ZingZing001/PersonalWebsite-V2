---
name: Johnson Zhang · Event Data Recorder
description: A career read back off a recorder; graph paper, a graphite trace, amber for the live state.
colors:
  paper: "hsl(140 12% 92%)"
  paper-sheet: "hsl(140 16% 96%)"
  graphite: "hsl(210 16% 12%)"
  graphite-muted: "hsl(207 12% 32%)"
  channel-teal: "hsl(184 52% 24%)"
  hairline: "hsl(150 8% 76%)"
  grid-minor: "hsl(150 12% 86%)"
  grid-major: "hsl(150 10% 80%)"
  live-amber: "hsl(38 96% 46%)"
  night: "hsl(204 18% 7%)"
  night-sheet: "hsl(206 17% 10%)"
  night-ink: "hsl(143 13% 88%)"
  night-muted: "hsl(146 8% 62%)"
  night-teal: "hsl(178 42% 58%)"
  night-hairline: "hsl(206 14% 20%)"
  night-amber: "hsl(40 98% 50%)"
typography:
  display:
    fontFamily: "Overpass, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(3rem, 8.5vw, 6rem)"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.035em"
  section:
    fontFamily: "Overpass, ui-sans-serif, system-ui, sans-serif"
    fontSize: "3rem"
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Overpass, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.65
  readout:
    fontFamily: "Overpass Mono, ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: "0.04em"
  annotation:
    fontFamily: "Overpass Mono, ui-monospace, monospace"
    fontSize: "0.65625rem"
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: "0.06em"
  key-label:
    fontFamily: "Overpass, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
    lineHeight: 1
  mark:
    fontFamily: "Overpass, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 800
    lineHeight: 1
rounded:
  hard: "2px"
  dot: "9999px"
spacing:
  gutter: "1.25rem"
  gutter-md: "2.5rem"
  section: "7rem"
  wrap: "76rem"
components:
  key-primary:
    backgroundColor: "{colors.graphite}"
    textColor: "{colors.paper}"
    typography: "{typography.key-label}"
    rounded: "{rounded.hard}"
    padding: "8px 18px"
    height: "44px"
  key-primary-hover:
    backgroundColor: "{colors.channel-teal}"
    textColor: "{colors.paper-sheet}"
  key-ghost:
    backgroundColor: "{colors.paper-sheet}"
    textColor: "{colors.graphite}"
    rounded: "{rounded.hard}"
    padding: "8px 18px"
    height: "44px"
  sheet:
    backgroundColor: "{colors.paper-sheet}"
    rounded: "{rounded.hard}"
  field:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.graphite}"
    rounded: "{rounded.hard}"
    height: "44px"
---

# Design System: Johnson Zhang · Event Data Recorder

## Overview
The portfolio reads like an event data recorder played back. The ground is engineering graph paper. A graphite trace runs across the hero and spikes at each career event, and every role, project and post is a timestamped entry in a log. The world comes from his work (in-vehicle telemetry, crash detection) and his positioning: architecture first, AI-accelerated, close to the customer. Home is Experience mode, the blog is Read mode, and Ask Me is Operate mode. Tokens live in `src/index.css` as HSL triplets; the values above mirror them.

## Colors
Restrained: tinted neutrals plus two inks.
- **Paper / Night:** the ground in each theme. The theme follows the system until the visitor toggles it.
- **Graphite / Night ink:** all primary text, the trace, and the primary key fill.
- **Channel teal:** links, the primary key's hover state, and organisation names in the log.
- **Live amber:** only the live state: the current role's dot and tick, the "now" end of the trace, the active nav underline, focus rings and selection. Never use it as decoration or for body text.
- No violet anywhere (taste-skill ban).

## Typography
- Overpass (Highway Gothic lineage) for everything; variable weights are self-hosted in `src/assets/fonts`.
- Display at weight 800 with tight tracking; section headings at 800 and 3–3.75rem.
- Body at 1.0625–1.125rem, line-height 1.65–1.75, measure 65–75ch.
- Overpass Mono appears only in `readout` (12px, uppercase, tabular numerals) for dates, channel labels, stacks and meta, and in `annotation` (10.5px, wider tracking) for footnotes on the trace such as the GTA step lane. Never set prose in mono.

## Layout
- One `.wrap` (max 76rem; 1.25rem gutters, 2.5rem from md) gives every section equal left and right edges.
- Sections are separated by a hairline top border and 5–7rem of vertical padding.
- Logs use a two-column grid: an 11rem time column, then content.
- Projects are alternating 6/6 rows, not a card grid.
- The hero trace shows from `lg` (1024px) up. Below that it becomes a tappable event list, and the actions move above it.

## Elevation & Depth
Flat paper. The only raised surface is the `sheet` (contact form, chat panel, blog article): a hairline border plus a soft offset shadow, `0 1px 2px` and `0 8px 24px -12px` of the ink at low alpha. No glass, no glows, no zero-offset halos.

## Shapes
- Hard 2px corners on keys, fields, sheets and images.
- Circles only for the live dot and the avatar.
- Rules are 1px hairlines, with a 1px graphite rule opening each log.
- No one-sided accent bars on boxes.

## Components
- **Key:** an instrument button with a 44px minimum height. It scales to 0.97 on press over 160ms with ease-out (`cubic-bezier(0.23,1,0.32,1)`). Hover changes colour only, and only on pointer devices.
- **Trace (hero):** an SVG with a deterministic damped ring-down per event. It's revealed once with `clip-path: inset()` over 1.8s ease-out. Each label is an anchor deep-linking into `#work`. The live dot pings three times, then rests. With reduced motion, everything is drawn static.
- **Log row (`PostRow`, work log):** a readout date, a bold title, muted body and readout meta.
- **Field:** a paper fill with a hairline border. Focus shows a teal border plus a 3px teal ring, and the caret is amber.
- **Avatar (Ask Me):** a hairline ring at idle, a teal pulse while thinking, an amber pulse while speaking.

## Do's and Don'ts
- Do show the real thing: verified numbers, real photos, live links.
- Do keep every image caption-free.
- Don't add scroll-triggered fade-ins, parallax, scroll-jacking or a section-wide stagger. The hero trace is the one authored moment.
- Don't put an eyebrow or kicker above a heading, use gradient text, or use icon-tile card grids.
- Don't use internal EROAD system names, ops details or partner names in public copy.
- The grid background is deliberate: this is a measurement surface. Impeccable's detector flags it as an advisory; it stays.
