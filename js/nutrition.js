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

export const MEALS = [
  { key: 'breakfast', label: 'Frühstück' },
  { key: 'lunch', label: 'Mittagessen' },
  { key: 'dinner', label: 'Abendessen' },
  { key: 'snacks', label: 'Snacks' },
];

export function emptyPer100() {
  return { kcal: 0, protein: 0, carbs: 0, fat: 0, satFat: 0, sugars: 0, fiber: 0, salt: 0 };
}

export function scaleNutrients(per100, grams) {
  const f = (Number(grams) || 0) / 100;
  const out = {};
  for (const n of NUTRIENTS) out[n.key] = (per100[n.key] || 0) * f;
  return out;
}

export function sumDay(day) {
  const total = emptyPer100();
  if (!day) return total;
  for (const meal of MEALS) {
    for (const e of (day[meal.key] || [])) {
      const s = scaleNutrients(e.per100, e.grams);
      for (const n of NUTRIENTS) total[n.key] += s[n.key];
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
  return { bmr: Math.round(bmr), tdee: Math.round(tdee), kcal, protein, carbs, fat };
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
