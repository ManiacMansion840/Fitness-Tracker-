import { MICRONUTRIENTS } from './nutrition.js';

// Food-101-Klassen (Modell juan1211/pratos-convnext-tiny-food101) + ImageNet-Fallback (MobileNet).
// keys werden ohne Sonderzeichen/Zeilenumbrueche verglichen (siehe normalize()).
// per100 = Naehrwerte pro 100 g, grams = vorgeschlagene Portionsgroesse.

function F(name, grams, kcal, protein, carbs, fat, satFat, sugars, fiber, salt) {
  return { name, grams, per100: { kcal, protein, carbs, fat, satFat, sugars, fiber, salt } };
}

const FOOD101 = [
  F('Apfelkuchen', 120, 237, 2.1, 34, 11, 3.5, 17, 1.8, 0.3),          // apple_pie
  F('Spareribs', 250, 290, 24, 8, 21, 7, 6, 0, 0.8),                     // baby_back_ribs
  F('Baklava', 60, 430, 8, 42, 27, 10, 22, 3, 0.2),                     // baklava
  F('Rinder-Carpaccio', 100, 130, 22, 2, 4, 1, 1, 0, 0.4),               // beef_carpaccio
  F('Tatar', 120, 180, 20, 2, 10, 3, 1, 0, 0.5),                         // beef_tartare
  F('Rote-Bete-Salat', 150, 110, 2, 12, 5, 1.5, 9, 3, 0.4),               // beet_salad
  F('Beignets', 60, 400, 6, 45, 21, 8, 20, 2, 0.4),                      // beignets
  F('Bibimbap', 350, 150, 7, 20, 6, 2, 4, 2.5, 0.9),                     // bibimbap
  F('Brotpudding', 120, 250, 7, 35, 9, 4, 18, 1.5, 0.3),                 // bread_pudding
  F('Frühstücks-Burrito', 200, 220, 10, 24, 10, 3.5, 2, 2, 0.9),         // breakfast_burrito
  F('Bruschetta', 100, 180, 6, 24, 7, 2, 3, 2.5, 1.0),                   // bruschetta
  F('Caesar Salad', 200, 180, 8, 6, 15, 4, 3, 3, 0.7),                   // caesar_salad
  F('Cannoli', 80, 340, 6, 38, 19, 8, 22, 1, 0.3),                       // cannoli
  F('Caprese', 150, 160, 8, 4, 13, 7, 2, 2, 0.5),                        // caprese_salad
  F('Karottenkuchen', 100, 350, 4, 45, 17, 8, 30, 2.5, 0.4),             // carrot_cake
  F('Ceviche', 150, 90, 16, 4, 1.5, 0.5, 2, 0.5, 0.5),                   // ceviche
  F('Käsekuchen', 100, 321, 5.5, 33, 20, 12, 26, 0.8, 0.3),              // cheesecake
  F('Käseplatte', 80, 380, 25, 2, 30, 19, 1, 0, 1.5),                    // cheese_plate
  F('Hähnchen-Curry', 300, 130, 9, 10, 7, 2, 4, 2, 0.8),                 // chicken_curry
  F('Quesadilla', 180, 230, 14, 20, 11, 4, 1, 2, 0.9),                   // chicken_quesadilla
  F('Chicken Wings', 150, 290, 20, 6, 20, 6, 0, 0, 1.0),                // chicken_wings
  F('Schokokuchen', 100, 371, 5, 52, 16, 10, 38, 2, 0.5),                // chocolate_cake
  F('Schokomousse', 100, 250, 5, 18, 16, 10, 16, 2, 0.2),                // chocolate_mousse
  F('Churros', 60, 380, 5, 48, 19, 6, 18, 2, 0.3),                       // churros
  F('Muschelsuppe', 300, 80, 6, 6, 4, 1.5, 3, 1, 0.9),                   // clam_chowder
  F('Club Sandwich', 180, 250, 12, 22, 12, 3, 3, 2, 1.0),               // club_sandwich
  F('Krabbenküchlein', 120, 200, 14, 12, 12, 3, 1, 1, 0.8),              // crab_cakes
  F('Crème brûlée', 100, 300, 5, 22, 18, 11, 21, 0, 0.1),                // creme_brulee
  F('Croque Madame', 180, 260, 13, 24, 13, 6, 2, 1.5, 1.2),             // croque_madame
  F('Cupcakes', 80, 370, 4, 52, 17, 9, 38, 1.5, 0.4),                    // cup_cakes
  F('Gefüllte Eier', 100, 220, 13, 3, 16, 4, 1, 0.5, 0.9),               // deviled_eggs
  F('Donuts', 70, 420, 5, 50, 22, 8, 26, 1.5, 0.6),                     // donuts
  F('Teigtaschen', 200, 180, 8, 22, 7, 2, 2, 2, 0.9),                    // dumplings
  F('Edamame', 150, 120, 11, 10, 5, 0.5, 1, 5, 0.01),                   // edamame
  F('Eggs Benedict', 180, 220, 10, 10, 14, 6, 2, 1, 0.9),               // eggs_benedict
  F('Schnecken', 100, 100, 16, 2, 3, 1, 0, 0, 0.5),                     // escargots
  F('Falafel', 150, 330, 13, 32, 18, 3, 2, 5, 1.0),                     // falafel
  F('Filet Mignon', 180, 200, 26, 0, 9, 3, 0, 0, 0.3),                   // filet_mignon
  F('Fisch mit Pommes', 300, 230, 12, 25, 10, 3, 1, 2, 0.8),            // fish_and_chips
  F('Foie Gras', 60, 460, 12, 4, 45, 15, 0, 0, 0.6),                    // foie_gras
  F('Pommes', 150, 312, 3.4, 41, 15, 2, 0.3, 3.8, 1.0),                 // french_fries
  F('Franz. Zwiebelsuppe', 300, 70, 3, 8, 3, 1, 4, 2, 0.8),              // french_onion_soup
  F('Armer Ritter', 120, 230, 7, 30, 9, 3, 10, 1.5, 0.5),                // french_toast
  F('Frittierte Tintenfischringe', 150, 220, 14, 18, 12, 3, 1, 1, 0.8), // fried_calamari
  F('Gebratener Reis', 250, 170, 6, 26, 5, 1.5, 2, 1.5, 0.8),           // fried_rice
  F('Frozen Joghurt', 120, 120, 3, 22, 2, 1, 20, 0.5, 0.1),              // frozen_yogurt
  F('Knoblauchbrot', 80, 300, 8, 45, 10, 4, 2, 2, 1.2),                  // garlic_bread
  F('Gnocchi', 250, 160, 4, 26, 3, 1, 1, 1.5, 0.5),                      // gnocchi
  F('Griechischer Salat', 200, 150, 3, 6, 13, 4, 4, 3, 1.0),             // greek_salad
  F('Gegrilltes Käsesandwich', 120, 280, 12, 30, 12, 5, 2, 1.5, 1.2),    // grilled_cheese_sandwich
  F('Gegrillter Lachs', 180, 200, 22, 0, 12, 5, 0, 0, 0.3),              // grilled_salmon
  F('Guacamole', 80, 160, 2, 8.5, 15, 2, 2, 6, 0.5),                     // guacamole
  F('Gyoza', 200, 170, 8, 20, 7, 2, 2, 2, 0.9),                          // gyoza
  F('Burger', 160, 280, 15, 26, 12, 5, 5, 1.5, 1.0),                    // hamburger / cheeseburger
  F('Hot-and-Sour-Suppe', 300, 50, 4, 5, 2, 0.5, 2, 1, 1.5),             // hot_and_sour_soup
  F('Hotdog', 120, 260, 10, 18, 16, 4, 4, 1.2, 1.8),                    // hot_dog
  F('Huevos Rancheros', 250, 180, 10, 14, 9, 3, 4, 2, 0.8),               // huevos_rancheros
  F('Hummus', 100, 166, 8, 14, 10, 1.5, 0, 6, 0.8),                      // hummus
  F('Eis', 100, 207, 3.5, 24, 11, 6, 21, 0.7, 0.1),                      // ice_cream
  F('Lasagne', 300, 135, 8, 12, 6, 2, 3, 1.5, 0.6),                     // lasagna
  F('Hummer-Suppe', 300, 100, 8, 5, 5, 2, 2, 0.5, 0.8),                  // lobster_bisque
  F('Hummer-Brötchen', 180, 220, 16, 22, 8, 3, 1, 1.5, 0.9),             // lobster_roll_sandwich
  F('Mac and Cheese', 250, 190, 8, 24, 7, 3, 1, 1, 0.7),                 // macaroni_and_cheese
  F('Macarons', 50, 400, 6, 55, 16, 10, 40, 2, 0.1),                     // macarons
  F('Miso-Suppe', 300, 40, 3, 5, 1, 0, 1, 1, 2.5),                      // miso_soup
  F('Miesmuscheln', 250, 140, 20, 8, 4, 1, 2, 2, 0.8),                  // mussels
  F('Nachos', 150, 300, 8, 30, 16, 5, 2, 4, 1.2),                       // nachos
  F('Omelett', 150, 160, 11, 2, 11, 3, 1, 1, 0.8),                      // omelette
  F('Zwiebelringe', 100, 350, 3, 40, 18, 3, 6, 3, 1.0),                  // onion_rings
  F('Austern', 150, 80, 9, 5, 2, 0.5, 1, 0, 0.5),                       // oysters
  F('Pad Thai', 300, 160, 6, 22, 6, 2, 4, 2, 0.9),                       // pad_thai
  F('Paella', 300, 160, 10, 20, 6, 2, 2, 2, 0.8),                        // paella
  F('Pfannkuchen', 200, 227, 6, 28, 10, 3, 8, 1.2, 0.7),                 // pancakes
  F('Panna Cotta', 120, 200, 3, 14, 13, 8, 13, 0, 0.1),                  // panna_cotta
  F('Peking-Ente', 250, 330, 20, 8, 26, 9, 5, 1, 1.0),                  // peking_duck
  F('Pho', 400, 60, 5, 8, 1.5, 0.5, 2, 1, 1.2),                         // pho
  F('Pizza', 150, 266, 11, 33, 10, 4, 3.6, 2.3, 1.6),                   // pizza
  F('Schweinekotelett', 180, 230, 26, 0, 14, 5, 0, 0, 0.3),             // pork_chop
  F('Poutine', 250, 260, 6, 28, 14, 5, 2, 2, 1.2),                       // poutine
  F('Prime Rib', 200, 280, 22, 0, 22, 8, 0, 0, 0.3),                     // prime_rib
  F('Pulled-Pork-Sandwich', 200, 260, 18, 26, 12, 4, 8, 1.5, 1.0),       // pulled_pork_sandwich
  F('Ramen', 400, 90, 4, 12, 3, 1, 1, 1, 1.2),                           // ramen
  F('Ravioli', 250, 180, 8, 24, 6, 2, 1, 1.5, 0.7),                      // ravioli
  F('Red-Velvet-Kuchen', 100, 350, 4, 48, 16, 9, 34, 1.5, 0.4),          // red_velvet_cake
  F('Risotto', 300, 150, 3, 24, 4, 1.5, 1, 1, 0.5),                      // risotto
  F('Samosa', 120, 260, 5, 28, 14, 4, 2, 3, 0.8),                       // samosa
  F('Sashimi', 150, 130, 22, 2, 4, 1, 1, 0, 0.5),                        // sashimi
  F('Jakobsmuscheln', 150, 110, 20, 4, 2, 0.5, 0, 0, 0.3),               // scallops
  F('Algensalat', 100, 60, 2, 8, 1.5, 0.3, 3, 6, 1.0),                   // seaweed_salad
  F('Garnelen mit Grütze', 300, 160, 12, 18, 6, 2, 2, 1.5, 0.8),          // shrimp_and_grits
  F('Spaghetti Bolognese', 350, 130, 7, 15, 5, 1.5, 3, 2, 0.5),          // spaghetti_bolognese
  F('Spaghetti Carbonara', 350, 190, 8, 22, 8, 3, 1, 1.5, 0.5),          // spaghetti_carbonara
  F('Frühlingsrollen', 150, 180, 5, 22, 8, 2, 4, 2.5, 0.9),              // spring_rolls
  F('Steak', 180, 250, 26, 0, 15, 5, 0, 0, 0.15),                       // steak
  F('Erdbeerkuchen', 120, 250, 3, 38, 9, 5, 22, 2, 0.3),                 // strawberry_shortcake
  F('Sushi', 200, 120, 6, 18, 3, 0.5, 2, 1, 0.8),                        // sushi
  F('Tacos', 150, 226, 8.8, 20, 13, 4, 2, 2.5, 0.6),                     // tacos
  F('Takoyaki', 150, 170, 7, 22, 6, 2, 3, 2, 0.9),                       // takoyaki
  F('Tiramisu', 120, 380, 6, 38, 22, 13, 28, 1, 0.2),                    // tiramisu
  F('Thunfisch-Tatar', 120, 150, 20, 3, 7, 2, 1, 0, 0.5),                // tuna_tartare
  F('Waffeln', 120, 291, 8, 40, 12, 3, 10, 2, 0.7),                     // waffles
];

