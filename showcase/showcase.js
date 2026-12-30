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
  return `<html data-theme="${state.theme}" data-mode="${state.mode}" data-style="${state.style}">
<head>
  <script src="/vendor/web-themes-init.js"></script>
  <link rel="stylesheet" href="/vendor/web-themes.min.css" />
</head>
<body>
  <wt-appearance-picker show-label></wt-appearance-picker>
  <script type="module" src="/vendor/web-themes-element.js"></script>
</body>
</html>`;
}

function renderQuickControls(state) {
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
    feedback.textContent = 'Snippet copied to clipboard.';
  } catch {
    feedback.textContent = 'Ready to copy from the dialog.';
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

function setSidebarOpen(open) {
  sidebar.classList.toggle('is-open', open);
  sidebarBackdrop.hidden = !open;
  menuToggle.setAttribute('aria-expanded', String(open));
}

menuToggle.addEventListener('click', () => setSidebarOpen(!sidebar.classList.contains('is-open')));
sidebarBackdrop.addEventListener('click', () => setSidebarOpen(false));
sidebar.querySelectorAll('a').forEach((a) => {
  a.addEventListener('click', () => {
    sidebar.querySelectorAll('a').forEach((el) => el.removeAttribute('aria-current'));
    a.setAttribute('aria-current', 'page');
    setSidebarOpen(false);
  });
});
