# CLAUDE.md - starter-demo.krapp.dev

This file comes from the web-starter template and `copier update` keeps it in
step: do not edit it here. What belongs to this site (who it is for, its own
traps) lives in `docs/site.md`, imported below. A practice that would help
every site goes to web-starter as a pull request.

@docs/site.md

## Rule: keep the context in this repo

Everything decided, built or learned that gives context goes into
`docs/site.md` or `docs/`:

- `docs/contexto.md`: who the site is for, what should happen to a visitor,
  the voice, and the sources (posts, documents) the copy may use.
- `docs/decisiones.md`: decision log, newest last, with the reason for each.
- `docs/referencias/`: the reference sites studied (screenshot, URL, what we
  take and what we do not).
- `docs/mocks/`: the approved mocks. They are the visual source of truth, and
  e2e tests read their expected texts from them.
- `docs/superpowers/specs/` and `plans/`: designs and plans, dated.

When a conversation settles something, update the matching file in the same
turn. When something costs time that the code does not explain, add one bullet
to "Traps and practices" in `docs/site.md` before finishing the task.

## Hard rules

- **Privacy first** when the site touches people: no names, photos or counts
  tied to people unless the owner says so in writing.
- **No em dashes** in copy, code, or docs. No Latin abbreviations.
- **Avoid the generic AI look.** `DESIGN.md` is the only source of colors,
  fonts, radius and spacing (`npm run tokens` after editing it). The anti AI
  look test (`tests/anti-ai-look/`) fails on the usual tells. Exceptions go in
  `tests/anti-ai-look.exceptions.ts` with a reason.
- **Use the screen on desktop.** Every page fills wide screens (1440 and
  2560 px), not a reading column with the rest empty; long text keeps a
  readable line length (`max-width` in `ch`). Mocks show 375, 1440 and
  2560 px from the first round.
- **Copy states only what the sources say** (`docs/contexto.md`). Do not
  invent policies, promises or framing. Every text in a mock names its
  source, and texts Claude proposes are approved on their own.
- **Every page has a link preview**: a `card` in `src/og-cards.json`, a real
  description. The build fails otherwise.
- **All Cloudflare infrastructure is declared in OpenTofu** (`tofu`) under
  `infra/`. Never configure anything by hand in the Cloudflare UI.
- **Static by default.** A page renders on demand only when it reads live
  data (`export const prerender = false`): static pages are free and do not
  count against the Workers request quota.
- Copy is in Rioplatense Spanish (voseo), in the owner's own voice.

## Running it

Everything runs through devenv + direnv (Node 24, OpenTofu, Nix-built
Chromium for Playwright). Prefix commands with `direnv exec .` outside an
interactive shell. `.envrc.local` loads `~/.config/web-starter/cloudflare.env`:
never print or commit either.

- `npm run dev`: dev server. `npm run build` + `npm run preview`: production
  build served by workerd.
- `npm run check` (typecheck, Prettier, ESLint, DESIGN.md lint),
  `npm run test:run` (Vitest), `npm run test:e2e` (Playwright at 1280 and
  375 px with axe), `npm run test:visual` (screenshots at 375, 1280, 1440,
  2560). Run check, test:run, build and test:e2e before committing.
- `npm run tokens` after editing `DESIGN.md`; `npm run headers` after editing
  `src/lib/security-headers.ts`; `npm run og` renders the link preview cards
  (every build runs it).
- Infra: `infra/README.md` (first deploy, credentials, rollback).

## Working rules

- One pull request per repo per piece of work; follow-ups go to the open
  pull request, not a side one.
- Run suites only through the npm scripts, never hand-built commands. If a
  script lacks an option, add it to `package.json`.
- On battery, run the heavy suites (e2e, visual, build) in CI through the
  pull request and watch them with `gh pr checks --watch`.
- Before calling a page done: screenshots at 375, 1440 and 2560 px, compared
  with the mock at the same width, and the review of the text against the
  AI writing patterns (see the `new-website` skill).

## Resources that already solve things

