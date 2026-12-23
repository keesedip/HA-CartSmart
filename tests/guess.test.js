const fs = require("fs");
const src = fs.readFileSync(__dirname + "/../custom_components/cartsmart/frontend/card.js", "utf8");
const guess = new Function(src.split("class CartSmartCard")[0] + "return guess;")();
const cases = {
  "kichererbsen": "Konserven/Vorräte", "orangensaft": "Getränke", "apfelmus": "Konserven/Vorräte",
  "milch": "Kühltheke", "kokosmilch": "Konserven/Vorräte", "reis": "Nudeln & Soßen", "milchreis": "Nudeln & Soßen",
  "eis": "Eis", "eistee": "Getränke", "eisbergsalat": "Obst/Gemüse", "fleischsalat": "Aufschnitt",
  "katzenfutter": "Tierbedarf", "waschpulver": "Haushalt", "gelbe säcke": "Haushalt", "tk pizza": "TK-Waren",
  "tomaten": "Obst/Gemüse", "tomatensoße": "Nudeln & Soßen", "hackfleisch": "Fleischtheke",
  "sahne 2x": "Kühltheke", "nudeln 2x": "Nudeln & Soßen", "xyz": "Sonstiges"
};
let failed = 0;
for (const [item, want] of Object.entries(cases)) {
  const got = guess(item);
  if (got !== want) { console.log(`${item}: ${got} statt ${want}`); failed++; }
}
console.log(`${Object.keys(cases).length - failed}/${Object.keys(cases).length} ok`);
process.exit(failed ? 1 : 0);
