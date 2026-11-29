import { NUTRIENTS, MICRONUTRIENTS, MEALS, scaleNutrients, sumDay, computeTargets, todayISO, shiftISO, formatDE, round1, uid, defaultMicroTargets } from './nutrition.js';
import * as db from './db.js';
import { fetchByBarcode, searchProducts } from './off.js';
import { startScanner, stopScanner } from './scanner.js';
import { analyzeDish, preloadClassifier, resetClassifier } from './vision.js';
import { aggregateDishResults } from './dish.js';

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const DEFAULT_TARGETS = { bmr: 0, tdee: 0, kcal: 2000, protein: 130, carbs: 230, fat: 75, micro: defaultMicroTargets(), waterMl: 2500 };

let viewDate = todayISO();
let pendingProduct = null;
const charts = {};

function targets() {
  const p = db.getState().profile;
  return p ? computeTargets(p) : DEFAULT_TARGETS;
}

/* ---------------- Tabs ---------------- */
$$('.nav-btn').forEach((b) => b.addEventListener('click', () => switchTab(b.dataset.tab)));

function switchTab(name) {
  $$('.nav-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === name));
  $$('.tab').forEach((t) => t.classList.toggle('active', t.id === 'tab-' + name));
  if (name === 'diary') renderDiary();
  if (name === 'history') renderHistory();
  if (name === 'profile') renderProfile();
  if (name === 'scan') preloadClassifier();
}

/* ---------------- Tagebuch ---------------- */
function renderDiary() {
  $('#dateInput').value = viewDate;
  $('#dateLabel').textContent = formatDE(viewDate);
  $('#profileHint').classList.toggle('hidden', !!db.getState().profile);

  const t = targets();
  const total = sumDay(db.getState().diary[viewDate]);
  renderSummary(total, t);
  renderWater(t);

  const day = db.getState().diary[viewDate] || {};
  $('#meals').innerHTML = MEALS.map((m) => {
    const entries = day[m.key] || [];
    const rows = entries.map((e) => {
      const s = scaleNutrients(e.per100, e.grams);
      return `<div class="entry" data-meal="${m.key}" data-id="${e.id}">
        <div class="e-info">
          <strong>${esc(e.name)}</strong><span class="brand">${esc(e.brand || '')}</span>
          <span class="e-nutri">${round1(s.kcal)} kcal · Protein ${round1(s.protein)} g · KH ${round1(s.carbs)} g · Fett ${round1(s.fat)} g</span>
        </div>
        <input class="grams" type="number" min="0" step="1" value="${e.grams}" title="Menge in Gramm"> <span class="status">g</span>
        <button class="del" title="Löschen">🗑</button>
      </div>`;
    }).join('');
    return `<section class="meal"><h3>${m.label}</h3>${rows || '<p class="empty">Noch keine Einträge – füge etwas hinzu.</p>'}</section>`;
  }).join('');

  $$('#meals .entry').forEach((row) => {
    row.querySelector('.del').addEventListener('click', () => {
      db.removeEntry(viewDate, row.dataset.meal, row.dataset.id);
      renderDiary();
    });
    row.querySelector('.grams').addEventListener('change', (e) => {
      db.updateEntryGrams(viewDate, row.dataset.meal, row.dataset.id, parseFloat(e.target.value));
      renderDiary();
    });
  });
}

function barRow(label, value, target, unit, color) {
  const pct = target > 0 ? Math.min(100, (value / target) * 100) : 0;
  return `<div class="bar-row"><span>${label}</span>
    <div class="bar"><div class="fill" style="width:${pct}%;background:${color}"></div></div>
    <span>${round1(value)} / ${target} ${unit}</span></div>`;
}

function renderSummary(total, t) {
  const remain = t.kcal - total.kcal;
  const pct = t.kcal > 0 ? Math.min(100, (total.kcal / t.kcal) * 100) : 0;
  $('#summary').innerHTML = `
    <div class="card kcal-card ${remain < 0 ? 'over' : 'ok'}">
      <div class="kcal-big">${round1(total.kcal)} <span>/ ${t.kcal} kcal</span></div>
      <div class="bar big"><div class="fill" style="width:${pct}%"></div></div>
      <div class="remain">${remain >= 0 ? `${round1(remain)} kcal verbleibend` : `⚠ ${round1(-remain)} kcal über dem Ziel`}</div>
    </div>
    <div class="card">
      ${barRow('Protein', total.protein, t.protein, 'g', '#60a5fa')}
      ${barRow('Kohlenhydrate', total.carbs, t.carbs, 'g', '#facc15')}
      ${barRow('Fett', total.fat, t.fat, 'g', '#fb923c')}
    </div>
    <div class="card">
      ${NUTRIENTS.slice(4).map((n) => `<div class="mini"><span>${n.label}</span><b>${round1(total[n.key])} ${n.unit}</b></div>`).join('')}
    </div>
    <div class="card micro-card">
      <h3>Vitamine &amp; Mineralien</h3>
      ${MICRONUTRIENTS.map((mn) => {
        const v = total[mn.key] || 0;
        const tgt = (t.micro || {})[mn.key] || 0;
        const pct = tgt > 0 ? Math.round((v / tgt) * 100) : 0;
        return `<div class="mini"><span>${mn.label}</span><b>${round1(v)} ${mn.unit} · ${pct} %</b></div>`;
      }).join('')}
    </div>`;
}

$('#dateInput').addEventListener('change', (e) => {
  viewDate = e.target.value || todayISO();
  renderDiary();
});
$('#prevDay').addEventListener('click', () => { viewDate = shiftISO(viewDate, -1); renderDiary(); });
$('#nextDay').addEventListener('click', () => { viewDate = shiftISO(viewDate, 1); renderDiary(); });
$('#todayBtn').addEventListener('click', () => { viewDate = todayISO(); renderDiary(); });
$('#addFoodBtn').addEventListener('click', () => openFoodModal('search'));

function renderWater(t) {
  const ml = Math.round(db.getState().water[viewDate] || 0);
  const tgt = t.waterMl || 2500;
  const pct = Math.min(100, (ml / tgt) * 100);
  $('#waterSection').innerHTML = `
    <div class="card water-card">
      <h3>💧 Flüssigkeit heute</h3>
      <div class="kcal-big" style="font-size:1.5rem">${ml} <span>/ ${tgt} ml</span></div>
      <div class="bar big"><div class="fill" style="width:${pct}%;background:#38bdf8"></div></div>
      <div class="remain">${ml >= tgt ? '✔ Tagesziel erreicht!' : `${tgt - ml} ml fehlen noch`}</div>
      <div class="actions">
        <button class="water-btn" data-ml="250">+ 250 ml</button>
        <button class="water-btn" data-ml="500">+ 500 ml</button>
        <button class="water-btn" data-ml="1000">+ 1000 ml</button>
        <input type="number" id="waterCustom" min="0" step="10" placeholder="ml" style="width:90px">
        <button id="waterAddCustom">+ hinzufügen</button>
      </div>
    </div>`;
  $$('#waterSection .water-btn').forEach((b) => b.addEventListener('click', () => {
    db.addWater(viewDate, parseInt(b.dataset.ml, 10));
    renderDiary();
  }));
  $('#waterAddCustom').addEventListener('click', () => {
    const v = parseFloat($('#waterCustom').value);
    if (v > 0) {
      db.addWater(viewDate, v);
      renderDiary();
    }
  });
}

/* ---------------- Verlauf ---------------- */
function renderHistory() {
  const range = parseInt($('#rangeSel').value, 10) || 14;
  const t = targets();
  const labels = [];
  const kcalData = [];
  const protData = [];
  let sumK = 0, sumP = 0, days = 0, inTarget = 0, entries = 0, wSum = 0, wDays = 0;

  for (let i = range - 1; i >= 0; i--) {
    const iso = shiftISO(todayISO(), -i);
    const s = sumDay(db.getState().diary[iso]);
    labels.push(formatDE(iso).slice(0, 5));
    kcalData.push(round1(s.kcal));
    protData.push(round1(s.protein));
    if (s.kcal > 0) {
      days++;
      sumK += s.kcal;
      sumP += s.protein;
      if (t.kcal && s.kcal >= t.kcal * 0.9 && s.kcal <= t.kcal * 1.1) inTarget++;
    }
    for (const m of MEALS) entries += (db.getState().diary[iso]?.[m.key] || []).length;
    const w = db.getState().water[iso] || 0;
    if (w > 0) { wSum += w; wDays++; }
  }

  lineChart('chartKcal', labels, kcalData, t.kcal, 'Kalorien', '#4ade80');
  lineChart('chartProtein', labels, protData, t.protein, 'Protein (g)', '#60a5fa');
  macroDoughnut();
  weightChart();

  $('#stats').innerHTML = `
    <div class="card"><div class="tp"><div class="v">${days ? round1(sumK / days) : 0}</div><div class="l">Ø Kalorien / Tag</div></div></div>
    <div class="card"><div class="tp"><div class="v">${days ? round1(sumP / days) : 0} g</div><div class="l">Ø Protein / Tag</div></div></div>
    <div class="card"><div class="tp"><div class="v">${inTarget} / ${days}</div><div class="l">Tage im Kalorienziel (±10 %)</div></div></div>
    <div class="card"><div class="tp"><div class="v">${entries}</div><div class="l">Lebensmitteleinträge gesamt</div></div></div>
    <div class="card"><div class="tp"><div class="v">${wDays ? Math.round(wSum / wDays) : 0} ml</div><div class="l">Ø Flüssigkeit / Tag (${wDays} Tage)</div></div></div>`;
}

function destroyChart(id) {
  if (charts[id]) { charts[id].destroy(); delete charts[id]; }
}

function lineChart(id, labels, data, target, label, color) {
  if (!window.Chart) return;
  destroyChart(id);
  const datasets = [{
    label, data, borderColor: color, backgroundColor: color + '33',
    tension: 0.3, fill: true, pointRadius: 3,
  }];
  if (target > 0) {
    datasets.push({ label: 'Ziel', data: labels.map(() => target), borderColor: '#f87171', borderDash: [6, 6], pointRadius: 0, fill: false });
  }
  charts[id] = new Chart($('#' + id), {
    type: 'line',
    data: { labels, datasets },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true } },
    },
  });
}

