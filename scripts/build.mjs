#!/usr/bin/env node
/**
 * Zero-dependency build script for web-themes.
 * Produces framework-independent CSS & JS bundles in dist/.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const srcCss = path.join(rootDir, 'src', 'css');
const srcJs = path.join(rootDir, 'src', 'js');
const distDir = path.join(rootDir, 'dist');
const distThemesDir = path.join(distDir, 'themes');

const THEME_FILES = [
  'default.css',
  'graphite.css',
  'paper.css',
  'nordic.css',
  'forest.css',
  'pastel.css',
  'high-contrast.css',
];

const STYLE_FILES = ['modern.css', 'minimal.css', 'editorial.css', 'soft.css'];

function read(filePath) {
  return fs.readFileSync(filePath, 'utf8');
}

function write(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, 'utf8');
}

/**
 * Automatically mirror every [data-mode="dark"] block into an equivalent
 * @media (prefers-color-scheme: dark) rule on the same theme scope.
 * Bare mode selectors need an explicit scope so descendants inherit tokens.
 */
function addSystemMediaParity(css) {
  const blocks = [];
  const regex = /([^{}]*\[data-mode="dark"\][^{]*)\{([^}]*)\}/g;
  let match;
  while ((match = regex.exec(css)) !== null) {
    const rawSelector = match[1].replace(/\/\*[\s\S]*?\*\//g, '').trim();
    const body = match[2].trim();
    const selectors = rawSelector
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .flatMap((selector) => selector === '[data-mode="dark"]'
        ? [':root:not([data-mode="light"])', '[data-mode="system"]']
        : [selector.replace(/\[data-mode="dark"\]/g, ':not([data-mode="light"])')]);
    const uniqueSelectors = Array.from(new Set(selectors));
    blocks.push(`${uniqueSelectors.join(',\n')} {\n  ${body}\n}`);
  }
  if (blocks.length === 0) return css;
  return `${css.trim()}\n\n/* Auto-generated system preference parity */\n@media (prefers-color-scheme: dark) {\n${blocks.join('\n\n')}\n}\n`;
}

function minifyCss(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{}:;,>~])\s*/g, '$1')
    .replace(/;}/g, '}')
    .trim();
}

function stripExports(js) {
  return js
    .replace(/^\s*import[\s\S]*?from\s+['"][^'"]+['"];\s*$/gm, '')
    .replace(/\bexport\s+(?=(const|let|var|function|class)\b)/g, '')
    .replace(/^\s*export\s*\{[\s\S]*?\};?\s*$/gm, '');
}

// Clean & prepare dist
fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(distThemesDir, { recursive: true });

const { version } = JSON.parse(read(path.join(rootDir, 'package.json')));
const banner = `/*! web-themes v${version} | MIT License | https://github.com/OptiLabResearch/web-themes */\n`;

const tokensCss = read(path.join(srcCss, 'tokens.css'));
const themeCssList = THEME_FILES.map((file) => {
  const enhanced = addSystemMediaParity(read(path.join(srcCss, 'themes', file)));
  write(path.join(distThemesDir, file), banner + enhanced);
  return enhanced;
});
const styleCssList = STYLE_FILES.map((file) => read(path.join(srcCss, 'styles', file)));
const componentsCss = read(path.join(srcCss, 'components.css'));
const pickerCss = read(path.join(srcCss, 'picker.css'));

const coreCss = [banner, tokensCss, ...themeCssList, ...styleCssList].join('\n\n');
const fullCss = [coreCss, componentsCss, pickerCss].join('\n\n');

write(path.join(distDir, 'web-themes-core.css'), coreCss);
write(path.join(distDir, 'web-themes-core.min.css'), banner + minifyCss(coreCss));
write(path.join(distDir, 'web-themes.css'), fullCss);
write(path.join(distDir, 'web-themes.min.css'), banner + minifyCss(fullCss));
write(path.join(distDir, 'web-themes-picker.css'), banner + pickerCss);
write(path.join(distDir, 'web-themes-picker.min.css'), banner + minifyCss(pickerCss));

// Build JS bundles
const schemaJs = read(path.join(srcJs, 'schema.js'));
const coreJs = read(path.join(srcJs, 'core.js'));
const pickerJs = read(path.join(srcJs, 'picker.js'));
const elementJs = read(path.join(srcJs, 'element.js'));
const initJs = read(path.join(srcJs, 'init.js'));

const minifiedPickerCss = minifyCss(pickerCss);

// Standalone init script (CSP-compatible classic script)
write(path.join(distDir, 'web-themes-init.js'), initJs);

// ESM full library bundle
const esmBundle = [
  banner,
  stripExports(schemaJs).trim(),
  stripExports(coreJs).trim(),
  stripExports(pickerJs).trim(),
  `export {
  SCHEMA_VERSION,
  DEFAULT_NAMESPACE,
  DEFAULT_PREFERENCES,
  THEMES,
  THEME_IDS,
  MODES,
  STYLES,
  STYLE_IDS,
  createAppearanceController,
  initAppearance,
  getAppearance,
  getAppearanceState,
  setTheme,
  setMode,
  setStyle,
  setAppearance,
  resetAppearance,
  subscribeAppearance,
  sanitizePreferences,
  resolveSystemMode,
  resolveEffectiveMode,
  mountAppearancePicker,
};`,
].join('\n\n');
write(path.join(distDir, 'web-themes.js'), esmBundle + '\n');

// Standalone Web Component bundle (inlines minified picker.css into Shadow DOM)
const elementBundle = [
  banner,
  stripExports(schemaJs).trim(),
  stripExports(coreJs).trim(),
  stripExports(pickerJs).trim(),
  stripExports(elementJs)
    .replace('__WT_PICKER_CSS__', JSON.stringify(minifiedPickerCss))
    .trim(),
  `export {
  WtAppearancePicker,
  defineAppearancePicker,
  createAppearanceController,
  initAppearance,
  getAppearance,
  setTheme,
  setMode,
  setStyle,
  setAppearance,
  resetAppearance,
  getAppearanceState,
  subscribeAppearance,
  mountAppearancePicker,
  THEMES,
  THEME_IDS,
  MODES,
  STYLES,
  STYLE_IDS,
  SCHEMA_VERSION,
};`,
].join('\n\n');
write(path.join(distDir, 'web-themes-element.js'), elementBundle + '\n');

// Report bundle sizes
console.log('Built web-themes dist/:');
for (const entry of fs.readdirSync(distDir)) {
  const p = path.join(distDir, entry);
  if (fs.statSync(p).isFile()) {
    const kb = (fs.statSync(p).size / 1024).toFixed(2);
    console.log(`  dist/${entry} (${kb} KB)`);
  }
}
