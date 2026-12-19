'use strict';
const $ = id => document.getElementById(id);
const v = $('video'), canvas = $('overlay'), map = $('map');
const icons = {
  plus:'M12 4v16 M4 12h16',
  close:'M6 6l12 12 M18 6 6 18',
  download:'M5 15v4a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-4 M12 3v12m-5-5 5 5 5-5',
  upload:'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4 M17 8l-5-5-5 5 M12 3v12',
  cast:'M3 13V6q0-2 2-2h14q2 0 2 2v12q0 2-2 2h-7 M3 16q4 0 4 4 M3 12q8 0 8 8 M3 20h.1',
  back:'M11 7 6 12l5 5 M18 7l-5 5 5 5',
  next:'m6 7 5 5-5 5 M13 7l5 5-5 5',
  full:'M3 9V4h5 M16 4h5v5 M21 15v5h-5 M8 20H3v-5',
  target:'M12 2v5m0 10v5M2 12h5m10 0h5M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
  play:'M7 4.8Q7 3 9 4L20 11Q21 12 20 13L9 20Q7 21 7 19Z',
  pause:'M6 5h4v14H6zm8 0h4v14h-4z',
  panelLeft:'M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M9 3v18',
  monitor:'M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M8 21h8 M12 17v4',
  users:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 7a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M22 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75',
  pitch:'M3 5h18v14H3z M12 5v14 M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0 M3 9h3v6H3 M21 9h-3v6h3',
  fileText:'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M8 13h8 M8 17h8 M8 9h2',
  cpu:'M9 3v2m6-2v2M9 19v2m6-2v2M3 9h2m-2 6h2m14-6h2m-2 6h2M6 6h12v12H6z M10 10h4v4h-4z',
  film:'M3 4h18v16H3z M7 4v16 M17 4v16 M3 12h18 M3 8h4 M3 16h4 M17 8h4 M17 16h4',
  barChart:'M3 20h18 M7 20v-7 M12 20V5 M17 20v-10',
  chevronDown:'m6 9 6 6 6-6',
  user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M5 21a7 7 0 0 1 14 0',
  hash:'M4 9h16 M4 15h16 M10 3 8 21 M16 3l-2 18',
  tag:'M4 4h7l9 9-7 7-9-9z M8.5 8.5h.01',
  box:'M4 4h16v16H4z',
  circle:'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16',
  arrowUpRight:'M7 17 17 7 M8 7h9v9',
  percent:'M19 5 5 19 M7.5 6.5a1 1 0 1 0 0 2 1 1 0 0 0 0-2 M16.5 15.5a1 1 0 1 0 0 2 1 1 0 0 0 0-2',
  palette:'M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 1.4-3.4 2 2 0 0 1 1.4-3.4H18a3 3 0 0 0 3-3c0-4.4-4-8.2-9-8.2z',
  map:'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z M9 4v14 M15 6v14',
  flame:'M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z',
  route:'M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4 M18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4 M8 17h3a3 3 0 0 0 0-6h2a3 3 0 0 1 0-6h3'
};
function icon(node, id) {
  node.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + icons[id] + '"' +
    (['pause', 'play'].includes(id) ? ' style="fill:currentColor;stroke-width:.6"' : '') + '/></svg>';
}
document.querySelectorAll('[data-i]').forEach(el => icon(el, el.dataset.i));

function el(tag, text, cls) {
  const n = document.createElement(tag);
  if (text != null) n.textContent = text;
  if (cls) n.className = cls;
  return n;
}
function select(node, items, prev = node.value) {
  if (!node) return;
  node.replaceChildren(...items.map(([value, label]) => new Option(label, value)));
  if (items.some(([value]) => String(value) === String(prev))) node.value = prev;
}

const colors = ['#eef3fb', '#38bdf8', '#fb923c'];
const defaults = {
  names: true, numbers: true, ids: true, boxes: false, ball: true, colors: true,
  arrows: true, probability: false, map: true, heat: false, trails: false
};
const labels = {
  names: 'Noms des joueurs',
  numbers: 'Numéros de maillot',
  ids: 'Identifiants',
  boxes: 'Rectangles de détection',
  ball: 'Ballon',
  arrows: 'Flèches de tir',
  probability: 'Probabilité de but',
  colors: 'Couleurs des équipes',
  map: 'Minimap',
  heat: 'Heatmaps',
  trails: 'Trajectoires des joueurs'
};
const toggleIcons = {
  names: 'user', numbers: 'hash', ids: 'tag', boxes: 'box', ball: 'circle',
  arrows: 'arrowUpRight', probability: 'percent', colors: 'palette',
  map: 'map', heat: 'flame', trails: 'route'
};

let show = { ...defaults }, db, match, key = '', summary, roster, current, live = null, sim = false, pending = null;
let chunkCache = new Map(), generation = 0, recent = [], chosen = '', team = '', tracks = new Set(), timer;
let reviewX = null, activeView = 'studio', dashTeam = '', lastModelState = null, customFilmRef = null;
let modal = '', returnAt = null, selectedPoint = null, points = [], rulers = [], lastDraw = 0, fpsTimes = [];
let drawerOpen = false;

const warn = error => {
  const msg = error?.message || String(error);
  if ($('dialog').open) $('error').textContent = msg;
  else toast(msg);
};
function toast(text) {
  clearTimeout(timer);
  $('toast').textContent = text;
  $('toast').hidden = false;
  timer = setTimeout(() => $('toast').hidden = true, 4200);
}
function safePlay() {
  return v.play().catch(err => {
    if (err && err.name === 'AbortError') return;
    warn(err);
  });
}
async function api(path, body, method = 'POST') {
  let opts = { cache: 'no-store' };
  if (body !== undefined) {
    opts = body instanceof FormData
      ? { method, body }
      : { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) };
  }
  const res = await fetch(path, opts);
  if (!res.ok) {
    const msg = await res.json().catch(() => ({}));
    throw new Error(typeof msg.detail === 'string' ? msg.detail : 'Requête impossible (' + res.status + ')');
  }
  return res.json();
}
function endpoint(path = '') { return '/api/match/' + key + path; }
function clock(t) {
  if (!isFinite(t)) return '—';
  return [Math.floor(t / 3600), Math.floor(t / 60) % 60, Math.floor(t % 60)]
    .slice(t >= 3600 ? 0 : 1).map(n => String(n).padStart(2, '0')).join(':');
}
const fmt = (val, digits = 1, suffix = '') => Number.isFinite(val) ? val.toFixed(digits).replace('.', ',') + suffix : '—';
function row(name, ...values) {
  const r = el('div', null, 'indicator');
  r.append(el('span', name), ...values.map(t => el('strong', t)));
  return r;
}

/* Sidebar Collapse & Multi-Screen Navigation */
$('sidebarToggle').onclick = () => {
  $('appShell').classList.toggle('collapsed');
};

function switchView(view) {
  activeView = view;
  document.querySelectorAll('.nav-item').forEach(btn => {
    const active = btn.dataset.view === view;
    btn.classList.toggle('active', active);
    if (active) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  });
  document.querySelectorAll('[data-view-pane]').forEach(pane => {
    pane.hidden = pane.dataset.viewPane !== view;
  });
  updateMiniBar();
  if (view === 'import') renderImportView();
  else if (view === 'team') renderTeamView();
  else if (view === 'tactics') renderTacticsView();
  else if (view === 'reports') renderReportsView();
  else if (view === 'models') renderModelsView();
  else draw(true);
}
document.querySelectorAll('.nav-item').forEach(b => b.onclick = () => switchView(b.dataset.view));
document.querySelectorAll('[data-go-view]').forEach(b => b.onclick = e => {
  e.preventDefault();
  switchView(b.dataset.goView);
});

function updateMiniBar() {
  const bar = $('viewMiniBar');
  const hasActiveMedia = !!live || !!summary;
  bar.hidden = activeView === 'studio' || !hasActiveMedia;
  if (!bar.hidden) {
    const title = live ? 'Flux quasi-direct actif en arrière-plan' :
      sim ? 'Simulation en cours' : (match?.label || 'Match chargé') + ' · ' + clock(v.currentTime);
    $('miniBarText').textContent = title;
  }
}

/* Expandable Statistics Drawer */
$('statsDrawerToggle').onclick = () => {
  drawerOpen = !drawerOpen;
  $('statsDrawerToggle').setAttribute('aria-expanded', drawerOpen);
  $('statsDrawerBody').hidden = !drawerOpen;
  $('drawerActionLabel').textContent = drawerOpen ? 'Réduire' : 'Déplier';
  if (drawerOpen) renderDrawer(current);
};

function renderDrawer(r) {
  const s = summary;
  const calStr = r?.cal?.valid ? 'Calibré' : (r?.pause ? 'Pause' : 'Non calibré');
  $('drawerSummary').textContent = live
    ? calStr + ' · ' + fmt(live.ms, 0, ' ms')
    : s ? (s.calibrated + '/' + s.main + ' plans calibrés · ' + s.number_of_tracks + ' pistes') : 'En attente';
  if (!drawerOpen) return;

  const content = $('drawerContent');
  content.replaceChildren();

  const b1 = el('div', null, 'drawer-block');
  b1.append(el('h3', 'Structure instantanée'));
  const st = r?.shape || {};
  const t1 = st[1], t2 = st[2];
  b1.append(
    row('Équipes', roster?.home || 'Éq. A', roster?.away || 'Éq. B'),
    row('Profondeur', fmt(t1?.block_height_m, 1, ' m'), fmt(t2?.block_height_m, 1, ' m')),
    row('Largeur', fmt(t1?.block_width_m, 1, ' m'), fmt(t2?.block_width_m, 1, ' m')),
    row('Compacité', fmt(t1?.compactness_m, 1, ' m'), fmt(t2?.compactness_m, 1, ' m')),
    row('Surface', fmt(t1?.occupied_area_m2, 0, ' m²'), fmt(t2?.occupied_area_m2, 0, ' m²'))
  );

  const b2 = el('div', null, 'drawer-block');
  b2.append(el('h3', 'Couverture & fiabilité'));
  if (live) {
    b2.append(
      row('Modèle', live.model || '—'),
      row('Accélération', live.provider || '—'),
      row('Images écartées', String(live.dropped || 0)),
      row('Erreur géométrie', fmt(r?.cal?.error_m, 2, ' m')),
      row('Repères', r?.cal?.points ?? '—')
    );
  } else if (s) {
    b2.append(
      row('Plans calibrés', s.calibrated + ' / ' + s.main),
      row('Fraction sûre', s.safe_team_fraction != null ? fmt(s.safe_team_fraction * 100, 1, ' %') : '—'),
      row('Couverture contrôle', s.control_coverage != null ? fmt(s.control_coverage * 100, 1, ' %') : '—'),
      row('Changements bruts → vote', s.raw_team_label_changes + ' → ' + s.team_switches_after_majority_vote),
      row('Perte ballon max', fmt(s.longest_loss, 1, ' s'))
    );
  } else {
    b2.append(el('p', 'Aucune donnée disponible.', 'note'));
  }

  const b3 = el('div', null, 'drawer-block');
  b3.append(el('h3', chosen ? 'Joueur sélectionné · #' + chosen : 'Possession & tirs'));
  if (chosen && !live && s?.players?.[chosen]) {
    const p = s.players[chosen];
    b3.append(
      row('Présence', fmt(p.seconds, 1, ' s')),
      row('Distance partielle', p.valid_s ? fmt(p.metres, 1, ' m') : '—'),
      row('Couverture mesurée', fmt(p.valid_s, 1, ' s')),
      row('Zones occupées', p.zones.some(Boolean) ? p.zones.filter(Boolean).length + ' / 12' : '—')
    );
  } else if (s) {
    b3.append(
      row('Possession approx.', s.possession ? s.possession.team1 + ' % / ' + s.possession.team2 + ' %' : 'Masquée (seuil)'),
      row('Joueurs / plan (moy.)', fmt(s.players_per_main_frame?.average, 1)),
      row('Tirs potentiels', String(s.shot_times.length)),
      row('Plans en pause', String(s.paused ?? 0))
    );
  } else {
    b3.append(el('p', 'Sélectionnez un joueur ou chargez une analyse.', 'note'));
  }

  content.append(b1, b2, b3);
}

