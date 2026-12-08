import { ORNAMENTS, SEASONS, ornamentSvg, shade } from './ornaments.js';

const STORAGE_KEY = 'fensterdeko.v1';
const SVGNS = 'http://www.w3.org/2000/svg';
const $ = (id) => document.getElementById(id);
const uid = () => Math.random().toString(36).slice(2, 10);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const round = (v, d = 1) => Math.round(v * 10 ** d) / 10 ** d;

const PRESETS = [
  { name: 'Standardfenster', width: 100, height: 120, cols: 1, rows: 1 },
  { name: 'Zweiflügeliges Fenster', width: 120, height: 140, cols: 2, rows: 1 },
  { name: 'Sprossenfenster', width: 100, height: 130, cols: 2, rows: 3 },
  { name: 'Balkontür', width: 90, height: 210, cols: 1, rows: 1 },
  { name: 'Kleines Fenster (Bad/Küche)', width: 60, height: 60, cols: 1, rows: 1 },
  { name: 'Dachfenster', width: 78, height: 118, cols: 1, rows: 1 },
  { name: 'Schaufenster', width: 250, height: 180, cols: 1, rows: 1 },
];

const SWATCHES = ['#ffffff', '#f5c518', '#d4af37', '#c62828', '#e91e63', '#ba68c8', '#1565c0', '#64b5f6', '#2e7d32', '#8bc34a', '#ff7043', '#795548', '#212121'];

// ---------------- Zustand ----------------
function newWindow(p = PRESETS[1], name) {
  return {
    id: uid(), name: name || p.name, width: p.width, height: p.height, cols: p.cols, rows: p.rows,
    frame: 6, frameColor: '#ffffff', scene: 'day', items: [],
  };
}

function exampleProject() {
  const w = newWindow(PRESETS[1], 'Wohnzimmer');
  const add = (type, x, y, size, extra = {}) => w.items.push({ id: uid(), type, x, y, size, rot: 0, color: ORNAMENTS[type].color, flip: false, ...extra });
  add('lichterkette', 60, 6, 118);
  add('stern', 30, 40, 22);
  add('stern8', 92, 38, 18);
  add('kugel', 18, 18, 12, { color: '#c62828' });
  add('kugel', 104, 20, 12, { color: '#1565c0' });
  add('schneeflocke', 50, 70, 14);
  add('schneeflocke', 78, 82, 10);
  add('schneeflocke', 20, 92, 9);
  add('tanne', 30, 118, 30);
  add('tanne', 92, 122, 22);
  add('geschenk', 60, 130, 12);
  return { version: 1, activeId: w.id, windows: [w] };
}

let state = load() || exampleProject();
let selectedId = null;
let season = 'weihnachten';
const history = { past: [], future: [] };

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (s && Array.isArray(s.windows) && s.windows.length) return s;
  } catch (e) { /* ignorieren */ }
  return null;
}
let saveTimer;
function persist() {
  $('save-state').textContent = 'speichert…';
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); $('save-state').textContent = 'gespeichert ✓'; }
    catch (e) { $('save-state').textContent = 'Speichern fehlgeschlagen'; }
  }, 250);
}

// Jede Änderung läuft über commit(): Verlauf + Speichern + Neuzeichnen
function commit(mutator, { renderAll = true } = {}) {
  history.past.push(JSON.stringify(state));
  if (history.past.length > 100) history.past.shift();
  history.future = [];
  mutator();
  persist();
  renderAll ? render() : renderStage();
}
function undo() {
  if (!history.past.length) return;
  history.future.push(JSON.stringify(state));
  state = JSON.parse(history.past.pop());
  if (!getItem(selectedId)) selectedId = null;
  persist(); render();
}
function redo() {
  if (!history.future.length) return;
  history.past.push(JSON.stringify(state));
  state = JSON.parse(history.future.pop());
  if (!getItem(selectedId)) selectedId = null;
  persist(); render();
}

