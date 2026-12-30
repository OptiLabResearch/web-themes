/**
 * web-themes — Optional <wt-appearance-picker> Web Component
 * Shadow DOM encapsulated so it never collides with host CSS, while inheriting --wt-* tokens.
 */

import { initAppearance, getAppearance } from './core.js';
import { mountAppearancePicker } from './picker.js';

// Injected by scripts/build.mjs when building dist/web-themes-element.js
const PICKER_CSS = __WT_PICKER_CSS__;

export class WtAppearancePicker extends HTMLElement {
  static get observedAttributes() {
    return ['align', 'label', 'show-label', 'namespace', 'themes', 'styles', 'default-theme', 'default-mode', 'default-style'];
  }

  constructor() {
    super();
    this._shadow = this.attachShadow({ mode: 'open' });
    this._instance = null;
  }

  connectedCallback() {
    this._mount();
  }

  disconnectedCallback() {
    this._unmount();
  }

  _mount() {
    this._unmount();
    const styleEl = document.createElement('style');
    styleEl.textContent = PICKER_CSS;
    const hostDiv = document.createElement('div');
    this._shadow.append(styleEl, hostDiv);

    const namespace = this.getAttribute('namespace');
    const themesAttr = this.getAttribute('themes');
    const stylesAttr = this.getAttribute('styles');
    const defaultTheme = this.getAttribute('default-theme');
    const defaultMode = this.getAttribute('default-mode');
    const defaultStyle = this.getAttribute('default-style');

    const hasConfig = namespace || themesAttr || stylesAttr || defaultTheme || defaultMode || defaultStyle;
    const controller = hasConfig
      ? initAppearance({
          namespace: namespace || undefined,
          themes: themesAttr ? themesAttr.split(',').map((s) => s.trim()).filter(Boolean) : undefined,
          styles: stylesAttr ? stylesAttr.split(',').map((s) => s.trim()).filter(Boolean) : undefined,
          defaults: {
            theme: defaultTheme || undefined,
            mode: defaultMode || undefined,
            style: defaultStyle || undefined,
          },
        })
      : getAppearance();

    this._instance = mountAppearancePicker(hostDiv, {
      controller,
      align: this.getAttribute('align') === 'left' ? 'left' : 'right',
      label: this.getAttribute('label') || 'Appearance',
      showLabel: this.hasAttribute('show-label'),
    });
  }

  _unmount() {
    if (this._instance) {
      this._instance.destroy();
      this._instance = null;
    }
    while (this._shadow.firstChild) {
      this._shadow.removeChild(this._shadow.firstChild);
    }
  }
}

export function defineAppearancePicker(tagName = 'wt-appearance-picker') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, WtAppearancePicker);
  }
}

if (typeof customElements !== 'undefined') {
  defineAppearancePicker();
}