/* 11 Independent Interactive Toggles */
function updateToggleBadge() {
  const active = Object.values(show).filter(Boolean).length;
  const total = Object.keys(labels).length;
  $('activeToggleCount').textContent = active + '/' + total + ' actifs';
}
function toggleControls() {
  $('toggles').replaceChildren();
  for (const [k, labelText] of Object.entries(labels)) {
    const b = el('button', null);
    const ic = el('i');
    icon(ic, toggleIcons[k] || 'circle');
    b.append(ic, el('span', labelText));
    b.id = 'toggle-' + k;
    b.type = 'button';
    b.setAttribute('aria-pressed', show[k]);
    b.onclick = () => {
      show[k] = !show[k];
      b.setAttribute('aria-pressed', show[k]);
      updateToggleBadge();
      if (show[k] && k === 'probability') toast('Estimation masquée si les données du tir sont insuffisantes.');
      if (show[k] && ['heat', 'trails'].includes(k) && !show.map) $('toggle-map').click();
      draw(true);
    };
    $('toggles').append(b);
  }
  updateToggleBadge();
}
$('reset').onclick = () => { show = { ...defaults }; toggleControls(); team = chosen = ''; selectors(); draw(true); };
toggleControls();

/* Right Rail Tabs */
function tab(id) {
  document.querySelectorAll('[data-tab]').forEach(b => {
    const active = b.dataset.tab === id;
    b.classList.toggle('active', active);
    b.setAttribute('aria-selected', active);
    $(b.dataset.tab).hidden = !active;
  });
  draw(true);
}
document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => tab(b.dataset.tab));

function assignForm() {
  const id = $('assign').value;
  const p = roster?.players[id];
  $('name').value = p?.name || '';
  $('number').value = p?.number || '';
  if ($('tAssign')) {
    $('tAssign').value = id;
    $('tName').value = p?.name || '';
    $('tNumber').value = p?.number || '';
  }
}

function selectors(change = false) {
  if (!roster) return;
  colors[1] = roster.color1 || '#38bdf8';
  colors[2] = roster.color2 || '#fb923c';
  document.documentElement.style.setProperty('--a', colors[1]);
  document.documentElement.style.setProperty('--b', colors[2]);
  $('a').textContent = roster.home;
  $('b').textContent = roster.away;
  select($('teamFilter'), [['', 'Deux équipes'], [1, roster.home], [2, roster.away]], team);
  select($('dashTeamFilter'), [['', 'Deux équipes'], [1, roster.home], [2, roster.away]], dashTeam);
  const ids = [...tracks].sort((a, b) => a - b).map(id => [id, 'ID ' + id + (roster.players[id]?.name ? ' · ' + roster.players[id].name : '')]);
  select($('player'), [['', 'Tous les joueurs'], ...ids], chosen);
  select($('assign'), ids, chosen || $('assign').value);
  select($('tAssign'), ids, chosen || $('tAssign').value);
  if (change) {
    $('kit1').value = colors[1]; $('kit2').value = colors[2];
    $('home').value = roster.home; $('away').value = roster.away;
    $('tKit1').value = colors[1]; $('tKit2').value = colors[2];
    $('tHome').value = roster.home; $('tAway').value = roster.away;
    assignForm();
    $('roster').replaceChildren();
    const entries = Object.entries(roster.players);
    if (!entries.length) {
      $('roster').append(el('p', 'Aucun joueur nommé pour le moment.', 'note'));
    } else {
      for (const [id, p] of entries) {
        const b = el('button', '#' + id + '  ·  ' + p.name + (p.number ? '  ·  N° ' + p.number : ''));
        b.type = 'button';
        b.onclick = () => choose(id);
        $('roster').append(b);
      }
    }
  }
  if (activeView === 'team') renderTeamView();
}

function choose(id) {
  chosen = String(id || '');
  team = '';
  selectors();
  assignForm();
  draw(true);
}
$('player').onchange = e => choose(e.target.value);
$('teamFilter').onchange = e => { chosen = ''; team = e.target.value; selectors(); draw(true); };
$('assign').onchange = e => choose(e.target.value);
$('tAssign').onchange = e => {
  chosen = String(e.target.value || '');
  selectors();
  assignForm();
};

async function associate(clear, fromPage = false) {
  if (!roster) return;
  const data = structuredClone(roster);
  const id = fromPage ? $('tAssign').value : $('assign').value;
  data.home = (fromPage ? $('tHome') : $('home')).value.trim() || 'Équipe A';
  data.away = (fromPage ? $('tAway') : $('away')).value.trim() || 'Équipe B';
  const nameVal = (fromPage ? $('tName') : $('name')).value.trim();
  const numVal = (fromPage ? $('tNumber') : $('number')).value.trim();
  data.color1 = (fromPage ? $('tKit1') : $('kit1')).value;
  data.color2 = (fromPage ? $('tKit2') : $('kit2')).value;
  const focus = current?.people.find(p => p.id == id);
  if (clear) {
    delete data.players[id];
  } else if (id && (nameVal || numVal)) {
    const existing = data.players[id];
    if (!focus && !existing) throw Error('Revenez à une image où la piste est visible pour confirmer son identité.');
    if (focus?.class === 'referee') throw Error('La piste sélectionnée correspond à un arbitre.');
    data.players[id] = { name: nameVal, number: numVal, segment: focus?.segment ?? existing?.segment ?? 1 };
  }
  if (!live) roster = await api(endpoint('/roster'), data, 'PUT');
  else roster = data;
  selectors(true);
  draw(true);
  toast(live ? 'Effectif mis à jour pour cette session' : 'Effectif enregistré');
}
$('apply').onclick = () => associate(false, false).catch(warn);
$('clear').onclick = () => associate(true, false).catch(warn);
$('tApply').onclick = () => associate(false, true).catch(warn);
$('tClear').onclick = () => associate(true, true).catch(warn);
$('tSaveTeams').onclick = async () => {
  if (!roster) return;
  try {
    const data = structuredClone(roster);
    data.home = $('tHome').value.trim() || 'Équipe A';
    data.away = $('tAway').value.trim() || 'Équipe B';
    data.color1 = $('tKit1').value;
    data.color2 = $('tKit2').value;
    if (!live) roster = await api(endpoint('/roster'), data, 'PUT');
    else roster = data;
    selectors(true);
    draw(true);
    toast('Équipes enregistrées');
  } catch (e) { warn(e); }
};

function visible(p) { return (!chosen || p.id == chosen) && (!team || p.team == team); }
function color(p) { return show.colors ? (p.class === 'referee' ? '#fbbf24' : colors[p.team] || colors[0]) : '#ffffff'; }
function label(p) {
  const linked = roster?.players[p.id], list = [];
  const person = p.safe && linked && (p.segment || 1) === (linked.segment || 1) && linked;
  if (show.numbers && person?.number) list.push(person.number);
  if (show.names && person?.name) list.push(person.name);
  if (show.ids) list.push('#' + p.id);
  return list.join('  ');
}
function pin(c, x, y, r, fill, stroke = '#0a0d11', width = 2) {
  c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
  if (stroke) { c.lineWidth = width; c.strokeStyle = stroke; c.stroke(); }
}
function line(c, a, b, col, width) {
  c.strokeStyle = col; c.lineWidth = width; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke();
}
function tag(c, x, y, text, bg, size, fg = '#081214') {
  c.font = '650 ' + size + 'px "Inter","Segoe UI",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  const w = c.measureText(text).width + size * 0.86, h = size * 1.54;
  x = Math.max(w / 2, Math.min(x, c.canvas.width - w / 2)); y = Math.max(h / 2, y);
  c.fillStyle = bg; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, size * 0.34); c.fill();
  c.fillStyle = fg; c.fillText(text, x, y - size * 0.02);
}
function arrow(c, from, shot, size, probability = show.probability) {
  const [x, y] = from, [a, b] = shot.end, col = { green: '#34d399', red: '#f87171', yellow: '#fbbf24' }[shot.color];
  c.save(); c.translate(x, y); c.rotate(Math.atan2(b - y, a - x));
  const len = Math.hypot(b - y, a - x);
  line(c, [0, 0], [len, 0], 'rgba(6,12,10,.7)', size * 0.52);
  line(c, [0, 0], [len, 0], col, size * 0.3);
  c.fillStyle = col; c.beginPath(); c.moveTo(len + size * 0.22, 0); c.lineTo(len - size, size * -0.55); c.lineTo(len - size, size * 0.55); c.fill();
  c.restore();
  if (probability) {
    const prob = shot.probability;
    tag(c, x, y - size * 2, prob ? 'But ≈ ' + prob.low + '–' + prob.high + ' %' : 'But ?', col, size);
  }
}
function predict(p) {
  if (!live || !p.velocity) return p.bbox;
  const dt = Math.min(0.25, Math.max(0, (performance.now() - current.stamp) / 1000));
  return p.bbox.map((val, i) => val + dt * p.velocity[i % 2]);
}
function projectPoint(m, x, y) {
  const z = m[2][0] * x + m[2][1] * y + m[2][2];
  if (Math.abs(z) < 1e-9) return;
  return [(m[0][0] * x + m[0][1] * y + m[0][2]) / z, (m[1][0] * x + m[1][1] * y + m[1][2]) / z];
}
function inverse(m) {
  const [[a, b, c], [d, e, f], [g, h, i]] = m;
  return [[e * i - f * h, c * h - b * i, b * f - c * e], [f * g - d * i, a * i - c * g, c * d - a * f], [d * h - e * g, b * g - a * h, a * e - b * d]];
}
function review(c, r, px) {
  if (returnAt === null) return;
  tag(c, 108 * px, 22 * px, 'Aide visuelle · sans verdict', '#fbbf24', 11.5 * px);
  if (!r.cal.valid) return;
  const x = reviewX ?? r.people.find(p => p.id == chosen)?.world?.[0] ?? r.ball?.world?.[0];
  if (!Number.isFinite(x)) return;
  const inv = inverse(r.cal.H), from = projectPoint(inv, x, 0), end = projectPoint(inv, x, 68);
  if (from && end) {
    line(c, from, end, 'rgba(10,12,0,.6)', 5 * px);
    line(c, from, end, '#fde047', 2 * px);
  }
}