function macroDoughnut() {
  if (!window.Chart) return;
  destroyChart('chartMacros');
  const s = sumDay(db.getState().diary[todayISO()]);
  charts['chartMacros'] = new Chart($('#chartMacros'), {
    type: 'doughnut',
    data: {
      labels: ['Protein', 'Kohlenhydrate', 'Fett'],
      datasets: [{
        data: [round1(s.protein * 4), round1(s.carbs * 4), round1(s.fat * 9)],
        backgroundColor: ['#60a5fa', '#facc15', '#fb923c'],
      }],
    },
    options: { responsive: true, plugins: { legend: { position: 'bottom' } } },
  });
}

function weightChart() {
  if (!window.Chart) return;
  destroyChart('chartWeight');
  const w = Object.entries(db.getState().weight).sort(([a], [b]) => (a < b ? -1 : 1)).slice(-90);
  charts['chartWeight'] = new Chart($('#chartWeight'), {
    type: 'line',
    data: {
      labels: w.map(([d]) => formatDE(d).slice(0, 5)),
      datasets: [{
        label: 'Gewicht (kg)', data: w.map(([, kg]) => kg),
        borderColor: '#c084fc', backgroundColor: '#c084fc22', tension: 0.3, fill: true, pointRadius: 3,
      }],
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: false } },
    },
  });
}

