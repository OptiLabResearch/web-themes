# web-themes

Lightweight, framework-independent appearance and theming library for websites, dashboards, self-hosted apps, and open-source projects.

- **3 independent layers:** `data-theme` (7 light/dark palettes) × `data-mode` (`light`, `dark`, `system`) × `data-style` (`modern`, `minimal`, `editorial`, `soft`) = **56 combinations**
- **Zero runtime dependencies**, zero global CSS resets, zero external fonts, zero runtime network requests
- **Automated WCAG 2.2 AA contrast checks** — 238/238 automated contrast checks passing across all 14 palettes
- **CSP-compatible FOUC prevention** via external `dist/web-themes-init.js`
- **Accessible appearance picker** — popover on desktop, responsive bottom sheet on mobile, full keyboard navigation, optional `<wt-appearance-picker>` Web Component (Shadow DOM)
- **Framework adapters** — Tailwind v4, Tailwind v3, shadcn/ui, plus Vanilla, React/Vite, Next.js, and Python/Flask examples

## Showcase screenshots

The screenshots are available in the source checkout under `docs/assets/`.

| Default · Light · Modern | Paper · Light · Editorial |
| :---: | :---: |
| ![Default Light Modern](docs/assets/showcase-default-light.png) | ![Paper Light Editorial](docs/assets/showcase-paper-editorial.png) |

| Nordic · Dark · Modern (Picker Popover) | Pastel · Dark · Soft (Mobile Bottom Sheet) |
| :---: | :---: |
| ![Nordic Dark Picker](docs/assets/showcase-nordic-dark-picker.png) | ![Mobile Bottom Sheet](docs/assets/showcase-mobile-sheet.png) |

## Installation

### Option 1: Pinned Git dependency (npm / pnpm / yarn / bun)

```bash
npm install github:OptiLabResearch/web-themes#v1.1.1
```

### Option 2: Self-hosted distribution files (zero Node required)

Copy from `dist/` or download from the [GitHub Release](https://github.com/OptiLabResearch/web-themes/releases):

- `dist/web-themes-init.js` — synchronous FOUC-prevention script (load in `<head>`)
- `dist/web-themes.min.css` (or `dist/web-themes-core.min.css` for tokens only)
- `dist/web-themes-element.js` — optional `<wt-appearance-picker>` Web Component + JS API

For the example below, serve these files under `/vendor/` on the same origin
as your HTML page. Use the full stylesheet with the picker and keep the
accompanying license and palette notices when redistributing the files.

## Quick Start

```html
<!doctype html>
<html lang="en" data-theme="default" data-mode="system" data-style="modern">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <script src="/vendor/web-themes-init.js" data-namespace="my-app"></script>
  <link rel="stylesheet" href="/vendor/web-themes.min.css" />
</head>
<body>
  <header>
    <h1>My App</h1>
    <wt-appearance-picker show-label align="left" namespace="my-app"></wt-appearance-picker>
  </header>
  <main class="wt-card">
    <h2 class="wt-card-title">Ready to use</h2>
    <p class="wt-card-desc">Changes apply instantly and persist in localStorage.</p>
    <button type="button" class="wt-btn wt-btn-primary">Action</button>
  </main>
  <script type="module" src="/vendor/web-themes-element.js"></script>
</body>
</html>
```

## Programmatic API

```js
import { initAppearance } from 'web-themes';
import 'web-themes/css';

const appearance = initAppearance({
  namespace: 'my-dashboard',
  defaults: { theme: 'nordic', mode: 'system', style: 'modern' },
  themes: ['default', 'graphite', 'nordic', 'paper'],
});

appearance.setTheme('paper');
appearance.setMode('dark');
appearance.setStyle('editorial');
appearance.reset();
```

## Themes & Design Styles

- **Color Themes (light + dark):** `default`, `graphite`, `paper` (Flexoki-inspired), `nordic` (Nord-inspired), `forest`, `pastel` (Catppuccin Latte/Mocha-inspired), `high-contrast`
- **Appearance Modes:** `light`, `dark`, `system` (live `prefers-color-scheme` updates)
- **Design Styles:** `modern` (default), `minimal`, `editorial`, `soft`

## Verification

```bash
npm run build        # Build CSS & JS bundles into dist/
npm run audit:wcag   # Check 238 contrast pairs across all 14 palettes
npm run test:unit    # Run Node test suite (storage, defaults, whitelist, system sync)
npm run test:e2e     # Run Playwright across all 56 combos, mobile, reduced-motion, forced-colors
npm run showcase     # Preview the interactive gallery locally
```

## Documentation

Long-form guides are available in the source checkout.

- [Integration Guide](docs/INTEGRATION.md) — vanilla, React/Vite, Next.js, Flask, Tailwind, shadcn/ui, CSP, whitelists
- [Design Token Reference](docs/TOKENS.md) — full `--wt-*` schema v1 reference & compatibility policy
- [Extending Themes & Styles](docs/EXTENDING.md) — how to add custom themes and design styles
- [AI Agent Integration Guide](docs/AI_INTEGRATION.md) — instructions for coding agents
- [web-themes skill](skills/web-themes/SKILL.md) — reusable instructions for agents integrating the library
- [Releasing & Updating](docs/RELEASING.md) — GitHub Releases, optional npm publish, upgrading consumers
- [Changelog](CHANGELOG.md)
- [Third-Party Notices](THIRD_PARTY_NOTICES.md)

## License

[MIT](LICENSE) © OptiLabResearch. Color palette attributions are listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
