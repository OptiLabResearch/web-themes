/**
 * web-themes — Framework-independent core controller
 * Zero dependencies. Safe when localStorage or window are unavailable.
 */

import {
  DEFAULT_NAMESPACE,
  DEFAULT_PREFERENCES,
  MODES,
  SCHEMA_VERSION,
  STYLE_IDS,
  THEME_IDS,
} from './schema.js';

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

export function resolveSystemMode(matchMediaFn) {
  const mm = matchMediaFn ?? (typeof globalThis !== 'undefined' ? globalThis.matchMedia : undefined);
  if (typeof mm !== 'function') return 'light';
  try {
    return mm('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function resolveEffectiveMode(mode, matchMediaFn) {
  if (mode === 'light' || mode === 'dark') return mode;
  return resolveSystemMode(matchMediaFn);
}

/**
 * Normalize/validate arbitrary preferences against defaults and whitelists.
 */
export function sanitizePreferences(input, config = {}) {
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
export function createAppearanceController(options = {}) {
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

export function getAppearance(options) {
  if (!defaultController) {
    defaultController = createAppearanceController(options);
  }
  return defaultController;
}

export function initAppearance(options = {}) {
  if (defaultController) {
    defaultController.destroy();
  }
  defaultController = createAppearanceController(options);
  return defaultController;
}

export function setTheme(theme) {
  return getAppearance().setTheme(theme);
}

export function setMode(mode) {
  return getAppearance().setMode(mode);
}

export function setStyle(style) {
  return getAppearance().setStyle(style);
}

export function setAppearance(patch) {
  return getAppearance().setAppearance(patch);
}

export function resetAppearance() {
  return getAppearance().reset();
}

export function getAppearanceState() {
  return getAppearance().getState();
}

export function subscribeAppearance(listener) {
  return getAppearance().subscribe(listener);
}