const win = () => state.windows.find((w) => w.id === state.activeId) || state.windows[0];
const getItem = (id) => win()?.items.find((i) => i.id === id);

// ---------------- Zeichenfläche ----------------
const stage = $('stage');

function itemTransform(it) {
  const s = it.size / 100;
  return `translate(${it.x} ${it.y}) rotate(${it.rot}) scale(${it.flip ? -s : s} ${s})`;
}

function windowSvg(w, { forExport = false, pfx = 's' } = {}) {
  const f = w.frame, W = w.width, H = w.height;
  const margin = f + Math.max(W, H) * 0.08;
  const night = w.scene === 'night';
  const bar = Math.max(1, f * 0.6);
  let s = `<defs>
    <linearGradient id="${pfx}glass" x1="0" y1="0" x2="1" y2="1">
      ${night ? '<stop offset="0" stop-color="#1b2440"/><stop offset="1" stop-color="#0c1022"/>'
              : '<stop offset="0" stop-color="#d8ecf7"/><stop offset="1" stop-color="#a9cfe6"/>'}
    </linearGradient>
    <linearGradient id="${pfx}shine" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
  </defs>`;
  s += `<rect x="${-margin}" y="${-margin}" width="${W + 2 * margin}" height="${H + 2 * margin}" fill="${night ? '#3b3530' : '#ece6dc'}"/>`;
  s += `<rect x="${-f}" y="${-f}" width="${W + 2 * f}" height="${H + 2 * f}" fill="${w.frameColor}" stroke="${shade(w.frameColor, -0.25)}" stroke-width="${f * 0.08}"/>`;
  s += `<rect x="0" y="0" width="${W}" height="${H}" fill="url(#${pfx}glass)"/>`;
  s += `<rect x="0" y="0" width="${W}" height="${H}" fill="url(#${pfx}shine)"/>`;
  let bars = '';
  for (let c = 1; c < w.cols; c++) bars += `<rect x="${(c * W) / w.cols - bar / 2}" y="0" width="${bar}" height="${H}"/>`;
  for (let r = 1; r < w.rows; r++) bars += `<rect x="0" y="${(r * H) / w.rows - bar / 2}" width="${W}" height="${bar}"/>`;
  s += `<g fill="${w.frameColor}" stroke="${shade(w.frameColor, -0.25)}" stroke-width="${f * 0.05}">${bars}</g>`;
  s += `<rect x="0" y="0" width="${W}" height="${H}" fill="none" stroke="${shade(w.frameColor, -0.35)}" stroke-width="${f * 0.12}"/>`;
  // Maßangaben
  const fs = Math.max(W, H) * 0.028;
  const tc = night ? '#ddd' : '#6b6257';
  s += `<text x="${W / 2}" y="${H + f + fs * 1.3}" font-size="${fs}" text-anchor="middle" fill="${tc}" font-family="sans-serif">${round(W)} cm</text>`;
  s += `<text x="${-f - fs * 0.6}" y="${H / 2}" font-size="${fs}" text-anchor="middle" fill="${tc}" font-family="sans-serif" transform="rotate(-90 ${-f - fs * 0.6} ${H / 2})">${round(H)} cm</text>`;
  // Ornamente
  const glow = night ? ` filter="url(#${pfx}glow)"` : '';
  if (night) s += `<defs><filter id="${pfx}glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>`;
  s += `<g id="items"${glow}>`;
  for (const it of w.items) {
    const o = ORNAMENTS[it.type];
    if (!o) continue;
    s += `<g class="item" data-id="${it.id}" transform="${itemTransform(it)}"><g transform="translate(-50 -50)">${o.draw(it.color)}</g>`;
    if (!forExport) s += `<rect x="-50" y="-50" width="100" height="100" fill="transparent"/>`;
    s += `</g>`;
  }
  s += `</g>`;
  return { markup: s, viewBox: [-margin, -margin, W + 2 * margin, H + 2 * margin] };
}

