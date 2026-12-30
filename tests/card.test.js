import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  CartSmartCard,
  CartSmartCardEditor,
  DEFAULT_CATEGORIES,
  DRAG_HOLD_MS,
  DRAG_CANCEL_PX,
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

// 6. Test press-and-hold drag activation & scroll cancellation
assert.ok(DRAG_HOLD_MS >= 250 && DRAG_HOLD_MS <= 600);
assert.ok(DRAG_CANCEL_PX >= 5);

{
  const listeners = new Map();
  globalThis.window = {
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type).add(fn);
    },
    removeEventListener(type, fn) {
      listeners.get(type)?.delete(fn);
    },
    dispatch(type, ev) {
      for (const fn of [...(listeners.get(type) || [])]) fn(ev);
    },
  };

  const makeClassList = () => {
    const set = new Set();
    return {
      add: (c) => set.add(c),
      remove: (c) => set.delete(c),
      contains: (c) => set.has(c),
    };
  };

  const makeMockRowAndGrip = (uid) => {
    const grip = {
      dataset: { dragType: "item", uid },
      classList: makeClassList(),
      addEventListener() {},
      removeEventListener() {},
      closest(sel) {
        if (sel === ".grip") return grip;
        if (sel === ".item") return row;
        return null;
      },
    };
    const row = {
      classList: makeClassList(),
      previousElementSibling: null,
      parentNode: {
        querySelectorAll: () => [row],
        insertBefore() {},
      },
    };
    return { row, grip };
  };

  const dragCard = new CartSmartCard();
  dragCard._render = () => {};

  // 6a. Short tap does not start dragging
  const t1 = makeMockRowAndGrip("item-1");
  dragCard._handlePointerDrag({
    target: t1.grip,
    pointerId: 1,
    pointerType: "touch",
    clientX: 100,
    clientY: 100,
  });
  assert.equal(dragCard._dragging, false);
  assert.equal(t1.grip.classList.contains("holding"), true);
  assert.equal(t1.row.classList.contains("dragging"), false);
  window.dispatch("pointerup", { pointerId: 1 });
  assert.equal(t1.grip.classList.contains("holding"), false);
  assert.equal(dragCard._dragging, false);

  // 6b. Moving beyond cancel threshold cancels pending hold (allows scrolling)
  const t2 = makeMockRowAndGrip("item-2");
  dragCard._handlePointerDrag({
    target: t2.grip,
    pointerId: 2,
    pointerType: "touch",
    clientX: 100,
    clientY: 100,
  });
  window.dispatch("pointermove", { pointerId: 2, clientX: 100, clientY: 100 + DRAG_CANCEL_PX + 5 });
  assert.equal(t2.grip.classList.contains("holding"), false);
  assert.equal(dragCard._dragging, false);

  // 6c. Holding still for DRAG_HOLD_MS activates dragging
  const t3 = makeMockRowAndGrip("item-3");
  dragCard._handlePointerDrag({
    target: t3.grip,
    pointerId: 3,
    pointerType: "touch",
    clientX: 50,
    clientY: 50,
  });
  await new Promise((r) => setTimeout(r, DRAG_HOLD_MS + 40));
  assert.equal(dragCard._dragging, true);
  assert.equal(t3.grip.classList.contains("holding"), false);
  assert.equal(t3.row.classList.contains("dragging"), true);
  window.dispatch("pointerup", { pointerId: 3 });
  await new Promise((r) => setTimeout(r, 10));
  assert.equal(dragCard._dragging, false);
  assert.equal(t3.row.classList.contains("dragging"), false);
}

