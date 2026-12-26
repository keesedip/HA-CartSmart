import assert from "node:assert/strict";
import {
  DEFAULT_CATEGORIES,
  guessCategory,
  normalizeKey,
  parseQuantity,
} from "../custom_components/cartsmart/frontend/card.js";

// 1. Verify there are no duplicate keywords within any default category
for (const cat of DEFAULT_CATEGORIES) {
  const seen = new Set();
  for (const kw of cat.keywords) {
    assert.ok(!seen.has(kw), `Duplicate keyword "${kw}" in category "${cat.id}"`);
    seen.add(kw);
  }
}

// 2. Category classification cases (including all original v1 cases + expanded German groceries)
const classificationCases = {
  // Original v1 cases
  "kichererbsen": "Konserven/Vorräte",
  "orangensaft": "Getränke",
  "apfelmus": "Konserven/Vorräte",
  "milch": "Kühltheke",
  "kokosmilch": "Konserven/Vorräte",
  "reis": "Nudeln & Soßen",
  "milchreis": "Nudeln & Soßen",
  "eis": "Eis",
  "eistee": "Getränke",
  "eisbergsalat": "Obst/Gemüse",
  "fleischsalat": "Aufschnitt",
  "katzenfutter": "Tierbedarf",
  "waschpulver": "Haushalt",
  "gelbe säcke": "Haushalt",
  "tk pizza": "TK-Waren",
  "tomaten": "Obst/Gemüse",
  "tomatensoße": "Nudeln & Soßen",
  "hackfleisch": "Fleischtheke",
  "sahne 2x": "Kühltheke",
  "nudeln 2x": "Nudeln & Soßen",
  "xyz": "Sonstiges",

  // Mixed case & quantities via normalizeKey + direct guessCategory
  "Milch": "Kühltheke",
  "2 l Milch": "Kühltheke",
  "500g Hackfleisch": "Fleischtheke",
  "3 Äpfel": "Obst/Gemüse",
  "1/2 Vollkornbrot": "Brot/Backwaren",
  "2 Becher Schmand": "Kühltheke",
  "TK-Erbsen": "TK-Waren",
  "Tiefkühlbeeren": "TK-Waren",

  // Expanded German groceries & tricky compounds
  "Lachs": "Fleischtheke",
  "Garnelen": "Fleischtheke",
  "Thunfisch": "Konserven/Vorräte",
  "Fischstäbchen": "TK-Waren",
  "Eierlikör": "Getränke",
  "Erdnussbutter": "Konserven/Vorräte",
  "Kräuterbutter": "Kühltheke",
  "Hafermilch": "Kühltheke",
  "Crème fraîche": "Kühltheke",
  "Hummus": "Aufschnitt",
  "Putenaufschnitt": "Aufschnitt",
  "Kartoffelchips": "Süßigkeiten",
  "Schokobrötchen": "Brot/Backwaren",
  "Apfelschorle": "Getränke",
  "Prosecco": "Getränke",
  "Küchenpapier": "Haushalt",
  "Backpapier": "Haushalt",
  "Toilettenpapier": "Haushalt",
  "Geschenkpapier": "Schreibwaren",
  "Spülmaschinentabs": "Haushalt",
  "WC-Reiniger": "Haushalt",
  "Handseife": "Drogerie",
  "Labello": "Drogerie",
  "Ibuprofen": "Drogerie",
  "Limetten": "Obst/Gemüse",
  "Süßkartoffeln": "Obst/Gemüse",
  "Rote Bete": "Obst/Gemüse",
  "Rosmarin": "Obst/Gemüse",
  "Kaffeekapseln": "Konserven/Vorräte",
  "Balsamico": "Konserven/Vorräte",
  "Sojasauce": "Konserven/Vorräte",
  "Kroketten": "TK-Waren",
  "Sorbet": "Eis",
  "Lego": "Spielwaren",
  "Kugelschreiber": "Schreibwaren",
  "Katzenstreu": "Tierbedarf",
};

let failed = 0;
for (const [item, expected] of Object.entries(classificationCases)) {
  const got = guessCategory(normalizeKey(item));
  if (got !== expected) {
    console.error(`FAIL guess("${item}"): got "${got}", expected "${expected}"`);
    failed++;
  }
}
assert.equal(failed, 0, `${failed} classification cases failed`);

// 3. parseQuantity & normalizeKey edge cases
const quantityCases = [
  ["2 l Milch", { qty: "2 l", name: "Milch", key: "milch" }],
  ["2l Milch", { qty: "2l", name: "Milch", key: "milch" }],
  ["500g Hackfleisch", { qty: "500g", name: "Hackfleisch", key: "hackfleisch" }],
  ["1,5 kg Kartoffeln", { qty: "1,5 kg", name: "Kartoffeln", key: "kartoffeln" }],
  ["1/2 Brot", { qty: "1/2", name: "Brot", key: "brot" }],
  ["2 Becher Sahne", { qty: "2 Becher", name: "Sahne", key: "sahne" }],
  ["3x Äpfel", { qty: "3x", name: "Äpfel", key: "äpfel" }],
  ["Sahne 2x", { qty: "2x", name: "Sahne", key: "sahne" }],
  ["Milch 2 l", { qty: "2 l", name: "Milch", key: "milch" }],
  ["7Up", { qty: "", name: "7Up", key: "7up" }],
  ["3,5% Milch", { qty: "", name: "3,5% Milch", key: "3,5% milch" }],
  ["Mehl Type 405", { qty: "", name: "Mehl Type 405", key: "mehl type 405" }],
  ["2", { qty: "", name: "2", key: "2" }],
];

for (const [raw, want] of quantityCases) {
  const parsed = parseQuantity(raw);
  assert.equal(parsed.qty, want.qty, `parseQuantity("${raw}").qty`);
  assert.equal(parsed.name, want.name, `parseQuantity("${raw}").name`);
  assert.equal(normalizeKey(raw), want.key, `normalizeKey("${raw}")`);
}

console.log(
  `guess.test.js: ${Object.keys(classificationCases).length} classification + ${quantityCases.length} quantity checks ok`
);