function renderStage() {
  const w = win();
  const { markup, viewBox } = windowSvg(w);
  stage.setAttribute('viewBox', viewBox.join(' '));
  stage.innerHTML = markup + '<g id="sel"></g>';
  renderSelection();
  renderBom();
}

function renderSelection() {
  const g = stage.querySelector('#sel');
  if (!g) return;
  const it = getItem(selectedId);
  if (!it) { g.innerHTML = ''; return; }
  const w = win();
  const hr = Math.max(w.width, w.height) / 70; // Griffgröße in cm
  const k = 100 / it.size; // cm -> lokale Einheiten
  const r = hr * k;
  g.setAttribute('transform', `translate(${it.x} ${it.y}) rotate(${it.rot}) scale(${it.size / 100})`);
  g.innerHTML = `
    <rect x="-52" y="-52" width="104" height="104" fill="none" stroke="#b23a48" stroke-width="1.5" stroke-dasharray="6 4" vector-effect="non-scaling-stroke"/>
    <line x1="0" y1="-52" x2="0" y2="${-52 - 4 * r}" stroke="#b23a48" stroke-width="1.5" vector-effect="non-scaling-stroke"/>
    <circle class="handle rot" data-handle="rot" cx="0" cy="${-52 - 4 * r}" r="${r}" fill="#fff" stroke="#b23a48" stroke-width="2" vector-effect="non-scaling-stroke"/>
    <circle class="handle" data-handle="size" cx="52" cy="52" r="${r}" fill="#b23a48" stroke="#fff" stroke-width="2" vector-effect="non-scaling-stroke"/>`;
}

function updateItemDom(it) {
  const el = stage.querySelector(`.item[data-id="${it.id}"]`);
  if (el) el.setAttribute('transform', itemTransform(it));
  renderSelection();
}

// ---------------- Interaktion ----------------
function toSvgPoint(clientX, clientY) {
  const pt = stage.createSVGPoint();
  pt.x = clientX; pt.y = clientY;
  return pt.matrixTransform(stage.getScreenCTM().inverse());
}

let drag = null;
stage.addEventListener('pointerdown', (e) => {
  const handle = e.target.closest('[data-handle]');
  const itemEl = e.target.closest('.item');
  const p = toSvgPoint(e.clientX, e.clientY);
  if (handle) {
    const it = getItem(selectedId);
    drag = { mode: handle.dataset.handle, it, start: { ...it }, p0: p, snapshot: JSON.stringify(state) };
  } else if (itemEl) {
    selectedId = itemEl.dataset.id;
    const it = getItem(selectedId);
    drag = { mode: 'move', it, start: { ...it }, p0: p, snapshot: JSON.stringify(state) };
    renderSelection(); renderProps();
  } else {
    if (selectedId) { selectedId = null; renderSelection(); renderProps(); }
    return;
  }
  stage.setPointerCapture(e.pointerId);
  e.preventDefault();
});
stage.addEventListener('pointermove', (e) => {
  if (!drag) return;
  const p = toSvgPoint(e.clientX, e.clientY);
  const { it, start, p0 } = drag;
  if (drag.mode === 'move') {
    it.x = round(start.x + p.x - p0.x);
    it.y = round(start.y + p.y - p0.y);
  } else if (drag.mode === 'size') {
    const d0 = Math.hypot(p0.x - start.x, p0.y - start.y) || 1;
    const d1 = Math.hypot(p.x - start.x, p.y - start.y);
    it.size = Math.max(1, round(start.size * (d1 / d0)));
  } else if (drag.mode === 'rot') {
    let a = (Math.atan2(p.y - start.y, p.x - start.x) * 180) / Math.PI + 90;
    if (e.shiftKey) a = Math.round(a / 15) * 15;
    a = ((a + 540) % 360) - 180;
    it.rot = Math.round(a);
  }
  drag.moved = true;
  updateItemDom(it);
  renderPropsValues();
});
const endDrag = () => {
  if (!drag) return;
  if (drag.moved) {
    history.past.push(drag.snapshot);
    history.future = [];
    persist();
    renderBom();
    updateUndoButtons();
  }
  drag = null;
};
stage.addEventListener('pointerup', endDrag);
stage.addEventListener('pointercancel', endDrag);