$('#rangeSel').addEventListener('change', renderHistory);

$('#weightForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const d = $('#weightDate').value || todayISO();
  const kg = parseFloat($('#weightKg').value);
  if (!kg) return;
  db.addWeight(d, kg);
  $('#weightKg').value = '';
  renderHistory();
});

/* ---------------- Profil & Ziele ---------------- */
function readProfileForm() {
  const f = $('#profileForm');
  return {
    sex: f.elements.sex.value,
    age: parseInt(f.elements.age.value, 10) || 30,
    height: parseFloat(f.elements.height.value) || 175,
    weight: parseFloat(f.elements.weight.value) || 75,
    activity: parseFloat(f.elements.activity.value) || 1.55,
    goal: f.elements.goal.value,
    proteinPerKg: parseFloat(f.elements.proteinPerKg.value) || 2.0,
    fatPercent: parseFloat(f.elements.fatPercent.value) || 0.30,
    waterMl: Math.round(parseFloat(f.elements.waterMl.value) || 2500),
  };
}

function updateTargetPreview() {
  let t;
  try {
    t = computeTargets(readProfileForm());
  } catch (e) {
    return;
  }
  $('#targetPreview').innerHTML = `
    <div class="tp"><div class="v">${t.bmr}</div><div class="l">Grundumsatz (kcal)</div></div>
    <div class="tp"><div class="v">${t.tdee}</div><div class="l">Gesamtumsatz TDEE (kcal)</div></div>
    <div class="tp"><div class="v">${t.kcal}</div><div class="l">Kalorienziel / Tag</div></div>
    <div class="tp"><div class="v">${t.protein} g</div><div class="l">Protein / Tag</div></div>
    <div class="tp"><div class="v">${t.carbs} g</div><div class="l">Kohlenhydrate / Tag</div></div>
    <div class="tp"><div class="v">${t.fat} g</div><div class="l">Fett / Tag</div></div>`;
  const list = $('#microTargetList');
  if (list) {
    list.innerHTML = MICRONUTRIENTS.map((mn) => `<div class="mini"><span>${mn.label}</span><b>${t.micro[mn.key]} ${mn.unit}</b></div>`).join('');
  }
}