const LABELS = {
  0: 'applepie', 1: 'babybackribs', 2: 'baklava', 3: 'beefcarpaccio', 4: 'beeftartare',
  5: 'beetsalad', 6: 'beignets', 7: 'bibimbap', 8: 'breadpudding', 9: 'breakfastburrito',
  10: 'bruschetta', 11: 'caesarsalad', 12: 'cannoli', 13: 'capresesalad', 14: 'carrotcake',
  15: 'ceviche', 16: 'cheesecake', 17: 'cheeseplate', 18: 'chickencurry', 19: 'chickenquesadilla',
  20: 'chickenwings', 21: 'chocolatecake', 22: 'chocolatemousse', 23: 'churros', 24: 'clamchowder',
  25: 'clubsandwich', 26: 'crabcakes', 27: 'cremebrulee', 28: 'croquemadame', 29: 'cupcakes',
  30: 'deviledeggs', 31: 'donuts', 32: 'dumplings', 33: 'edamame', 34: 'eggsbenedict',
  35: 'escargots', 36: 'falafel', 37: 'filetmignon', 38: 'fishandchips', 39: 'foiegras',
  40: 'frenchfries', 41: 'frenchonionsoup', 42: 'frenchtoast', 43: 'friedcalamari', 44: 'friedrice',
  45: 'frozenyogurt', 46: 'garlicbread', 47: 'gnocchi', 48: 'greeksalad', 49: 'grilledcheesesandwich',
  50: 'grilledsalmon', 51: 'guacamole', 52: 'gyoza', 53: 'hamburger', 54: 'hotandsoursoup',
  55: 'hotdog', 56: 'huevosrancheros', 57: 'hummus', 58: 'icecream', 59: 'lasagna',
  60: 'lobsterbisque', 61: 'lobsterrollsandwich', 62: 'macaroniandcheese', 63: 'macarons', 64: 'misosoup',
  65: 'mussels', 66: 'nachos', 67: 'omelette', 68: 'onionrings', 69: 'oysters',
  70: 'padthai', 71: 'paella', 72: 'pancakes', 73: 'pannacotta', 74: 'pekingduck',
  75: 'pho', 76: 'pizza', 77: 'porkchop', 78: 'poutine', 79: 'primerib',
  80: 'pulledporksandwich', 81: 'ramen', 82: 'ravioli', 83: 'redvelvetcake', 84: 'risotto',
  85: 'samosa', 86: 'sashimi', 87: 'scallops', 88: 'seaweedsalad', 89: 'shrimpandgrits',
  90: 'spaghettibolognese', 91: 'spaghetticarbonara', 92: 'springrolls', 93: 'steak', 94: 'strawberryshortcake',
  95: 'sushi', 96: 'tacos', 97: 'takoyaki', 98: 'tiramisu', 99: 'tunatartare', 100: 'waffles',
};

