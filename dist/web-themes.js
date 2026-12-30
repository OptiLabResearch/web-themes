/*! web-themes v1.0.1 | MIT License | https://github.com/OptiLabResearch/web-themes */


/**
 * web-themes — Versioned token schema registry (v1)
 */

const SCHEMA_VERSION = 1;
const DEFAULT_NAMESPACE = 'web-themes';

const MODES = Object.freeze(['light', 'dark', 'system']);

const THEMES = Object.freeze([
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

const STYLES = Object.freeze([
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

const THEME_IDS = Object.freeze(THEMES.map((t) => t.id));
const STYLE_IDS = Object.freeze(STYLES.map((s) => s.id));

const DEFAULT_PREFERENCES = Object.freeze({
  theme: 'default',
  mode: 'system',
  style: 'modern',
});

/**
 * web-themes — Framework-independent core controller
 * Zero dependencies. Safe when localStorage or window are unavailable.
 */

const CHANGE_EVENT = 'wt:change';

function getStorageKey(namespace) {
  return `${namespace || DEFAULT_NAMESPACE}:preferences`;
}

function safeReadStorage(key, storage) {
  try {
    const store = storage ?? (typeof globalThis !== 'undefined' ? globalThis.localStorage : undefined);
    if (!store || typeof store.getItem !== 'function') return null;
    const raw = store.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function safeWriteStorage(key, value, storage) {
  try {
    const store = storage ?? (typeof globalThis !== 'undefined' ? globalThis.localStorage : undefined);
    if (!store || typeof store.setItem !== 'function') return false;
    store.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function safeRemoveStorage(key, storage) {
  try {
    const store = storage ?? (typeof globalThis !== 'undefined' ? globalThis.localStorage : undefined);
    if (!store || typeof store.removeItem !== 'function') return false;
    store.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

function watchLocalStorage(key, storage, onChange) {
  if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') return;
  const browserWindow = window;
  let localStorage;
  try {
    localStorage = browserWindow.localStorage;
  } catch {
    return;
  }
  if (!localStorage || (storage != null && storage !== localStorage)) return;

  function onStorage(event) {
    if (event.storageArea !== localStorage || (event.key !== key && event.key !== null)) return;
    // Read the current value in case several writes were queued before delivery.
    onChange(safeReadStorage(key, localStorage));
  }

  browserWindow.addEventListener('storage', onStorage);
  return () => browserWindow.removeEventListener('storage', onStorage);
}

function normalizeAllowed(list, fallback) {
  if (!Array.isArray(list) || list.length === 0) return fallback.slice();
  const filtered = list.filter((id) => fallback.includes(id));
  return filtered.length > 0 ? Array.from(new Set(filtered)) : fallback.slice();
}

function resolveSystemMode(matchMediaFn) {
  const mm = matchMediaFn ?? (typeof globalThis !== 'undefined' ? globalThis.matchMedia : undefined);
  if (typeof mm !== 'function') return 'light';
  try {
    return mm('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function resolveEffectiveMode(mode, matchMediaFn) {
  if (mode === 'light' || mode === 'dark') return mode;
  return resolveSystemMode(matchMediaFn);
}

/**
 * Normalize/validate arbitrary preferences against defaults and whitelists.
 */
function sanitizePreferences(input, config = {}) {
  const allowedThemes = normalizeAllowed(config.themes, THEME_IDS);
  const allowedStyles = normalizeAllowed(config.styles, STYLE_IDS);
  const allowedModes = normalizeAllowed(config.modes, MODES);

  const defaultTheme = allowedThemes.includes(config.defaults?.theme)
    ? config.defaults.theme
    : allowedThemes.includes(DEFAULT_PREFERENCES.theme)
      ? DEFAULT_PREFERENCES.theme
      : allowedThemes[0];

  const defaultMode = allowedModes.includes(config.defaults?.mode)
    ? config.defaults.mode
    : allowedModes.includes(DEFAULT_PREFERENCES.mode)
      ? DEFAULT_PREFERENCES.mode
      : allowedModes[0];

  const defaultStyle = allowedStyles.includes(config.defaults?.style)
    ? config.defaults.style
    : allowedStyles.includes(DEFAULT_PREFERENCES.style)
      ? DEFAULT_PREFERENCES.style
      : allowedStyles[0];

  const src = input && typeof input === 'object' ? input : {};
  return {
    schemaVersion: SCHEMA_VERSION,
    theme: allowedThemes.includes(src.theme) ? src.theme : defaultTheme,
    mode: allowedModes.includes(src.mode) ? src.mode : defaultMode,
    style: allowedStyles.includes(src.style) ? src.style : defaultStyle,
  };
}

/**
 * Create a self-contained appearance controller.
 */
function createAppearanceController(options = {}) {
  const namespace = options.namespace || DEFAULT_NAMESPACE;
  const storageKey = options.storageKey || getStorageKey(namespace);
  const storage = options.storage;
  const matchMediaFn = options.matchMedia;
  const target =
    options.target ??
    (typeof document !== 'undefined' ? document.documentElement : null);

  const allowedThemes = normalizeAllowed(options.themes, THEME_IDS);
  const allowedStyles = normalizeAllowed(options.styles, STYLE_IDS);
  const allowedModes = normalizeAllowed(options.modes, MODES);

  const sanitizeConfig = {
    themes: allowedThemes,
    styles: allowedStyles,
    modes: allowedModes,
    defaults: options.defaults,
  };

  const defaults = sanitizePreferences({}, sanitizeConfig);
  const listeners = new Set();

  let state = sanitizePreferences(safeReadStorage(storageKey, storage), sanitizeConfig);
  let resolvedMode = resolveEffectiveMode(state.mode, matchMediaFn);
  let mediaQueryList = null;
  let mediaHandler = null;

  function applyToDom() {
    if (!target || typeof target.setAttribute !== 'function') return;
    target.setAttribute('data-theme', state.theme);
    target.setAttribute('data-mode', state.mode);
    target.setAttribute('data-resolved-mode', resolvedMode);
    target.setAttribute('data-style', state.style);
    target.setAttribute('data-wt-schema', String(SCHEMA_VERSION));
    if (target.style) {
      target.style.colorScheme = resolvedMode;
    }
  }

  function getSnapshot() {
    return {
      schemaVersion: SCHEMA_VERSION,
      theme: state.theme,
      mode: state.mode,
      resolvedMode,
      style: state.style,
      defaults: { ...defaults },
      allowedThemes: allowedThemes.slice(),
      allowedModes: allowedModes.slice(),
      allowedStyles: allowedStyles.slice(),
      namespace,
      storageKey,
    };
  }

  function emit(reason) {
    const detail = { ...getSnapshot(), reason };
    for (const fn of listeners) {
      try {
        fn(detail);
      } catch {
        // Isolate subscriber errors
      }
    }
    if (typeof window !== 'undefined' && typeof CustomEvent === 'function' && target) {
      try {
        target.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail, bubbles: true }));
      } catch {
        // Ignore in non-standard environments
      }
    }
  }

  function update(patch = {}, persist = true, reason = 'update') {
    const next = sanitizePreferences({ ...state, ...patch }, sanitizeConfig);
    const nextResolved = resolveEffectiveMode(next.mode, matchMediaFn);
    const changed =
      next.theme !== state.theme ||
      next.mode !== state.mode ||
      next.style !== state.style ||
      nextResolved !== resolvedMode;

    state = next;
    resolvedMode = nextResolved;
    applyToDom();

    if (persist) {
      safeWriteStorage(storageKey, state, storage);
    }

    if (changed || reason === 'reset' || reason === 'init') {
      emit(reason);
    }
    return getSnapshot();
  }

  function bindSystemListener() {
    const mm = matchMediaFn ?? (typeof globalThis !== 'undefined' ? globalThis.matchMedia : undefined);
    if (typeof mm !== 'function' || mediaQueryList) return;
    try {
      mediaQueryList = mm('(prefers-color-scheme: dark)');
      mediaHandler = () => {
        if (state.mode !== 'system') return;
        const nextResolved = mediaQueryList.matches ? 'dark' : 'light';
        if (nextResolved !== resolvedMode) {
          resolvedMode = nextResolved;
          applyToDom();
          emit('system');
        }
      };
      if (typeof mediaQueryList.addEventListener === 'function') {
        mediaQueryList.addEventListener('change', mediaHandler);
      } else if (typeof mediaQueryList.addListener === 'function') {
        mediaQueryList.addListener(mediaHandler);
      }
    } catch {
      mediaQueryList = null;
      mediaHandler = null;
    }
  }

  function destroy() {
    stopWatchingStorage?.();
    if (mediaQueryList && mediaHandler) {
      try {
        if (typeof mediaQueryList.removeEventListener === 'function') {
          mediaQueryList.removeEventListener('change', mediaHandler);
        } else if (typeof mediaQueryList.removeListener === 'function') {
          mediaQueryList.removeListener(mediaHandler);
        }
      } catch {
        // Ignore cleanup errors
      }
    }
    mediaQueryList = null;
    mediaHandler = null;
    listeners.clear();
  }

  // Initial sync
  applyToDom();
  if (options.listenSystem !== false) {
    bindSystemListener();
  }
  const stopWatchingStorage = options.listenStorage === false
    ? undefined
    : watchLocalStorage(storageKey, storage, (saved) => update({ ...defaults, ...saved }, false));

  return {
    getState: getSnapshot,
    setTheme: (theme) => update({ theme }, true, 'theme'),
    setMode: (mode) => update({ mode }, true, 'mode'),
    setStyle: (style) => update({ style }, true, 'style'),
    setAppearance: (patch) => update(patch, true, 'update'),
    reset: () => {
      safeRemoveStorage(storageKey, storage);
      state = { ...defaults };
      resolvedMode = resolveEffectiveMode(state.mode, matchMediaFn);
      applyToDom();
      emit('reset');
      return getSnapshot();
    },
    subscribe: (listener) => {
      if (typeof listener !== 'function') return () => {};
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    destroy,
  };
}

let defaultController = null;

function getAppearance(options) {
  if (!defaultController) {
    defaultController = createAppearanceController(options);
  }
  return defaultController;
}

function initAppearance(options = {}) {
  if (defaultController) {
    defaultController.destroy();
  }
  defaultController = createAppearanceController(options);
  return defaultController;
}

function setTheme(theme) {
  return getAppearance().setTheme(theme);
}

function setMode(mode) {
  return getAppearance().setMode(mode);
}

function setStyle(style) {
  return getAppearance().setStyle(style);
}

function setAppearance(patch) {
  return getAppearance().setAppearance(patch);
}

function resetAppearance() {
  return getAppearance().reset();
}

function getAppearanceState() {
  return getAppearance().getState();
}

function subscribeAppearance(listener) {
  return getAppearance().subscribe(listener);
}

/**
 * web-themes — Framework-independent Appearance Picker
 * Renders a compact popover on desktop and a responsive bottom sheet on mobile.
 * Accessible keyboard navigation, focus management, ARIA roles, and screen-reader labels.
 */


const ICON_PALETTE =
  '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>';

const ICON_SUN =
  '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';

const ICON_MOON =
  '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';

const ICON_MONITOR =
  '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" x2="16" y1="21" y2="21"/><line x1="12" x2="12" y1="17" y2="21"/></svg>';

const ICON_CLOSE =
  '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';

const MODE_META = [
  { id: 'light', label: 'Light', icon: ICON_SUN },
  { id: 'dark', label: 'Dark', icon: ICON_MOON },
  { id: 'system', label: 'System', icon: ICON_MONITOR },
];

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

let pickerInstanceCounter = 0;

/**
 * Mount an accessible appearance picker inside `container`.
 * Works inside either Light DOM or a ShadowRoot.
 */
function mountAppearancePicker(container, options = {}) {
  const controller = options.controller || getAppearance();
  const align = options.align === 'left' ? 'left' : 'right';
  const showLabel = options.showLabel === true;
  const labelText = options.label || 'Appearance';
  const uid = `wt-picker-${++pickerInstanceCounter}`;

  const doc = container.ownerDocument || document;
  const rootEl = doc.createElement('div');
  rootEl.className = 'wt-picker-root';

  const trigger = doc.createElement('button');
  trigger.type = 'button';
  trigger.className = showLabel
    ? 'wt-picker-trigger'
    : 'wt-picker-trigger wt-picker-trigger--icon-only';
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.setAttribute('aria-expanded', 'false');
  trigger.setAttribute('aria-controls', `${uid}-panel`);
  trigger.setAttribute('aria-label', labelText);
  trigger.title = labelText;
  trigger.innerHTML = showLabel ? `${ICON_PALETTE}<span>${labelText}</span>` : ICON_PALETTE;

  const backdrop = doc.createElement('div');
  backdrop.className = 'wt-picker-backdrop';
  backdrop.setAttribute('data-open', 'false');
  backdrop.hidden = true;

  const panel = doc.createElement('div');
  panel.id = `${uid}-panel`;
  panel.className = 'wt-picker-panel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'false');
  panel.setAttribute('aria-labelledby', `${uid}-title`);
  panel.setAttribute('data-align', align);
  panel.hidden = true;

  // Header
  const header = doc.createElement('div');
  header.className = 'wt-picker-header';
  const title = doc.createElement('h2');
  title.id = `${uid}-title`;
  title.className = 'wt-picker-title';
  title.textContent = labelText;
  const closeBtn = doc.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'wt-picker-close';
  closeBtn.setAttribute('aria-label', 'Close appearance settings');
  closeBtn.innerHTML = ICON_CLOSE;
  header.append(title, closeBtn);
  panel.appendChild(header);

  const body = doc.createElement('div');
  body.className = 'wt-picker-body';
  panel.appendChild(body);

  // Mode section
  const modeSection = doc.createElement('div');
  modeSection.className = 'wt-picker-section';
  const modeLabel = doc.createElement('div');
  modeLabel.id = `${uid}-mode-label`;
  modeLabel.className = 'wt-picker-label';
  modeLabel.textContent = 'Mode';
  const modeGroup = doc.createElement('div');
  modeGroup.className = 'wt-picker-segmented';
  modeGroup.setAttribute('role', 'radiogroup');
  modeGroup.setAttribute('aria-labelledby', modeLabel.id);
  modeSection.append(modeLabel, modeGroup);
  body.appendChild(modeSection);

  // Theme section
  const themeSection = doc.createElement('div');
  themeSection.className = 'wt-picker-section';
  const themeLabel = doc.createElement('div');
  themeLabel.id = `${uid}-theme-label`;
  themeLabel.className = 'wt-picker-label';
  themeLabel.textContent = 'Color theme';
  const themeGroup = doc.createElement('div');
  themeGroup.className = 'wt-picker-themes';
  themeGroup.setAttribute('role', 'radiogroup');
  themeGroup.setAttribute('aria-labelledby', themeLabel.id);
  themeSection.append(themeLabel, themeGroup);
  body.appendChild(themeSection);

  // Style section
  const styleSection = doc.createElement('div');
  styleSection.className = 'wt-picker-section';
  const styleLabel = doc.createElement('div');
  styleLabel.id = `${uid}-style-label`;
  styleLabel.className = 'wt-picker-label';
  styleLabel.textContent = 'Design style';
  const styleGroup = doc.createElement('div');
  styleGroup.className = 'wt-picker-styles';
  styleGroup.setAttribute('role', 'radiogroup');
  styleGroup.setAttribute('aria-labelledby', styleLabel.id);
  styleSection.append(styleLabel, styleGroup);
  body.appendChild(styleSection);

  // Footer
  const footer = doc.createElement('div');
  footer.className = 'wt-picker-footer';
  const resetBtn = doc.createElement('button');
  resetBtn.type = 'button';
  resetBtn.className = 'wt-picker-reset';
  resetBtn.textContent = 'Reset to default';
  const statusEl = doc.createElement('span');
  statusEl.className = 'wt-picker-status';
  statusEl.setAttribute('aria-live', 'polite');
  footer.append(resetBtn, statusEl);
  body.appendChild(footer);

  rootEl.append(trigger, backdrop, panel);
  container.appendChild(rootEl);

  let isOpen = false;

  function wireRadioGroupKeys(group, selector) {
    group.addEventListener('keydown', (e) => {
      const items = Array.from(group.querySelectorAll(selector));
      const idx = items.indexOf(e.target);
      if (idx === -1) return;
      let nextIdx = -1;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        nextIdx = (idx + 1) % items.length;
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        nextIdx = (idx - 1 + items.length) % items.length;
      } else if (e.key === 'Home') {
        nextIdx = 0;
      } else if (e.key === 'End') {
        nextIdx = items.length - 1;
      }
      if (nextIdx !== -1) {
        e.preventDefault();
        items[nextIdx].focus();
        items[nextIdx].click();
      }
    });
  }

  wireRadioGroupKeys(modeGroup, '[role="radio"]');
  wireRadioGroupKeys(themeGroup, '[role="radio"]');
  wireRadioGroupKeys(styleGroup, '[role="radio"]');

  function renderControls(state) {
    // Mode buttons
    modeGroup.innerHTML = '';
    const modes = state.allowedModes;
    modeSection.hidden = modes.length <= 1;
    for (const modeId of modes) {
      const meta = MODE_META.find((m) => m.id === modeId) || { id: modeId, label: capitalize(modeId), icon: '' };
      const btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'wt-picker-mode-btn';
      btn.setAttribute('role', 'radio');
      btn.setAttribute('data-mode-option', modeId);
      const checked = state.mode === modeId;
      btn.setAttribute('aria-checked', String(checked));
      btn.tabIndex = checked ? 0 : -1;
      btn.innerHTML = `${meta.icon}<span>${meta.label}</span>`;
      btn.addEventListener('click', () => controller.setMode(modeId));
      modeGroup.appendChild(btn);
    }

    // Theme buttons
    themeGroup.innerHTML = '';
    const allowedThemes = state.allowedThemes;
    themeSection.hidden = allowedThemes.length <= 1;
    for (const themeId of allowedThemes) {
      const meta = THEMES.find((t) => t.id === themeId);
      if (!meta) continue;
      const btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'wt-picker-theme-btn';
      btn.setAttribute('role', 'radio');
      btn.setAttribute('data-theme-option', themeId);
      const checked = state.theme === themeId;
      btn.setAttribute('aria-checked', String(checked));
      btn.tabIndex = checked ? 0 : -1;

      const swatch = doc.createElement('span');
      swatch.className = 'wt-picker-swatch';
      swatch.setAttribute('aria-hidden', 'true');
      const colors = meta.preview[state.resolvedMode] || meta.preview.light;
      for (const hex of colors) {
        const dot = doc.createElement('span');
        dot.style.backgroundColor = hex;
        swatch.appendChild(dot);
      }
      const nameSpan = doc.createElement('span');
      nameSpan.textContent = meta.name;
      btn.append(swatch, nameSpan);
      btn.title = meta.description;
      btn.addEventListener('click', () => controller.setTheme(themeId));
      themeGroup.appendChild(btn);
    }

    // Style buttons
    styleGroup.innerHTML = '';
    const allowedStyles = state.allowedStyles;
    styleSection.hidden = allowedStyles.length <= 1;
    for (const styleId of allowedStyles) {
      const meta = STYLES.find((s) => s.id === styleId);
      if (!meta) continue;
      const btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'wt-picker-style-btn';
      btn.setAttribute('role', 'radio');
      btn.setAttribute('data-style-option', styleId);
      const checked = state.style === styleId;
      btn.setAttribute('aria-checked', String(checked));
      btn.tabIndex = checked ? 0 : -1;

      const preview = doc.createElement('span');
      preview.className = `wt-picker-style-preview wt-picker-style-preview--${styleId}`;
      preview.setAttribute('aria-hidden', 'true');
      preview.innerHTML = `<span>${meta.glyph}</span><span class="wt-picker-style-bar"></span>`;

      const nameSpan = doc.createElement('span');
      nameSpan.textContent = meta.name;
      btn.append(preview, nameSpan);
      btn.title = meta.description;
      btn.addEventListener('click', () => controller.setStyle(styleId));
      styleGroup.appendChild(btn);
    }

    const themeName = (THEMES.find((t) => t.id === state.theme) || {}).name || state.theme;
    const styleName = (STYLES.find((s) => s.id === state.style) || {}).name || state.style;
    statusEl.textContent = `${themeName} · ${styleName}`;
  }

  function updateModalMode() {
    const mobile = typeof window !== 'undefined' && window.innerWidth <= 640;
    panel.setAttribute('aria-modal', mobile ? 'true' : 'false');
  }

  function open() {
    if (isOpen) return;
    isOpen = true;
    updateModalMode();
    renderControls(controller.getState());
    backdrop.hidden = false;
    backdrop.setAttribute('data-open', 'true');
    panel.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    const firstChecked = panel.querySelector('[role="radio"][aria-checked="true"]') || closeBtn;
    if (firstChecked && typeof firstChecked.focus === 'function') {
      firstChecked.focus();
    }
  }

  function close(restoreFocus = true) {
    if (!isOpen) return;
    isOpen = false;
    backdrop.setAttribute('data-open', 'false');
    backdrop.hidden = true;
    panel.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    if (restoreFocus && typeof trigger.focus === 'function') {
      trigger.focus();
    }
  }

  function toggle() {
    if (isOpen) close(true);
    else open();
  }

  function onKeyDown(e) {
    if (!isOpen) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      close(true);
      return;
    }
    if (e.key === 'Tab') {
      const focusables = Array.from(
        panel.querySelectorAll('button:not([disabled]):not([tabindex="-1"])'),
      ).filter((el) => !el.hidden && el.offsetParent !== null);
      if (focusables.length === 0) return;
      const active = (container.getRootNode && container.getRootNode().activeElement) || doc.activeElement;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }

  function onResize() {
    if (isOpen) updateModalMode();
  }

  trigger.addEventListener('click', toggle);
  closeBtn.addEventListener('click', () => close(true));
  backdrop.addEventListener('click', () => close(true));
  resetBtn.addEventListener('click', () => {
    controller.reset();
    statusEl.textContent = 'Reset to default';
  });
  panel.addEventListener('keydown', onKeyDown);
  if (typeof window !== 'undefined') {
    window.addEventListener('resize', onResize);
  }

  const unsubscribe = controller.subscribe((next) => {
    if (isOpen) {
      // Preserve focus across re-render when user clicks/arrow-keys inside picker
      const rootNode = container.getRootNode ? container.getRootNode() : doc;
      const active = rootNode.activeElement;
      const focusMode = active?.getAttribute?.('data-mode-option');
      const focusTheme = active?.getAttribute?.('data-theme-option');
      const focusStyle = active?.getAttribute?.('data-style-option');
      renderControls(next);
      if (focusMode) panel.querySelector(`[data-mode-option="${focusMode}"]`)?.focus();
      else if (focusTheme) panel.querySelector(`[data-theme-option="${focusTheme}"]`)?.focus();
      else if (focusStyle) panel.querySelector(`[data-style-option="${focusStyle}"]`)?.focus();
    }
  });

  renderControls(controller.getState());

  return {
    open,
    close,
    toggle,
    isOpen: () => isOpen,
    destroy: () => {
      unsubscribe();
      trigger.removeEventListener('click', toggle);
      panel.removeEventListener('keydown', onKeyDown);
      if (typeof window !== 'undefined') {
        window.removeEventListener('resize', onResize);
      }
      rootEl.remove();
    },
  };
}

export {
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
};