function picture(r) {
  const width = r?.width || summary?.width || v.videoWidth || 1280;
  const height = r?.height || summary?.height || v.videoHeight || 720;
  if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
  const c = canvas.getContext('2d'), px = width / 960;
  c.clearRect(0, 0, width, height);
  $('pauseLabel').hidden = !r?.pause;
  if (!r || r.pause) return;
  for (const p of r.people) {
    if (!visible(p)) continue;
    const [x, y, a, b] = predict(p), cx = (x + a) / 2, col = color(p);
    if (show.boxes || chosen) {
      c.strokeStyle = col; c.lineWidth = px * 1.8; c.strokeRect(x, y, a - x, b - y);
    }
    if (show.colors || chosen) {
      c.beginPath(); c.ellipse(cx, b, Math.max((a - x) * 0.62, 5 * px), 3 * px, 0, 0, 2 * Math.PI);
      c.lineWidth = 2 * px; c.strokeStyle = col; c.stroke();
    }
    const text = label(p);
    if (text) tag(c, cx, y - 10 * px, text, col, 11 * px);
  }
  const ball = r.ball;
  if (ball && show.ball) {
    c.setLineDash(ball.predicted ? [2 * px, 3 * px] : []);
    pin(c, ...ball.xy, 9 * px, 'transparent', 'rgba(6,12,10,.85)', 3.8 * px);
    pin(c, ...ball.xy, 9 * px, 'transparent', '#34d399', 2.2 * px);
    c.setLineDash([]);
  }
  if (ball?.shot && show.arrows) arrow(c, ball.xy, ball.shot, 13 * px);
  review(c, r, px);
  if (rulers.length === 2) line(c, ...rulers, '#fde047', 2 * px);
  if (rulers.length) pin(c, ...rulers[0], 4 * px, '#fde047');
}

function offset(e) {
  const node = e.currentTarget, b = node.getBoundingClientRect(), ratio = Math.min(b.width / node.width, b.height / node.height);
  return [(e.clientX - b.left - b.width / 2) / ratio + node.width / 2, (e.clientY - b.top - b.height / 2) / ratio + node.height / 2];
}
canvas.onclick = e => {
  const [x, y] = offset(e);
  if (returnAt != null && v.paused) {
    if (current?.cal?.valid) {
      const pos = projectPoint(current.cal.H, x, y);
      if (pos && pos[0] >= 0 && pos[0] <= 105) reviewX = pos[0]; else toast('Cliquez à l’intérieur du terrain.');
    } else {
      if (rulers.length === 2) rulers = [];
      rulers.push([x, y]);
    }
    draw(true); return;
  }
  const p = current?.people.find(p => { const [l, t, r, b] = predict(p); return l - 6 <= x && r + 6 >= x && t - 25 <= y && b + 6 >= y; });
  if (p) { choose(p.id); tab('team'); } else if (chosen) choose(''); else $('play').click();
};

/* Pitch Rendering (Metric Coordinate System) */
const mx = x => 24 + x * 792 / 105, my = y => 18 + y * 512 / 68;
const projectMap = ([x, y]) => [mx(x), my(y)];
function pitch(node, valid = true) {
  const c = node.getContext('2d');
  c.fillStyle = valid ? '#0f2b22' : '#171d24';
  c.fillRect(0, 0, 840, 548);
  if (!valid) {
    for (let i = 0; i <= 6; i++) line(c, [24 + i * 132, 18], [24 + i * 132, 530], '#252f3a', 2);
    for (let i = 0; i <= 4; i++) line(c, [24, 18 + i * 128], [816, 18 + i * 128], '#252f3a', 2);
    return c;
  }
  c.fillStyle = 'rgba(52, 211, 153, 0.045)';
  for (let i = 0; i < 12; i += 2) c.fillRect(24 + 66 * i, 18, 66, 512);
  const stroke = 'rgba(167, 243, 208, 0.42)';
  c.strokeStyle = stroke; c.lineWidth = 2.6;
  c.strokeRect(24, 18, 792, 512);
  line(c, [420, 18], [420, 530], stroke, 2.4);
  c.beginPath(); c.arc(420, 274, 69, 0, 2 * Math.PI); c.stroke();
  pin(c, 420, 274, 5, stroke, null);
  for (const s of [1, -1]) {
    c.save();
    if (s < 0) { c.translate(840, 0); c.scale(-1, 1); }
    c.strokeStyle = stroke; c.lineWidth = 2.6;
    c.strokeRect(24, my(13.84), 124.46, 303.6);
    c.strokeRect(24, my(24.84), 41.48, 138);
    c.strokeRect(11, my(30.34), 13, 55.1);
    c.beginPath(); c.arc(mx(11), 274, 69, -0.925, 0.925); c.stroke();
    pin(c, mx(11), 274, 4, stroke, null);
    c.restore();
  }
  return c;
}

function historyOf(r) {
  const samples = live ? live.history : [...chunkCache.values()].filter(Array.isArray).flat().sort((a, b) => a.t - b.t);
  const result = [];
  for (const f of samples) {
    if (f.t > r.t || f.t < r.t - 10) continue;
    if (f.pause || !f.cal.valid) { result.length = 0; continue; }
    result.push(f);
  }
  return result;
}

function minimap(r) {
  $('field').hidden = !show.map;
  if (!show.map) return;
  const metric = r?.cal?.valid, c = pitch(map, metric);
  $('mapHint').hidden = !!metric;
  $('mapHint').textContent = r?.pause ? 'Analyse suspendue' : r ? 'Positions dans l’image · sans échelle' : 'En attente du suivi';
  if (!r || r.pause) return;
  const width = r.width || summary?.width || 1280, height = r.height || summary?.height || 720;
  const pixel = p => [24 + 792 * (p.bbox[0] + p.bbox[2]) / (2 * width), 18 + 512 * p.bbox[3] / height];
  if (metric && (show.trails || show.heat)) {
    const previous = new Map();
    for (const f of historyOf(r)) for (const p of f.people) {
      if (!visible(p) || !p.world) continue;
      const [x, y] = projectMap(p.world);
      if (show.heat) {
        const g = c.createRadialGradient(x, y, 0, x, y, 42);
        g.addColorStop(0, 'rgba(16, 185, 129, 0.20)');
        g.addColorStop(0.55, 'rgba(251, 191, 36, 0.08)');
        g.addColorStop(1, 'transparent');
        c.fillStyle = g; c.fillRect(x - 42, y - 42, 84, 84);
      }
      const prev = previous.get(p.id);
      if (show.trails && prev && p.safe && r.t - f.t < 3 && f.t - prev.time < 0.5) {
        c.globalAlpha = 0.85 - (r.t - f.t) * 0.2;
        line(c, prev.pt, [x, y], color(p), 4);
        c.globalAlpha = 1;
      }
      previous.set(p.id, { pt: [x, y], time: f.t });
    }
  }
  recent = [];
  for (const p of r.people) {
    if (!visible(p) || (metric && !p.world)) continue;
    const [x, y] = metric ? projectMap(p.world) : pixel(p);
    recent.push({ id: p.id, x, y });
    pin(c, x, y, chosen ? 18 : 13, color(p), '#061210', 3.5);
    if (chosen && show.ids) tag(c, x, y - 41, '#' + p.id, color(p), 24);
  }
  if (show.ball && r.ball && (!metric || r.ball.world)) {
    const xy = metric ? projectMap(r.ball.world) : [24 + r.ball.xy[0] / width * 792, 18 + r.ball.xy[1] / height * 512];
    pin(c, ...xy, 9, '#f3f6f8', '#05150f', 4);
  }
}
map.onclick = e => {
  const [x, y] = offset(e);
  const p = recent.find(p => Math.hypot(p.x - x, p.y - y) < 26);
  choose(p?.id);
};

function panel(r) {
  minimap(r);
  const valid = r?.cal?.valid;
  $('qualityHint').classList.toggle('warn', !valid);
  $('qualityHint').textContent = r?.pause ? 'Replay ou plan hors jeu · statistiques en pause' :
    valid ? 'Calibration ' + r.cal.method + ' · indice ' + fmt(r.cal.score * 100, 0) + '/100' :
    live?.generic ? 'Modèle généraliste · positions non calibrées' : (r?.cal?.reason || 'Calibration indisponible') + ' · mesures masquées';
  $('possession').replaceChildren();
  if (!live && summary?.possession) {
    const q = summary.possession;
    $('possession').append(row('Possession approx.', q.team1 + ' % · ' + q.team2 + ' %'));
    const bar = el('div', null, 'pos-bar');
    const ba = el('div', null, 'bar-a'); ba.style.width = q.team1 + '%';
    const bb = el('div', null, 'bar-b'); bb.style.width = q.team2 + '%';
    bar.append(ba, bb); $('possession').append(bar);
  }
  $('playerData').replaceChildren();
  if (chosen) {
    const p = r?.people.find(x => x.id == chosen), s = !live && summary?.players[chosen];
    $('playerData').append(row('Piste ' + chosen, p ? (p.safe ? (roster?.players[chosen] && (p.segment || 1) !== (roster.players[chosen].segment || 1) ? 'À reconfirmer' : 'Suivie') : 'Identité incertaine') : 'Hors champ'));
    if (p?.speed != null) $('playerData').append(row('Vitesse estimée', fmt(p.speed * 3.6, 1, ' km/h')));
    if (s) {
      $('playerData').append(
        row('Présence', fmt(s.seconds, 1, ' s')),
        row('Distance partielle', s.valid_s ? fmt(s.metres, 1, ' m') : '—'),
        row('Couverture mesurée', fmt(s.valid_s, 1, ' s')),
        row('Zones occupées', s.zones.some(Boolean) ? s.zones.filter(Boolean).length + ' / 12' : '—')
      );
    }
  }
  const stats = r?.shape || {}, a = stats[1], b = stats[2];
  const fields = [['Profondeur', 'block_height_m', ' m'], ['Largeur', 'block_width_m', ' m'], ['Compacité', 'compactness_m', ' m'], ['Surface', 'occupied_area_m2', ' m²']];
  const column = fn => [1, 2].map(i => fn(stats[i], i));
  const size = i => r?.pause || !r ? '—' : r.people.filter(p => p.team === i && p.class !== 'referee').length;
  $('stats').replaceChildren(
    row('À l’image', size(1), size(2)),
    ...fields.map(([text, k, u]) => row(text, ...column(o => fmt(o?.[k], u === ' m' ? 1 : 0, u)))),
    row('Centre (x, y) en m', ...column(o => o ? fmt(o.centroid_x_m, 0) + ' · ' + fmt(o.centroid_y_m, 0) : '—'))
  );
  $('statNote').textContent = (a || b ? 'Estimations sur les joueurs de champ visibles.' : 'Quatre joueurs de champ calibrés minimum par équipe.') +
    (show.heat ? ' Densité sur les 10 dernières secondes calibrées.' : '');
  $('details').replaceChildren(
    row('Détecteur', live?.model || summary?.model || '—'),
    row('Calibration', valid ? r.cal.method : 'Non validée'),
    row('Erreur de contrôle', fmt(r?.cal?.error_m, 2, ' m')),
    row('Repères', r?.cal?.points ?? '—'),
    row('Ballon', r?.ball ? (r.ball.predicted ? 'Prédit' : 'Détecté') : 'Perdu'),
    row('Tir', r?.ball?.shot ? ({ green: 'Cadré possible', yellow: 'Incertain', red: 'Manqué ou contré' })[r.ball.shot.color] : '—')
  );
  if (live) {
    $('details').append(
      row('Accélération', live.provider || '—'),
      row('Images écartées', String(live.dropped || 0)),
      row('Détecteur généraliste', live.generic ? 'Oui · rôles inconnus' : '—')
    );
  } else if (summary) {
    const s = summary;
    $('details').append(
      row('Possession', s.possession ? 'Estimation disponible' : 'Données insuffisantes'),
      row('Secondes / min vidéo', fmt(s.source_processing_s, 1)),
      row('Pistes', String(s.number_of_tracks)),
      row('Durée médiane', String(s.median_track_length ?? '—')),
      row('Changements bruts', String(s.raw_team_label_changes)),
      row('Après consolidation', String(s.team_switches_after_majority_vote)),
      row('Ballon détecté', fmt(s.ball_percent_sampled_frames, 1, ' %')),
      row('Perte la plus longue', fmt(s.longest_loss, 1, ' s')),
      row('Plans calibrés', s.calibrated + ' / ' + s.main),
      row('Temps analysé', fmt(s.active_s, 1, ' s')),
      row('Tirs potentiels', String(s.shot_times.length))
    );
  }
  renderDrawer(r);
  if (activeView === 'tactics' && $('dashMode')?.value === 'live') renderDashPitch(r);
}

