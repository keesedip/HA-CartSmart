import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  CartSmartCard,
  CartSmartCardEditor,
  DEFAULT_CATEGORIES,
} from "../custom_components/cartsmart/frontend/card.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const cardSrc = fs.readFileSync(
  path.join(__dirname, "../custom_components/cartsmart/frontend/card.js"),
  "utf8"
);

// 1. Ensure no reserved HTMLElement / Element / Node properties or methods are overridden
const RESERVED_DOM_NAMES = new Set([
  "hidden", "title", "lang", "dir", "inert", "popover", "translate",
  "draggable", "spellcheck", "style", "dataset", "id", "slot", "role",
  "prefix", "remove", "append", "prepend", "before", "after", "closest",
  "matches", "focus", "blur", "click", "animate", "scroll", "scrollTo",
  "scrollBy", "children", "contains", "normalize",
]);

for (const Cls of [CartSmartCard, CartSmartCardEditor]) {
  const ownNames = Object.getOwnPropertyNames(Cls.prototype).filter(
    (n) => n !== "constructor"
  );
  const collisions = ownNames.filter((n) => RESERVED_DOM_NAMES.has(n));
  assert.deepEqual(
    collisions,
    [],
    `${Cls.name} must not override reserved DOM members: ${collisions.join(", ")}`
  );
}

// 2. Ensure no blocking native browser dialogs remain in the card
assert.equal(/\balert\s*\(/.test(cardSrc), false, "card.js must not call alert()");
assert.equal(/\bconfirm\s*\(/.test(cardSrc), false, "card.js must not call confirm()");

// 3. Test CartSmartCard pure logic (category ordering, hiding, restoring, custom colors, learned overrides)
const card = new CartSmartCard();
card.setConfig({});
assert.equal(card._resolveEntity(), "todo.einkaufsliste");

card._meta = {
  default_entity: "todo.supermarkt",
  cart: {},
  learned: { milch: "Getränke" },
  order: ["Getränke", "Obst/Gemüse"],
  custom: [
    { id: "c_bio", name: "Bioladen", icon: "🌱", color: "#2d8659" },
  ],
  edits: {
    Spielwaren: { hidden: true },
    "Obst/Gemüse": { name: "Frischetheke", icon: "🥗", color: "#4caf50" },
  },
};

// Uses backend default_entity when config.entity is omitted
assert.equal(card._resolveEntity(), "todo.supermarkt");

// Explicit config.entity takes precedence
card.setConfig({ entity: "todo.drogerie" });
assert.equal(card._resolveEntity(), "todo.drogerie");

// Ordering keeps saved order first, inserts new/custom before Sonstiges, omits hidden
const order = card._getOrderedCategories();
assert.equal(order[0], "Getränke");
assert.equal(order[1], "Obst/Gemüse");
assert.ok(order.includes("c_bio"));
assert.equal(order.includes("Spielwaren"), false);
assert.equal(order.at(-1), "Sonstiges");

// Custom and edited built-in metadata resolves properly
assert.deepEqual(card._getCategoryInfo("c_bio"), {
  id: "c_bio",
  name: "Bioladen",
  icon: "🌱",
  color: "#2d8659",
});
assert.deepEqual(card._getCategoryInfo("Obst/Gemüse"), {
  id: "Obst/Gemüse",
  name: "Frischetheke",
  icon: "🥗",
  color: "#4caf50",
});

// Learned category beats automatic guess
assert.equal(card._getItemCategory("2 l Milch"), "Getränke");

// Hidden category falls back to Sonstiges
assert.equal(card._getItemCategory("Lego"), "Sonstiges");

// Grid options and stub config work
assert.equal(card.getGridOptions().columns, 12);
assert.deepEqual(
  CartSmartCard.getStubConfig({ states: { "todo.wocheneinkauf": {} } }),
  { entity: "todo.wocheneinkauf" }
);
assert.ok(DEFAULT_CATEGORIES.length >= 17);

console.log("card.test.js: all checks ok");