// 7. Test persistent collapsed category state per entity across reloads
{
  const mem = new Map();
  globalThis.localStorage = {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, String(v)),
    removeItem: (k) => mem.delete(k),
  };

  const firstCard = new CartSmartCard();
  firstCard._renderContent = () => {};
  firstCard.setConfig({ entity: "todo.einkaufsliste" });
  assert.deepEqual([...firstCard._collapsed], []);

  await firstCard._handleClick({
    target: {
      closest: () => ({ dataset: { action: "toggle-group", id: "Obst/Gemüse" } }),
    },
  });
  await firstCard._handleClick({
    target: {
      closest: () => ({ dataset: { action: "toggle-group", id: "Kühltheke" } }),
    },
  });
  assert.deepEqual([...firstCard._collapsed], ["Obst/Gemüse", "Kühltheke"]);

  // Reloading creates a fresh card instance that restores the exact collapsed categories
  const reloadedCard = new CartSmartCard();
  reloadedCard.setConfig({ entity: "todo.einkaufsliste" });
  assert.deepEqual([...reloadedCard._collapsed], ["Obst/Gemüse", "Kühltheke"]);

  // A different list entity keeps its own separate collapsed state
  const otherListCard = new CartSmartCard();
  otherListCard.setConfig({ entity: "todo.drogerie" });
  assert.deepEqual([...otherListCard._collapsed], []);

  // Re-expanding both categories clears the stored entry
  reloadedCard._renderContent = () => {};
  await reloadedCard._handleClick({
    target: {
      closest: () => ({ dataset: { action: "toggle-group", id: "Obst/Gemüse" } }),
    },
  });
  await reloadedCard._handleClick({
    target: {
      closest: () => ({ dataset: { action: "toggle-group", id: "Kühltheke" } }),
    },
  });
  assert.equal(localStorage.getItem("cartsmart:collapsed:todo.einkaufsliste"), null);
}

// 8. Test persistent item filter mode (all / open / cart) per entity across reloads
{
  const mem = new Map();
  globalThis.localStorage = {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, String(v)),
    removeItem: (k) => mem.delete(k),
  };

  const cardA = new CartSmartCard();
  cardA._renderFilterBar = () => {};
  cardA._renderContent = () => {};
  cardA.setConfig({ entity: "todo.einkaufsliste" });
  cardA._items = [
    { uid: "1", summary: "Milch", status: "needs_action" },
    { uid: "2", summary: "Brot", status: "needs_action" },
    { uid: "3", summary: "Äpfel", status: "needs_action" },
    { uid: "4", summary: "Kaffee", status: "completed" },
  ];
  cardA._meta = { cart: { "1": true }, learned: {}, order: [], custom: [], edits: {} };

  assert.equal(cardA._filterMode, "all");
  assert.deepEqual(
    cardA._getFilteredOpenItems().map((i) => i.uid),
    ["1", "2", "3"]
  );

  await cardA._handleClick({
    target: { closest: () => ({ dataset: { action: "set-filter", filter: "open" } }) },
  });
  assert.equal(cardA._filterMode, "open");
  assert.deepEqual(
    cardA._getFilteredOpenItems().map((i) => i.uid),
    ["2", "3"]
  );
  assert.equal(localStorage.getItem("cartsmart:filter:todo.einkaufsliste"), "open");

  // Reloaded card restores "open" filter
  const reloadedA = new CartSmartCard();
  reloadedA.setConfig({ entity: "todo.einkaufsliste" });
  assert.equal(reloadedA._filterMode, "open");

  // Switching to "cart" shows only checked-off items and persists
  reloadedA._renderFilterBar = () => {};
  reloadedA._renderContent = () => {};
  reloadedA._items = cardA._items;
  reloadedA._meta = cardA._meta;
  await reloadedA._handleClick({
    target: { closest: () => ({ dataset: { action: "set-filter", filter: "cart" } }) },
  });
  assert.equal(reloadedA._filterMode, "cart");
  assert.deepEqual(
    reloadedA._getFilteredOpenItems().map((i) => i.uid),
    ["1"]
  );
  assert.equal(localStorage.getItem("cartsmart:filter:todo.einkaufsliste"), "cart");

  // Other entity keeps independent default "all"
  const cardB = new CartSmartCard();
  cardB.setConfig({ entity: "todo.drogerie" });
  assert.equal(cardB._filterMode, "all");

  // Corrupt stored value safely falls back to "all"
  localStorage.setItem("cartsmart:filter:todo.drogerie", "invalid");
  const cardBReloaded = new CartSmartCard();
  cardBReloaded.setConfig({ entity: "todo.drogerie" });
  assert.equal(cardBReloaded._filterMode, "all");

  // Resetting to "all" clears localStorage key
  await reloadedA._handleClick({
    target: { closest: () => ({ dataset: { action: "set-filter", filter: "all" } }) },
  });
  assert.equal(localStorage.getItem("cartsmart:filter:todo.einkaufsliste"), null);
}

