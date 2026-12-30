# AGENTS.md — web-themes

Framework-independent appearance & theming library (`--wt-*` semantic tokens, 7 light/dark themes, 4 design styles, CSP-safe init, accessible picker Web Component).

## Commands
- `npm run build` — bundle CSS/JS into `dist/` (zero dependencies)
- `npm run audit:wcag` — verify 238 WCAG 2.2 AA contrast pairs across 14 palettes
- `npm run test:unit` — run `node --test tests/unit/*.test.mjs`
- `npm test` — build + WCAG audit + unit tests
- `npm run test:e2e` — requires local Playwright and Chromium. Verifies all 56 combos, mobile, reduced motion and forced colors, and captures screenshots.
- `npm run showcase` — serve interactive gallery locally at `http://127.0.0.1:4173`

## Constraints
- Zero runtime dependencies, zero global CSS resets, zero external font/network requests.
- Keep `src/css/themes/*.css` single-source; `scripts/build.mjs` auto-generates `@media (prefers-color-scheme: dark)` parity.
- Do not strip spaces around `+` in `minifyCss()` (breaks CSS `calc()`).
- Design direction & verified tokens: see [docs/DESIGN.md](docs/DESIGN.md).
- Always run `npm test` before tagging releases.
