---
version: alpha
name: ""
description: ""
colors: {}
typography: {}
rounded: {}
spacing: {}
---

# Design

This file is the only source of the site's design tokens. The YAML front
matter above follows the Google Labs DESIGN.md format
(https://github.com/google-labs-code/design.md). `npm run tokens` turns it
into `src/styles/tokens.css` and the font list, and a unit test fails when
they drift apart. Never write a color, font or size anywhere else.

Fill it **by hand, with the owner, after the reference and mock rounds**,
not before. A starter that already looked finished would let the design
skip the method.

## How to fill it

- **Two fonts, at most.** Name the running text style `body`. Each
  `typography` entry names a `fontFamily`; the
  build downloads every family through Fontsource and serves it from the
  site. Never Inter, Roboto, Arial or Georgia, and no labels in uppercase
  monospace: the anti AI look test rejects them.
- **Few colors**, with the names the base styles and the DESIGN.md linter
  expect: `primary` (main text), `neutral` (background), `accent` (the one
  accent), and at most one muted text color. Pick them in oklch (https://oklch.com) so contrast stays even, and
  check contrast with the `a11y-audit` plugin.
- **One radius.** Often `0`. A rounded card is the look to avoid; a shape
  that imitates a physical object can be an exception, listed in
  `tests/anti-ai-look.exceptions.ts` with the reason.
- **One spacing scale**, for example `4 8 12 16 24 32 48 64 96`.
- **Fluid sizes** for titles that grow on wide screens: generate them with
  Utopia (https://utopia.fyi) and write the `clamp()` values here.

Before accepting the palette, ask: is this a "tasteful default" (cream and
terracotta, all monochrome, beige with one muted green)? Those read as
machine-made too.

## What we keep

Say what the design keeps, not only what it avoids: the colors with their
role, the fonts and where each goes, the odd thing that makes this site its
own. Agents follow positive instructions better than lists of bans.

## Colors

## Typography

## Shape and spacing
