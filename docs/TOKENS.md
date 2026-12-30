# Design Token Reference (Schema v1)

All tokens use the `--wt-` prefix to prevent collisions with host applications or CSS frameworks. Schema version is exposed via `--wt-schema-version: 1` and `data-wt-schema="1"` on `<html>`.

## Color Tokens (per theme × light/dark)

| Group | Tokens |
| :--- | :--- |
| Backgrounds | `--wt-bg`, `--wt-bg-subtle`, `--wt-bg-muted` |
| Surfaces | `--wt-surface`, `--wt-surface-hover`, `--wt-surface-active`, `--wt-surface-raised`, `--wt-overlay` |
| Text | `--wt-text`, `--wt-text-secondary`, `--wt-text-muted`, `--wt-text-inverse` |
| Borders | `--wt-border-subtle`, `--wt-border`, `--wt-border-strong` |
| Accent | `--wt-accent`, `--wt-accent-hover`, `--wt-accent-active`, `--wt-accent-soft`, `--wt-accent-text`, `--wt-accent-fg` |
| Secondary | `--wt-secondary`, `--wt-secondary-hover`, `--wt-secondary-fg` |
| Inputs | `--wt-input-bg`, `--wt-input-border`, `--wt-input-border-hover`, `--wt-input-focus`, `--wt-placeholder` |
| Focus | `--wt-ring`, `--wt-ring-offset`, `--wt-ring-width`, `--wt-ring-offset-width` |
| Status | `--wt-success*`, `--wt-warning*`, `--wt-danger*`, `--wt-info*` (base, `-soft`, `-text`, `-fg`) |
| Charts | `--wt-chart-1` .. `--wt-chart-6`, `--wt-chart-grid` |
| Shadow tint | `--wt-shadow-color` (RGB triplet, e.g. `15 23 42`) |

## Typography, Spacing, Radii & Elevation (base + style layer)

- **Typography:** `--wt-font-sans`, `--wt-font-serif`, `--wt-font-mono`, `--wt-font-heading`, `--wt-font-body`, `--wt-heading-weight`, `--wt-heading-tracking`, `--wt-heading-leading`, `--wt-text-xs`..`--wt-text-3xl`, `--wt-leading-tight`..`--wt-leading-relaxed`, `--wt-weight-normal`..`--wt-weight-bold`
- **Spacing:** `--wt-space-0`..`--wt-space-12`, `--wt-card-padding`, `--wt-control-height`, `--wt-control-height-sm`, `--wt-control-height-lg`, `--wt-control-px`, `--wt-section-gap`, `--wt-grid-gap`
- **Radii:** `--wt-radius-none`, `--wt-radius-sm`, `--wt-radius-md`, `--wt-radius-lg`, `--wt-radius-xl`, `--wt-radius-full`, `--wt-card-radius`, `--wt-btn-radius`, `--wt-input-radius`, `--wt-badge-radius`, `--wt-popover-radius`
- **Elevation:** `--wt-shadow-none`, `--wt-shadow-xs`, `--wt-shadow-sm`, `--wt-shadow-md`, `--wt-shadow-lg`, `--wt-card-shadow`, `--wt-btn-shadow`, `--wt-popover-shadow`
- **Motion & z-index:** `--wt-duration-fast`, `--wt-duration-normal`, `--wt-ease`, `--wt-z-dropdown`, `--wt-z-sticky`, `--wt-z-overlay`, `--wt-z-modal`, `--wt-z-popover`, `--wt-z-toast`

## Backward Compatibility Policy

- Additions of new `--wt-*` tokens or new themes/styles are **minor** releases.
- Token renames or removals require a **major** version bump and a migration guide in `CHANGELOG.md`.
- Saved `localStorage` payloads include `schemaVersion: 1`; unknown or invalid values safely fall back to configured defaults.
