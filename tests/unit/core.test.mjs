import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SCHEMA_VERSION,
  THEMES,
  THEME_IDS,
  MODES,
  STYLES,
  STYLE_IDS,
  createAppearanceController,
  sanitizePreferences,
} from '../../dist/web-themes.js';

function createMemoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
    _dump: () => Object.fromEntries(map),
  };
}

function createBrokenStorage() {
  return {
    getItem() {
      throw new Error('SecurityError: storage blocked');
    },
    setItem() {
      throw new Error('QuotaExceededError');
    },
    removeItem() {
      throw new Error('SecurityError');
    },
  };
}

function createFakeTarget() {
  const attrs = new Map();
  return {
    style: {},
    setAttribute: (k, v) => attrs.set(k, String(v)),
    getAttribute: (k) => attrs.get(k) ?? null,
    dispatchEvent: () => true,
  };
}

function createFakeMatchMedia(initialDark = false) {
  let dark = initialDark;
  const listeners = new Set();
  const fn = () => ({
    get matches() {
      return dark;
    },
    addEventListener: (_evt, cb) => listeners.add(cb),
    removeEventListener: (_evt, cb) => listeners.delete(cb),
  });
  fn.setDark = (next) => {
    dark = next;
    for (const cb of listeners) cb({ matches: dark });
  };
  return fn;
}

test('follows only the configured localStorage key without writing it back', (t) => {
  const key = 'fixture:preferences';
  const storage = createMemoryStorage();
  const fakeWindow = Object.assign(new EventTarget(), { localStorage: storage });
  const originalWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');
  Object.defineProperty(globalThis, 'window', { configurable: true, value: fakeWindow });
  t.after(() => {
    if (originalWindow) Object.defineProperty(globalThis, 'window', originalWindow);
    else delete globalThis.window;
  });
  const fireStorage = (eventKey = key, storageArea = storage) => {
    fakeWindow.dispatchEvent(Object.assign(new Event('storage'), {
      key: eventKey,
      storageArea,
      newValue: 'stale event payload',
    }));
  };

  const options = {
    storage,
    storageKey: key,
    themes: ['default', 'paper'],
    defaults: { theme: 'paper', mode: 'system', style: 'editorial' },
    matchMedia: createFakeMatchMedia(true),
  };
  const controller = createAppearanceController(options);
  const optedOut = createAppearanceController({ ...options, listenStorage: false });
  const isolated = createAppearanceController({ ...options, storage: createMemoryStorage() });
  t.after(() => [controller, optedOut, isolated].forEach((item) => item.destroy()));
  const changes = [];
  controller.subscribe((state) => changes.push(state.reason));

  const raw = JSON.stringify({ theme: 'graphite', mode: 'light', style: 'soft' });
  storage.setItem(key, raw);
  fireStorage('another-app:preferences');
  fireStorage(key, createMemoryStorage());
  assert.deepEqual(changes, []);
  fireStorage();
  fireStorage();
  const state = controller.getState();
  assert.deepEqual([state.theme, state.mode, state.resolvedMode, state.style], ['paper', 'light', 'light', 'soft']);
  assert.equal(storage.getItem(key), raw);
  assert.equal(optedOut.getState().mode, 'system');
  assert.equal(isolated.getState().mode, 'system');
  assert.deepEqual(changes, ['update']);

  storage.setItem(key, '{');
  fireStorage();
  assert.equal(controller.getState().resolvedMode, 'dark');
  assert.equal(controller.getState().style, 'editorial');
  storage.setItem(key, raw);
  fireStorage();
  storage.removeItem(key);
  fireStorage(null);
  assert.equal(controller.getState().mode, 'system');
  assert.equal(storage.getItem(key), null);

  controller.destroy();
  storage.setItem(key, raw);
  fireStorage();
  assert.equal(controller.getState().mode, 'system');
  assert.deepEqual(changes, ['update', 'update', 'update', 'update']);
});

test('schema registry exposes 7 themes, 3 modes, and 4 styles', () => {
  assert.equal(SCHEMA_VERSION, 1);
  assert.equal(THEMES.length, 7);
  assert.equal(MODES.length, 3);
  assert.equal(STYLES.length, 4);
  assert.equal(THEME_IDS.length * 2 * STYLE_IDS.length, 56);
});

test('defaults are Default theme, System mode, Modern style', () => {
  const storage = createMemoryStorage();
  const target = createFakeTarget();
  const ctrl = createAppearanceController({
    storage,
    target,
    matchMedia: createFakeMatchMedia(false),
  });
  const s = ctrl.getState();
  assert.equal(s.theme, 'default');
  assert.equal(s.mode, 'system');
  assert.equal(s.resolvedMode, 'light');
  assert.equal(s.style, 'modern');
  assert.equal(target.getAttribute('data-theme'), 'default');
  assert.equal(target.getAttribute('data-mode'), 'system');
  assert.equal(target.getAttribute('data-resolved-mode'), 'light');
  assert.equal(target.getAttribute('data-style'), 'modern');
  assert.equal(target.getAttribute('data-wt-schema'), '1');
  ctrl.destroy();
});

