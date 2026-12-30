/**
 * web-themes — Public ESM entry point
 */

export {
  SCHEMA_VERSION,
  DEFAULT_NAMESPACE,
  DEFAULT_PREFERENCES,
  THEMES,
  THEME_IDS,
  MODES,
  STYLES,
  STYLE_IDS,
} from './schema.js';

export {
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
} from './core.js';

export { mountAppearancePicker } from './picker.js';