function renderProfile() {
  const p = db.getState().profile;
  const f = $('#profileForm');
  if (p) {
    f.elements.sex.value = p.sex;
    f.elements.age.value = p.age;
    f.elements.height.value = p.height;
    f.elements.weight.value = p.weight;
    f.elements.activity.value = String(p.activity);
    f.elements.goal.value = p.goal;
    f.elements.proteinPerKg.value = p.proteinPerKg;
    f.elements.fatPercent.value = String(p.fatPercent);
    f.elements.waterMl.value = p.waterMl || 2500;
  }
  updateTargetPreview();
}

$('#profileForm').addEventListener('input', updateTargetPreview);
$('#profileForm').addEventListener('submit', (e) => {
  e.preventDefault();
  db.setProfile(readProfileForm());
  const s = $('#profileSaved');
  s.classList.remove('hidden');
  setTimeout(() => s.classList.add('hidden'), 2500);
  renderDiary();
  renderHistory();
});

$('#exportBtn').addEventListener('click', () => {
  const blob = new Blob([db.exportJSON()], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'foodtracker-export.json';
  a.click();
  URL.revokeObjectURL(a.href);
});

$('#importBtn').addEventListener('click', () => $('#importFile').click());
$('#importFile').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    db.importJSON(await file.text());
    location.reload();
  } catch (err) {
    alert('Import fehlgeschlagen: ' + err.message);
  }
});

$('#clearBtn').addEventListener('click', () => {
  if (confirm('Wirklich ALLE Daten (Tagebuch, Gewicht, Profil) löschen?')) {
    db.clearAll();
    location.reload();
  }
});

/* ---------------- Lebensmittel-Modal ---------------- */
function openFoodModal(tab = 'search') {
  $('#foodModal').classList.remove('hidden');
  switchFoodTab(tab);
  $('#foodStatus').textContent = '';
}

function closeFoodModal() {
  $('#foodModal').classList.add('hidden');
  pendingProduct = null;
}

$('#closeFoodModal').addEventListener('click', closeFoodModal);
$('#foodModal').addEventListener('click', (e) => { if (e.target === e.currentTarget) closeFoodModal(); });

function switchFoodTab(name) {
  $$('#foodModal .mini-tabs button').forEach((b) => b.classList.toggle('active', b.dataset.foodtab === name));
  $$('#foodModal .foodtab').forEach((p) => p.classList.toggle('hidden', p.id !== 'foodtab-' + name));
  if (name === 'search') setTimeout(() => $('#mSearch').focus(), 50);
}

$$('#foodModal .mini-tabs button').forEach((b) => b.addEventListener('click', () => switchFoodTab(b.dataset.foodtab)));

function setFoodStatus(msg) {
  $('#foodStatus').textContent = msg;
}