- Utopia (https://utopia.fyi): fluid type and spacing scales with `clamp()`.
- SmolCSS (https://smolcss.dev) and Modern CSS Solutions
  (https://moderncss.dev): layouts and components in plain modern CSS.
- Inclusive Components (https://inclusive-components.design): accessible
  patterns (disclosure, tabs, menus).
- oklch.com: palettes with even contrast; check contrast with `a11y-audit`.
- Vercel Web Interface Guidelines (https://vercel.com/design/guidelines):
  the quality floor to review against before a pull request.
- An Open Graph validator (opengraph.xyz or Meta's Sharing Debugger).
  WhatsApp caches previews: a fixed image may need a new URL to show.

## Traps and practices (from web-starter)

Each one cost time once in a site built this way. Site-specific traps go in
`docs/site.md`.

**Testing and checking**

- Running `npx playwright test` directly reuses the last build: run
  `npm run test:e2e`, or new pages return 404.
- Find leftover processes with `pgrep -x workerd`, never `pgrep -f workerd`
  or `pkill -f workerd`: those match the shell whose command mentions
  workerd and kill it. The e2e teardown already stops the ones it started.
- `npm run test:e2e` deletes `.wrangler/state/v3/cache` before building.
  Deleting it while workerd runs breaks its cache database
  (`SQLITE_CANTOPEN`).
- To see real data locally after e2e runs: stop the preview server, delete
  `.wrangler/state/v3/cache`, restart, and load the page with a fresh query
  string; pages may send `max-age`.
- A planted violation is the way to check a "nothing breaks" test: the CSP
  test was proven by adding a blocked iframe and watching it fail.

**Accessibility and CSS**

- axe checks the contrast of `aria-hidden` text too. Draw decorative words
  with a pseudo-element and empty alt text (`content: "Sí" / ""`).
- Build composed strings in the frontmatter, not as adjacent `{}`
  expressions in markup: Astro leaves double spaces between them.
- A grid item that is itself a grid needs `align-content: start` in a
  multi-column row; otherwise the shorter item spreads its rows.
- Long links in narrow columns need `overflow-wrap: anywhere`.

**Build and platform**

- The lockfile is committed and CI runs `npm ci`. A fresh resolve without it
  once broke the build and the axe types: never delete `package-lock.json` to
  fix a conflict; run `npm install` instead.
- `assets.not_found_handling: "404-page"` in `wrangler.jsonc` serves the 404
  page only on a fully static site. Once a page sets `prerender = false`,
  remove it: it answers 404 before on-demand pages reach the Worker, and the
  Worker serves the 404 page itself.
- Static pages do not run middleware at request time: their headers come
  from `public/_headers`, on-demand pages get the same ones from
  `src/middleware.ts`.
- In `public/_headers`, a header set by two matching rules is joined with a
  comma (`max-age=0, ..., max-age=31536000, immutable`). A `Cache-Control`
  under `/*` needs `! Cache-Control` in the more specific rule. It also stops
  the adapter from adding its own `/_astro/*` immutable rule.
- A CSP console error about an inline script that calls
  `/cdn-cgi/challenge-platform/` only in production comes from the zone's
  Bot Fight Mode (JavaScript Detections), not from the site. Keep
  `no-transform` in every page's `Cache-Control`
  (`src/lib/security-headers.ts`): it stops that injection. It also stops
  Web Analytics' automatic setup, so the beacon is a script tag in
  `Base.astro`, fed by `src/analytics.json`.
- Satori (the link preview cards) sizes boxes as content-box: keep
  `boxSizing: "border-box"` on padded boxes or the last line leaves the
  image.
- The link preview image must stay under 300 KB: WhatsApp documents 600 KB,
  but previews have failed above 300 KB.

**Pull requests**

- Workers Previews are built only for pull requests against `main`. A branch
  built on another unmerged branch still targets `main` and carries its
  commits: merge in order and rebase the next one onto `main` first.
- Every page change appends to `docs/decisiones.md`, so the second of two
  parallel pull requests conflicts there. Keep both entries, in merge order.

**Template updates**

- `copier update` leaves conflicts as `<<<<<<<` markers inside files. A
  conflict in a template file the site never edited comes from formatting
  (sites made before web-starter v0.1.2): keep the "after updating" side,
  then `npx prettier --write .`. Files
  the site owns (`docs/`, `DESIGN.md`, `src/og-cards.json`, the card design,
  the home page, the lockfile) are never overwritten, but if one is deleted,
  the next update creates it again: keep an empty file to drop one.
- After an update that changed `package.json`, run `npm install` and commit
  the lockfile; run `npx prettier --write .` since rendered line breaks
  depend on the answers.
