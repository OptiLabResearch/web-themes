/**
 * web-themes — Tailwind CSS v3 preset adapter
 * Usage in tailwind.config.js:
 *   presets: [require('web-themes/adapters/tailwind')]
 */
module.exports = {
  theme: {
    extend: {
      colors: {
        background: 'var(--wt-bg)',
        surface: {
          DEFAULT: 'var(--wt-surface)',
          hover: 'var(--wt-surface-hover)',
          raised: 'var(--wt-surface-raised)',
        },
        foreground: {
          DEFAULT: 'var(--wt-text)',
          secondary: 'var(--wt-text-secondary)',
          muted: 'var(--wt-text-muted)',
        },
        border: {
          DEFAULT: 'var(--wt-border)',
          subtle: 'var(--wt-border-subtle)',
          strong: 'var(--wt-border-strong)',
        },
        primary: {
          DEFAULT: 'var(--wt-accent)',
          hover: 'var(--wt-accent-hover)',
          foreground: 'var(--wt-accent-fg)',
          soft: 'var(--wt-accent-soft)',
        },
        secondary: {
          DEFAULT: 'var(--wt-secondary)',
          foreground: 'var(--wt-secondary-fg)',
        },
        success: 'var(--wt-success)',
        warning: 'var(--wt-warning)',
        danger: 'var(--wt-danger)',
        info: 'var(--wt-info)',
        ring: 'var(--wt-ring)',
        chart: {
          1: 'var(--wt-chart-1)',
          2: 'var(--wt-chart-2)',
          3: 'var(--wt-chart-3)',
          4: 'var(--wt-chart-4)',
          5: 'var(--wt-chart-5)',
          6: 'var(--wt-chart-6)',
        },
      },
      fontFamily: {
        heading: 'var(--wt-font-heading)',
        body: 'var(--wt-font-body)',
        sans: 'var(--wt-font-sans)',
        serif: 'var(--wt-font-serif)',
        mono: 'var(--wt-font-mono)',
      },
      borderRadius: {
        card: 'var(--wt-card-radius)',
        btn: 'var(--wt-btn-radius)',
        input: 'var(--wt-input-radius)',
      },
      boxShadow: {
        card: 'var(--wt-card-shadow)',
        popover: 'var(--wt-popover-shadow)',
      },
    },
  },
};
