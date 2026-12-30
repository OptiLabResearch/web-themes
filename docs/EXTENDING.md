# Extending Themes & Design Styles

## Adding a New Color Theme

1. Create `src/css/themes/<id>.css` defining light tokens under `[data-theme="<id>"]` and dark tokens under `[data-theme="<id>"][data-mode="dark"]`.
   - `scripts/build.mjs` automatically generates the matching `@media (prefers-color-scheme: dark)` parity block for pure-CSS system mode.
2. Register the theme ID and preview swatches in `src/js/schema.js` and add the filename to `THEME_FILES` in `scripts/build.mjs` and `scripts/wcag-audit.mjs`.
3. Update `THEMES` in `src/js/init.js` and `ThemeId` in `types/index.d.ts`.
4. Run `npm test` to rebuild and verify all WCAG 2.2 AA contrast checks.

## Adding a New Design Style

1. Create `src/css/styles/<id>.css` defining style geometry, typography, and shadow overrides under `[data-style="<id>"]`.
2. Register the style in `src/js/schema.js`, `src/js/init.js`, `scripts/build.mjs`, and `types/index.d.ts`.
3. Add a preview modifier `.wt-picker-style-preview--<id>` in `src/css/picker.css`.
4. Run `npm test && npm run test:e2e`.
