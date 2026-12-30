# AI Agent Integration Guide

Use the [web-themes skill](../skills/web-themes/SKILL.md) to integrate this
library in another project. Install its folder in a skill directory supported
by your agent and invoke `$web-themes`, or give the agent the file directly.

## Standard Integration Checklist

1. **Install or vendor built assets only** (never copy `src/` into a consuming app):
   - Node projects: `npm install github:OptiLabResearch/web-themes#v1.1.1`
   - Non-Node / static / Flask projects: copy `dist/web-themes-init.js`, `dist/web-themes.min.css`, and `dist/web-themes-element.js` from the same release.
2. **Prevent FOUC (CSP-safe)**: load `web-themes-init.js` synchronously in `<head>` with a project-specific `data-namespace="<project-name>"`.
3. **Import styles without resets**:
   - Existing UI framework / Tailwind / shadcn: import `web-themes/css/core` (and optionally `adapters/tailwind.css` or `adapters/shadcn.css`).
   - Vanilla / lightweight apps: import `web-themes/css` (and optionally `web-themes/css/base`).
4. **Add the appearance picker**:
   - Drop `<wt-appearance-picker show-label namespace="<project-name>"></wt-appearance-picker>` into the header/navbar, OR call `mountAppearancePicker(el, { controller })`.
5. **Use semantic tokens (`--wt-*`)**: replace hardcoded hex colors in surfaces, borders, text, buttons, inputs, status badges, and charts with `--wt-bg`, `--wt-surface`, `--wt-text`, `--wt-text-muted`, `--wt-border`, `--wt-accent`, `--wt-chart-1..6`.
6. **Verify**: test light/dark/system, reload, keyboard and small-screen use, and cross-tab change and reset under the same storage key. Look for console errors or a flash of the wrong theme on startup.
