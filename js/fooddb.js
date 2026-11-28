const FOODS = [
  { keys: ['popcorn'], name: 'Popcorn', grams: 30, per100: { kcal: 387, protein: 13, carbs: 78, fat: 4.3, satFat: 0.8, sugars: 0, fiber: 14, salt: 0.01 } },
  { keys: ['sweetpotato'], name: 'Süßkartoffel', grams: 150, per100: { kcal: 86, protein: 1.6, carbs: 20, fat: 0.1, satFat: 0, sugars: 4.2, fiber: 2.9, salt: 0.02 } },
  { keys: ['squash'], name: 'Kürbis', grams: 150, per100: { kcal: 45, protein: 1, carbs: 11, fat: 0.1, satFat: 0, sugars: 2, fiber: 2, salt: 0 } },
  { keys: ['frenchfries', 'fries'], name: 'Pommes', grams: 150, per100: { kcal: 312, protein: 3.4, carbs: 41, fat: 15, satFat: 2, sugars: 0.3, fiber: 3.8, salt: 1 } },
  { keys: ['pizza'], name: 'Pizza', grams: 150, per100: { kcal: 266, protein: 11, carbs: 33, fat: 10, satFat: 4, sugars: 3.6, fiber: 2.3, salt: 1.6 } },
  { keys: ['cheeseburger', 'hamburger', 'burger'], name: 'Cheeseburger', grams: 160, per100: { kcal: 295, protein: 16, carbs: 26, fat: 12, satFat: 5, sugars: 5, fiber: 1.5, salt: 1.2 } },
  { keys: ['hotdog'], name: 'Hotdog', grams: 120, per100: { kcal: 260, protein: 10, carbs: 18, fat: 16, satFat: 4, sugars: 4, fiber: 1.2, salt: 1.8 } },
  { keys: ['taco'], name: 'Taco', grams: 120, per100: { kcal: 226, protein: 8.8, carbs: 20, fat: 13, satFat: 4, sugars: 2, fiber: 2.5, salt: 0.6 } },
  { keys: ['burrito'], name: 'Burrito', grams: 200, per100: { kcal: 206, protein: 9, carbs: 25, fat: 7, satFat: 2, sugars: 2, fiber: 4, salt: 0.8 } },
  { keys: ['guacamole'], name: 'Guacamole', grams: 80, per100: { kcal: 160, protein: 2, carbs: 8.5, fat: 15, satFat: 2, sugars: 2, fiber: 6, salt: 0.5 } },
  { keys: ['meatloaf'], name: 'Hackbraten', grams: 150, per100: { kcal: 240, protein: 18, carbs: 10, fat: 15, satFat: 5, sugars: 2, fiber: 1, salt: 0.8 } },
  { keys: ['potpie', 'stew'], name: 'Eintopf', grams: 300, per100: { kcal: 120, protein: 8, carbs: 10, fat: 5, satFat: 1.5, sugars: 2, fiber: 2, salt: 0.7 } },
  { keys: ['steak'], name: 'Steak', grams: 180, per100: { kcal: 250, protein: 26, carbs: 0, fat: 15, satFat: 5, sugars: 0, fiber: 0, salt: 0.15 } },
  { keys: ['rice'], name: 'Reis (gekocht)', grams: 200, per100: { kcal: 130, protein: 2.7, carbs: 28, fat: 0.3, satFat: 0, sugars: 0, fiber: 0.4, salt: 0 } },
  { keys: ['pasta', 'spaghetti', 'noodle', 'macaroni'], name: 'Nudeln (gekocht)', grams: 200, per100: { kcal: 131, protein: 5, carbs: 25, fat: 1.1, satFat: 0.3, sugars: 0.8, fiber: 1.8, salt: 0.01 } },
  { keys: ['potato'], name: 'Kartoffeln (gekocht)', grams: 200, per100: { kcal: 77, protein: 2, carbs: 17, fat: 0.1, satFat: 0, sugars: 0.8, fiber: 2.2, salt: 0.01 } },
  { keys: ['broccoli'], name: 'Brokkoli', grams: 150, per100: { kcal: 34, protein: 2.8, carbs: 7, fat: 0.4, satFat: 0.1, sugars: 2.6, fiber: 2.6, salt: 0.03 } },
  { keys: ['cauliflower'], name: 'Blumenkohl', grams: 150, per100: { kcal: 25, protein: 1.9, carbs: 5, fat: 0.3, satFat: 0, sugars: 2, fiber: 2, salt: 0.03 } },
  { keys: ['cabbage'], name: 'Kohl', grams: 150, per100: { kcal: 25, protein: 1.3, carbs: 6, fat: 0.1, satFat: 0, sugars: 2.5, fiber: 2.5, salt: 0.02 } },
  { keys: ['bellpepper', 'pepper'], name: 'Paprika', grams: 150, per100: { kcal: 26, protein: 1, carbs: 6, fat: 0.3, satFat: 0.1, sugars: 2.3, fiber: 4.2, salt: 0.01 } },
  { keys: ['zucchini', 'courgette'], name: 'Zucchini', grams: 150, per100: { kcal: 17, protein: 1.2, carbs: 3.1, fat: 0.3, satFat: 0, sugars: 1, fiber: 1, salt: 0.01 } },
  { keys: ['cucumber'], name: 'Gurke', grams: 150, per100: { kcal: 15, protein: 0.7, carbs: 3.6, fat: 0.1, satFat: 0, sugars: 1.7, fiber: 0.5, salt: 0 } },
  { keys: ['corn'], name: 'Mais', grams: 150, per100: { kcal: 86, protein: 3.2, carbs: 19, fat: 1.2, satFat: 0.2, sugars: 2.4, fiber: 2.7, salt: 0.01 } },
  { keys: ['mushroom'], name: 'Champignons', grams: 150, per100: { kcal: 22, protein: 3.1, carbs: 3.3, fat: 0.3, satFat: 0.1, sugars: 0, fiber: 1, salt: 0.01 } },
  { keys: ['artichoke'], name: 'Artischocke', grams: 150, per100: { kcal: 47, protein: 3.3, carbs: 11, fat: 0.2, satFat: 0, sugars: 0, fiber: 5.4, salt: 0.01 } },
  { keys: ['tomato'], name: 'Tomate', grams: 150, per100: { kcal: 18, protein: 0.9, carbs: 3.9, fat: 0.2, satFat: 0, sugars: 2.6, fiber: 2.5, salt: 0.01 } },
  { keys: ['grannysmith', 'apple'], name: 'Apfel', grams: 150, per100: { kcal: 52, protein: 0.3, carbs: 14, fat: 0.2, satFat: 0, sugars: 10, fiber: 2.4, salt: 0 } },
  { keys: ['banana'], name: 'Banane', grams: 120, per100: { kcal: 89, protein: 1.1, carbs: 23, fat: 0.3, satFat: 0, sugars: 12, fiber: 2.6, salt: 0 } },
  { keys: ['orange'], name: 'Orange', grams: 130, per100: { kcal: 47, protein: 0.9, carbs: 12, fat: 0.1, satFat: 0, sugars: 9, fiber: 2.4, salt: 0 } },
  { keys: ['strawberry'], name: 'Erdbeeren', grams: 150, per100: { kcal: 32, protein: 0.7, carbs: 8, fat: 0.3, satFat: 0, sugars: 5, fiber: 2, salt: 0 } },
  { keys: ['lemon'], name: 'Zitrone', grams: 60, per100: { kcal: 29, protein: 1.1, carbs: 9, fat: 0.3, satFat: 0, sugars: 2.5, fiber: 2.8, salt: 0 } },
  { keys: ['pineapple'], name: 'Ananas', grams: 150, per100: { kcal: 50, protein: 0.5, carbs: 13, fat: 0.1, satFat: 0, sugars: 10, fiber: 1.4, salt: 0 } },
  { keys: ['pomegranate'], name: 'Granatapfel', grams: 150, per100: { kcal: 83, protein: 1.7, carbs: 20, fat: 0.6, satFat: 0, sugars: 14, fiber: 4, salt: 0 } },
  { keys: ['pear'], name: 'Birne', grams: 150, per100: { kcal: 57, protein: 0.4, carbs: 15, fat: 0.1, satFat: 0, sugars: 10, fiber: 2.4, salt: 0 } },
  { keys: ['loaf', 'bread'], name: 'Brot', grams: 50, per100: { kcal: 265, protein: 9, carbs: 49, fat: 3.2, satFat: 1, sugars: 5, fiber: 2.7, salt: 1.2 } },
  { keys: ['bagel'], name: 'Bagel', grams: 90, per100: { kcal: 260, protein: 10, carbs: 50, fat: 1.5, satFat: 0.5, sugars: 6, fiber: 2, salt: 1.4 } },
  { keys: ['pretzel'], name: 'Brezel', grams: 80, per100: { kcal: 330, protein: 10, carbs: 65, fat: 1.5, satFat: 0.5, sugars: 2, fiber: 2, salt: 3.5 } },
  { keys: ['dough'], name: 'Teig', grams: 100, per100: { kcal: 280, protein: 10, carbs: 50, fat: 3, satFat: 1, sugars: 10, fiber: 2, salt: 0.8 } },
  { keys: ['icecream'], name: 'Eis', grams: 100, per100: { kcal: 207, protein: 3.5, carbs: 24, fat: 11, satFat: 6, sugars: 21, fiber: 0.7, salt: 0.1 } },
  { keys: ['trifle', 'pudding'], name: 'Dessert', grams: 120, per100: { kcal: 130, protein: 3, carbs: 20, fat: 4, satFat: 2, sugars: 12, fiber: 0.5, salt: 0.1 } },
  { keys: ['chocolatesauce', 'chocolatesyrup'], name: 'Schokosoße', grams: 30, per100: { kcal: 250, protein: 5, carbs: 28, fat: 12, satFat: 4, sugars: 24, fiber: 1, salt: 0.1 } },
  { keys: ['eggnog'], name: 'Eierlikör', grams: 50, per100: { kcal: 320, protein: 6, carbs: 25, fat: 18, satFat: 11, sugars: 25, fiber: 0, salt: 0.1 } },
  { keys: ['espresso', 'coffee'], name: 'Espresso', grams: 30, per100: { kcal: 2, protein: 0.3, carbs: 0, fat: 0, satFat: 0, sugars: 0, fiber: 0, salt: 0 } },
  { keys: ['redwine', 'wine'], name: 'Rotwein', grams: 150, per100: { kcal: 85, protein: 0.1, carbs: 2.6, fat: 0, satFat: 0, sugars: 0.6, fiber: 0, salt: 0 } },
];

function normalize(s) {
  return String(s || '').toLowerCase().replace(/[^a-z]/g, '');
}

export function matchFood(label) {
  const l = normalize(label);
  if (!l) return null;
  for (const entry of FOODS) {
    for (const key of entry.keys) {
      if (l.includes(key)) return entry;
    }
  }
  return null;
}