function addOrnament(type, x, y) {
  const w = win();
  const size = round(Math.min(w.width, w.height) * 0.18);
  if (x === undefined) {
    x = round(w.width / 2 + (Math.random() - 0.5) * w.width * 0.3);
    y = round(w.height / 2 + (Math.random() - 0.5) * w.height * 0.3);
  }
  const it = { id: uid(), type, x: round(x), y: round(y), size, rot: 0, color: ORNAMENTS[type].color, flip: false };
  commit(() => { w.items.push(it); selectedId = it.id; });
}

// Drag & Drop aus der Palette
const stageBox = $('stage-box');
stageBox.addEventListener('dragover', (e) => { e.preventDefault(); stageBox.classList.add('dragover'); });
stageBox.addEventListener('dragleave', () => stageBox.classList.remove('dragover'));
stageBox.addEventListener('drop', (e) => {
  e.preventDefault();
  stageBox.classList.remove('dragover');
  const type = e.dataTransfer.getData('text/ornament');
  if (!ORNAMENTS[type]) return;
  const p = toSvgPoint(e.clientX, e.clientY);
  addOrnament(type, p.x, p.y);
});

function editSelected(fn) {
  const it = getItem(selectedId);
  if (it) commit(() => fn(it));
}
function duplicateSelected() {
  const it = getItem(selectedId);
  if (!it) return;
  const copy = { ...it, id: uid(), x: round(it.x + it.size * 0.3), y: round(it.y + it.size * 0.3) };
  commit(() => { win().items.push(copy); selectedId = copy.id; });
}
function deleteSelected() {
  if (!getItem(selectedId)) return;
  commit(() => { const w = win(); w.items = w.items.filter((i) => i.id !== selectedId); selectedId = null; });
}

