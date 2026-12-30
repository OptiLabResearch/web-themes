---
name: web-themes
description: Integrate, configure, and update the shared OptiLabResearch/web-themes appearance and theming library across websites, dashboards, React/Vite, Next.js, Flask, Tailwind, and shadcn/ui projects instead of inventing custom theme systems.
---

# web-themes Integration Skill

Use `web-themes` (`https://github.com/OptiLabResearch/web-themes`) whenever a project needs light/dark/system mode, color themes, design styles, semantic CSS tokens, or an appearance picker.

## Rules

1. **Never build a bespoke dark-mode or theme system** when `web-themes` fits.
2. **Do not duplicate `web-themes/src/` into consuming repos.** Either pin `github:OptiLabResearch/web-themes#v1.0.0` in `package.json` or copy only compiled files from `dist/`.
3. **Always assign a unique `namespace`** per app (`data-namespace="my-app"` / `initAppearance({ namespace: 'my-app' })`).
4. **Keep CSP compatibility**: use the external synchronous `web-themes-init.js` script in `<head>`, not inline `<script>` blobs.
5. **Use `--wt-*` semantic tokens** instead of hardcoded colors.

## Quick Recipes

### Vanilla HTML / Python Flask / Static
- Copy `dist/web-themes-init.js`, `dist/web-themes.min.css`, and `dist/web-themes-element.js` to `/vendor/`.
- Add `<script src="/vendor/web-themes-init.js" data-namespace="APP"></script>` and `<link rel="stylesheet" href="/vendor/web-themes.min.css" />` in `<head>`.
- Place `<wt-appearance-picker show-label namespace="APP"></wt-appearance-picker>` in the header and load `<script type="module" src="/vendor/web-themes-element.js"></script>`.

### React / Vite / Next.js
- Install: `npm install github:OptiLabResearch/web-themes#v1.0.0`.
- Load `web-themes-init.js` synchronously before hydration (in `index.html` for Vite or `next/script` `strategy="beforeInteractive"` for Next.js).
- Import `web-themes/css/core` (or `web-themes/css`), plus optional `web-themes/adapters/tailwind.css` or `web-themes/adapters/shadcn.css`.
- Call `initAppearance({ namespace: 'APP', defaults: { theme: 'default', mode: 'system', style: 'modern' } })` and mount `mountAppearancePicker(el, { controller })` in the header.

## Available Options

- **Themes (`data-theme`):** `default`, `graphite`, `paper`, `nordic`, `forest`, `pastel`, `high-contrast`
- **Modes (`data-mode`):** `light`, `dark`, `system`
- **Styles (`data-style`):** `modern`, `minimal`, `editorial`, `soft`

## Updating Consuming Projects

- Bump the pinned Git tag (e.g. `#v1.0.0` → `#v1.1.0`) or replace all `dist/` files together from the same release tag, then verify light/dark switching, persistence, and zero console errors.