function pushTime(times, now) { times.push(now); while (times.length && now - times[0] > 3000) times.shift(); }
function rate(times) { return times?.length > 1 && (performance.now() - times.at(-1)) < 1600 ? (times.length - 1) * 1000 / (times.at(-1) - times[0]) : 0; }

function metrics(r) {
  const fpsVal = rate(fpsTimes);
  $('hdrFps').textContent = fmt(fpsVal, 1, ' ips');
  $('hdrLatency').textContent = live ? fmt(live.delay, 0, ' ms') : (summary ? fmt(summary.detection_fps, 1, ' Hz') : '—');
  $('telFps').classList.toggle('live-on', !!live || fpsVal > 0);
  $('telLat').classList.toggle('live-on', !!live);
  $('telLat').querySelector('.tel-label').textContent = live ? 'Latence' : 'Détect.';

  $('stageTelemetry').hidden = !live;
  if (live) {
    $('stageTelemetry').textContent = fmt(fpsVal, 1, ' ips') + ' · ' + fmt(live.delay, 0, ' ms') + ' · ' + fmt(live.ms, 0, ' ms inf.');
  }

  const items = live ? [
    ['Entrée', fmt(fpsVal, 1, ' ips'), true],
    ['Analysées', fmt(rate(live.results), 1, ' ips'), true],
    ['Détection', fmt(rate(live.inferred), 1, ' Hz'), false],
    ['Latence', fmt(live.delay, 0, ' ms'), true],
    ['Traitement', fmt(live.ms, 0, ' ms'), false]
  ] : [
    ['Présents', r && !r.pause ? r.people.filter(p => p.class !== 'referee').length : '—', true],
    ['Temps analysé', clock(summary?.active_s), false],
    ['Ballon détecté', fmt(summary?.ball_percent_sampled_frames, 1, ' %'), false],
    ['Détection', fmt(summary?.detection_fps, 1, ' Hz'), false],
    ['Lecture', fmt(fpsVal, 1, ' ips'), fpsVal > 0]
  ];
  $('perf').replaceChildren(...items.map(([name, value, accent]) => {
    const item = el('div', name, accent ? 'is-accent' : '');
    item.append(el('strong', String(value)));
    return item;
  }));

  if (activeView === 'models' && live) renderModelsView();
}

async function chunk(n) {
  if (!summary || n < 0 || n >= summary.chunk_count) return;
  if (chunkCache.has(n)) return chunkCache.get(n);
  const thisCache = chunkCache;
  const loading = api(endpoint('/frames/' + n)).then(data => {
    thisCache.set(n, data);
    if (v.paused && thisCache === chunkCache && Math.floor(v.currentTime / 10) === n) draw(true);
    return data;
  }).catch(err => { thisCache.delete(n); warn(err); });
  thisCache.set(n, loading);
  return loading;
}
function sample(t) {
  if (!summary) return null;
  const n = Math.min(summary.chunk_count - 1, Math.floor(t / 10));
  for (const i of chunkCache.keys()) if (Math.abs(i - n) > 1) chunkCache.delete(i);
  for (const i of [n, n + 1, n - 1]) if (!chunkCache.has(i)) chunk(i);
  const frames = chunkCache.get(n);
  if (!Array.isArray(frames)) return null;
  const before = chunkCache.get(n - 1), after = chunkCache.get(n + 1);
  const index = frames.findIndex(o => o.t > t);
  const a = index === 0 ? (Array.isArray(before) ? before.at(-1) : frames[0]) : index < 0 ? frames.at(-1) : frames[index - 1];
  const b = index < 0 ? (Array.isArray(after) ? after[0] : null) : frames[index];
  if (!a || !b || a.pause || b.pause || b.t <= a.t || b.t - a.t > 0.45) return a;
  const delta = Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t)));
  const interp = (l, r) => l.map((x, i) => x + (r[i] - x) * delta);
  return {
    ...a,
    people: a.people.map(p => {
      const other = b.people.find(q => q.id === p.id);
      if (!other || !other.safe) return p;
      return { ...p, bbox: interp(p.bbox, other.bbox), world: p.world && other.world ? interp(p.world, other.world) : p.world };
    })
  };
}

function draw(force = false) {
  const now = performance.now();
  if (!live && !summary) return;
  current = live ? (live.frame && now - live.frame.stamp < 5000 ? live.frame : null) : sample(v.currentTime);
  if (activeView === 'studio') picture(current);
  if (force || now - lastDraw > 180) {
    panel(current);
    metrics(current);
    updateMiniBar();
    lastDraw = now;
  }
  $('clock').textContent = clock(live?.isCamera ? (now - live.start) / 1000 : v.currentTime);
  if (!live?.isCamera) {
    $('seek').value = v.currentTime;
    $('seek').style.setProperty('--progress', 100 * v.currentTime / (v.duration || summary?.duration_s || 1) + '%');
  }
  if (returnAt != null && !v.seeking && v.currentTime >= returnAt) finishVAR();
}
function tick() {
  if (!v.paused || live) draw();
  requestAnimationFrame(tick);
}
function onFrame(now, meta) {
  pushTime(fpsTimes, now);
  if (live?.ready) capture(live, now, meta);
  v.requestVideoFrameCallback(onFrame);
}
if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(onFrame);

v.onpause = v.onplay = () => {
  icon($('play').firstElementChild, v.paused ? 'play' : 'pause');
  $('play').setAttribute('aria-label', v.paused ? 'Lecture' : 'Pause');
  draw(true);
};
$('play').onclick = () => { if (v.paused) safePlay(); else v.pause(); };
$('speed').onchange = e => { v.playbackRate = +e.target.value; };
$('seek').oninput = e => { v.currentTime = Number(e.target.value); draw(true); };
$('seekbox').onmousemove = e => {
  const max = v.duration || summary?.duration_s || 0;
  if (!max || live?.isCamera) return;
  const rect = $('seekbox').getBoundingClientRect();
  const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
  const t = ratio * max;
  const pausedSeg = (summary?.replay_segments || []).find(s => s.label !== 'main' && t >= s.start_s && t <= s.end_s + 0.2);
  $('seekHover').textContent = clock(t) + (pausedSeg ? ' · Pause' : '');
  $('seekHover').style.left = Math.min(94, Math.max(6, ratio * 100)) + '%';
  $('seekHover').hidden = false;
};
$('seekbox').onmouseleave = () => { $('seekHover').hidden = true; };

v.onseeked = () => { fpsTimes = []; draw(true); };
$('back').onclick = () => { v.currentTime = Math.max(0, v.currentTime - 5); };
$('next').onclick = () => { v.currentTime = Math.min(v.duration || 0, v.currentTime + 5); };
$('full').onclick = () => {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.querySelector('.surface').requestFullscreen();
};

function finishVAR() {
  returnAt = null; rulers = []; reviewX = null;
  $('lineMode').hidden = true;
  v.playbackRate = +$('speed').value;
  $('var').classList.remove('active');
  $('var').textContent = 'VAR 10 s';
}
$('lineMode').onclick = () => {
  v.pause(); rulers = []; reviewX = null;
  toast(current?.cal?.valid ? 'Cliquez sur le terrain pour déplacer la ligne.' : 'Sans calibration, placez deux points indicatifs.');
};
$('var').onclick = () => {
  if (returnAt != null) { v.currentTime = returnAt; finishVAR(); return; }
  returnAt = v.currentTime; if (returnAt < 0.1) returnAt = Math.min(10, v.duration || 10);
  $('lineMode').hidden = false; $('var').classList.add('active'); $('var').textContent = 'Retour';
  v.currentTime = Math.max(0, returnAt - 10); v.playbackRate = 0.5; safePlay();
  toast('Ralenti · cliquez sur Ligne pour choisir le repère. Aucune décision arbitrale.');
};
document.onkeydown = e => {
  if ($('dialog').open || e.target.matches('button,input,select,textarea')) return;
  const k = { Space: 'play', ArrowLeft: 'back', ArrowRight: 'next' }[e.code];
  if (k) { e.preventDefault(); $(k).click(); }
};

function showNotice(text, retry = false) {
  $('jobProgress').hidden = true;
  $('notice').replaceChildren();
  $('notice').hidden = !text;
  if (!text) return;
  $('notice').append(el('span', text));
  if (retry) {
    const b = el('button', 'Reprendre', 'sub');
    b.type = 'button';
    b.onclick = async () => {
      try { await api(endpoint('/resume'), {}); await loadMatch(key); } catch (err) { warn(err); }
    };
    $('notice').append(b);
  }
}

async function library(next) {
  db = await api('/api/library');
  modelState(db.deployment);
  $('reviewShots').hidden = !db.replays;
  $('dashShotsBtn').hidden = !db.replays;
  select($('library'), db.jobs.map(j => [j.key, j.label]), next);
  if (db.jobs.length) {
    $('emptyStage').hidden = true;
    await loadMatch($('library').value);
  } else {
    $('emptyStage').hidden = false;
    showNotice('Importez une vidéo pour commencer ou activez le quasi-direct.');
    $('save').disabled = $('calibrate').disabled = true;
    $('hdrStatusText').textContent = 'En attente';
    $('hdrStatusDot').className = 'status-dot warn';
  }
  if (activeView === 'import') renderImportView();
}
$('library').onchange = e => loadMatch(e.target.value).catch(warn);
function syncDuration() {
  $('duration').textContent = clock(v.duration || summary?.duration_s);
  $('seek').max = v.duration || summary?.duration_s || 1;
}
v.ondurationchange = syncDuration;

function controls(isCamera = false) {
  for (const id of ['seek', 'back', 'next', 'speed', 'var']) $(id).disabled = isCamera || !!live;
  $('save').disabled = !!live || !summary;
  $('calibrate').disabled = live ? live.mode !== 'fixed' : !summary;
  $('duration').hidden = isCamera;
  $('camera').classList.toggle('active', !!live || sim);
  const camSpan = $('camera').querySelector('span');
  if (camSpan) camSpan.textContent = live || sim ? 'Quitter' : 'Quasi-direct';
  $('liveBadge').hidden = !live && !sim;
  $('library').disabled = !!live;
  $('open').disabled = !!live;
  $('hdrStatusDot').className = 'status-dot ' + (live || sim ? 'live' : summary ? '' : 'warn');
  $('hdrStatusText').textContent = live ? 'Quasi-direct actif' : sim ? 'Simulation active' : summary ? 'Analyse prête' : 'Traitement';
}