// 9. Test multi-list switching, persistence, deletion fallback, and show_lists flag
{
  const mem = new Map();
  globalThis.localStorage = {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, String(v)),
    removeItem: (k) => mem.delete(k),
  };

  // Regression guard: backup/export button stays removed from card header
  assert.equal(cardSrc.includes('id="export-btn"'), false);

  const multiLists = [
    { entity_id: "todo.einkaufsliste", name: "Supermarkt", icon: "🛒", managed: true },
    { entity_id: "todo.baumarkt", name: "Baumarkt", icon: "🔧", managed: true },
    { entity_id: "todo.drogerie", name: "Drogerie", icon: "🧴", managed: false },
  ];

  const mCard = new CartSmartCard();
  let resubCount = 0;
  mCard._render = () => {};
  mCard._resubscribeTodo = () => {
    resubCount += 1;
  };
  mCard.setConfig({ entity: "todo.einkaufsliste" });
  mCard._meta = {
    default_entity: "todo.einkaufsliste",
    cart: {},
    learned: {},
    order: [],
    custom: [],
    edits: {},
    lists: multiLists,
  };

  assert.equal(mCard._resolveEntity(), "todo.einkaufsliste");
  assert.equal(mCard._getDisplayTitle(), "Supermarkt");
  assert.equal(mCard._getManagedLists().length, 3);

  // Save per-list filter state on list 1, then switch to list 2
  mCard._renderFilterBar = () => {};
  mCard._renderContent = () => {};
  mCard._setFilterMode("open");
  assert.equal(mCard._filterMode, "open");

  await mCard._handleClick({
    target: {
      closest: () => ({ dataset: { action: "switch-list", entity: "todo.baumarkt" } }),
    },
  });
  assert.equal(mCard._resolveEntity(), "todo.baumarkt");
  assert.equal(mCard._getDisplayTitle(), "Baumarkt");
  assert.equal(resubCount, 1);
  assert.equal(mCard._filterMode, "all");
  assert.equal(
    localStorage.getItem("cartsmart:active_list:todo.einkaufsliste"),
    "todo.baumarkt"
  );

  // Reloading restores the last active list
  const reloadedMulti = new CartSmartCard();
  reloadedMulti.setConfig({ entity: "todo.einkaufsliste" });
  reloadedMulti._meta = { ...mCard._meta };
  assert.equal(reloadedMulti._resolveEntity(), "todo.baumarkt");
  assert.equal(reloadedMulti._getDisplayTitle(), "Baumarkt");

  // If the active list is deleted from metadata, card gracefully falls back to first remaining list
  reloadedMulti._meta = {
    ...mCard._meta,
    lists: multiLists.filter((l) => l.entity_id !== "todo.baumarkt"),
  };
  assert.equal(reloadedMulti._resolveEntity(), "todo.einkaufsliste");

  // show_lists: false pins the card to its configured entity even if another list was persisted
  const pinnedCard = new CartSmartCard();
  pinnedCard.setConfig({ entity: "todo.einkaufsliste", show_lists: false });
  pinnedCard._meta = { ...mCard._meta };
  assert.equal(pinnedCard._resolveEntity(), "todo.einkaufsliste");
}

