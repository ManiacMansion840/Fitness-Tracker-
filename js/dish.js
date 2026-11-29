import { matchFood } from './fooddb.js';

export function suggestGrams(defaultGrams, sources) {
  const mult = Math.min(1.5, 0.6 + 0.1 * sources);
  return Math.max(10, Math.round((defaultGrams * mult) / 5) * 5);
}

// results: [{ weight: number, preds: [{ label, score }] }]
// fuehrt Vollbild- und Zellen-Ergebnisse zusammen, mappt auf Naehrwerte.
export function aggregateDishResults(results) {
  const map = new Map();
  for (const r of results) {
    for (const p of r.preds) {
      const cur = map.get(p.label) || { label: p.label, score: 0, sources: 0 };
      cur.score = Math.max(cur.score, p.score * r.weight);
      cur.sources += 1;
      map.set(p.label, cur);
    }
  }
  return [...map.values()]
    .map((x) => ({ ...x, food: matchFood(x.label) }))
    .filter((x) => x.food)
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map((x) => ({
      name: x.food.name,
      rawLabel: x.label,
      score: x.score,
      sources: x.sources,
      per100: x.food.per100,
      grams: suggestGrams(x.food.grams, x.sources),
    }));
}
