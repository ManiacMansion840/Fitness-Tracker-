export const NUTRIENTS = [
  { key: 'kcal', label: 'Kalorien', unit: 'kcal' },
  { key: 'protein', label: 'Protein', unit: 'g' },
  { key: 'carbs', label: 'Kohlenhydrate', unit: 'g' },
  { key: 'fat', label: 'Fett', unit: 'g' },
  { key: 'satFat', label: 'davon gesättigte Fettsäuren', unit: 'g' },
  { key: 'sugars', label: 'davon Zucker', unit: 'g' },
  { key: 'fiber', label: 'Ballaststoffe', unit: 'g' },
  { key: 'salt', label: 'Salz', unit: 'g' },
];

export const MICRONUTRIENTS = [
  { key: 'vitA', label: 'Vitamin A', unit: 'µg' },
  { key: 'vitC', label: 'Vitamin C', unit: 'mg' },
  { key: 'vitD', label: 'Vitamin D', unit: 'µg' },
  { key: 'vitE', label: 'Vitamin E', unit: 'mg' },
  { key: 'vitK', label: 'Vitamin K', unit: 'µg' },
  { key: 'vitB1', label: 'Vitamin B1', unit: 'mg' },
  { key: 'vitB6', label: 'Vitamin B6', unit: 'mg' },
  { key: 'vitB12', label: 'Vitamin B12', unit: 'µg' },
  { key: 'folate', label: 'Folsäure', unit: 'µg' },
  { key: 'calcium', label: 'Calcium', unit: 'mg' },
  { key: 'iron', label: 'Eisen', unit: 'mg' },
  { key: 'magnesium', label: 'Magnesium', unit: 'mg' },
  { key: 'potassium', label: 'Kalium', unit: 'mg' },
  { key: 'zinc', label: 'Zink', unit: 'mg' },
  { key: 'iodine', label: 'Jod', unit: 'µg' },
  { key: 'selenium', label: 'Selen', unit: 'µg' },
];

export const ALL_NUTRIENTS = [...NUTRIENTS, ...MICRONUTRIENTS];

// DGE-Referenzwerte fuer Erwachsene (m = maennlich, w = weiblich), Tagesbedarf
export const MICRO_TARGETS = {
  vitA: { m: 850, w: 700 },
  vitC: { m: 110, w: 100 },
  vitD: { m: 20, w: 20 },
  vitE: { m: 13, w: 11 },
  vitK: { m: 70, w: 60 },
  vitB1: { m: 1.2, w: 1.0 },
  vitB6: { m: 1.5, w: 1.4 },
  vitB12: { m: 4, w: 4 },
  folate: { m: 300, w: 300 },
  calcium: { m: 1000, w: 1000 },
  iron: { m: 10, w: 15 },
  magnesium: { m: 350, w: 300 },
  potassium: { m: 4000, w: 4000 },
  zinc: { m: 10, w: 7 },
  iodine: { m: 200, w: 180 },
  selenium: { m: 70, w: 60 },
};

export function defaultMicroTargets() {
  return Object.fromEntries(MICRONUTRIENTS.map((mn) => [mn.key, MICRO_TARGETS[mn.key].m]));
}

export const MEALS = [
  { key: 'breakfast', label: 'Frühstück' },
  { key: 'lunch', label: 'Mittagessen' },
  { key: 'dinner', label: 'Abendessen' },
  { key: 'snacks', label: 'Snacks' },
];

export function emptyPer100() {
  const out = {};
  for (const n of ALL_NUTRIENTS) out[n.key] = 0;
  return out;
}

export function scaleNutrients(per100, grams) {
  const f = (Number(grams) || 0) / 100;
  const out = {};
  for (const n of ALL_NUTRIENTS) out[n.key] = (per100[n.key] || 0) * f;
  return out;
}

export function sumDay(day) {
  const total = emptyPer100();
  if (!day) return total;
  for (const meal of MEALS) {
    for (const e of (day[meal.key] || [])) {
      const s = scaleNutrients(e.per100, e.grams);
      for (const n of ALL_NUTRIENTS) total[n.key] += s[n.key];
    }
  }
  return total;
}

export function computeTargets(p) {
  const bmr = 10 * p.weight + 6.25 * p.height - 5 * p.age + (p.sex === 'm' ? 5 : -161);
  const tdee = bmr * Number(p.activity || 1.55);
  const adj = { lose: -500, maintain: 0, gain: 300 }[p.goal] ?? 0;
  const kcal = Math.max(1200, Math.round(tdee + adj));
  const protein = Math.round((Number(p.proteinPerKg) || 2.0) * p.weight);
  const fat = Math.round((Number(p.fatPercent) || 0.30) * kcal / 9);
  const carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4));
  const sex = p.sex === 'w' ? 'w' : 'm';
  const micro = Object.fromEntries(MICRONUTRIENTS.map((mn) => [mn.key, MICRO_TARGETS[mn.key][sex]]));
  const waterMl = Math.max(500, Math.round(Number(p.waterMl) || 2500));
  return { bmr: Math.round(bmr), tdee: Math.round(tdee), kcal, protein, carbs, fat, micro, waterMl };
}

export function todayISO() {
  const d = new Date();
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 10);
}

export function shiftISO(iso, days) {
  const d = new Date(iso + 'T12:00:00');
  d.setDate(d.getDate() + days);
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 10);
}

export function formatDE(iso) {
  const [y, m, d] = String(iso).split('-');
  return `${d}.${m}.${y}`;
}

export function round1(v) {
  return Math.round((Number(v) || 0) * 10) / 10;
}

export function uid() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return 'id-' + Date.now() + '-' + Math.random().toString(36).slice(2);
}