test('persists preferences under configured namespace and restores them', () => {
  const storage = createMemoryStorage();
  const target = createFakeTarget();
  const ctrl1 = createAppearanceController({
    namespace: 'my-dashboard',
    storage,
    target,
    matchMedia: createFakeMatchMedia(false),
  });
  ctrl1.setAppearance({ theme: 'paper', mode: 'dark', style: 'editorial' });
  ctrl1.destroy();

  const raw = storage.getItem('my-dashboard:preferences');
  assert.ok(raw, 'expected stored preferences under namespaced key');
  const parsed = JSON.parse(raw);
  assert.equal(parsed.theme, 'paper');
  assert.equal(parsed.mode, 'dark');
  assert.equal(parsed.style, 'editorial');
  assert.equal(parsed.schemaVersion, 1);

  const ctrl2 = createAppearanceController({
    namespace: 'my-dashboard',
    storage,
    target: createFakeTarget(),
    matchMedia: createFakeMatchMedia(false),
  });
  assert.equal(ctrl2.getState().theme, 'paper');
  assert.equal(ctrl2.getState().mode, 'dark');
  assert.equal(ctrl2.getState().style, 'editorial');
  ctrl2.destroy();
});

test('invalid saved JSON and out-of-whitelist values fall back safely', () => {
  const storage = createMemoryStorage({
    'app:preferences': JSON.stringify({ theme: 'bogus', mode: 'neon', style: 'brutalist' }),
  });
  const ctrl = createAppearanceController({
    namespace: 'app',
    storage,
    target: createFakeTarget(),
    themes: ['nordic', 'graphite'],
    styles: ['minimal', 'soft'],
    defaults: { theme: 'nordic', mode: 'dark', style: 'minimal' },
    matchMedia: createFakeMatchMedia(false),
  });
  assert.equal(ctrl.getState().theme, 'nordic');
  assert.equal(ctrl.getState().mode, 'dark');
  assert.equal(ctrl.getState().style, 'minimal');

  // Disallowed theme change is ignored
  ctrl.setTheme('pastel');
  assert.equal(ctrl.getState().theme, 'nordic');
  ctrl.setTheme('graphite');
  assert.equal(ctrl.getState().theme, 'graphite');
  ctrl.destroy();
});

test('handles malformed JSON string and unavailable storage gracefully', () => {
  const corrupt = createMemoryStorage({ 'web-themes:preferences': '{not-valid-json' });
  const c1 = createAppearanceController({
    storage: corrupt,
    target: createFakeTarget(),
    matchMedia: createFakeMatchMedia(false),
  });
  assert.equal(c1.getState().theme, 'default');
  c1.destroy();

  const c2 = createAppearanceController({
    storage: createBrokenStorage(),
    target: createFakeTarget(),
    matchMedia: createFakeMatchMedia(true),
  });
  assert.equal(c2.getState().resolvedMode, 'dark');
  c2.setTheme('forest');
  assert.equal(c2.getState().theme, 'forest');
  c2.reset();
  assert.equal(c2.getState().theme, 'default');
  c2.destroy();
});

test('reacts live to OS color-scheme changes only when mode is system', () => {
  const mm = createFakeMatchMedia(false);
  const target = createFakeTarget();
  const events = [];
  const ctrl = createAppearanceController({
    storage: createMemoryStorage(),
    target,
    matchMedia: mm,
  });
  ctrl.subscribe((e) => events.push(e));

  assert.equal(ctrl.getState().resolvedMode, 'light');
  mm.setDark(true);
  assert.equal(ctrl.getState().resolvedMode, 'dark');
  assert.equal(target.getAttribute('data-resolved-mode'), 'dark');
  assert.equal(events[events.length - 1].reason, 'system');

  ctrl.setMode('light');
  mm.setDark(true);
  assert.equal(ctrl.getState().resolvedMode, 'light');
  ctrl.destroy();
});

test('sanitizePreferences handles null/primitives', () => {
  assert.deepEqual(sanitizePreferences(null), {
    schemaVersion: 1,
    theme: 'default',
    mode: 'system',
    style: 'modern',
  });
  assert.deepEqual(sanitizePreferences('bad'), {
    schemaVersion: 1,
    theme: 'default',
    mode: 'system',
    style: 'modern',
  });
});

test('reset clears storage and restores configured project defaults', () => {
  const storage = createMemoryStorage();
  const ctrl = createAppearanceController({
    storage,
    target: createFakeTarget(),
    defaults: { theme: 'paper', mode: 'light', style: 'editorial' },
    matchMedia: createFakeMatchMedia(false),
  });
  ctrl.setAppearance({ theme: 'high-contrast', mode: 'dark', style: 'soft' });
  assert.ok(storage.getItem('web-themes:preferences'));

  ctrl.reset();
  assert.equal(storage.getItem('web-themes:preferences'), null);
  assert.equal(ctrl.getState().theme, 'paper');
  assert.equal(ctrl.getState().mode, 'light');
  assert.equal(ctrl.getState().style, 'editorial');
  ctrl.destroy();
});