const FOODS = FOOD101.map((f, i) => ({ keys: [LABELS[i]], ...f }));

// ImageNet-/MobileNet-Fallback (Erkennung einzelner Zutaten/Lebensmittel)
const FALLBACK = [
  { keys: ['popcorn'], name: 'Popcorn', grams: 30, per100: { kcal: 387, protein: 13, carbs: 78, fat: 4.3, satFat: 0.8, sugars: 0, fiber: 14, salt: 0.01 } },
  { keys: ['sweetpotato'], name: 'Süßkartoffel', grams: 150, per100: { kcal: 86, protein: 1.6, carbs: 20, fat: 0.1, satFat: 0, sugars: 4.2, fiber: 2.9, salt: 0.02 } },
  { keys: ['squash'], name: 'Kürbis', grams: 150, per100: { kcal: 45, protein: 1, carbs: 11, fat: 0.1, satFat: 0, sugars: 2, fiber: 2, salt: 0 } },
  { keys: ['fries'], name: 'Pommes', grams: 150, per100: { kcal: 312, protein: 3.4, carbs: 41, fat: 15, satFat: 2, sugars: 0.3, fiber: 3.8, salt: 1 } },
  { keys: ['cheeseburger', 'burger'], name: 'Burger', grams: 160, per100: { kcal: 280, protein: 15, carbs: 26, fat: 12, satFat: 5, sugars: 5, fiber: 1.5, salt: 1 } },
  { keys: ['taco'], name: 'Tacos', grams: 150, per100: { kcal: 226, protein: 8.8, carbs: 20, fat: 13, satFat: 4, sugars: 2, fiber: 2.5, salt: 0.6 } },
  { keys: ['burrito'], name: 'Burrito', grams: 200, per100: { kcal: 206, protein: 9, carbs: 25, fat: 7, satFat: 2, sugars: 2, fiber: 4, salt: 0.8 } },
  { keys: ['meatloaf'], name: 'Hackbraten', grams: 150, per100: { kcal: 240, protein: 18, carbs: 10, fat: 15, satFat: 5, sugars: 2, fiber: 1, salt: 0.8 } },
  { keys: ['potpie', 'stew'], name: 'Eintopf', grams: 300, per100: { kcal: 120, protein: 8, carbs: 10, fat: 5, satFat: 1.5, sugars: 2, fiber: 2, salt: 0.7 } },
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
  { keys: ['trifle', 'pudding'], name: 'Dessert', grams: 120, per100: { kcal: 130, protein: 3, carbs: 20, fat: 4, satFat: 2, sugars: 12, fiber: 0.5, salt: 0.1 } },
  { keys: ['chocolatesauce', 'chocolatesyrup'], name: 'Schokosoße', grams: 30, per100: { kcal: 250, protein: 5, carbs: 28, fat: 12, satFat: 4, sugars: 24, fiber: 1, salt: 0.1 } },
  { keys: ['eggnog'], name: 'Eierlikör', grams: 50, per100: { kcal: 320, protein: 6, carbs: 25, fat: 18, satFat: 11, sugars: 25, fiber: 0, salt: 0.1 } },
  { keys: ['espresso', 'coffee'], name: 'Espresso', grams: 30, per100: { kcal: 2, protein: 0.3, carbs: 0, fat: 0, satFat: 0, sugars: 0, fiber: 0, salt: 0 } },
  { keys: ['redwine', 'wine'], name: 'Rotwein', grams: 150, per100: { kcal: 85, protein: 0.1, carbs: 2.6, fat: 0, satFat: 0, sugars: 0.6, fiber: 0, salt: 0 } },
];

