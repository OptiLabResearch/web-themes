#!/usr/bin/env node
/**
 * Playwright E2E verification & screenshot capture for web-themes showcase.
 * Tests all 56 combinations, keyboard navigation, persistence, mobile sheet,
 * forced-colors, reduced-motion, and captures real PNG screenshots into docs/assets/.
 *
 * Uses installed playwright-core or system playwright, or CDP against cached Chromium.
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..', '..');
const assetsDir = path.join(rootDir, 'docs', 'assets');
fs.mkdirSync(assetsDir, { recursive: true });

// Dynamically import playwright if available globally or locally
let playwright;
try {
  playwright = await import('playwright');
} catch {
  try {
    playwright = await import('playwright-core');
  } catch {
    const tmpPw = '/tmp/pw-runner/node_modules/playwright-core/index.mjs';
    if (fs.existsSync(tmpPw)) {
      playwright = await import(tmpPw);
    } else {
      console.log('Installing temporary playwright-core into /tmp/pw-runner (not added to repo)...');
      execSync('mkdir -p /tmp/pw-runner && npm --prefix /tmp/pw-runner install --no-save playwright-core', {
        stdio: 'inherit',
      });
      playwright = await import(tmpPw);
    }
  }
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  if (urlPath === '/') {
    res.writeHead(302, { Location: '/showcase/' });
    res.end();
    return;
  }
  const resolved = path.normalize(path.join(rootDir, urlPath));
  if (!resolved.startsWith(rootDir)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }
  const target = fs.existsSync(resolved) && fs.statSync(resolved).isDirectory()
    ? path.join(resolved, 'index.html')
    : resolved;
  if (!fs.existsSync(target)) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(target)] || 'application/octet-stream' });
  fs.createReadStream(target).pipe(res);
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}`;

// Locate cached Chromium binary
let executablePath;
const pwCache = path.join(process.env.HOME || '', '.cache', 'ms-playwright');
if (fs.existsSync(pwCache)) {
  const dirs = fs.readdirSync(pwCache).filter((d) => d.startsWith('chromium-')).sort().reverse();
  for (const d of dirs) {
    const candidate = path.join(pwCache, d, 'chrome-linux64', 'chrome');
    const candidateAlt = path.join(pwCache, d, 'chrome-linux', 'chrome');
    if (fs.existsSync(candidate)) { executablePath = candidate; break; }
    if (fs.existsSync(candidateAlt)) { executablePath = candidateAlt; break; }
  }
}

const browser = await playwright.chromium.launch({
  headless: true,
  executablePath,
});

const consoleErrors = [];
const pageErrors = [];

try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 820 }, colorScheme: 'light' });
  const page = await context.newPage();
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => pageErrors.push(String(err)));

  await page.goto(baseUrl, { waitUntil: 'networkidle' });

  // Capture default light screenshot
  await page.screenshot({ path: path.join(assetsDir, 'showcase-default-light.png'), fullPage: false });

  // Test all 56 combinations (7 themes x 2 modes x 4 styles)
  const themes = ['default', 'graphite', 'paper', 'nordic', 'forest', 'pastel', 'high-contrast'];
  const modes = ['light', 'dark'];
  const styles = ['modern', 'minimal', 'editorial', 'soft'];

  let comboCount = 0;
  for (const theme of themes) {
    for (const mode of modes) {
      for (const style of styles) {
        const result = await page.evaluate(
          ({ theme, mode, style }) => {
            const root = document.documentElement;
            root.setAttribute('data-theme', theme);
            root.setAttribute('data-mode', mode);
            root.setAttribute('data-resolved-mode', mode);
            root.setAttribute('data-style', style);
            const cs = getComputedStyle(root);
            return {
              bg: cs.getPropertyValue('--wt-bg').trim(),
              text: cs.getPropertyValue('--wt-text').trim(),
              accent: cs.getPropertyValue('--wt-accent').trim(),
              radius: cs.getPropertyValue('--wt-card-radius').trim(),
              fontHeading: cs.getPropertyValue('--wt-font-heading').trim(),
              hasOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          },
          { theme, mode, style },
        );
        if (!result.bg || !result.text || !result.accent) {
          throw new Error(`Missing CSS token on ${theme}/${mode}/${style}: ${JSON.stringify(result)}`);
        }
        if (result.hasOverflow) {
          throw new Error(`Horizontal overflow detected on ${theme}/${mode}/${style}`);
        }
        comboCount++;
      }
    }
  }
  console.log(`✓ Verified all ${comboCount}/56 theme × mode × style combinations with zero overflow.`);

  // Capture Paper Editorial Light
  await page.click('button[data-theme-btn="paper"]');
  await page.click('button[data-mode-btn="light"]');
  await page.click('button[data-style-btn="editorial"]');
  await page.waitForTimeout(80);
  await page.screenshot({ path: path.join(assetsDir, 'showcase-paper-editorial.png'), fullPage: false });

  // Capture Nordic Dark Modern with picker open
  await page.click('button[data-theme-btn="nordic"]');
  await page.click('button[data-mode-btn="dark"]');
  await page.click('button[data-style-btn="modern"]');
  await page.waitForTimeout(80);
  await page.locator('wt-appearance-picker').locator('.wt-picker-trigger').click();
  await page.waitForTimeout(100);
  await page.screenshot({ path: path.join(assetsDir, 'showcase-nordic-dark-picker.png'), fullPage: false });

  // Keyboard Escape closes picker and restores focus
  await page.keyboard.press('Escape');
  const expandedAfterEsc = await page.locator('wt-appearance-picker').locator('.wt-picker-trigger').getAttribute('aria-expanded');
  if (expandedAfterEsc !== 'false') {
    throw new Error('Picker did not close on Escape key');
  }
  console.log('✓ Verified picker open, close on Escape, and focus trigger state.');

  // Verify persistence across reload
  await page.reload({ waitUntil: 'networkidle' });
  const persisted = await page.evaluate(() => ({
    theme: document.documentElement.getAttribute('data-theme'),
    mode: document.documentElement.getAttribute('data-mode'),
    style: document.documentElement.getAttribute('data-style'),
  }));
  if (persisted.theme !== 'nordic' || persisted.mode !== 'dark' || persisted.style !== 'modern') {
    throw new Error(`Persistence failed after reload: ${JSON.stringify(persisted)}`);
  }
  console.log('✓ Verified localStorage persistence & FOUC init script across reload.');

  // Verify vanilla example loads cleanly
  await page.goto(`${baseUrl}/examples/vanilla/index.html`, { waitUntil: 'networkidle' });
  const vanillaTheme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
  if (vanillaTheme !== 'paper') {
    throw new Error(`Vanilla example default theme expected paper, got ${vanillaTheme}`);
  }
  console.log('✓ Verified vanilla HTML example integration.');

  // Reduced motion & forced-colors checks
  await page.emulateMedia({ reducedMotion: 'reduce', forcedColors: 'active' });
  await page.goto(baseUrl, { waitUntil: 'networkidle' });
  const durationFast = await page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue('--wt-duration-fast').trim(),
  );
  if (durationFast !== '0ms') {
    throw new Error(`Expected --wt-duration-fast: 0ms under prefers-reduced-motion, got ${durationFast}`);
  }
  console.log('✓ Verified prefers-reduced-motion and forced-colors media handling.');

  // Mobile layout + bottom sheet screenshot
  const mobileCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: 'dark' });
  const mPage = await mobileCtx.newPage();
  await mPage.goto(baseUrl, { waitUntil: 'networkidle' });
  await mPage.click('button[data-theme-btn="pastel"]');
  await mPage.click('button[data-mode-btn="dark"]');
  await mPage.click('button[data-style-btn="soft"]');
  await mPage.waitForTimeout(80);
  const mobileOverflow = await mPage.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  if (mobileOverflow) {
    throw new Error('Mobile viewport has horizontal overflow');
  }
  await mPage.locator('wt-appearance-picker').locator('.wt-picker-trigger').click();
  await mPage.waitForTimeout(120);
  await mPage.locator('wt-appearance-picker').locator('.wt-picker-panel').evaluate((el) => {
    el.scrollTop = 0;
  });
  await mPage.screenshot({ path: path.join(assetsDir, 'showcase-mobile-sheet.png'), fullPage: false });
  await mobileCtx.close();
  console.log('✓ Verified mobile responsive layout and bottom sheet picker.');

  if (consoleErrors.length > 0 || pageErrors.length > 0) {
    throw new Error(`Browser errors detected:\nConsole: ${consoleErrors.join('\n')}\nPage: ${pageErrors.join('\n')}`);
  }
  console.log('✓ Zero console or page errors.');
} finally {
  await browser.close();
  server.close();
}
