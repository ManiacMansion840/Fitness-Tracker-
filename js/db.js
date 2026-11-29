import { MEALS, uid } from './nutrition.js';

const KEY = 'foodscantracker.v1';

const mem = {};
const storage = typeof localStorage !== 'undefined'
  ? localStorage
  : {
      getItem: (k) => (k in mem ? mem[k] : null),
      setItem: (k, v) => { mem[k] = String(v); },
      removeItem: (k) => { delete mem[k]; },
    };

function normalize(s) {
  return {
    profile: s && s.profile ? s.profile : null,
    diary: (s && s.diary) || {},
    weight: (s && s.weight) || {},
    water: (s && s.water) || {},
  };
}

function load() {
  try {
    const raw = storage.getItem(KEY);
    if (raw) return normalize(JSON.parse(raw));
  } catch (e) { /* korrupte Daten ignorieren */ }
  return { profile: null, diary: {}, weight: {}, water: {} };
}

let state = load();

export function getState() { return state; }

export function save() {
  storage.setItem(KEY, JSON.stringify(state));
}

export function getDay(iso) {
  if (!state.diary[iso]) state.diary[iso] = {};
  for (const m of MEALS) {
    if (!Array.isArray(state.diary[iso][m.key])) state.diary[iso][m.key] = [];
  }
  return state.diary[iso];
}

export function addEntry(iso, meal, entry) {
  entry.id = entry.id || uid();
  getDay(iso)[meal].push(entry);
  save();
  return entry;
}

export function removeEntry(iso, meal, id) {
  const d = getDay(iso);
  d[meal] = d[meal].filter((e) => e.id !== id);
  save();
}

export function updateEntryGrams(iso, meal, id, grams) {
  const e = getDay(iso)[meal].find((x) => x.id === id);
  if (e) {
    e.grams = Math.max(0, Number(grams) || 0);
    save();
  }
}

export function setProfile(p) {
  state.profile = p;
  save();
}

export function addWeight(iso, kg) {
  state.weight[iso] = Number(kg);
  save();
}

export function addWater(iso, ml) {
  state.water[iso] = (state.water[iso] || 0) + Math.max(0, Number(ml) || 0);
  save();
}

export function exportJSON() {
  return JSON.stringify(state, null, 2);
}

export function importJSON(text) {
  state = normalize(JSON.parse(text));
  save();
}

export function clearAll() {
  state = { profile: null, diary: {}, weight: {}, water: {} };
  save();
}