document.addEventListener('keydown', (e) => {
  const tag = (e.target.tagName || '').toLowerCase();
  const typing = tag === 'input' || tag === 'select' || tag === 'textarea';
  const mod = e.ctrlKey || e.metaKey;
  if (mod && e.key.toLowerCase() === 'z' && !typing) { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
  if (mod && e.key.toLowerCase() === 'y' && !typing) { e.preventDefault(); redo(); return; }
  if (typing) return;
  if (mod && e.key.toLowerCase() === 'd') { e.preventDefault(); duplicateSelected(); return; }
  if (e.key === 'Delete' || e.key === 'Backspace') { if (selectedId) { e.preventDefault(); deleteSelected(); } return; }
  if (e.key === 'Escape') { selectedId = null; render(); return; }
  const step = e.shiftKey ? 5 : 1;
  const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
  if (moves[e.key] && selectedId) {
    e.preventDefault();
    editSelected((it) => { it.x = round(it.x + moves[e.key][0]); it.y = round(it.y + moves[e.key][1]); });
  }
});

// ---------------- Seitenleisten ----------------
function renderWindowList() {
  $('window-list').innerHTML = state.windows.map((w) =>
    `<button data-win="${w.id}" class="${w.id === win().id ? 'active' : ''}">${esc(w.name)} <small>${round(w.width)}×${round(w.height)}</small></button>`).join('');
  $('btn-del-window').disabled = state.windows.length < 2;
}
$('window-list').addEventListener('click', (e) => {
  const b = e.target.closest('[data-win]');
  if (!b) return;
  state.activeId = b.dataset.win; selectedId = null; persist(); render();
});
$('btn-add-window').onclick = () => commit(() => { const w = newWindow(PRESETS[0], `Fenster ${state.windows.length + 1}`); state.windows.push(w); state.activeId = w.id; selectedId = null; });
$('btn-dup-window').onclick = () => commit(() => {
  const w = JSON.parse(JSON.stringify(win()));
  w.id = uid(); w.name += ' (Kopie)'; w.items.forEach((i) => (i.id = uid()));
  state.windows.push(w); state.activeId = w.id; selectedId = null;
});
$('btn-del-window').onclick = () => {
  if (state.windows.length < 2) return;
  if (!confirm(`Fenster „${win().name}“ wirklich löschen?`)) return;
  commit(() => { const id = win().id; state.windows = state.windows.filter((w) => w.id !== id); state.activeId = state.windows[0].id; selectedId = null; });
};
$('btn-clear').onclick = () => {
  if (!win().items.length || !confirm('Alle Ornamente von diesem Fenster entfernen?')) return;
  commit(() => { win().items = []; selectedId = null; });
};

const presetSel = $('win-preset');
presetSel.innerHTML += PRESETS.map((p, i) => `<option value="${i}">${esc(p.name)} (${p.width}×${p.height} cm)</option>`).join('');
presetSel.onchange = () => {
  const p = PRESETS[presetSel.value];
  presetSel.value = '';
  if (p) commit(() => Object.assign(win(), { width: p.width, height: p.height, cols: p.cols, rows: p.rows }));
};

const winFields = [
  ['win-name', 'name', 'text'], ['win-width', 'width', 'num', 20, 400], ['win-height', 'height', 'num', 20, 400],
  ['win-cols', 'cols', 'int', 1, 8], ['win-rows', 'rows', 'int', 1, 8], ['win-frame', 'frame', 'num', 1, 20],
  ['win-frame-color', 'frameColor', 'text'], ['win-scene', 'scene', 'text'],
];
for (const [id, key, kind, min, max] of winFields) {
  $(id).addEventListener('change', (e) => {
    let v = e.target.value;
    if (kind !== 'text') {
      v = kind === 'int' ? parseInt(v, 10) : parseFloat(v);
      if (!Number.isFinite(v)) { renderWindowForm(); return; }
      v = Math.min(max, Math.max(min, v));
    } else if (key === 'name' && !v.trim()) { renderWindowForm(); return; }
    commit(() => { win()[key] = v; });
  });
}
function renderWindowForm() {
  const w = win();
  $('win-name').value = w.name; $('win-width').value = w.width; $('win-height').value = w.height;
  $('win-cols').value = w.cols; $('win-rows').value = w.rows; $('win-frame').value = w.frame;
  $('win-frame-color').value = w.frameColor; $('win-scene').value = w.scene;
}

function renderPalette() {
  $('season-tabs').innerHTML = SEASONS.map((s) => `<button data-season="${s.id}" class="${s.id === season ? 'active' : ''}">${s.name}</button>`).join('');
  $('palette').innerHTML = Object.entries(ORNAMENTS).filter(([, o]) => o.season === season)
    .map(([k, o]) => `<div class="palette-item" draggable="true" data-type="${k}" title="${esc(o.name)} hinzufügen">${ornamentSvg(k)}<span>${esc(o.name)}</span></div>`).join('');
}
$('season-tabs').addEventListener('click', (e) => {
  const b = e.target.closest('[data-season]');
  if (b) { season = b.dataset.season; renderPalette(); }
});
$('palette').addEventListener('click', (e) => {
  const b = e.target.closest('[data-type]');
  if (b) addOrnament(b.dataset.type);
});
$('palette').addEventListener('dragstart', (e) => {
  const b = e.target.closest('[data-type]');
  if (b) { e.dataTransfer.setData('text/ornament', b.dataset.type); e.dataTransfer.effectAllowed = 'copy'; }
});

// Eigenschaften
$('swatches').innerHTML = SWATCHES.map((c) => `<button data-color="${c}" style="background:${c}" title="${c}"></button>`).join('');
$('swatches').addEventListener('click', (e) => {
  const b = e.target.closest('[data-color]');
  if (b) editSelected((it) => { it.color = b.dataset.color; });
});
function renderProps() {
  const it = getItem(selectedId);
  $('props-empty').hidden = !!it;
  $('props-form').hidden = !it;
  if (!it) return;
  $('prop-name').textContent = ORNAMENTS[it.type].name;
  $('prop-preview').innerHTML = ornamentSvg(it.type, it.color, 36);
  renderPropsValues();
}
function renderPropsValues() {
  const it = getItem(selectedId);
  if (!it) return;
  $('prop-size').value = it.size; $('prop-size-range').value = it.size;
  $('prop-rot').value = it.rot; $('prop-rot-range').value = it.rot;
  $('prop-color').value = it.color; $('prop-flip').checked = !!it.flip;
}
const numProp = (key, min, max) => (e) => {
  const v = parseFloat(e.target.value);
  if (Number.isFinite(v)) editSelected((it) => { it[key] = Math.min(max, Math.max(min, v)); });
};
$('prop-size').addEventListener('change', numProp('size', 1, 300));
$('prop-rot').addEventListener('change', numProp('rot', -180, 180));
// Schieberegler: live vorschauen, beim Loslassen in den Verlauf
for (const [id, key] of [['prop-size-range', 'size'], ['prop-rot-range', 'rot']]) {
  let snap = null;
  $(id).addEventListener('input', (e) => {
    const it = getItem(selectedId);
    if (!it) return;
    if (!snap) snap = JSON.stringify(state);
    it[key] = parseFloat(e.target.value);
    updateItemDom(it);
    $(key === 'size' ? 'prop-size' : 'prop-rot').value = it[key];
  });
  $(id).addEventListener('change', () => {
    if (snap) { history.past.push(snap); history.future = []; snap = null; persist(); renderBom(); updateUndoButtons(); }
  });
}
$('prop-color').addEventListener('change', (e) => editSelected((it) => { it.color = e.target.value; }));
$('prop-flip').addEventListener('change', (e) => editSelected((it) => { it.flip = e.target.checked; }));
$('btn-dup').onclick = duplicateSelected;
$('btn-del').onclick = deleteSelected;
$('btn-front').onclick = () => editSelected((it) => { const w = win(); w.items = w.items.filter((i) => i !== it).concat(it); });
$('btn-back').onclick = () => editSelected((it) => { const w = win(); w.items = [it].concat(w.items.filter((i) => i !== it)); });

// Stückliste
function bomRows(w) {
  const map = new Map();
  for (const it of w.items) {
    const key = `${it.type}|${it.color}|${round(it.size)}`;
    const e = map.get(key) || { type: it.type, color: it.color, size: round(it.size), count: 0 };
    e.count++;
    map.set(key, e);
  }
  return [...map.values()].sort((a, b) => ORNAMENTS[a.type].name.localeCompare(ORNAMENTS[b.type].name) || b.size - a.size);
}
function bomTable(w, withPreview = true) {
  const rows = bomRows(w);
  if (!rows.length) return '<p class="muted">Noch keine Ornamente.</p>';
  return `<table><tr>${withPreview ? '<th></th>' : ''}<th>Ornament</th><th>Farbe</th><th>Größe</th><th>Anzahl</th></tr>` +
    rows.map((r) => `<tr>${withPreview ? `<td>${ornamentSvg(r.type, r.color, 22)}</td>` : ''}<td>${esc(ORNAMENTS[r.type].name)}</td>
      <td><span class="dot" style="background:${r.color}"></span> ${r.color}</td><td>${r.size} cm</td><td>${r.count}×</td></tr>`).join('') +
    `<tr><td colspan="${withPreview ? 4 : 3}"><strong>Gesamt</strong></td><td><strong>${w.items.length}×</strong></td></tr></table>`;
}
function renderBom() { $('bom').innerHTML = bomTable(win()); }

function updateUndoButtons() {
  $('btn-undo').disabled = !history.past.length;
  $('btn-redo').disabled = !history.future.length;
}

function render() {
  renderWindowList();
  renderWindowForm();
  renderStage();
  renderProps();
  updateUndoButtons();
}

// ---------------- Export / Import / Druck ----------------
function download(name, blob) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
const fileName = (s) => s.replace(/[^\wäöüÄÖÜß-]+/g, '_');

function exportSvgString(w, pxPerCm = 8) {
  const { markup, viewBox } = windowSvg(w, { forExport: true, pfx: 'x' });
  return `<svg xmlns="${SVGNS}" viewBox="${viewBox.join(' ')}" width="${Math.round(viewBox[2] * pxPerCm)}" height="${Math.round(viewBox[3] * pxPerCm)}">${markup}</svg>`;
}

$('btn-png').onclick = () => {
  const w = win();
  const svg = exportSvgString(w, 10);
  const img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas');
    c.width = img.width; c.height = img.height;
    c.getContext('2d').drawImage(img, 0, 0);
    c.toBlob((b) => download(`${fileName(w.name)}.png`, b), 'image/png');
  };
  img.onerror = () => alert('Bild konnte nicht erzeugt werden.');
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
};

