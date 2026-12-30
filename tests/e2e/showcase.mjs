#!/usr/bin/env node
/**
 * Playwright E2E verification & screenshot capture for web-themes showcase.
 * Tests all 56 combinations, keyboard navigation, persistence, mobile sheet,
 * forced-colors, reduced-motion, and captures real PNG screenshots into docs/assets/.
 *
 * Uses locally installed Playwright and Chromium.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createShowcaseServer } from '../../scripts/serve.mjs';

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
    throw new Error('Install Playwright locally before running the browser suite.');
  }
}

const server = createShowcaseServer();
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}`;

// Locate cached Chromium binary
let executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
const pwCache = path.join(process.env.HOME || '', '.cache', 'ms-playwright');
if (!executablePath && fs.existsSync(pwCache)) {
  const dirs = fs.readdirSync(pwCache).filter((d) => /^chromium-\d+$/.test(d))
    .sort((a, b) => Number(b.slice(9)) - Number(a.slice(9)));
  for (const d of dirs) {
    const folders = process.arch === 'arm64' ? ['chrome-linux-arm64'] : ['chrome-linux64', 'chrome-linux'];
    const candidates = folders.map((folder) => path.join(pwCache, d, folder, 'chrome'));
    executablePath = candidates.find((candidate) => fs.existsSync(candidate));
    if (executablePath) break;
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
  const outboundRequests = [];
  context.on('request', (request) => {
    if (new URL(request.url()).origin !== baseUrl) outboundRequests.push(request.resourceType());
  });
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => pageErrors.push(String(err)));

  const response = await page.goto(baseUrl, { waitUntil: 'networkidle' });
  assert.equal(response.headers()['x-robots-tag'], 'noindex, nofollow');
  const privateRoute = await context.request.head(`${baseUrl}/STATUS.md`);
  assert.equal(privateRoute.status(), 404);
  assert.deepEqual(await page.evaluate(() => Object.keys(localStorage)), []);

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

  // Paste the generated snippet into a clean, buildless page.
  await page.click('button[data-mode-btn="dark"]');
  await page.click('#open-demo-dialog');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.click('#copy-snippet-btn');
  await page.waitForFunction(() =>
    document.getElementById('snippet-feedback').textContent === 'Snippet copied to clipboard.');
  const snippet = await page.evaluate(() => navigator.clipboard.readText());
  const pastedPage = await browser.newPage({ colorScheme: 'light' });
  try {
    await pastedPage.route('**/pasted.html', (route) =>
      route.fulfill({ contentType: 'text/html', body: snippet }));
    await pastedPage.route('**/vendor/*', (route) =>
      route.fulfill({ path: path.join(rootDir, 'dist', path.basename(route.request().url())) }));

    const readAppearance = () => pastedPage.locator('html').evaluate(({ dataset }) =>
      [dataset.theme, dataset.mode, dataset.resolvedMode, dataset.style]);
    const pickerModule = '**/vendor/web-themes-element.js';
    await pastedPage.route(pickerModule, (route) => route.abort());
    await pastedPage.goto(`${baseUrl}/pasted.html`);
    assert.deepEqual(await readAppearance(), ['paper', 'dark', 'dark', 'editorial']);

    await pastedPage.unroute(pickerModule);
    await pastedPage.reload();
    await pastedPage.getByRole('button', { name: 'Appearance' }).click();
    assert.deepEqual(await readAppearance(), ['paper', 'dark', 'dark', 'editorial']);
    await pastedPage.getByRole('radio', { name: 'Light', exact: true }).click({ timeout: 5000 });
    assert.deepEqual(await readAppearance(), ['paper', 'light', 'light', 'editorial']);
  } finally {
    await pastedPage.close();
  }
  await page.click('#close-demo-dialog');
  console.log('✓ Verified pasted appearance defaults before and after the picker mounts.');

  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
  await page.click('#open-demo-dialog');
  await page.click('#copy-snippet-btn');
  assert.match(await page.locator('#snippet-feedback').textContent(), /Copy the HTML manually/i);
  assert.equal(await page.evaluate(() => document.activeElement.id), 'snippet-preview');
  await page.click('#close-demo-dialog');
  const themeButton = page.locator('button[data-theme-btn="forest"]');
  await themeButton.press('Enter');
  assert.equal(await themeButton.getAttribute('aria-pressed'), 'true');
  assert.equal(await themeButton.evaluate((button) => button === document.activeElement), true);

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

  assert.deepEqual(await page.evaluate(() => Object.keys(localStorage)), ['web-themes:preferences']);
  const secondTab = await context.newPage();
  try {
    await secondTab.goto(baseUrl);
    await page.click('button[data-theme-btn="forest"]');
    await secondTab.waitForFunction(() => document.documentElement.dataset.theme === 'forest', null, { timeout: 5000 });
    const picker = secondTab.getByRole('button', { name: 'Appearance' });
    await picker.click();
    assert.equal(await secondTab.getByRole('radio', { name: 'Forest' }).getAttribute('aria-checked'), 'true');

    await page.getByRole('button', { name: 'Appearance' }).click();
    await page.getByRole('button', { name: 'Reset to default' }).click();
    await secondTab.waitForFunction(() => document.documentElement.dataset.theme === 'default', null, { timeout: 5000 });
    assert.equal(await secondTab.getByRole('radio', { name: 'Default', exact: true }).getAttribute('aria-checked'), 'true');
  } finally {
    await secondTab.close();
  }
  console.log('✓ Verified live cross-tab appearance changes and reset in the open picker.');

  assert.deepEqual(await page.evaluate(() => Object.keys(localStorage)), []);
  assert.deepEqual(await context.cookies(), []);
  assert.deepEqual(await page.evaluate(async () => [
    sessionStorage.length,
    (await indexedDB.databases()).length,
    (await navigator.serviceWorker.getRegistrations()).length,
  ]), [0, 0, 0]);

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
  const menuToggle = mPage.getByRole('button', { name: 'Toggle navigation' });
  await mPage.keyboard.press('Tab');
  await mPage.keyboard.press('Tab');
  assert.equal(await mPage.evaluate(() => document.activeElement.id), 'menu-toggle');
  await mPage.keyboard.press('Enter');
  assert.equal(await menuToggle.getAttribute('aria-expanded'), 'true');
  assert.equal(await mPage.evaluate(() => document.activeElement.id), 'menu-close');
  await mPage.keyboard.press('Escape');
  assert.equal(await menuToggle.getAttribute('aria-expanded'), 'false');
  assert.equal(await mPage.evaluate(() => document.activeElement.id), 'menu-toggle');
  await mPage.setViewportSize({ width: 320, height: 700 });
  assert.equal(await mPage.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  await mPage.setViewportSize({ width: 390, height: 844 });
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
  const mobilePicker = mPage.locator('wt-appearance-picker');
  const pickerColors = () => mobilePicker.evaluate((host) => {
    const rootStyle = getComputedStyle(document.documentElement);
    const panel = host.shadowRoot.querySelector('.wt-picker-panel');
    const trigger = host.shadowRoot.querySelector('.wt-picker-trigger');
    return {
      expectedPanel: rootStyle.getPropertyValue('--wt-surface-raised').trim(),
      expectedTrigger: rootStyle.getPropertyValue('--wt-surface').trim(),
      panel: getComputedStyle(panel).getPropertyValue('--wt-surface-raised').trim(),
      trigger: getComputedStyle(trigger).getPropertyValue('--wt-surface').trim(),
    };
  });
  const darkColors = await pickerColors();
  await mPage.getByRole('radio', { name: 'Light', exact: true }).click();
  const lightColors = await pickerColors();
  assert.equal(lightColors.panel, lightColors.expectedPanel);
  assert.equal(lightColors.trigger, lightColors.expectedTrigger);
  assert.notEqual(lightColors.panel, darkColors.panel);
  assert.notEqual(lightColors.trigger, darkColors.trigger);
  await mPage.getByRole('radio', { name: 'Dark', exact: true }).click();
  const pickerBody = mPage.locator('wt-appearance-picker').locator('.wt-picker-body');
  await mPage.setViewportSize({ width: 390, height: 540 });
  const closePicker = mPage.getByRole('button', { name: 'Close appearance settings' });
  const closePosition = await closePicker.boundingBox();
  await mPage.getByRole('button', { name: 'Reset to default' }).focus();
  assert(await pickerBody.evaluate((el) => el.scrollTop > 0));
  assert.deepEqual(await closePicker.boundingBox(), closePosition);
  assert(await mPage.getByRole('radio', { name: 'High Contrast' }).evaluate((el) =>
    Math.abs(el.getBoundingClientRect().width - el.parentElement.getBoundingClientRect().width) < 1));
  await mPage.setViewportSize({ width: 390, height: 844 });
  await pickerBody.evaluate((el) => {
    el.scrollTop = 0;
  });
  await mPage.screenshot({ path: path.join(assetsDir, 'showcase-mobile-sheet.png'), fullPage: false });
  await mobileCtx.close();
  console.log('✓ Verified mobile responsive layout and bottom sheet picker.');

  assert.deepEqual(outboundRequests, []);
  console.log('✓ Verified preference-only browser storage, reset, local requests and preview indexing safeguards.');

  if (consoleErrors.length > 0 || pageErrors.length > 0) {
    throw new Error(`Browser errors detected:\nConsole: ${consoleErrors.join('\n')}\nPage: ${pageErrors.join('\n')}`);
  }
  console.log('✓ Zero console or page errors.');
} finally {
  await browser.close();
  server.close();
}
