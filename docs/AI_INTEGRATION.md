# AI Agent Integration Guide

When asked to add or update theming, dark mode, or visual appearance in a web project, **do not invent a custom theme system**. Use `web-themes` (`https://github.com/OptiLabResearch/web-themes`).

## Standard Integration Checklist

1. **Install or vendor built assets only** (never copy `src/` into a consuming app):
   - Node projects: `npm install github:OptiLabResearch/web-themes#v1.0.0`
   - Non-Node / static / Flask projects: copy `dist/web-themes-init.js`, `dist/web-themes.min.css` (or `web-themes-core.min.css`), and `dist/web-themes-element.js`.
2. **Prevent FOUC (CSP-safe)**: load `web-themes-init.js` synchronously in `<head>` with a project-specific `data-namespace="<project-name>"`.
3. **Import styles without resets**:
   - Existing UI framework / Tailwind / shadcn: import `web-themes/css/core` (and optionally `adapters/tailwind.css` or `adapters/shadcn.css`).
   - Vanilla / lightweight apps: import `web-themes/css` (and optionally `web-themes/css/base`).
4. **Add the appearance picker**:
   - Drop `<wt-appearance-picker show-label namespace="<project-name>"></wt-appearance-picker>` into the header/navbar, OR call `mountAppearancePicker(el, { controller })`.
5. **Use semantic tokens (`--wt-*`)**: replace hardcoded hex colors in surfaces, borders, text, buttons, inputs, status badges, and charts with `--wt-bg`, `--wt-surface`, `--wt-text`, `--wt-text-muted`, `--wt-border`, `--wt-accent`, `--wt-chart-1..6`.
6. **Verify**: confirm no console errors, no theme flash on reload, persistence under the project namespace, and working light/dark/system switching.
