import {
  THEMES,
  MODES,
  STYLES,
  getAppearance,
} from '../dist/web-themes-element.js';

const controller = getAppearance();

const quickThemes = document.getElementById('quick-themes');
const quickModes = document.getElementById('quick-modes');
const quickStyles = document.getElementById('quick-styles');
const activePill = document.getElementById('active-pill');
const sidebarSummary = document.getElementById('sidebar-summary');
const swatchGrid = document.getElementById('swatch-grid');
const snippetPreview = document.getElementById('snippet-preview');
const demoDialog = document.getElementById('demo-dialog');
const feedback = document.getElementById('action-feedback');
const snippetFeedback = document.getElementById('snippet-feedback');

const TOKEN_LIST = [
  '--wt-bg',
  '--wt-surface',
  '--wt-text',
  '--wt-text-muted',
  '--wt-border',
  '--wt-accent',
  '--wt-success',
  '--wt-warning',
  '--wt-danger',
  '--wt-info',
  '--wt-chart-1',
  '--wt-chart-2',
  '--wt-chart-3',
  '--wt-chart-4',
];

function cap(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function buildSnippet(state) {
  return `<!doctype html>
<html lang="en" data-theme="${state.theme}" data-mode="${state.mode}" data-style="${state.style}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="color-scheme" content="light dark" />
  <title>My app</title>
  <script src="/vendor/web-themes-init.js"
    data-namespace="my-app"
    data-default-theme="${state.theme}"
    data-default-mode="${state.mode}"
    data-default-style="${state.style}"></script>
  <link rel="stylesheet" href="/vendor/web-themes.min.css" />
</head>
<body>
  <wt-appearance-picker show-label align="left" namespace="my-app"
    default-theme="${state.theme}" default-mode="${state.mode}"
    default-style="${state.style}"></wt-appearance-picker>
  <script type="module" src="/vendor/web-themes-element.js"></script>
</body>
</html>`;
}

function renderQuickControls(state) {
  const focused = document.activeElement;
  const focusedGroup = [quickThemes, quickModes, quickStyles].find((group) => group.contains(focused));
  const focusedIndex = focusedGroup && Array.from(focusedGroup.children).indexOf(focused);

  quickThemes.innerHTML = '';
  for (const t of THEMES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'chip-btn';
    btn.setAttribute('aria-pressed', String(state.theme === t.id));
    btn.dataset.themeBtn = t.id;
    const dot = document.createElement('span');
    dot.className = 'chip-dot';
    dot.style.backgroundColor = (t.preview[state.resolvedMode] || t.preview.light)[1];
    btn.append(dot, document.createTextNode(t.name));
    btn.addEventListener('click', () => controller.setTheme(t.id));
    quickThemes.appendChild(btn);
  }

  quickModes.innerHTML = '';
  for (const m of MODES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'chip-btn';
    btn.setAttribute('aria-pressed', String(state.mode === m));
    btn.dataset.modeBtn = m;
    btn.textContent = cap(m);
    btn.addEventListener('click', () => controller.setMode(m));
    quickModes.appendChild(btn);
  }

  quickStyles.innerHTML = '';
  for (const s of STYLES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'chip-btn';
    btn.setAttribute('aria-pressed', String(state.style === s.id));
    btn.dataset.styleBtn = s.id;
    btn.textContent = s.name;
    btn.addEventListener('click', () => controller.setStyle(s.id));
    quickStyles.appendChild(btn);
  }

  const themeName = THEMES.find((t) => t.id === state.theme)?.name || state.theme;
  const styleName = STYLES.find((s) => s.id === state.style)?.name || state.style;
  activePill.textContent = `${state.theme} · ${state.resolvedMode} · ${state.style}`;
  sidebarSummary.textContent = `${themeName} · ${cap(state.mode)} · ${styleName}`;
  snippetPreview.textContent = buildSnippet(state);
  focusedGroup?.children[focusedIndex]?.focus({ preventScroll: true });
}

function renderSwatches() {
  const styles = getComputedStyle(document.documentElement);
  swatchGrid.innerHTML = '';
  for (const name of TOKEN_LIST) {
    const val = styles.getPropertyValue(name).trim();
    const card = document.createElement('div');
    card.className = 'wt-card swatch-card';
    const chip = document.createElement('div');
    chip.className = 'swatch-chip';
    chip.style.backgroundColor = val;
    const meta = document.createElement('div');
    const title = document.createElement('div');
    title.className = 'swatch-name';
    title.textContent = name;
    const valueEl = document.createElement('div');
    valueEl.className = 'swatch-value';
    valueEl.textContent = val || '—';
    meta.append(title, valueEl);
    card.append(chip, meta);
    swatchGrid.appendChild(card);
  }
}

function sync(state) {
  renderQuickControls(state);
  requestAnimationFrame(renderSwatches);
}

controller.subscribe(sync);
sync(controller.getState());

// Shuffle button
document.getElementById('randomize-combo').addEventListener('click', () => {
  const cur = controller.getState();
  const pick = (arr, exclude) => {
    const pool = arr.filter((x) => x !== exclude);
    return pool[Math.floor(Math.random() * pool.length)];
  };
  controller.setAppearance({
    theme: pick(THEMES.map((t) => t.id), cur.theme),
    mode: pick(['light', 'dark'], cur.resolvedMode),
    style: pick(STYLES.map((s) => s.id), cur.style),
  });
});

// Dialog
function openDialog() {
  if (demoDialog.open) return;
  snippetFeedback.textContent = '';
  if (typeof demoDialog.showModal === 'function') demoDialog.showModal();
  else demoDialog.setAttribute('open', '');
}

document.getElementById('open-demo-dialog').addEventListener('click', openDialog);
document.getElementById('open-demo-dialog-2').addEventListener('click', openDialog);
document.getElementById('close-demo-dialog').addEventListener('click', () => demoDialog.close());

async function copySnippet() {
  const text = buildSnippet(controller.getState());
  try {
    await navigator.clipboard.writeText(text);
    (demoDialog.open ? snippetFeedback : feedback).textContent = 'Snippet copied to clipboard.';
  } catch {
    openDialog();
    snippetPreview.focus();
    snippetFeedback.textContent = 'Clipboard unavailable. Select and copy the HTML manually.';
  }
}

document.getElementById('copy-snippet-btn').addEventListener('click', copySnippet);

// Dropdown menu actions
document.querySelectorAll('.demo-menu-item').forEach((btn) => {
  btn.addEventListener('click', (e) => {
    const action = btn.dataset.action;
    const details = btn.closest('details');
    if (details) details.removeAttribute('open');
    if (action === 'copy-snippet') copySnippet();
    else if (action === 'open-dialog') openDialog();
    else if (action === 'reset') {
      controller.reset();
      feedback.textContent = 'Appearance reset to default.';
    }
    e.stopPropagation();
  });
});

// Mobile sidebar drawer
const sidebar = document.getElementById('sidebar');
const sidebarBackdrop = document.getElementById('sidebar-backdrop');
const menuToggle = document.getElementById('menu-toggle');
const menuClose = document.getElementById('menu-close');
const skipLink = document.querySelector('.skip-link');
const mainWrap = document.querySelector('.main-wrap');
const mobileLayout = window.matchMedia('(max-width: 820px)');

function setSidebarOpen(open) {
  sidebar.classList.toggle('is-open', open);
  sidebarBackdrop.hidden = !open;
  menuToggle.setAttribute('aria-expanded', String(open));
  sidebar.setAttribute('role', open ? 'dialog' : 'complementary');
  if (open) sidebar.setAttribute('aria-modal', 'true');
  else sidebar.removeAttribute('aria-modal');
  skipLink.inert = open;
  mainWrap.inert = open;
}

function closeSidebar() {
  setSidebarOpen(false);
  menuToggle.focus({ preventScroll: true });
}

menuToggle.addEventListener('click', () => {
  setSidebarOpen(true);
  menuClose.focus({ preventScroll: true });
});
menuClose.addEventListener('click', closeSidebar);
sidebarBackdrop.addEventListener('click', closeSidebar);
sidebar.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && sidebar.classList.contains('is-open')) {
    event.preventDefault();
    closeSidebar();
  }
});
mobileLayout.addEventListener('change', () => {
  if (!mobileLayout.matches && sidebar.classList.contains('is-open')) {
    setSidebarOpen(false);
    sidebar.querySelector('[aria-current="page"]').focus({ preventScroll: true });
  } else if (mobileLayout.matches && sidebar.contains(document.activeElement)) {
    menuToggle.focus({ preventScroll: true });
  }
});
sidebar.querySelectorAll('a').forEach((a) => {
  a.addEventListener('click', () => {
    sidebar.querySelectorAll('a').forEach((el) => el.removeAttribute('aria-current'));
    a.setAttribute('aria-current', 'page');
    if (sidebar.classList.contains('is-open')) {
      setSidebarOpen(false);
      const section = document.getElementById(a.hash.slice(1));
      section.tabIndex = -1;
      section.focus({ preventScroll: true });
    }
  });
});