// 10. Test per-list categories (isolation, use_builtins, WS routing, scope switching, export)
{
  const mem = new Map();
  globalThis.localStorage = {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, String(v)),
    removeItem: (k) => mem.delete(k),
  };

  const wsCalls = [];
  const pCard = new CartSmartCard();
  pCard._render = () => {};
  pCard._renderContent = () => {};
  pCard._resubscribeTodo = () => {};
  pCard._hass = {
    callWS: async (msg) => {
      wsCalls.push(msg);
      return {};
    },
  };
  pCard.setConfig({ entity: "todo.einkaufsliste" });
  pCard._meta = {
    default_entity: "todo.einkaufsliste",
    cart: {},
    learned: { milch: "Getränke" },
    order: ["Getränke", "Obst/Gemüse"],
    custom: [{ id: "c_bio", name: "Bioladen", icon: "🌱", color: "#2d8659" }],
    edits: {},
    lists: [
      { entity_id: "todo.einkaufsliste", name: "Supermarkt", icon: "🛒", managed: true },
      { entity_id: "todo.baumarkt", name: "Baumarkt", icon: "🔧", managed: true },
    ],
    list_categories: {
      "todo.baumarkt": {
        use_builtins: false,
        custom: [
          { id: "c_werkzeug", name: "Werkzeug", icon: "🔧", color: "#5c89d6" },
          { id: "c_holz", name: "Holz", icon: "🪵", color: "#a5745a" },
        ],
        order: ["c_holz", "c_werkzeug", "Sonstiges"],
        edits: {},
        learned: { schrauben: "c_werkzeug" },
      },
    },
  };

  // List 1 uses global categories (includes grocery builtins + Bioladen)
  assert.equal(pCard._hasCustomCategories(), false);
  assert.equal(pCard._getCategoryScope().useBuiltins, true);
  assert.ok(pCard._getOrderedCategories().includes("c_bio"));
  assert.ok(pCard._getOrderedCategories().includes("Kühltheke"));
  assert.equal(pCard._getItemCategory("2 l Milch"), "Getränke");

  // Updating category on global list omits entity_id
  await pCard._updateCategoryMeta({ order: ["Obst/Gemüse", "Getränke"] });
  assert.deepEqual(wsCalls.at(-1), {
    type: "cartsmart/update",
    order: ["Obst/Gemüse", "Getränke"],
  });

  // Switch to Baumarkt (custom categories with use_builtins: false)
  pCard._switchList("todo.baumarkt");
  assert.equal(pCard._hasCustomCategories(), true);
  assert.deepEqual(pCard._getOrderedCategories(), ["c_holz", "c_werkzeug", "Sonstiges"]);
  assert.equal(pCard._getItemCategory("Schrauben"), "c_werkzeug");
  // Grocery auto-guess does not leak into non-grocery list
  assert.equal(pCard._getItemCategory("2 l Milch"), "Sonstiges");

  // Updating category on Baumarkt passes entity_id for strict isolation
  await pCard._updateCategoryMeta({ learned: { pinsel: "c_werkzeug" } });
  assert.deepEqual(wsCalls.at(-1), {
    type: "cartsmart/update",
    entity_id: "todo.baumarkt",
    learned: { pinsel: "c_werkzeug" },
  });

  // Export uses active list's per-list categories
  pCard._items = [{ uid: "b1", summary: "Schrauben", status: "needs_action" }];
  const baumarktExport = pCard._buildCurrentAndroidBackup(1000);
  assert.deepEqual(
    baumarktExport.customCategories.map((c) => c.id),
    ["c_werkzeug", "c_holz"]
  );
  assert.deepEqual(baumarktExport.learned, { schrauben: "c_werkzeug" });

  // Clicking "Standard (geteilt)" when custom data exists triggers non-blocking inline confirm
  await pCard._handleClick({
    target: { closest: () => ({ dataset: { action: "set-cat-scope", mode: "global" } }) },
  });
  assert.equal(pCard._pendingResetListCats, true);

  // Confirming reset sends list_categories_mode: { entity_id, mode: "global" }
  await pCard._handleClick({
    target: { closest: () => ({ dataset: { action: "confirm-reset-list-cats" } }) },
  });
  assert.equal(pCard._pendingResetListCats, false);
  assert.deepEqual(wsCalls.at(-1), {
    type: "cartsmart/update",
    list_categories_mode: { entity_id: "todo.baumarkt", mode: "global" },
  });

  // Enabling blank custom categories on global list sends use_builtins: false
  pCard._switchList("todo.einkaufsliste");
  await pCard._handleClick({
    target: { closest: () => ({ dataset: { action: "enable-custom-cats-blank" } }) },
  });
  assert.deepEqual(wsCalls.at(-1), {
    type: "cartsmart/update",
    list_categories_mode: {
      entity_id: "todo.einkaufsliste",
      mode: "custom",
      use_builtins: false,
    },
  });
}

console.log("card.test.js: all checks ok");
