#!/usr/bin/env node
/**
 * Automated WCAG 2.2 AA contrast audit for all 7 color themes x 2 modes (14 palettes).
 * Exits with code 1 if any required foreground/background pair fails AA contrast.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const themesDir = path.resolve(__dirname, '..', 'src', 'css', 'themes');

const THEME_FILES = [
  'default.css',
  'graphite.css',
  'paper.css',
  'nordic.css',
  'forest.css',
  'pastel.css',
  'high-contrast.css',
];

function hexToRgb(hex) {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function relativeLuminance([r, g, b]) {
  const toLinear = (v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  const [rl, gl, bl] = [toLinear(r), toLinear(g), toLinear(b)];
  return 0.2126 * rl + 0.7152 * gl + 0.0722 * bl;
}

function contrastRatio(hexA, hexB) {
  const l1 = relativeLuminance(hexToRgb(hexA));
  const l2 = relativeLuminance(hexToRgb(hexB));
  const bright = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return (bright + 0.05) / (dark + 0.05);
}

function parseTokens(block) {
  const tokens = {};
  const re = /(--wt-[a-z0-9-]+)\s*:\s*([^;]+);/gi;
  let m;
  while ((m = re.exec(block)) !== null) {
    tokens[m[1]] = m[2].trim();
  }
  return tokens;
}

function parseThemeFile(css) {
  const blocks = [...css.matchAll(/([^{}]+)\{([^}]*)\}/g)];
  const light = {};
  const dark = {};
  for (const [, rawSel, body] of blocks) {
    if (rawSel.includes('[data-mode="dark"]')) {
      Object.assign(dark, parseTokens(body));
    } else {
      Object.assign(light, parseTokens(body));
    }
  }
  return { light, dark };
}

// Required WCAG 2.2 AA contrast pairs
const CHECKS = [
  { fg: '--wt-text', bg: '--wt-bg', min: 4.5, label: 'text on bg' },
  { fg: '--wt-text', bg: '--wt-surface', min: 4.5, label: 'text on surface' },
  { fg: '--wt-text-secondary', bg: '--wt-bg', min: 4.5, label: 'secondary text on bg' },
  { fg: '--wt-text-secondary', bg: '--wt-surface', min: 4.5, label: 'secondary text on surface' },
  { fg: '--wt-text-muted', bg: '--wt-bg', min: 4.5, label: 'muted text on bg' },
  { fg: '--wt-text-muted', bg: '--wt-surface', min: 4.5, label: 'muted text on surface' },
  { fg: '--wt-accent-fg', bg: '--wt-accent', min: 4.5, label: 'accent button fg' },
  { fg: '--wt-accent-text', bg: '--wt-surface', min: 4.5, label: 'accent link on surface' },
  { fg: '--wt-secondary-fg', bg: '--wt-secondary', min: 4.5, label: 'secondary button fg' },
  { fg: '--wt-placeholder', bg: '--wt-input-bg', min: 4.5, label: 'placeholder text on input' },
  { fg: '--wt-danger-fg', bg: '--wt-danger', min: 4.5, label: 'danger button fg' },
  { fg: '--wt-success-fg', bg: '--wt-success', min: 4.5, label: 'success button fg' },
  { fg: '--wt-warning-fg', bg: '--wt-warning', min: 4.5, label: 'warning button fg' },
  { fg: '--wt-info-fg', bg: '--wt-info', min: 4.5, label: 'info button fg' },
  { fg: '--wt-ring', bg: '--wt-bg', min: 3.0, label: 'focus ring on bg (non-text)' },
  { fg: '--wt-input-border', bg: '--wt-surface', min: 3.0, label: 'input boundary on surface (non-text)' },
  { fg: '--wt-input-border-hover', bg: '--wt-surface', min: 3.0, label: 'hovered input boundary on surface (non-text)' },
];

let totalChecks = 0;
const failures = [];

for (const file of THEME_FILES) {
  const name = file.replace('.css', '');
  const { light, dark } = parseThemeFile(fs.readFileSync(path.join(themesDir, file), 'utf8'));
  for (const [mode, tokens] of [
    ['light', light],
    ['dark', dark],
  ]) {
    for (const check of CHECKS) {
      const fg = tokens[check.fg];
      const bg = tokens[check.bg];
      if (!fg || !bg || !fg.startsWith('#') || !bg.startsWith('#')) {
        failures.push(`${name}/${mode} ${check.label}: missing or non-hex token (${fg} vs ${bg})`);
        continue;
      }
      totalChecks++;
      const ratio = contrastRatio(fg, bg);
      if (ratio < check.min) {
        failures.push(
          `${name}/${mode} ${check.label}: ${fg} on ${bg} = ${ratio.toFixed(2)}:1 (min ${check.min}:1)`,
        );
      }
    }
  }
}

if (failures.length > 0) {
  console.error(`WCAG 2.2 AA audit FAILED (${failures.length}/${totalChecks} checks):`);
  for (const f of failures) console.error(`  ✗ ${f}`);
  process.exit(1);
}

console.log(`WCAG 2.2 AA audit PASSED: ${totalChecks}/${totalChecks} checks across 14 palettes.`);