// Mikronaehrstoffe (pro 100 g, ca. USDA/DGE) fuer haeufige Gerichte; Rest = 0.
const MICROS = {
  grannysmith: { vitA: 3, vitC: 5, vitE: 0.2, vitK: 2, folate: 3, potassium: 107, magnesium: 5, calcium: 6, iron: 0.1, zinc: 0.05 },
  banana: { vitC: 9, vitB6: 0.4, vitA: 3, folate: 20, potassium: 358, magnesium: 27, zinc: 0.15 },
  orange: { vitC: 53, folate: 40, vitA: 11, potassium: 181, calcium: 40, magnesium: 10 },
  strawberry: { vitC: 59, folate: 24, potassium: 153, calcium: 16, magnesium: 13 },
  lemon: { vitC: 45, folate: 11, potassium: 138, calcium: 11 },
  pineapple: { vitC: 48, folate: 18, potassium: 113, magnesium: 12, vitB1: 0.08 },
  pomegranate: { vitC: 10, folate: 38, vitK: 16, potassium: 236 },
  pear: { vitC: 4, folate: 3, potassium: 116 },
  broccoli: { vitC: 89, vitK: 102, vitA: 31, folate: 63, vitB6: 0.2, potassium: 316, calcium: 47, iron: 0.7, magnesium: 21 },
  cauliflower: { vitC: 48, vitK: 16, folate: 57, vitB6: 0.2, potassium: 142, magnesium: 15 },
  cabbage: { vitC: 36, vitK: 76, folate: 43, potassium: 170, calcium: 40 },
  bellpepper: { vitC: 128, vitA: 157, vitE: 0.4, vitB6: 0.3, folate: 10, potassium: 175 },
  zucchini: { vitC: 18, folate: 24, vitB6: 0.1, potassium: 261, magnesium: 17 },
  cucumber: { vitC: 3, vitK: 16, potassium: 147, magnesium: 12 },
  corn: { vitC: 7, vitB1: 0.2, folate: 46, vitA: 9, potassium: 287, magnesium: 37 },
  mushroom: { potassium: 318, selenium: 9, vitB6: 0.1, zinc: 0.5 },
  artichoke: { folate: 68, vitC: 12, potassium: 370, magnesium: 60, iron: 1.3 },
  tomato: { vitC: 14, vitA: 42, vitK: 8, folate: 15, potassium: 237, magnesium: 11 },
  potato: { vitC: 20, vitB6: 0.3, folate: 11, potassium: 421, magnesium: 23, iron: 0.8 },
  sweetpotato: { vitA: 709, vitC: 22, vitB6: 0.2, potassium: 337, magnesium: 25, folate: 11 },
  squash: { vitA: 400, vitC: 11, folate: 21, potassium: 250, magnesium: 12 },
  rice: { folate: 3, selenium: 15, zinc: 0.5, potassium: 35, magnesium: 12 },
  pasta: { folate: 18, iron: 1.3, selenium: 30, zinc: 0.8 },
  loaf: { iron: 2, selenium: 30, vitB1: 0.1, folate: 20, calcium: 50, potassium: 100 },
  edamame: { folate: 303, vitC: 6, vitK: 26, vitA: 15, iron: 3.5, calcium: 63, magnesium: 65, potassium: 482, zinc: 1.1 },
  sashimi: { vitB12: 4, selenium: 36, iodine: 20, vitD: 10, potassium: 300, magnesium: 30, zinc: 0.4 },
  sushi: { vitB12: 2, selenium: 30, iodine: 15, potassium: 200 },
  grilledsalmon: { vitD: 11, vitB12: 3.2, vitB6: 0.6, selenium: 36, iodine: 20, potassium: 490, magnesium: 29 },
  steak: { iron: 2.6, zinc: 5, vitB12: 2.5, vitB6: 0.4, selenium: 30, potassium: 300, magnesium: 20 },
  primerib: { iron: 2.6, zinc: 5, vitB12: 2.5, selenium: 30, potassium: 300 },
  filetmignon: { iron: 2, zinc: 4, vitB12: 2.5, selenium: 28, potassium: 320 },
  porkchop: { iron: 0.9, zinc: 2.5, vitB12: 0.7, vitB6: 0.5, selenium: 30, potassium: 350 },
  chickenwings: { vitB6: 0.5, selenium: 20, zinc: 1, potassium: 200 },
  chickencurry: { vitB6: 0.3, selenium: 15, potassium: 250 },
  chickenquesadilla: { calcium: 150, vitA: 100, potassium: 220 },
  eggsbenedict: { vitD: 1.1, vitA: 160, vitB12: 1.1, selenium: 30, calcium: 56, iron: 1.8, zinc: 1.1, potassium: 138, folate: 50 },
  deviledeggs: { vitD: 1.1, vitA: 160, vitB12: 1.1, selenium: 30, calcium: 56, iron: 1.8, zinc: 1.1, folate: 50 },
  cheeseplate: { calcium: 720, vitA: 300, vitB12: 2, zinc: 3, potassium: 100 },
  cheesecake: { calcium: 60, vitA: 80, vitB12: 0.5, zinc: 0.5 },
  hummus: { folate: 25, iron: 2.7, zinc: 1.5, calcium: 60, magnesium: 70, potassium: 230 },
  guacamole: { vitC: 10, vitK: 21, vitE: 2, folate: 81, vitB6: 0.3, potassium: 485, magnesium: 27 },
  lasagna: { calcium: 120, vitA: 60, iron: 1.2, zinc: 1.5, potassium: 250 },
  omelette: { vitD: 1, vitA: 150, vitB12: 1, selenium: 30, calcium: 55, iron: 1.7, zinc: 1, potassium: 140 },
  falafel: { folate: 90, iron: 3, calcium: 80, magnesium: 80, potassium: 300 },
};

const MICRO_ZERO = Object.fromEntries(MICRONUTRIENTS.map((mn) => [mn.key, 0]));

function applyMicros(entry) {
  entry.per100 = { ...entry.per100, ...MICRO_ZERO, ...(MICROS[entry.keys[0]] || {}) };
  return entry;
}

const ALL = [...FOODS, ...FALLBACK].map(applyMicros);

function normalize(s) {
  return String(s || '').toLowerCase().replace(/[^a-z]/g, '');
}

export function matchFood(label) {
  const l = normalize(label);
  if (!l) return null;
  for (const entry of ALL) {
    for (const key of entry.keys) {
      if (l.includes(key)) return entry;
    }
  }
  return null;
}
