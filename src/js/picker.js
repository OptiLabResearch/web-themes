/**
 * web-themes — Framework-independent Appearance Picker
 * Renders a compact popover on desktop and a responsive bottom sheet on mobile.
 * Accessible keyboard navigation, focus management, ARIA roles, and screen-reader labels.
 */

import { STYLES, THEMES } from './schema.js';
import { getAppearance } from './core.js';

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
export function mountAppearancePicker(container, options = {}) {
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
