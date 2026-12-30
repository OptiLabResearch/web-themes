# DESIGN.md — web-themes

## Purpose & Audience
- **Audience:** Developers, designers, and self-hosted app maintainers integrating reusable theming across Vanilla HTML, React/Vite, Next.js, Flask, Tailwind, and shadcn/ui projects.
- **Primary Task:** Switch color theme, appearance mode (`light`, `dark`, `system`), and design style independently via `<wt-appearance-picker>` or the JS API, preview changes instantly on realistic UI components, and copy/apply the integration snippet.
- **Omit:** External webfonts, network requests, global CSS resets, decorative animation, and mandatory UI framework dependencies.

## Token Source & Measured Contrast
- **Single source of truth:** `src/css/tokens.css`, `src/css/themes/*.css`, and `src/css/styles/*.css` (built into `dist/` with auto-generated `@media (prefers-color-scheme: dark)` parity).
- **Schema version:** `--wt-schema-version: 1` (`data-wt-schema="1"`).
- **Contrast verification:** `npm run audit:wcag` checks normal text (`≥ 4.5:1`), status/button foregrounds (`≥ 4.5:1`), placeholder text (`≥ 4.5:1`), focus ring (`≥ 3.0:1`), and default and hovered input boundaries on surfaces (`≥ 3.0:1`) across all 7 themes × 2 modes (14 palettes).

## Typography & Spacing
- **System font stacks only (zero external licenses or network calls):**
  - Sans: `ui-sans-serif, system-ui, -apple-system, ...`
  - Serif (Editorial headings): `"Iowan Old Style", "Palatino Linotype", Palatino, Georgia, ...`
  - Mono: `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, ...`
- **Design styles (`data-style`):**
  - `modern` (default): `0.75rem` card radius, `0.5rem` control radius, subtle shadows.
  - `minimal`: `0.25rem` radius, flat surfaces, crisp hairline borders.
  - `editorial`: serif headings, relaxed section rhythm, understated flat surfaces.
  - `soft`: `1.25rem` card radius, pill buttons, gentle diffuse shadows.

## Component States (`<wt-appearance-picker>` & `.wt-*`)
- **Focus:** visible `--wt-ring-width` (`2px`, `3px` in `high-contrast`) outline with offset using `--wt-ring`.
- **Disabled:** `opacity: 0.52; cursor: not-allowed;` with no hover mutation.
- **Active/Selected:** `aria-checked="true"` / `aria-pressed="true"` with `--wt-accent-soft` + `--wt-accent` border + bold label (never color-only).
- **Error / Empty / Unavailable storage:** invalid saved JSON or out-of-whitelist values silently fall back to configured project defaults; blocked `localStorage` keeps in-memory state working cleanly.

## Accessibility & Responsive Constraints
- Keyboard: Arrow keys / Home / End navigate radiogroups inside the picker; `Escape` closes and returns focus to trigger; `Tab` stays trapped within the open dialog.
- Reduced motion: `@media (prefers-reduced-motion: reduce)` sets `--wt-duration-fast` and `--wt-duration-normal` to `0ms`.
- Forced colors: `@media (forced-colors: active)` removes shadows and adds explicit borders (`CanvasText` / `Highlight`).
- Mobile (`≤ 640px`): picker renders as a full-width bottom sheet with `calc(1.25rem + env(safe-area-inset-bottom, 0px))` padding; zero horizontal overflow verified at `390px` and `1280px`.

## Verification Screens
- `docs/assets/showcase-default-light.png` (1280×820)
- `docs/assets/showcase-paper-editorial.png` (1280×820)
- `docs/assets/showcase-nordic-dark-picker.png` (1280×820)
- `docs/assets/showcase-mobile-sheet.png` (390×844)