async function loadMatch(id, at = 0) {
  const jobId = ++generation;
  clearTimeout(pending);
  stopLive();
  v.pause(); finishVAR(); key = id; v.removeAttribute('src'); v.load(); showNotice('');
  sim = false; summary = current = null; chosen = team = dashTeam = ''; fpsTimes = []; recent = []; chunkCache = new Map();
  $('eventsBar').hidden = true; $('eventsBar').replaceChildren();
  $('segments').replaceChildren();
  $('save').disabled = $('calibrate').disabled = true;
  $('trackingMsg').hidden = true; $('pauseLabel').hidden = true;
  $('emptyStage').hidden = true;
  picture(null);
  const m = await api(endpoint());
  if (jobId !== generation) return;
  match = m; roster = m.roster; summary = m.summary; controls();
  $('type').textContent = m.demo ? 'Démo · hors ligne' : 'Hors ligne';
  $('dimension').textContent = '';
  $('engine').textContent = '';
  if (m.state !== 'done' || !summary) {
    const error = ['error', 'interrupted'].includes(m.state);
    $('hdrStatusDot').className = 'status-dot ' + (error ? 'err' : 'warn');
    $('hdrStatusText').textContent = error ? 'Interrompu' : 'Analyse en cours';
    showNotice((m.state === 'interrupted' ? 'Traitement interrompu' : m.message || 'Préparation') + ' · ' + fmt(m.progress * 100, 0, ' %') + (m.eta_s ? ' · fin estimée dans ' + clock(m.eta_s) : ''), error);
    tracks = new Set(); selectors(true); panel(null); metrics(null);
    $('jobProgress').hidden = error; $('jobProgress').value = m.progress || 0;
    refreshActiveView();
    if (!error) pending = setTimeout(() => { if (jobId === generation) loadMatch(id).catch(warn); }, 3000);
    return;
  }
  tracks = new Set(Object.keys(summary.players).map(Number));
  selectors(true);
  const s = summary;
  $('engine').textContent = s.model + ' · ' + (s.mode === 'tv' ? 'TV' : 'Fixe');
  $('dimension').textContent = s.width + ' × ' + s.height + ' · ' + fmt(s.fps, 1, ' ips');
  if (s.model?.startsWith('yolo11n')) showNotice('Aperçu expérimental · modèle généraliste. Maillots, arbitres et gardiens peuvent être confondus.');
  for (const seg of s.replay_segments || []) {
    if (seg.label === 'main') continue;
    const mark = el('span');
    mark.style.left = 100 * seg.start_s / s.duration_s + '%';
    mark.style.width = 100 * (seg.end_s - seg.start_s + 1 / s.detection_fps) / s.duration_s + '%';
    $('segments').append(mark);
  }
  for (const t of s.shot_times) {
    const mark = el('b'); mark.style.left = 100 * t / s.duration_s + '%'; $('segments').append(mark);
    const action = el('button', 'Tir ?  ' + clock(t), 'sub');
    action.type = 'button';
    action.onclick = () => { v.pause(); v.currentTime = t + 0.01; switchView('studio'); };
    $('eventsBar').append(action); $('eventsBar').hidden = false;
  }
  v.src = endpoint('/media'); v.playbackRate = +$('speed').value;
  v.onloadedmetadata = () => { syncDuration(); if (at) v.currentTime = at; };
  await chunk(Math.floor(at / 10));
  draw(true);
  refreshActiveView();
}

function refreshActiveView() {
  if (activeView === 'import') renderImportView();
  else if (activeView === 'team') renderTeamView();
  else if (activeView === 'tactics') renderTacticsView();
  else if (activeView === 'reports') renderReportsView();
  else if (activeView === 'models') renderModelsView();
}

/* ==================== DEDICATED SCREENS ==================== */

/* Screen 2: Importer & Quasi-direct */
function renderImportView() {
  const grid = $('libraryGrid');
  if (!grid || !db) return;
  grid.replaceChildren();
  if (!db.jobs.length) {
    grid.append(el('p', 'Aucune analyse enregistrée.', 'note'));
    return;
  }
  for (const j of db.jobs) {
    const card = el('div', null, 'lib-card' + (j.key === key ? ' active' : ''));
    const top = el('div', null, 'line');
    top.append(el('h3', j.label));
    top.append(el('span', null, 'spacer'));
    const stText = j.state === 'done' ? 'Terminé' : j.state === 'running' ? 'En cours' : j.state === 'queued' ? 'En file' : j.state === 'error' ? 'Erreur' : 'Interrompu';
    const stCls = j.state === 'done' ? 'chip' : j.state === 'error' ? 'chip err' : 'chip alert';
    top.append(el('span', stText, stCls));
    card.append(top);
    const meta = el('p', (j.demo ? 'Démo locale' : 'Analyse importée') + (j.message ? ' · ' + j.message : ''), 'lib-meta');
    card.append(meta);
    if (j.state !== 'done' && Number.isFinite(j.progress)) {
      const prog = el('progress'); prog.max = 1; prog.value = j.progress; prog.style.width = '100%'; prog.style.height = '5px';
      card.append(prog);
    }
    const actions = el('div', null, 'line');
    const openBtn = el('button', j.key === key ? 'Active' : 'Ouvrir', j.key === key ? 'sub small' : 'primary small');
    openBtn.type = 'button';
    openBtn.onclick = async () => {
      $('library').value = j.key;
      await loadMatch(j.key);
      switchView('studio');
    };
    actions.append(openBtn);
    if (['error', 'interrupted'].includes(j.state)) {
      const resumeBtn = el('button', 'Reprendre', 'sub small');
      resumeBtn.type = 'button';
      resumeBtn.onclick = async () => {
        try { await api('/api/match/' + j.key + '/resume', {}); await library(j.key); switchView('studio'); }
        catch (err) { warn(err); }
      };
      actions.append(resumeBtn);
    }
    card.append(actions);
    grid.append(card);
  }
}
$('pLiveSource').onchange = () => { $('pNetworkOptions').hidden = $('pLiveSource').value !== 'network'; };
$('pRefreshLib').onclick = () => library(key).catch(warn);
$('pImportGo').onclick = async () => {
  const btn = $('pImportGo'); btn.disabled = true; $('pImportErr').textContent = '';
  try {
    const mode = $('pImportMode').value, fast = $('pModel').value === 'fast', file = $('pFile').files[0];
    let st;
    if (file) {
      const data = new FormData(); data.append('file', file);
      st = await api('/api/import?mode=' + mode + '&fast=' + fast, data);
    } else {
      const url = $('pLink').value.trim();
      if (!url) throw Error('Sélectionnez une vidéo MP4 ou indiquez un lien YouTube public.');
      st = await api('/api/youtube', { url, start: +$('pStart').value, duration: +$('pLength').value, mode, fast });
    }
    $('pFile').value = ''; $('pLink').value = '';
    await library(st.key);
    switchView('studio');
    toast('Analyse ajoutée à la file de traitement');
  } catch (err) { $('pImportErr').textContent = err.message || err; }
  finally { btn.disabled = false; }
};
$('pLiveGo').onclick = async () => {
  const btn = $('pLiveGo'); btn.disabled = true; $('pLiveErr').textContent = '';
  try {
    const src = $('pLiveSource').value, mode = $('pLiveMode').value;
    if (['file', 'simulation'].includes(src) && !summary) throw Error('Choisissez d’abord une vidéo analysée.');
    if (src === 'simulation') {
      sim = true; controls(); $('type').textContent = 'Simulation';
      $('liveBadge').textContent = 'Simulation · analyse précalculée';
      v.currentTime = 0; v.playbackRate = 1; await safePlay();
    } else {
      if (src === 'network') $('streamURL').value = $('pStreamURL').value.trim();
      await startLive(mode, src);
    }
    switchView('studio');
  } catch (err) { $('pLiveErr').textContent = err.message || err; }
  finally { btn.disabled = false; }
};

/* Screen 3: Team & Player Management */
function renderTeamView() {
  const wrap = $('teamTableWrap');
  if (!wrap) return;
  wrap.replaceChildren();
  if (!summary || !roster) {
    wrap.append(el('p', 'Chargez une analyse terminée pour consulter la liste complète des pistes.', 'note'));
    return;
  }
  const q = ($('rosterSearch').value || '').trim().toLowerCase();
  const filt = $('rosterFilter').value;
  const ids = Object.keys(summary.players).map(Number).sort((a, b) => a - b).filter(id => {
    const p = roster.players[id];
    if (filt === 'named' && !p?.name) return false;
    if (filt === 'unnamed' && p?.name) return false;
    if (!q) return true;
    return String(id).includes(q) || (p?.name || '').toLowerCase().includes(q) || (p?.number || '').includes(q);
  });
  if (!ids.length) {
    wrap.append(el('p', 'Aucune piste ne correspond au filtre actuel.', 'note'));
    return;
  }
  const tbl = el('table', null, 'data-table');
  const thead = el('thead'), hr = el('tr');
  for (const h of ['Piste', 'Joueur', 'Maillot', 'Présence', 'Distance', 'Couverture', 'Zones', '']) hr.append(el('th', h));
  thead.append(hr); tbl.append(thead);
  const tbody = el('tbody');
  for (const id of ids) {
    const sp = summary.players[id], rp = roster.players[id];
    const tr = el('tr');
    tr.append(
      el('td', '#' + id),
      el('td', rp?.name || '—'),
      el('td', rp?.number || '—'),
      el('td', fmt(sp.seconds, 1, ' s')),
      el('td', sp.valid_s ? fmt(sp.metres, 1, ' m') : '—'),
      el('td', fmt(sp.valid_s, 1, ' s')),
      el('td', sp.zones.some(Boolean) ? sp.zones.filter(Boolean).length + ' / 12' : '—')
    );
    const actTd = el('td');
    const actWrap = el('div', null, 'line');
    const editBtn = el('button', 'Modifier', 'sub small'); editBtn.type = 'button';
    editBtn.onclick = () => {
      chosen = String(id); $('tAssign').value = String(id); $('assign').value = String(id); assignForm();
    };
    const focusBtn = el('button', 'Cibler', 'sub small'); focusBtn.type = 'button';
    focusBtn.onclick = () => { choose(id); switchView('studio'); };
    actWrap.append(editBtn, focusBtn);
    actTd.append(actWrap); tr.append(actTd);
    tbody.append(tr);
  }
  tbl.append(tbody); wrap.append(tbl);
}
$('rosterSearch').oninput = renderTeamView;
$('rosterFilter').onchange = renderTeamView;