$('btn-export').onclick = () => {
  const date = new Date().toISOString().slice(0, 10);
  download(`fensterdeko-${date}.json`, new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }));
};
$('file-import').addEventListener('change', async (e) => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  try {
    const s = JSON.parse(await f.text());
    if (!s || !Array.isArray(s.windows) || !s.windows.length) throw new Error('keine Fenster');
    s.windows.forEach((w) => { w.items = (w.items || []).filter((i) => ORNAMENTS[i.type]); });
    if (!s.windows.some((w) => w.id === s.activeId)) s.activeId = s.windows[0].id;
    commit(() => { state = s; selectedId = null; });
  } catch (err) {
    alert('Die Datei konnte nicht gelesen werden: ' + err.message);
  }
});

function printHtml(html) {
  const area = $('print-area');
  area.innerHTML = html;
  document.body.classList.add('printing');
  const done = () => { document.body.classList.remove('printing'); area.innerHTML = ''; window.removeEventListener('afterprint', done); };
  window.addEventListener('afterprint', done);
  setTimeout(() => window.print(), 50);
}

$('btn-print').onclick = () => {
  const w = win();
  const { markup, viewBox } = windowSvg(w, { forExport: true, pfx: 'p' });
  printHtml(`<h1>${esc(w.name)} – ${round(w.width)} × ${round(w.height)} cm</h1>
    <div class="plan"><svg xmlns="${SVGNS}" viewBox="${viewBox.join(' ')}">${markup}</svg></div>
    <h2>Stückliste</h2>${bomTable(w)}`);
};

$('btn-templates').onclick = () => {
  const w = win();
  const rows = bomRows(w);
  if (!rows.length) { alert('Dieses Fenster hat noch keine Ornamente.'); return; }
  const tpl = rows.map((r) => `<div class="tpl">
      <svg xmlns="${SVGNS}" viewBox="0 0 100 100" width="${r.size}cm" height="${r.size}cm">${ORNAMENTS[r.type].draw(r.color)}</svg>
      ${esc(ORNAMENTS[r.type].name)}, ${r.size} cm – ${r.count}× benötigt</div>`).join('');
  printHtml(`<h1>Schablonen 1:1 – ${esc(w.name)}</h1>
    <p>In Originalgröße drucken (Skalierung 100 %, „An Seite anpassen“ ausschalten). Größe = Breite des Ornament-Rahmens.</p>${tpl}`);
};

$('btn-undo').onclick = undo;
$('btn-redo').onclick = redo;

// ---------------- Start ----------------
renderPalette();
render();
persist();
