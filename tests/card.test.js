import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  CartSmartCard,
  CartSmartCardEditor,
  DEFAULT_CATEGORIES,
  getItemEmoji,
  buildAndroidBackup,
  buildExportFilename,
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

// 4. Test CartSmart Android backup export schema & options
const fixedTs = Date.UTC(2026, 11, 28, 12, 0, 0);
assert.equal(
  buildExportFilename("Wocheneinkauf (Süd)!", fixedTs),
  "cartsmart-wocheneinkauf-sued-2026-12-28.json"
);
assert.equal(buildExportFilename("   ", fixedTs), "cartsmart-backup-2026-12-28.json");

const sampleItems = [
  { uid: "u1", summary: "2 l Milch", description: "Bio 3,5 %", status: "needs_action" },
  { uid: "u2", summary: "Brot", status: "needs_action" },
  { uid: "u3", summary: "1 l Milch", status: "completed" }, // skipped because Milch is open
  { uid: "u4", summary: "1 kg Kaffee", status: "completed" }, // older duplicate
  { uid: "u5", summary: "500g Kaffee", description: "Bohnen", status: "completed" }, // latest kept
  { uid: "u6", summary: "   ", status: "needs_action" }, // ignored blank
];
const sampleMeta = {
  cart: { u1: true, u5: true },
  learned: { " Hafermilch ": "Getränke" },
  order: ["Obst/Gemüse", "Kühltheke", "Obst/Gemüse"],
  custom: [
    { id: "c_bio", name: "Bioladen", icon: "🌱", color: "#2D8659" },
    { id: "c_nocolor", name: "Baumarkt", icon: "🔧" },
    { id: "Sonstiges", name: "Sonstiges", icon: "📦" },
  ],
  edits: {
    "Obst/Gemüse": { name: "Frischetheke", icon: "🥗", color: "#4CAF50" },
    Spielwaren: { hidden: true },
    Sonstiges: { hidden: true },
  },
};

const fullBackup = buildAndroidBackup({
  items: sampleItems,
  meta: sampleMeta,
  includeHistory: true,
  includeMetadata: true,
  exportedAt: fixedTs,
});

assert.equal(fullBackup.version, 1);
assert.equal(fullBackup.exportedAt, fixedTs);
assert.deepEqual(fullBackup.items, [
  {
    id: "u1",
    summary: "2 l Milch",
    note: "Bio 3,5 %",
    status: "NEEDS_ACTION",
    inCart: true,
    sortOrder: 0,
    updatedAt: fixedTs,
  },
  {
    id: "u2",
    summary: "Brot",
    note: "",
    status: "NEEDS_ACTION",
    inCart: false,
    sortOrder: 1,
    updatedAt: fixedTs,
  },
  {
    id: "u5",
    summary: "500g Kaffee",
    note: "Bohnen",
    status: "COMPLETED",
    inCart: false,
    sortOrder: 2,
    updatedAt: 0,
  },
]);
assert.deepEqual(fullBackup.learned, { hafermilch: "Getränke" });
assert.deepEqual(fullBackup.order, ["Obst/Gemüse", "Kühltheke"]);
assert.deepEqual(fullBackup.customCategories, [
  { id: "c_bio", name: "Bioladen", icon: "🌱", colorHex: "#2d8659" },
  { id: "c_nocolor", name: "Baumarkt", icon: "🔧", colorHex: "#2d8659" },
]);
assert.deepEqual(fullBackup.categoryEdits, [
  {
    categoryId: "Obst/Gemüse",
    name: "Frischetheke",
    icon: "🥗",
    colorHex: "#4caf50",
    hidden: false,
  },
  {
    categoryId: "Spielwaren",
    name: null,
    icon: null,
    colorHex: null,
    hidden: true,
  },
]);

// Excluding history and metadata keeps only open items
const minimalBackup = buildAndroidBackup({
  items: sampleItems,
  meta: sampleMeta,
  includeHistory: false,
  includeMetadata: false,
  exportedAt: fixedTs,
});
assert.equal(minimalBackup.items.length, 2);
assert.deepEqual(minimalBackup.learned, {});
assert.deepEqual(minimalBackup.order, []);
assert.deepEqual(minimalBackup.customCategories, []);
assert.deepEqual(minimalBackup.categoryEdits, []);

// 5. Test item-specific emoji mapping with category icon fallback
assert.equal(getItemEmoji("3 Äpfel", "🥦"), "🍎");
assert.equal(getItemEmoji("Tomaten", "🥦"), "🍅");
assert.equal(getItemEmoji("Vollkornbrot", "🥖"), "🥖");
assert.equal(getItemEmoji("500g Hackfleisch", "🥩"), "🥩");
assert.equal(getItemEmoji("2 l Milch", "🥛"), "🥛");
assert.equal(getItemEmoji("Unbekanntes Spezialprodukt", "🏷️"), "🏷️");

console.log("card.test.js: all checks ok");
