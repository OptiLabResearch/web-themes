export type ThemeId =
  | 'default'
  | 'graphite'
  | 'paper'
  | 'nordic'
  | 'forest'
  | 'pastel'
  | 'high-contrast';

export type AppearanceMode = 'light' | 'dark' | 'system';
export type ResolvedMode = 'light' | 'dark';
export type DesignStyleId = 'modern' | 'minimal' | 'editorial' | 'soft';

export interface ThemeMeta {
  readonly id: ThemeId;
  readonly name: string;
  readonly description: string;
  readonly preview: {
    readonly light: readonly [string, string, string];
    readonly dark: readonly [string, string, string];
  };
}

export interface StyleMeta {
  readonly id: DesignStyleId;
  readonly name: string;
  readonly description: string;
  readonly glyph: string;
}

export interface AppearancePreferences {
  schemaVersion: number;
  theme: ThemeId;
  mode: AppearanceMode;
  style: DesignStyleId;
}

export interface AppearanceState extends AppearancePreferences {
  resolvedMode: ResolvedMode;
  defaults: AppearancePreferences;
  allowedThemes: ThemeId[];
  allowedModes: AppearanceMode[];
  allowedStyles: DesignStyleId[];
  namespace: string;
  storageKey: string;
}

export type AppearanceChangeReason = 'init' | 'update' | 'theme' | 'mode' | 'style' | 'system' | 'reset';

export interface AppearanceChangeEvent extends AppearanceState {
  reason: AppearanceChangeReason;
}

export interface AppearanceOptions {
  namespace?: string;
  storageKey?: string;
  storage?: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
  matchMedia?: (query: string) => MediaQueryList;
  target?: HTMLElement | null;
  themes?: ThemeId[];
  modes?: AppearanceMode[];
  styles?: DesignStyleId[];
  defaults?: Partial<Pick<AppearancePreferences, 'theme' | 'mode' | 'style'>>;
  listenSystem?: boolean;
  /** Follow changes to the same preference key in other tabs. Defaults to true for localStorage. */
  listenStorage?: boolean;
}

export type AppearanceListener = (event: AppearanceChangeEvent) => void;

export interface AppearanceController {
  getState(): AppearanceState;
  setTheme(theme: ThemeId): AppearanceState;
  setMode(mode: AppearanceMode): AppearanceState;
  setStyle(style: DesignStyleId): AppearanceState;
  setAppearance(patch: Partial<Pick<AppearancePreferences, 'theme' | 'mode' | 'style'>>): AppearanceState;
  reset(): AppearanceState;
  subscribe(listener: AppearanceListener): () => void;
  destroy(): void;
}

export interface PickerOptions {
  controller?: AppearanceController;
  align?: 'left' | 'right';
  showLabel?: boolean;
  label?: string;
}

export interface PickerHandle {
  open(): void;
  close(restoreFocus?: boolean): void;
  toggle(): void;
  isOpen(): boolean;
  destroy(): void;
}

export declare const SCHEMA_VERSION: 1;
export declare const DEFAULT_NAMESPACE: 'web-themes';
export declare const DEFAULT_PREFERENCES: Readonly<Pick<AppearancePreferences, 'theme' | 'mode' | 'style'>>;
export declare const THEMES: readonly ThemeMeta[];
export declare const THEME_IDS: readonly ThemeId[];
export declare const MODES: readonly AppearanceMode[];
export declare const STYLES: readonly StyleMeta[];
export declare const STYLE_IDS: readonly DesignStyleId[];

export declare function createAppearanceController(options?: AppearanceOptions): AppearanceController;
export declare function initAppearance(options?: AppearanceOptions): AppearanceController;
export declare function getAppearance(options?: AppearanceOptions): AppearanceController;
export declare function getAppearanceState(): AppearanceState;
export declare function setTheme(theme: ThemeId): AppearanceState;
export declare function setMode(mode: AppearanceMode): AppearanceState;
export declare function setStyle(style: DesignStyleId): AppearanceState;
export declare function setAppearance(patch: Partial<Pick<AppearancePreferences, 'theme' | 'mode' | 'style'>>): AppearanceState;
export declare function resetAppearance(): AppearanceState;
export declare function subscribeAppearance(listener: AppearanceListener): () => void;
export declare function sanitizePreferences(input: unknown, config?: Pick<AppearanceOptions, 'themes' | 'modes' | 'styles' | 'defaults'>): AppearancePreferences;
export declare function resolveSystemMode(matchMediaFn?: (query: string) => MediaQueryList): ResolvedMode;
export declare function resolveEffectiveMode(mode: AppearanceMode, matchMediaFn?: (query: string) => MediaQueryList): ResolvedMode;
export declare function mountAppearancePicker(container: HTMLElement | ShadowRoot, options?: PickerOptions): PickerHandle;
export declare function defineAppearancePicker(tagName?: string): void;
export declare class WtAppearancePicker extends HTMLElement {}
