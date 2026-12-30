---
name: web-themes
description: Integrate or upgrade the web-themes library in an existing web project. Use for its appearance picker, light/dark/system preferences, independent palettes and styles, or semantic CSS tokens in static HTML, Flask, Vite, Next.js, Tailwind, or shadcn/ui.
metadata:
  version: "1.1.0"
---

# Integrate web-themes

Use the project's existing package or static-asset workflow. Inspect its theme
settings, CSS variables, page shell, and Content Security Policy before editing.
Connect the existing appearance control to one controller, or mount one picker.
Map the app's semantic variables to `--wt-*` where practical and preserve its
branding and layout.

## Choose a distribution

- Use the exact version or local archive supplied by the project. For a new Git
  dependency, pin `github:OptiLabResearch/web-themes#v1.1.0`.
- For a buildless app, copy `dist/web-themes-init.js`,
  `dist/web-themes.min.css`, and `dist/web-themes-element.js` from the same
  release into the app's public assets. Keep the license and third-party notices
  when redistributing. Copy the built assets, without vendoring the library source.
- For an existing component system, use `web-themes/css/core` for tokens and
  add `web-themes/adapters/tailwind.css` or `web-themes/adapters/shadcn.css`
  only if the project uses that stack. The light-DOM picker also needs
  `web-themes/css/picker` or the full `web-themes/css` stylesheet.

## Connect startup and the picker

Load the self-hosted initializer as a classic synchronous script in `<head>`
before the theme stylesheet. Set `data-namespace` to an app-specific key and
use that same namespace and matching defaults on the picker or controller.
For a static site the markup can look like this:

```html
<!-- In <head> -->
<script src="/vendor/web-themes-init.js" data-namespace="my-app"
  data-default-theme="default" data-default-mode="system"
  data-default-style="modern"></script>
<link rel="stylesheet" href="/vendor/web-themes.min.css" />

<!-- In the app shell -->
<wt-appearance-picker namespace="my-app" show-label align="left"
  default-theme="default" default-mode="system" default-style="modern"></wt-appearance-picker>
<script type="module" src="/vendor/web-themes-element.js"></script>
```

Set `align="left"` when the trigger sits near the left edge, or use right
alignment near the right edge. For a strict `style-src 'self'` policy, use
`mountAppearancePicker` with external CSS and `web-themes.js`; the optional
shadow-DOM element inserts a stylesheet. In a framework, mount the light-DOM
picker on the client and destroy the returned picker instance on unmount.
Use the framework's existing client lifecycle and serve the initializer early.

## Verify the app

Check Light, Dark and System, one non-default palette and style, keyboard
navigation and focus return, small-screen layout, reload and reset. In v1.1.0,
tabs on the same origin and storage key share preferences. Test a change and
reset in two tabs and confirm another app's namespace stays independent. A JS
controller can opt out with `listenStorage: false`. Look for a theme flash,
console errors, and conflicts with existing styles.

See the repository's [Integration Guide](https://github.com/OptiLabResearch/web-themes/blob/v1.1.0/docs/INTEGRATION.md)
for framework examples, whitelists, and CSP details. A consumer's deployment
remains a separate operation.
