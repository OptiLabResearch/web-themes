# Changelog

All notable changes to `web-themes` follow [Semantic Versioning](https://semver.org/).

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