async function lookupBarcode(code) {
  code = String(code || '').trim();
  if (!code) return;
  setFoodStatus('Lade Produktdaten von Open Food Facts…');
  try {
    const p = await fetchByBarcode(code);
    if (p) {
      setFoodStatus('');
      showProductPanel(p);
    } else {
      setFoodStatus(`Kein Produkt mit Barcode ${code} gefunden. Du kannst es manuell erfassen (Tab „Manuell“).`);
    }
  } catch (err) {
    setFoodStatus('Fehler beim Laden: ' + err.message + ' – prüfe deine Internetverbindung.');
  }
}

$('#mBarcodeGo').addEventListener('click', () => lookupBarcode($('#mBarcode').value));
$('#mBarcode').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); lookupBarcode($('#mBarcode').value); } });

$('#mSearchGo').addEventListener('click', async () => {
  const q = $('#mSearch').value.trim();
  if (q.length < 2) return;
  $('#searchResults').innerHTML = '<p class="status">Suche…</p>';
  try {
    const products = await searchProducts(q);
    if (!products.length) {
      $('#searchResults').innerHTML = '<p class="status">Nichts gefunden. Versuche es mit einem anderen Begriff oder erfasse das Produkt manuell.</p>';
      return;
    }
    $('#searchResults').innerHTML = '';
    for (const p of products) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sr-item';
      btn.innerHTML = `${p.image ? `<img src="${esc(p.image)}" alt="" loading="lazy">` : '<img alt="">'}
        <span><span class="sr-name">${esc(p.name)}</span><br>
        <span class="sr-sub">${esc(p.brand || '')} · ${round1(p.per100.kcal)} kcal/100g · P ${round1(p.per100.protein)}g</span></span>`;
      btn.addEventListener('click', () => showProductPanel(p));
      $('#searchResults').appendChild(btn);
    }
  } catch (err) {
    $('#searchResults').innerHTML = '<p class="status">Fehler: ' + esc(err.message) + '</p>';
  }
});
$('#mSearch').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); $('#mSearchGo').click(); } });

function showProductPanel(p) {
  pendingProduct = p;
  $('#ppName').textContent = p.name;
  $('#ppBrand').textContent = [p.brand, p.quantity].filter(Boolean).join(' · ');
  $('#ppPer100').textContent = `pro 100 g: ${round1(p.per100.kcal)} kcal · Protein ${round1(p.per100.protein)} g · KH ${round1(p.per100.carbs)} g · Fett ${round1(p.per100.fat)} g`;
  const img = $('#ppImage');
  if (p.image) { img.src = p.image; img.classList.remove('hidden'); } else { img.classList.add('hidden'); }
  const grams = parseInt(String(p.quantity).replace(/[^0-9]/g, ''), 10);
  $('#ppGrams').value = p.defaultGrams || (grams >= 10 ? grams : 100);
  $('#productPanel').classList.remove('hidden');
  $('#productPanel').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

$('#ppAdd').addEventListener('click', () => {
  if (!pendingProduct) return;
  const grams = Math.max(1, parseFloat($('#ppGrams').value) || 100);
  const meal = $('#ppMeal').value;
  db.addEntry(viewDate, meal, {
    id: uid(),
    name: pendingProduct.name,
    brand: pendingProduct.brand,
    barcode: pendingProduct.barcode,
    grams,
    per100: { ...pendingProduct.per100 },
  });
  closeFoodModal();
  switchTab('diary');
});

$('#manualForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target.elements;
  const num = (name) => Math.max(0, parseFloat(f[name].value) || 0);
  db.addEntry(viewDate, f.mMeal.value, {
    id: uid(),
    name: f.mName.value.trim(),
    brand: (f.mBrand.value || '').trim(),
    barcode: '',
    grams: Math.max(1, num('mGrams') || 100),
    per100: {
      kcal: num('mKcal'),
      protein: num('mProtein'),
      carbs: num('mCarbs'),
      fat: num('mFat'),
      satFat: num('mSatFat'),
      sugars: num('mSugars'),
      fiber: num('mFiber'),
      salt: num('mSalt'),
      ...Object.fromEntries(MICRONUTRIENTS.map((mn) => [mn.key, num('m_' + mn.key)])),
    },
  });
  closeFoodModal();
  switchTab('diary');
});

