# Changelog

All notable changes to `web-themes` follow [Semantic Versioning](https://semver.org/).

## [1.1.1] - 2026-12-30

- The appearance picker and its trigger now follow Light mode even when the
  operating system prefers dark mode.
- High Contrast spans the full theme row, and the Close button stays visible
  while the picker options scroll.

## [1.1.0] - 2026-12-30

- Appearance changes and resets now update other open tabs on the same origin
  that share a browser storage key.
- Programmatic controllers can opt out with `listenStorage: false`.
- Copied integration snippets keep the selected defaults during startup and
  after the picker mounts. The starter picker opens toward the page.
- The showcase preserves keyboard focus when switching options and gives
  clipboard-denied users a manual copy path.
- Input boundaries meet the strengthened contrast checks across all 14
  palettes, including hover states.

## [1.0.1] - 2026-12-30

### Added
- `CONTRIBUTING.md`, `SECURITY.md`, and `docs/DESIGN.md` (linked from `AGENTS.md`).
- Explicit numeric data labels on the showcase SVG bar chart.

### Changed
- Removed duplicate `dist/web-themes-picker.js` bundle; `web-themes/picker` now resolves to `dist/web-themes.js`.
- Removed unused `Series 5` item from the showcase line chart legend and refreshed screenshots.

## [1.0.0] - 2026-12-30

### Added
- Framework-independent semantic CSS token architecture (`--wt-*`, schema v1) with zero global resets.
- Three independent HTML data-attribute layers: `data-theme`, `data-mode` (plus `data-resolved-mode` and pure-CSS `@media (prefers-color-scheme: dark)` parity), and `data-style`.
- Seven light/dark theme families: `default`, `graphite`, `paper` (Flexoki-inspired), `nordic` (Nord-inspired), `forest`, `pastel` (Catppuccin-inspired), and `high-contrast`.
- Four design styles: `modern`, `minimal`, `editorial`, and `soft`.
- Opt-in `.wt-*` component classes (`components.css`) and optional document defaults (`base.css`).
- CSP-compatible synchronous FOUC-prevention script (`dist/web-themes-init.js`).
- Zero-dependency JS controller (`initAppearance`, `createAppearanceController`, `setTheme`, `setMode`, `setStyle`, `resetAppearance`, `subscribeAppearance`) with safe `localStorage` handling, storage namespaces, project defaults, and theme/style whitelists.
- Accessible appearance picker (`mountAppearancePicker`) and optional Shadow DOM Web Component (`<wt-appearance-picker>`).
- Tailwind v4, Tailwind v3, and shadcn/ui CSS adapters.
- Interactive showcase gallery with dashboard, SVG charts, tables, forms, dropdowns, native dialog, typography, notifications, and live token swatches.
- Integration examples for Vanilla HTML, React/Vite, Next.js App Router, and Python/Flask.
- Automated build script, WCAG 2.2 AA contrast audit (224/224 checks), Node unit tests, Playwright E2E test suite (all 56 combinations), and GitHub Actions CI/Release workflows.
- Complete documentation, AI agent integration guide, and reusable Agent Skill (`skills/web-themes/SKILL.md`).