/* Screen 4: Tactical Dashboard */
function renderDashPitch(liveFrame = null) {
  const cNode = $('dashPitch');
  if (!cNode) return;
  const mode = $('dashMode').value;
  if (mode === 'live') {
    const r = liveFrame || current;
    const valid = !!r?.cal?.valid;
    const c = pitch(cNode, valid);
    $('dashPitchTitle').textContent = 'Positions instantanées';
    $('dashCalBadge').textContent = valid ? r.cal.method : 'Non calibré';
    $('dashPitchNote').textContent = valid ? 'Positions métriques à l’instant ' + clock(v.currentTime) + '.' : 'La géométrie n’est pas validée sur cet instant.';
    if (!r || r.pause) return;
    const w = r.width || summary?.width || 1280, h = r.height || summary?.height || 720;
    for (const p of r.people) {
      if (dashTeam && String(p.team) !== dashTeam) continue;
      if (valid && !p.world) continue;
      const [x, y] = valid ? projectMap(p.world) : [24 + 792 * (p.bbox[0] + p.bbox[2]) / (2 * w), 18 + 512 * p.bbox[3] / h];
      pin(c, x, y, 13, p.class === 'referee' ? '#fbbf24' : colors[p.team] || colors[0], '#061210', 3);
      tag(c, x, y - 28, '#' + p.id, p.class === 'referee' ? '#fbbf24' : colors[p.team] || colors[0], 14);
    }
    if (r.ball && (!valid || r.ball.world)) {
      const xy = valid ? projectMap(r.ball.world) : [24 + r.ball.xy[0] / w * 792, 18 + r.ball.xy[1] / h * 512];
      pin(c, ...xy, 8, '#f3f6f8', '#061210', 3);
    }
    return;
  }

  // Cumulative 12x8 real heatmap from summary.heat
  const c = pitch(cNode, true);
  $('dashPitchTitle').textContent = 'Carte de densité cumulée (12 × 8)';
  const heat = summary?.heat;
  if (!heat) {
    $('dashCalBadge').textContent = 'Indisponible';
    $('dashPitchNote').textContent = 'Aucune densité cumulée disponible pour cette analyse.';
    return;
  }
  const h1 = heat['1'] || [], h2 = heat['2'] || [];
  const combined = Array.from({ length: 96 }, (_, i) => (dashTeam === '2' ? 0 : (h1[i] || 0)) + (dashTeam === '1' ? 0 : (h2[i] || 0)));
  const maxVal = Math.max(1, ...combined);
  const cw = 792 / 12, ch = 512 / 8;
  for (let rowIdx = 0; rowIdx < 8; rowIdx++) {
    for (let colIdx = 0; colIdx < 12; colIdx++) {
      const val = combined[rowIdx * 12 + colIdx];
      if (!val) continue;
      const ratio = val / maxVal;
      const rgb = dashTeam === '1' ? '56,189,248' : dashTeam === '2' ? '251,146,60' : '16,185,129';
      c.fillStyle = 'rgba(' + rgb + ',' + (0.08 + 0.62 * ratio).toFixed(3) + ')';
      c.fillRect(24 + colIdx * cw + 1, 18 + rowIdx * ch + 1, cw - 2, ch - 2);
    }
  }
  $('dashCalBadge').textContent = summary.calibrated + '/' + summary.main + ' calibrés';
  $('dashPitchNote').textContent = 'Fréquence cumulée des observations calibrées sur l’ensemble de l’analyse (grille 12 × 8).';
}

function renderTacticsView() {
  const leg = $('dashLegend');
  leg.replaceChildren();
  const l1 = el('span', roster?.home || 'Équipe A');
  const l2 = el('span', roster?.away || 'Équipe B', 'leg-b');
  leg.append(l1, l2);

  renderDashPitch();

  // Possession card
  const pc = $('dashPossessionCard'); pc.replaceChildren(el('h2', 'Possession estimée'));
  if (!summary) {
    pc.append(el('p', 'Chargez une analyse terminée pour afficher la possession.', 'note'));
  } else if (summary.possession) {
    const q = summary.possession;
    const bar = el('div', null, 'pos-bar');
    const ba = el('div', null, 'bar-a'); ba.style.width = q.team1 + '%';
    const bb = el('div', null, 'bar-b'); bb.style.width = q.team2 + '%';
    bar.append(ba, bb);
    pc.append(bar, row(roster.home, q.team1 + ' %'), row(roster.away, q.team2 + ' %'), row('Temps classifié', fmt(q.classified_s, 1, ' s')));
  } else {
    pc.append(
      el('p', 'Masquée : critères de fiabilité insuffisants (couverture ballon, stabilité des équipes ou durée de contrôle).', 'note'),
      row('Couverture de contrôle', summary.control_coverage != null ? fmt(summary.control_coverage * 100, 1, ' %') : '—'),
      row('Fraction d’équipes sûres', summary.safe_team_fraction != null ? fmt(summary.safe_team_fraction * 100, 1, ' %') : '—'),
      row('Ballon détecté', fmt(summary.ball_percent_sampled_frames, 1, ' %'))
    );
  }

  // Collective Structure Comparison Card
  const sc = $('dashStructureCard'); sc.replaceChildren(el('h2', 'Structure collective moyenne'));
  const bin = summary?.timeline?.[0]?.teams;
  const stA = bin?.['1'], stB = bin?.['2'];
  if (!stA && !stB) {
    sc.append(el('p', 'Quatre joueurs de champ calibrés minimum par équipe sont requis.', 'note'));
  } else {
    const defs = [
      ['Profondeur (m)', 'block_height_m', 1, ' m', 80],
      ['Largeur (m)', 'block_width_m', 1, ' m', 68],
      ['Compacité (m)', 'compactness_m', 1, ' m', 35],
      ['Surface (m²)', 'occupied_area_m2', 0, ' m²', 2000]
    ];
    for (const [labelText, k, d, u, cap] of defs) {
      const va = stA?.[k], vb = stB?.[k];
      const maxRef = Math.max(cap, va || 0, vb || 0);
      const r = el('div', null, 'cmp-row');
      const head = el('div', null, 'cmp-head');
      head.append(el('strong', fmt(va, d, u)), el('span', labelText), el('strong', fmt(vb, d, u)));
      const bars = el('div', null, 'cmp-bars');
      const tl = el('div', null, 'cmp-track left'), fl = el('div', null, 'cmp-fill-a');
      fl.style.width = Math.min(100, 100 * (va || 0) / maxRef) + '%'; tl.append(fl);
      const tr = el('div', null, 'cmp-track'), fr = el('div', null, 'cmp-fill-b');
      fr.style.width = Math.min(100, 100 * (vb || 0) / maxRef) + '%'; tr.append(fr);
      bars.append(tl, tr); r.append(head, bars); sc.append(r);
    }
  }

  // Zones 4x3 Card
  const zc = $('dashZonesCard'); zc.replaceChildren(el('h2', 'Occupation par zone (4 × 3)'));
  const z1 = summary?.zones?.['1'] || [], z2 = summary?.zones?.['2'] || [];
  if (!z1.length && !z2.length) {
    zc.append(el('p', 'Données de zones indisponibles.', 'note'));
  } else {
    const vals = Array.from({ length: 12 }, (_, i) => (dashTeam === '2' ? 0 : (z1[i] || 0)) + (dashTeam === '1' ? 0 : (z2[i] || 0)));
    const mxVal = Math.max(0.1, ...vals);
    const zg = el('div', null, 'zones-grid');
    for (let i = 0; i < 12; i++) {
      const cell = el('div', null, 'zone-cell');
      const ratio = vals[i] / mxVal;
      const rgb = dashTeam === '1' ? '56,189,248' : dashTeam === '2' ? '251,146,60' : '16,185,129';
      cell.style.background = 'rgba(' + rgb + ',' + (0.04 + 0.45 * ratio).toFixed(3) + ')';
      cell.append(el('strong', fmt(vals[i], 0, ' s')), el('small', 'Z' + (i + 1)));
      zg.append(cell);
    }
    zc.append(zg, el('p', 'Temps cumulé (joueurs × secondes) dans chaque zone du terrain.', 'note'));
  }

  // Shot events card
  const ec = $('dashEventsCard'); ec.replaceChildren();
  const eh = el('div', null, 'line card-title-row');
  eh.append(el('h2', 'Événements de tir détectés'));
  if (db?.replays) {
    eh.append(el('span', null, 'spacer'));
    const btn = el('button', 'Ouvrir l’étude des tirs (Metrica)', 'sub small'); btn.type = 'button';
    btn.onclick = () => $('reviewShots').click();
    eh.append(btn);
  }
  ec.append(eh);
  if (!summary?.shot_times?.length) {
    ec.append(el('p', 'Aucun tir potentiel signalé dans cet extrait.', 'note'));
  } else {
    const list = el('div', null, 'line');
    list.style.flexWrap = 'wrap';
    for (const t of summary.shot_times) {
      const b = el('button', 'Tir ? · ' + clock(t), 'sub small'); b.type = 'button';
      b.onclick = () => { v.pause(); v.currentTime = t + 0.01; switchView('studio'); };
      list.append(b);
    }
    ec.append(list);
  }
}
$('dashTeamFilter').onchange = e => { dashTeam = e.target.value; renderTacticsView(); };
$('dashMode').onchange = () => renderDashPitch();
$('dashShotsBtn').onclick = () => $('reviewShots').click();

/* Screen 5: Reports & Exports */
function renderReportsView() {
  const body = $('reportsBody');
  if (!body) return;
  body.replaceChildren();
  if (!summary || live) {
    const empty = el('div', null, 'empty-panel');
    empty.append(
      el('h2', live ? 'Exports indisponibles pendant le quasi-direct' : 'Aucune analyse terminée'),
      el('p', live ? 'Quittez le mode quasi-direct pour exporter un match enregistré.' : 'Sélectionnez ou terminez une analyse pour accéder aux exports MP4, CSV, JSON et HTML.')
    );
    body.append(empty);
    return;
  }

  const videoCard = el('div', null, 'card page-card');
  videoCard.append(el('h2', 'Générer une vidéo annotée personnalisée (MP4)'));
  const activeLabels = Object.entries(show).filter(([, on]) => on).map(([k]) => labels[k]).join(' · ') || 'Aucun calque';
  videoCard.append(el('p', 'Calques actifs : ' + activeLabels + (chosen ? ' · Filtre piste #' + chosen : '') + (team ? ' · Filtre équipe ' + team : ''), 'note'));
  const rowBtns = el('div', null, 'line'); rowBtns.style.marginTop = '12px'; rowBtns.style.flexWrap = 'wrap';
  const fullBtn = el('button', 'Créer la vidéo complète · MP4', 'primary'); fullBtn.type = 'button';
  const clipBtn = el('button', 'Extrait de 10 s' + (chosen ? ' · piste ' + chosen : ''), 'sub'); clipBtn.type = 'button';
  const statusP = el('p', 'Le rendu réutilise les calques visibles et l’effectif actuel. Les MP4 exportés sont muets.', 'note');
  async function launchFilm(short) {
    fullBtn.disabled = clipBtn.disabled = true;
    const base = endpoint('/film'), start = Math.max(0, Math.min(summary.duration_s - 10, v.currentTime - 5));
    const opts = { options: show, team: +team || null, player: +chosen || null, start: short ? start : 0, end: short ? Math.min(start + 10, summary.duration_s) : null };
    try {
      let task = await api(base, opts);
      customFilmRef = task.ref;
      while (['queued', 'running'].includes(task.state)) {
        statusP.textContent = task.message + ' · ' + fmt(task.progress * 100, 0, ' %');
        await new Promise(resolve => setTimeout(resolve, 1800));
        task = await api(base + '/' + task.ref);
      }
      if (task.state !== 'done') throw Error(task.message);
      const dl = el('a', 'Télécharger · ' + task.message, 'link');
      dl.href = base + '/' + task.ref + '/download'; dl.download = 'Onze.mp4';
      statusP.replaceChildren(dl);
    } catch (err) { statusP.textContent = err.message; }
    finally { fullBtn.disabled = clipBtn.disabled = false; }
  }
  fullBtn.onclick = () => launchFilm(false);
  clipBtn.onclick = () => launchFilm(true);
  rowBtns.append(fullBtn, clipBtn);
  videoCard.append(rowBtns, statusP);
  body.append(videoCard);

  const artifacts = [
    ['annotated.mp4', 'MP4', 'Vidéo initiale annotée', 'Rendu généré par le pipeline backend.'],
    ['rapport.html', 'HTML', 'Rapport du staff', 'Synthèse lisible et partageable avec effectif.'],
    ['contact_sheet.jpg', 'JPG', 'Planche de contrôle', 'Aperçu visuel multi-images du suivi.'],
    ['tracks.csv', 'CSV', 'Suivi consolidé', 'Pistes confirmées après vote majoritaire.'],
    ['raw.csv', 'CSV', 'Détections brutes', 'Sorties avant filtrage et consolidation.'],
    ['positions.csv', 'CSV', 'Positions et vitesses', 'Coordonnées métriques sur intervalles calibrés.'],
    ['summary.json', 'JSON', 'Synthèse tactique', 'Métriques globales, zones, chaleur et timeline.'],
    ['stats.json', 'JSON', 'Statistiques détaillées', 'Comptages par image et temps de traitement.'],
    ['tracker.json', 'JSON', 'Diagnostic du suivi', 'Configuration ByteTrack et hypothèses écartées.']
  ];
  if (Object.keys(roster?.players || {}).length) {
    artifacts.push(['roster.json', 'JSON', 'Effectif du match', 'Noms, numéros, segments et couleurs.']);
    artifacts.push(['names.json', 'JSON', 'Noms par piste', 'Correspondance compacte ID → nom.']);
  }

  const grid = el('div', null, 'exports-grid');
  for (const [filename, ext, title, desc] of artifacts) {
    const a = el('a', null, 'export-card');
    a.href = endpoint('/download/' + filename);
    a.download = filename;
    const top = el('div', null, 'export-card-top');
    top.append(el('span', ext, 'export-ext'));
    const ic = el('i'); icon(ic, 'download'); top.append(ic);
    a.append(top, el('strong', title), el('span', desc));
    grid.append(a);
  }
  const wrap = el('div', null, 'card page-card mt-16');
  wrap.append(el('h2', 'Fichiers disponibles pour ce match'), grid);
  body.append(wrap);
}