/* ---------------- Scanner ---------------- */
let scanning = false;

function setScanning(on) {
  scanning = on;
  $('#startScanBtn').classList.toggle('hidden', on);
  $('#stopScanBtn').classList.toggle('hidden', !on);
  $('#scanVideo').classList.toggle('hidden', !on);
}

$('#startScanBtn').addEventListener('click', async () => {
  $('#scanStatus').textContent = 'Kamera wird gestartet…';
  try {
    await startScanner($('#scanVideo'), onScanned);
    setScanning(true);
    $('#scanStatus').textContent = 'Kamera läuft – Barcode vor die Kamera halten.';
  } catch (err) {
    setScanning(false);
    $('#scanStatus').textContent = 'Kamera nicht verfügbar: ' + err.message + ' – Barcode bitte manuell eingeben.';
  }
});

$('#stopScanBtn').addEventListener('click', () => {
  stopScanner();
  setScanning(false);
  $('#scanStatus').textContent = 'Scan gestoppt.';
});

async function onScanned(code) {
  stopScanner();
  setScanning(false);
  $('#scanStatus').textContent = `Barcode erkannt: ${code} – Produkt wird geladen…`;
  openFoodModal('barcode');
  $('#mBarcode').value = code;
  await lookupBarcode(code);
}

$('#barcodeLookupBtn').addEventListener('click', async () => {
  const code = $('#barcodeInput').value.trim();
  if (!code) return;
  $('#scanStatus').textContent = 'Produkt wird geladen…';
  openFoodModal('barcode');
  $('#mBarcode').value = code;
  await lookupBarcode(code);
});
$('#barcodeInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); $('#barcodeLookupBtn').click(); } });

/* ---------------- Teller fotografieren ---------------- */
let lastDishItems = [];

function mealByHour() {
  const h = new Date().getHours();
  if (h >= 5 && h < 11) return 'breakfast';
  if (h < 15) return 'lunch';
  if (h < 21) return 'dinner';
  return 'snacks';
}

let lastDishFile = null;

async function handleDishImage(file) {
  if (!file) return;
  lastDishFile = file;
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
  const img = $('#dishPreview');
  img.src = dataUrl;
  img.classList.remove('hidden');
  // robust warten, bis das Bild dekodiert ist (decode() + onload + Timeout)
  await new Promise((resolve) => {
    let done = false;
    const fin = () => { if (!done) { done = true; resolve(); } };
    if (img.complete && img.naturalWidth > 0) return fin();
    img.onload = fin;
    img.onerror = fin;
    if (img.decode) img.decode().then(fin, fin);
    setTimeout(fin, 4000);
  });
  let srcEl = img;
  if (!img.naturalWidth || !img.naturalHeight) {
    // Fallback: direkt aus der Datei dekodieren (createImageBitmap), umgeht das <img>
    try {
      const bmp = await createImageBitmap(file);
      const c = document.createElement('canvas');
      c.width = bmp.width;
      c.height = bmp.height;
      c.getContext('2d').drawImage(bmp, 0, 0);
      srcEl = c;
      img.src = c.toDataURL('image/jpeg', 0.85);
    } catch (e) {
      $('#dishStatus').textContent = 'Bild konnte nicht geladen werden (0×0) – bitte Foto erneut aufnehmen/wählen.';
      return;
    }
  }
  const status = $('#dishStatus');
  const results = $('#dishResults');
  results.innerHTML = '';
  $('#dishAddAll').classList.add('hidden');
  status.textContent = 'KI-Modell lädt und analysiert das Bild (Vollbild + 3×3 Ausschnitte)…';
  try {
    const raw = await analyzeDish(
      srcEl,
      (done, total) => { status.textContent = `Analysiere Bild… ${done}/${total}`; },
      (s) => { if (s) status.textContent = s; }
    );
    const items = aggregateDishResults(raw);
    lastDishItems = items;
    if (!items.length) {
      status.textContent = 'Kein Gericht erkannt. Foto näher, gerader und bei gutem Licht aufnehmen – oder Barcode/Suche/manuelle Eingabe nutzen.';
      return;
    }
    status.textContent = `${items.length} Gericht(e) erkannt – antippen zum Anpassen der Menge, oder alles auf einmal hinzufügen:`;
    for (const item of items) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sr-item';
      btn.innerHTML = `<span><span class="sr-name">${esc(item.name)}</span> <span class="sr-sub">${Math.round(item.score * 100)} % sicher</span><br>
        <span class="sr-sub">${round1(item.per100.kcal)} kcal/100 g · Protein ${round1(item.per100.protein)} g/100 g · Vorschlag: ${item.grams} g</span></span>`;
      btn.addEventListener('click', () => {
        openFoodModal('search');
        showProductPanel({
          name: item.name,
          brand: '🤖 Foto-Erkennung',
          barcode: '',
          quantity: '',
          image: dataUrl,
          per100: { ...item.per100 },
          defaultGrams: item.grams,
        });
      });
      results.appendChild(btn);
    }
    const addAll = $('#dishAddAll');
    addAll.textContent = `✅ Alle ${items.length} erkannten Gerichte hinzufügen`;
    addAll.classList.remove('hidden');
  } catch (err) {
    status.innerHTML = `Foto-Erkennung nicht verfügbar.<br>
      <small>Fehler: ${esc(err.message)}</small><br>
      <small>Beim ersten Laden werden ca. 34 MB Modelldaten geladen – bitte Internetverbindung prüfen. Danach ist das Modell auch offline verfügbar (Service Worker). Alternativ: Barcode-Scan, Suche oder manuelle Eingabe.</small>`;
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.className = 'primary';
    retry.style.marginTop = '0.5rem';
    retry.textContent = '🔄 Erneut versuchen';
    retry.addEventListener('click', () => {
      resetClassifier();
      if (lastDishFile) handleDishImage(lastDishFile);
    });
    results.appendChild(retry);
  }
}

