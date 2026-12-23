// Home Assistant blendet Karten aus, deren Eigenschaft "hidden" wahr ist. Die Karte darf deshalb
// keine Methode oder Eigenschaft von HTMLElement überschreiben. Aufruf: node tests/card.test.js
const fs = require("fs"), assert = require("assert");
const src = fs.readFileSync(__dirname + "/../custom_components/cartsmart/frontend/card.js", "utf8");
const body = src.slice(src.indexOf("class CartSmartCard"), src.indexOf("\ncustomElements.define"));
const names = [...body.matchAll(/^  (?:static |async )?(?:get |set )?(\w+)\(/gm)].map(m => m[1]);
// Namen aus HTMLElement, Element und Node, die nicht überschrieben werden dürfen
const reserved = "hidden title lang dir inert popover translate draggable spellcheck style dataset id slot role prefix remove append prepend before after closest matches focus blur click animate scroll scrollTo scrollBy children contains normalize".split(" ");
assert.ok(names.includes("render"));
assert.deepStrictEqual(names.filter(n => reserved.includes(n)), []);
console.log("card ok");