/* Screen 6: Model Configuration & Performance Monitoring */
function renderModelsView() {
  const body = $('modelsBody');
  if (!body) return;
  body.replaceChildren();
  const s = summary;

  const kpis = el('div', null, 'kpi-grid');
  const addKpi = (labelText, value, accent = false) => {
    const box = el('div', null, 'kpi-box' + (accent ? ' accent' : ''));
    box.append(el('span', labelText), el('strong', String(value)));
    kpis.append(box);
  };
  addKpi('Modèle actif', live?.model || s?.model || '—', true);
  addKpi('Mode géométrie', live ? (live.mode === 'fixed' ? 'Fixe' : 'TV') : (s?.mode === 'fixed' ? 'Caméra fixe' : 'Diffusion TV'));
  addKpi('Cadence détection', live ? fmt(rate(live.inferred), 1, ' Hz') : fmt(s?.detection_fps, 1, ' Hz'), true);
  addKpi('Ballon détecté', s ? fmt(s.ball_percent_sampled_frames, 1, ' %') : '—');
  addKpi('Plans calibrés', s ? (s.calibrated + ' / ' + s.main) : '—');
  addKpi('Temps traitement', s?.processing_time_s != null ? fmt(s.processing_time_s, 1, ' s') : '—');
  body.append(kpis);

  const two = el('div', null, 'two-col mt-16');
  const diag = el('div', null, 'card page-card');
  diag.append(el('h2', 'Diagnostic du suivi & qualité'));
  if (s) {
    diag.append(
      row('Pistes confirmées', String(s.number_of_tracks)),
      row('Longueur médiane (détections)', String(s.median_track_length ?? '—')),
      row('Joueurs / plan (moy. / méd. / max)', fmt(s.players_per_main_frame?.average, 1) + ' / ' + fmt(s.players_per_main_frame?.median, 0) + ' / ' + fmt(s.players_per_main_frame?.max, 0)),
      row('Changements d’équipe bruts', String(s.raw_team_label_changes)),
      row('Après consolidation (vote)', String(s.team_switches_after_majority_vote)),
      row('Plus longue perte ballon', fmt(s.longest_loss, 1, ' s')),
      row('Durée active analysée', fmt(s.active_s, 1, ' s')),
      row('Plans exclus (pause)', String(s.paused ?? 0)),
      row('Secondes / min vidéo', fmt(s.source_processing_s, 1)),
      row('Fraction d’équipes sûres', s.safe_team_fraction != null ? fmt(s.safe_team_fraction * 100, 1, ' %') : '—'),
      row('Couverture de contrôle', s.control_coverage != null ? fmt(s.control_coverage * 100, 1, ' %') : '—')
    );
  } else {
    diag.append(el('p', 'Chargez une analyse terminée pour afficher les diagnostics mesurés.', 'note'));
  }

  const rightStack = el('div', null, 'stack');
  const liveCard = el('div', null, 'card page-card');
  liveCard.append(el('h2', 'Monitoring temps réel (Quasi-direct)'));
  if (live) {
    liveCard.append(
      row('Entrée vidéo', fmt(rate(fpsTimes), 1, ' ips')),
      row('Images analysées', fmt(rate(live.results), 1, ' ips')),
      row('Latence bout-en-bout', fmt(live.delay, 0, ' ms')),
      row('Temps d’inférence', fmt(live.ms, 0, ' ms')),
      row('Accélération', live.provider || '—'),
      row('Images écartées', String(live.dropped || 0)),
      row('Détecteur généraliste', live.generic ? 'Oui · rôles inconnus' : 'Non')
    );
  } else {
    liveCard.append(el('p', 'Aucune session quasi-direct active actuellement.', 'note'));
    const btn = el('button', 'Configurer le quasi-direct', 'sub wide'); btn.type = 'button';
    btn.onclick = () => switchView('import');
    liveCard.append(btn);
  }

  const modCard = el('div', null, 'card page-card');
  modCard.append(el('h2', 'Modèle spécialisé (Football11n)'));
  const st = lastModelState || db?.deployment;
  modCard.append(el('p', st?.message || 'État inconnu.', 'note'));
  if (st?.state !== 'active') {
    const lnk = el('a', 'Retrouver football11n.zip dans Drive ↗', 'driveLink');
    lnk.href = 'https://drive.google.com/drive/search?q=football11n.zip';
    lnk.target = '_blank'; lnk.rel = 'noreferrer';
    const inpLbl = el('label', 'Importer l’archive (.zip)');
    const inp = el('input'); inp.type = 'file'; inp.accept = '.zip';
    inpLbl.append(inp);
    const ver = el('button', 'Vérifier et comparer', 'sub wide'); ver.type = 'button';
    ver.disabled = st?.state === 'busy';
    ver.onclick = async () => {
      const file = inp.files[0];
      if (!file) { toast('Choisissez football11n.zip.'); return; }
      const data = new FormData(); data.append('file', file);
      try { modelState(await api('/api/model', data)); renderModelsView(); } catch (e) { warn(e); }
    };
    modCard.append(lnk, inpLbl, ver, el('p', 'L’empreinte SHA-256 et les métriques de validation sont contrôlées avant activation.', 'note'));
  }
  rightStack.append(liveCard, modCard);
  two.append(diag, rightStack);
  body.append(two);
}

/* ==================== DIALOGS ==================== */
function openDialog(which, title) {
  modal = which; $('title').textContent = title; $('error').textContent = '';
  for (const name of ['importPane', 'livePane', 'exportPane', 'calPane', 'shotsPane']) $(name).hidden = name !== which;
  $('settings').hidden = !['importPane', 'livePane'].includes(which);
  $('dialog').classList.toggle('large', ['calPane', 'shotsPane'].includes(which));
  $('dialog').showModal();
}
$('close').onclick = () => $('dialog').close();
$('open').onclick = () => { $('mode').value = 'tv'; openDialog('importPane', 'Nouvelle analyse'); };
$('camera').onclick = () => {
  if (live || sim) {
    stopLive(); sim = false;
    if (key) loadMatch(key).catch(warn);
    else location.reload();
  } else {
    $('mode').value = 'fixed'; openDialog('livePane', 'Quasi-direct');
  }
};
$('save').onclick = () => {
  $('exportPane').replaceChildren();
  const full = el('button', 'Créer la vidéo affichée · MP4', 'primary wide');
  full.id = 'customVideo'; full.type = 'button';
  const clip = el('button', 'Extrait de 10 s' + (chosen ? ' · piste ' + chosen : ''), 'sub wide');
  clip.id = 'clip'; clip.type = 'button';
  const statusP = el('p', 'Avec les options et filtres actuels. Le ralenti et la ligne de révision sont exclus.', 'note');
  statusP.id = 'filmStatus';
  $('exportPane').append(full, clip, statusP);
  async function renderClip(short) {
    full.disabled = clip.disabled = true;
    const base = endpoint('/film'), start = Math.max(0, Math.min(summary.duration_s - 10, v.currentTime - 5));
    const opts = { options: show, team: +team || null, player: +chosen || null, start: short ? start : 0, end: short ? Math.min(start + 10, summary.duration_s) : null };
    try {
      let task = await api(base, opts);
      while (['queued', 'running'].includes(task.state)) {
        statusP.textContent = task.message + ' · ' + fmt(task.progress * 100, 0, ' %');
        await new Promise(resolve => setTimeout(resolve, 1800));
        task = await api(base + '/' + task.ref);
      }
      if (task.state !== 'done') throw Error(task.message);
      const link = el('a', 'Télécharger · ' + task.message, 'link');
      link.id = 'filmLink'; link.href = base + '/' + task.ref + '/download'; link.download = 'Onze.mp4';
      statusP.replaceChildren(link);
      if (!$('dialog').open) toast('Vidéo prête. Ouvrez Exporter pour la télécharger.');
    } catch (error) { statusP.textContent = error.message; }
    finally { full.disabled = clip.disabled = false; }
  }
  full.onclick = () => renderClip(false);
  clip.onclick = () => renderClip(true);
  const files = {
    'annotated.mp4': 'Vidéo initiale · MP4', 'rapport.html': 'Rapport du staff · HTML',
    'contact_sheet.jpg': 'Planche de contrôle · JPG', 'tracks.csv': 'Suivi consolidé · CSV',
    'raw.csv': 'Détections brutes · CSV', 'positions.csv': 'Positions et vitesses · CSV',
    'summary.json': 'Synthèse tactique · JSON', 'stats.json': 'Statistiques détaillées · JSON',
    'tracker.json': 'Diagnostic du suivi · JSON'
  };
  if (Object.keys(roster.players).length) {
    files['roster.json'] = 'Effectif · JSON'; files['names.json'] = 'Noms par piste · JSON';
  }
  for (const [filename, labelText] of Object.entries(files)) {
    const link = el('a', labelText, 'link'), i = el('i');
    icon(i, 'download'); i.dataset.i = 'download'; link.append(i);
    link.href = endpoint('/download/' + filename); link.download = filename;
    $('exportPane').append(link);
  }
  $('exportPane').append(el('p', 'Les données brutes conservent les détections avant filtrage. Les mesures en mètres couvrent seulement les intervalles calibrés.', 'note'));
  openDialog('exportPane', 'Exporter le match');
};

$('go').onclick = async () => {
  const go = $('go'); go.disabled = true; go.textContent = 'Préparation…';
  $('error').textContent = '';
  try {
    const mode = $('mode').value;
    if (modal === 'livePane') {
      const source = $('liveSource').value;
      if (['file', 'simulation'].includes(source) && !summary) throw Error('Choisissez d’abord une vidéo analysée.');
      if (source === 'simulation') {
        sim = true; controls(); $('type').textContent = 'Simulation';
        $('liveBadge').textContent = 'Simulation · analyse précalculée';
        v.currentTime = 0; v.playbackRate = 1; await safePlay();
      } else await startLive(mode, source);
      switchView('studio');
    } else {
      let st;
      const file = $('file').files[0], fast = $('model').value === 'fast';
      if (file) {
        const data = new FormData(); data.append('file', file);
        st = await api('/api/import?mode=' + mode + '&fast=' + fast, data);
      } else {
        const url = $('link').value.trim();
        if (!url) throw Error('Sélectionnez une vidéo ou indiquez un lien.');
        st = await api('/api/youtube', { url, start: +$('start').value, duration: +$('length').value, mode, fast });
      }
      $('file').value = ''; $('link').value = '';
      await library(st.key);
      switchView('studio');
    }
    $('dialog').close();
  } catch (err) { warn(err); } finally { go.disabled = false; go.textContent = 'Démarrer'; }
};

