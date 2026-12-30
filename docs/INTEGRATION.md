# Integration Guide

## Principles

1. **Do not duplicate source code** into consuming projects. Either pin `web-themes` as a package dependency (`github:OptiLabResearch/web-themes#v1.0.0`) or copy only built artifacts from `dist/`.
2. **Use a unique storage namespace** per application (`namespace: 'my-app'`) so apps hosted on the same origin (e.g. `localhost` or a homelab domain) do not overwrite each other's saved preferences.
3. **Never add global resets** inside theme overrides—override only `--wt-*` tokens.

## Choose Your CSS Bundle

| File | When to use |
| :--- | :--- |
| `dist/web-themes-core.min.css` (`web-themes/css/core`) | Existing apps with their own components or Tailwind/shadcn/ui |
| `dist/web-themes.min.css` (`web-themes/css`) | Apps that also want `.wt-*` helper classes and picker styles |
| `src/css/base.css` (`web-themes/css/base`) | Optional opt-in `html`/`body` background, color, and font defaults |

## CSP-Compatible FOUC Prevention

Include `dist/web-themes-init.js` as a classic synchronous `<script>` in `<head>` (no inline JS required):

```html
<script
  src="/vendor/web-themes-init.js"
  data-namespace="my-app"
  data-default-theme="default"
  data-default-mode="system"
  data-default-style="modern"
></script>
```

Strict CSP header compatible: `script-src 'self'; style-src 'self'`.

## Restricting Themes / Styles (Whitelists)

```js
const appearance = initAppearance({
  namespace: 'client-portal',
  defaults: { theme: 'graphite', mode: 'light', style: 'minimal' },
  themes: ['default', 'graphite', 'high-contrast'],
  styles: ['minimal', 'modern'],
});
```

Or declaratively on `<wt-appearance-picker>`:

```html
<wt-appearance-picker
  namespace="client-portal"
  default-theme="graphite"
  default-style="minimal"
  themes="default,graphite,high-contrast"
  styles="minimal,modern"
></wt-appearance-picker>
```

## Tailwind CSS & shadcn/ui

- **Tailwind v4:** import `web-themes/css/core` and `web-themes/adapters/tailwind.css` after `@import "tailwindcss";`.
- **Tailwind v3:** add `presets: [require('web-themes/adapters/tailwind')]` in `tailwind.config.js`.
- **shadcn/ui:** import `web-themes/css/core` and `web-themes/adapters/shadcn.css` in your global CSS so `--background`, `--foreground`, `--primary`, `--card`, `--border`, `--ring`, and `--chart-1..5` follow the active theme automatically.

## Framework Examples

- [Vanilla HTML/CSS/JS](../examples/vanilla/index.html)
- [React + Vite](../examples/react-vite/src/App.tsx)
- [Next.js App Router](../examples/nextjs/app/layout.tsx)
- [Python + Flask](../examples/python-flask/app.py)