$('#dishAddAll').addEventListener('click', () => {
  if (!lastDishItems.length) return;
  const meal = $('#dishMeal').value || mealByHour();
  for (const item of lastDishItems) {
    db.addEntry(viewDate, meal, {
      id: uid(),
      name: item.name,
      brand: '🤖 Foto-Erkennung',
      barcode: '',
      grams: item.grams,
      per100: { ...item.per100 },
    });
  }
  const n = lastDishItems.length;
  $('#dishResults').innerHTML = '';
  $('#dishAddAll').classList.add('hidden');
  $('#dishStatus').textContent = `✔ ${n} Gericht(e) zur Mahlzeit hinzugefügt.`;
  lastDishItems = [];
  switchTab('diary');
});

$('#dishCamera').addEventListener('change', (e) => { handleDishImage(e.target.files[0]); e.target.value = ''; });
$('#dishFile').addEventListener('change', (e) => { handleDishImage(e.target.files[0]); e.target.value = ''; });

/* ---------------- Init ---------------- */
try {
  $('#weightDate').value = todayISO();
  const microWrap = $('#microInputs');
  if (microWrap) {
    microWrap.innerHTML = MICRONUTRIENTS.map((mn) => `<label>${mn.label} (${mn.unit})<input name="m_${mn.key}" type="number" step="any" min="0" value="0"></label>`).join('');
  }
  const dishMeal = $('#dishMeal');
  if (dishMeal) dishMeal.value = mealByHour();
  if ('serviceWorker' in navigator && location.protocol.startsWith('https')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  renderDiary();
  renderProfile();
} catch (e) {
  console.error('Init-Fehler:', e);
  const f = $('#fatalError');
  if (f) {
    f.classList.remove('hidden');
    f.textContent = 'Fehler beim Start: ' + (e && e.message ? e.message : e) + ' – bitte „App-Cache zurücksetzen" drücken oder hart neu laden.';
  }
}

$('#resetAppBtn').addEventListener('click', async () => {
  if (!confirm('Service Worker und Browser-Cache dieser App zurücksetzen und neu laden? Deine gespeicherten Ernährungsdaten bleiben erhalten.')) return;
  try {
    if ('serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((r) => r.unregister()));
    }
    if (window.caches) {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
    }
  } catch (e) {
    console.warn('Cache-Reset fehlgeschlagen:', e);
  }
  location.reload();
});