function editPoints() {
  const c = pitch($('ref')), node = $('shot'), s = node.getContext('2d');
  s.drawImage(shotImage, 0, 0);
  for (const [x, y] of db.landmarks) {
    const idx = points.findIndex(p => p.x === x && p.y === y);
    const isSel = selectedPoint?.[0] === x && selectedPoint?.[1] === y;
    pin(c, mx(x), my(y), isSel ? 14 : 10, isSel ? '#fff' : '#34d399');
    if (idx >= 0) tag(c, mx(x), my(y), String(idx + 1), '#fff', 17);
  }
  points.forEach(({ u, v: vv }, i) => tag(s, u * node.width, vv * node.height, String(i + 1), '#34d399', node.width / 42));
  $('tip').textContent = points.length + ' repères · ' + (selectedPoint ? 'Placez le point sur la vidéo.' : 'Choisissez un repère sur le terrain.');
  $('validate').disabled = points.length < 5;
  $('auto').hidden = !!live || (!summary?.manual?.length && summary?.mode === 'fixed');
}
let shotImage;
$('calibrate').onclick = () => {
  if (!v.videoWidth) return;
  if (!live) v.pause();
  points = structuredClone(live ? live.points : summary.manual); selectedPoint = null;
  const node = $('shot'); node.width = v.videoWidth; node.height = v.videoHeight;
  shotImage = el('canvas'); shotImage.width = node.width; shotImage.height = node.height;
  shotImage.getContext('2d').drawImage(v, 0, 0);
  openDialog('calPane', 'Calibration manuelle'); editPoints();
};
$('ref').onclick = e => {
  const [x, y] = offset(e);
  const d = ([a, b]) => Math.hypot(mx(a) - x, my(b) - y);
  const nearest = [...db.landmarks].sort((a, b) => d(a) - d(b))[0];
  if (d(nearest) > 40 || points.some(p => p.x === nearest[0] && p.y === nearest[1])) return;
  selectedPoint = nearest; editPoints();
};
$('shot').onclick = e => {
  if (!selectedPoint) return;
  const [x, y] = offset(e);
  points.push({ x: selectedPoint[0], y: selectedPoint[1], u: x / $('shot').width, v: y / $('shot').height });
  selectedPoint = null; editPoints();
};
$('undo').onclick = () => { if (!selectedPoint) points.pop(); selectedPoint = null; editPoints(); };
async function calibrate(p) {
  $('validate').disabled = $('auto').disabled = true;
  $('error').textContent = ''; $('tip').textContent = 'Validation de la géométrie…';
  try {
    if (live) {
      await api('/api/geometry', { points: p, width: v.videoWidth, height: v.videoHeight });
      live.ws.send(JSON.stringify({ points: p })); live.points = structuredClone(p);
    } else {
      const at = v.currentTime;
      await api(endpoint('/calibrate'), p);
      await loadMatch(key, at);
    }
    $('dialog').close(); toast('Calibration mise à jour');
  } catch (err) { warn(err); } finally { $('validate').disabled = points.length < 5; $('auto').disabled = false; }
}
$('validate').onclick = () => calibrate(points);
$('auto').onclick = () => calibrate([]);

/* ==================== LIVE / WEBSOCKET ==================== */
function stopLive() {
  const session = live; live = null;
  if (!session) return;
  session.ws?.close(); session.network?.stop();
  v.srcObject?.getTracks().forEach(t => t.stop());
  v.srcObject = null; v.loop = false; v.onended = null;
  $('trackingMsg').hidden = true;
  $('stageTelemetry').hidden = true;
}
function capture(session, now, meta) {
  if (session.encoding || v.paused || session.ws.readyState !== WebSocket.OPEN ||
    now - session.last < session.period || session.ws.bufferedAmount > 300000 || !v.videoWidth) return;
  const stamp = session.network?.sourceTime ?? session.network?.arrival ?? meta.captureTime ?? now;
  if (!Number.isFinite(stamp) || now - stamp > 1800 || stamp <= session.lastStamp) return;
  session.lastStamp = stamp;
  session.pending = session.pending.filter(t => now - t < 5000);
  if (session.pending.length >= 2) return;
  session.last = now; session.encoding = true;
  const input = session.input, scale = Math.min(1, 1280 / v.videoWidth, 800 / v.videoHeight);
  const width = Math.round(v.videoWidth * scale), height = Math.round(v.videoHeight * scale);
  if (width !== input.width || height !== input.height) { input.width = width; input.height = height; }
  input.getContext('2d').drawImage(v, 0, 0, width, height);
  input.toBlob(data => {
    session.encoding = false;
    if (live !== session || !data || session.ws.readyState !== WebSocket.OPEN || performance.now() - stamp > 1200) return;
    const header = new ArrayBuffer(8);
    new DataView(header).setFloat64(0, stamp, true);
    session.ws.send(new Blob([header, data]));
    session.pending.push(stamp); pushTime(session.sent, performance.now());
  }, 'image/jpeg', 0.87);
}
async function startLive(mode, source) {
  const isCamera = source !== 'file';
  let stream, network;
  if (source === 'network') {
    network = await openMJPEG($('streamURL').value.trim());
    stream = network.media;
  } else if (source === 'screen') {
    try { stream = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: { ideal: 25, max: 30 } }, audio: false }); }
    catch { throw Error('Partage non autorisé. Choisissez la fenêtre de votre diffusion.'); }
  } else if (isCamera) {
    if (!navigator.mediaDevices) throw Error('Caméra indisponible sur ce navigateur.');
    try { stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false }); }
    catch { throw Error('Caméra indisponible ou accès refusé. Essayez la vidéo actuelle.'); }
  }
  clearTimeout(pending); generation++; v.pause(); finishVAR();
  const session = live = {
    mode, isCamera, network, lastStamp: -Infinity, start: performance.now(), input: el('canvas'), pending: [], history: [],
    points: !isCamera && mode === 'fixed' ? summary.manual : [], results: [], inferred: [], sent: [], period: 200, last: -Infinity
  };
  v.playbackRate = 1; v.onloadedmetadata = syncDuration;
  if (isCamera) { v.removeAttribute('src'); v.srcObject = stream; }
  else { v.currentTime = 0; v.loop = true; }
  if (stream) {
    const ended = () => {
      if (live !== session) return;
      session.error = 'Source interrompue. Quittez le quasi-direct pour la reconnecter.';
      session.ws?.close();
    };
    stream.getVideoTracks()[0].onended = ended;
    if (network) network.onError = ended;
  }
  $('type').textContent = 'Quasi-direct'; $('dimension').textContent = '';
  $('liveBadge').textContent = network ? 'Flux MJPEG · inférence locale' : source === 'screen' ? 'Fenêtre partagée · inférence locale' : isCamera ? 'Caméra · inférence locale' : 'Fichier enregistré · inférence en direct';
  $('trackingMsg').textContent = 'Chargement du moteur…'; $('trackingMsg').hidden = false;
  $('eventsBar').hidden = true; $('segments').replaceChildren();
  $('engine').textContent = db.light + ' · ' + (mode === 'fixed' ? 'Fixe' : 'TV');
  chosen = team = ''; tracks = new Set();
  roster = { home: roster?.home || 'Équipe A', away: roster?.away || 'Équipe B', color1: colors[1], color2: colors[2], players: {} };
  selectors(true); fpsTimes = []; controls(isCamera); showNotice('');
  const ws = session.ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/live');
  ws.onopen = () => ws.send(JSON.stringify({ mode, points: session.points }));
  ws.onclose = () => {
    if (live !== session) return;
    session.ready = false; v.pause(); session.frame = null;
    $('trackingMsg').hidden = false;
    $('trackingMsg').textContent = session.error || 'Moteur déconnecté. Quittez le quasi-direct pour recommencer.';
  };
  ws.onmessage = event => {
    if (live !== session) return;
    const r = JSON.parse(event.data);
    if (r.error) { session.error = r.error; warn(r.error); return; }
    if (r.ready) {
      session.ready = true;
      safePlay();
      $('trackingMsg').textContent = 'Première détection…';
      return;
    }
    const now = performance.now();
    session.pending = session.pending.filter(t => t > r.stamp);
    const delay = now - r.stamp;
    session.period = Math.min(1300, Math.max(75, 0.72 * session.period + 0.28 * 1.14 * (r.inferred ? r.inference_ms : 200)));
    if (delay > 5000) {
      $('trackingMsg').hidden = false; $('trackingMsg').textContent = 'Retard supérieur à 5 s · résultats périmés écartés'; return;
    }
    $('trackingMsg').hidden = true;
    if (session.generic !== r.generic) {
      session.generic = r.generic;
      if (r.generic) showNotice('Aperçu expérimental · détection généraliste. Peu de ballons et aucune distinction des rôles.');
    }
    Object.assign(session, { model: r.model, provider: r.provider, dropped: r.dropped, ms: r.inference_ms, frame: r });
    session.history.push(r); session.history = session.history.filter(f => r.t - f.t < 10.5).slice(-150);
    const count = tracks.size;
    for (const p of r.people) tracks.add(p.id);
    if (count !== tracks.size) selectors();
    pushTime(session.results, now); if (r.inferred) pushTime(session.inferred, now);
    draw(true);
    session.delay = performance.now() - r.stamp;
    document.dispatchEvent(new CustomEvent('onze:sample', {
      detail: {
        t: performance.now(), stamp: r.stamp, ms: r.inference_ms, delay: session.delay, people: r.people.length,
        paused: r.pause, calibrated: r.cal.valid, inferred: r.inferred, measuredBall: !!r.ball && !r.ball.predicted,
        ball: !!r.ball, bytes: session.ws.bufferedAmount, in_flight: session.pending.length,
        input: rate(fpsTimes), processed: rate(session.results), model: r.model, dropped: r.dropped,
        source: session.network?.count, skipped: session.network?.dropped
      }
    }));
    $('dimension').textContent = r.width + ' × ' + r.height;
  };
}
$('liveSource').onchange = () => { $('networkOptions').hidden = $('liveSource').value !== 'network'; };
v.onerror = () => { if (v.getAttribute('src')) showNotice('Vidéo indisponible dans ce navigateur. Vérifiez la source MP4 et le codec H.264.'); };

let modelPoll;
function modelState(state) {
  if (!state) return;
  lastModelState = state;
  clearTimeout(modelPoll);
  $('modelStatus').textContent = state.message;
  $('installPanel').hidden = state.state === 'active';
  $('verifyModel').disabled = state.state === 'busy';
  if (state.state === 'busy') modelPoll = setTimeout(() => api('/api/model').then(s => { modelState(s); if (activeView === 'models') renderModelsView(); }).catch(warn), 8000);
  if (state.state === 'active' && db) {
    db.light = 'football11n.onnx';
    $('model').options[1].textContent = 'Rapide · Football11n validé';
    if ($('pModel')) $('pModel').options[1].textContent = 'Rapide · Football11n validé';
  }
}
$('verifyModel').onclick = async () => {
  const file = $('bundle').files[0];
  if (!file) { toast('Choisissez football11n.zip.'); return; }
  const data = new FormData(); data.append('file', file);
  try { modelState(await api('/api/model', data)); } catch (e) { warn(e); }
};

library().catch(warn);
requestAnimationFrame(tick);
