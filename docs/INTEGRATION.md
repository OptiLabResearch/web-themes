# Integration Guide

## Principles

1. **Do not duplicate source code** into consuming projects. Either pin `web-themes` as a package dependency (`github:OptiLabResearch/web-themes#v1.1.1`) or copy only built artifacts from `dist/`.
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

The initializer works with `script-src 'self'; style-src 'self'` when served from
the app origin. With that style policy, use `mountAppearancePicker` and the
external stylesheet in the light DOM. Use `align: 'left'` if the trigger is
near the left edge so the panel opens toward the page. The optional shadow-DOM component
inserts its picker stylesheet as a `<style>` element.

## Preference Storage

The initializer reads a namespaced `localStorage` key. The picker saves only the
appearance selections and schema version in that key. **Reset to default**
removes the saved preference. When storage is blocked, the picker works in
memory for the current page. The library makes no telemetry requests. Review
any storage notice and consent requirements for the host app's own deployment.

Open tabs on the same origin that use the same storage key follow changes
without a reload. Reset applies each tab's configured defaults, and System mode
uses the receiving tab's color scheme. Give unrelated apps distinct namespaces.
Set `listenStorage: false` on a JS controller to keep open tabs independent.
Custom storage adapters keep their own synchronization behavior.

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
