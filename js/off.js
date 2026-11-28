const FIELDS = 'code,product_name,generic_name,brands,quantity,image_front_small_url,nutriments';
const BASE = 'https://world.openfoodfacts.org/api/v2';

function num(v) {
  return typeof v === 'number' && isFinite(v) ? v : 0;
}

export function mapProduct(p) {
  const n = p.nutriments || {};
  let kcal = num(n['energy-kcal_100g']);
  if (kcal === 0 && num(n['energy-kj_100g']) > 0) kcal = n['energy-kj_100g'] / 4.184;
  if (kcal === 0 && num(n.energy_100g) > 0) kcal = n.energy_100g / 4.184;
  return {
    barcode: String(p.code || ''),
    name: p.product_name || p.generic_name || 'Unbenanntes Produkt',
    brand: p.brands || '',
    quantity: p.quantity || '',
    image: p.image_front_small_url || '',
    per100: {
      kcal,
      protein: num(n.proteins_100g),
      carbs: num(n.carbohydrates_100g),
      fat: num(n.fat_100g),
      satFat: num(n['saturated-fat_100g']),
      sugars: num(n.sugars_100g),
      fiber: num(n.fiber_100g),
      salt: num(n.salt_100g),
    },
  };
}

export async function fetchByBarcode(code) {
  const r = await fetch(`${BASE}/product/${encodeURIComponent(code)}.json?fields=${FIELDS}`);
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const j = await r.json();
  if (j.status !== 1 || !j.product) return null;
  return mapProduct(j.product);
}

export async function searchProducts(query) {
  const url = `${BASE}/search?search_terms=${encodeURIComponent(query)}&fields=${FIELDS}&page_size=24&json=1`;
  const r = await fetch(url);
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const j = await r.json();
  return (j.products || []).map(mapProduct).filter((p) => p.name && p.name !== 'Unbenanntes Produkt');
}
