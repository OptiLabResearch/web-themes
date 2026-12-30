/**
 * web-themes — Versioned token schema registry (v1)
 */

export const SCHEMA_VERSION = 1;
export const DEFAULT_NAMESPACE = 'web-themes';

export const MODES = Object.freeze(['light', 'dark', 'system']);

export const THEMES = Object.freeze([
  Object.freeze({
    id: 'default',
    name: 'Default',
    description: 'Neutral surfaces with crisp blue accent',
    preview: Object.freeze({
      light: Object.freeze(['#f8fafc', '#1d4ed8', '#0f172a']),
      dark: Object.freeze(['#0b1120', '#60a5fa', '#f1f5f9']),
    }),
  }),
  Object.freeze({
    id: 'graphite',
    name: 'Graphite',
    description: 'Monochrome charcoal aesthetic',
    preview: Object.freeze({
      light: Object.freeze(['#f4f4f5', '#27272a', '#71717a']),
      dark: Object.freeze(['#111113', '#e4e4e7', '#52525b']),
    }),
  }),
  Object.freeze({
    id: 'paper',
    name: 'Paper',
    description: 'Warm ink and paper (Flexoki-inspired)',
    preview: Object.freeze({
      light: Object.freeze(['#fffcf0', '#205ea6', '#100f0f']),
      dark: Object.freeze(['#100f0f', '#4385be', '#cecdc3']),
    }),
  }),
  Object.freeze({
    id: 'nordic',
    name: 'Nordic',
    description: 'Cool Scandinavian blue-gray (Nord-inspired)',
    preview: Object.freeze({
      light: Object.freeze(['#eceff4', '#43648c', '#2e3440']),
      dark: Object.freeze(['#242933', '#88c0d0', '#eceff4']),
    }),
  }),
  Object.freeze({
    id: 'forest',
    name: 'Forest',
    description: 'Natural sage, olive, and earthy neutrals',
    preview: Object.freeze({
      light: Object.freeze(['#f6f5f0', '#2f5d42', '#1c241d']),
      dark: Object.freeze(['#131814', '#82b895', '#eaede7']),
    }),
  }),
  Object.freeze({
    id: 'pastel',
    name: 'Pastel',
    description: 'Soft tones (Catppuccin-inspired)',
    preview: Object.freeze({
      light: Object.freeze(['#eff1f5', '#7428d4', '#1e66f5']),
      dark: Object.freeze(['#1e1e2e', '#cba6f7', '#89b4fa']),
    }),
  }),
  Object.freeze({
    id: 'high-contrast',
    name: 'High Contrast',
    description: 'Maximum readability and strong borders',
    preview: Object.freeze({
      light: Object.freeze(['#ffffff', '#0033a0', '#000000']),
      dark: Object.freeze(['#000000', '#ffe047', '#ffffff']),
    }),
  }),
]);

export const STYLES = Object.freeze([
  Object.freeze({
    id: 'modern',
    name: 'Modern',
    description: 'Rounded cards, balanced spacing, subtle shadows',
    glyph: 'Aa',
  }),
  Object.freeze({
    id: 'minimal',
    name: 'Minimal',
    description: 'Flat surfaces, crisp borders, minimal decoration',
    glyph: 'Aa',
  }),
  Object.freeze({
    id: 'editorial',
    name: 'Editorial',
    description: 'Serif headings, refined typography, calm surfaces',
    glyph: 'Aa',
  }),
  Object.freeze({
    id: 'soft',
    name: 'Soft',
    description: 'Larger radii, gentle shadows, relaxed spacing',
    glyph: 'Aa',
  }),
]);

export const THEME_IDS = Object.freeze(THEMES.map((t) => t.id));
export const STYLE_IDS = Object.freeze(STYLES.map((s) => s.id));

export const DEFAULT_PREFERENCES = Object.freeze({
  theme: 'default',
  mode: 'system',
  style: 'modern',
});
