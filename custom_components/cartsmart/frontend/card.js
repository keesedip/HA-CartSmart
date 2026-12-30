/**
 * HA CartSmart Lovelace Card & Visual Card Editor
 * Zero-dependency Web Components built for Home Assistant.
 */

const FALLBACK_CATEGORY = "Sonstiges";
const DEFAULT_ENTITY = "todo.einkaufsliste";
const DEFAULT_LIST_ICON = "🛒";
const DRAG_HOLD_MS = 350;
const DRAG_CANCEL_PX = 10;
const VALID_FILTERS = new Set(["all", "open", "cart"]);
const LIST_ICON_CHOICES = [
  "🛒", "🧺", "🛍️", "🏪", "🥦", "🥖", "🧴", "🔧",
  "💊", "🏠", "🎉", "🏕️", "🐾", "🎁", "📋", "⭐",
];

const DEFAULT_CATEGORIES = [
  {
    id: "Obst/Gemüse",
    icon: "🥦",
    color: "#4caf50",
    keywords: [
      "apfel", "äpfel", "aprikose", "ananas", "aubergine", "avocado",
      "banane", "basilikum", "beere", "birne", "blaubeere", "blumenkohl",
      "brokkoli", "brombeere", "champignon", "chili", "dattel", "dill",
      "eisbergsalat", "erdbeere", "feige", "feldsalat", "fenchel",
      "frühlingszwiebel", "gemüse", "granatapfel", "grapefruit", "grünkohl",
      "gurke", "heidelbeere", "himbeere", "ingwer", "johannisbeere", "kaki",
      "karotte", "kartoffel", "kirsche", "kiwi", "knoblauch", "kohlrabi",
      "koriander", "kräuter", "kürbis", "lauch", "limette", "litschi",
      "mandarine", "mango", "mangold", "maracuja", "meerrettich", "melone",
      "minze", "möhre", "nektarine", "obst", "orange", "oregano", "pak choi",
      "paprika", "pastinake", "petersilie", "pfirsich", "pflaume", "pilz",
      "pomelo", "porree", "radieschen", "rettich", "rhabarber", "rosenkohl",
      "rosmarin", "rote bete", "rotkohl", "rucola", "salat", "salbei",
      "schalotte", "schnittlauch", "sellerie", "spargel", "spinat",
      "süßkartoffel", "thymian", "tomate", "traube", "wassermelone",
      "weißkohl", "weintraube", "wirsing", "zitrone", "zucchini", "zwiebel",
    ],
  },
  {
    id: "Brot/Backwaren",
    icon: "🥖",
    color: "#c99a5b",
    keywords: [
      "bagel", "baguette", "berliner", "brezel", "brioche", "brot",
      "brötchen", "burgerbrötchen", "ciabatta", "croissant", "fladenbrot",
      "hefezopf", "knäckebrot", "kuchen", "laugenbrezel", "laugenbrötchen",
      "laugenstange", "muffin", "naan", "pita", "rosinenbrötchen", "semmel",
      "toast", "toastbrot", "tortilla", "vollkornbrot", "wrap", "zwieback",
    ],
  },
  {
    id: "Aufschnitt",
    icon: "🥓",
    color: "#c97b8b",
    keywords: [
      "aufschnitt", "aufstrich", "bierschinken", "bockwurst", "bratwurst",
      "bündnerfleisch", "chorizo", "fleischsalat", "fleischwurst", "geflügelwurst",
      "hummus", "jagdwurst", "kabanossi", "kochschinken", "krakauer",
      "leberkäse", "leberwurst", "lyoner", "mettwurst", "mortadella",
      "parmaschinken", "pastete", "putenaufschnitt", "putenbrustaufschnitt",
      "rohschinken", "salami", "schinken", "schinkenspeck", "speck",
      "teewurst", "weißwurst", "wiener", "wurst",
    ],
  },
  {
    id: "Fleischtheke",
    icon: "🥩",
    color: "#c66a6a",
    keywords: [
      "braten", "dorade", "ente", "filet", "fisch", "fischfilet", "fleisch",
      "forelle", "garnelen", "geschnetzeltes", "gulasch", "=hack",
      "hackfleisch", "hähnchen", "hähnchenbrust", "hering", "hühnchen",
      "kabeljau", "kalb", "keule", "kotelett", "lachs", "lamm", "matjes",
      "mett", "pute", "putenbrust", "rind", "rindfleisch", "rippchen",
      "rouladen", "scampi", "schnitzel", "schwein", "schweinefleisch",
      "seelachs", "steak", "tartar",
    ],
  },
  {
    id: "Kühltheke",
    icon: "🥛",
    color: "#5c89d6",
    keywords: [
      "ayran", "bergkäse", "blätterteig", "burrata", "butter", "buttermilch",
      "camembert", "cheddar", "creme fraiche", "crème fraîche", "edamer",
      "=ei", "eier", "emmentaler", "feta", "flammkuchenteig", "frischkäse",
      "gorgonzola", "gouda", "guacamole", "hafermilch", "halloumi", "hefe",
      "hefeteig", "hüttenkäse", "joghurt", "käse", "kefir", "kräuterbutter",
      "kräuterquark", "mandelmilch", "margarine", "mascarpone", "milch",
      "milchschnitte", "mozzarella", "obazda", "parmesan", "pecorino",
      "pizzateig", "pudding", "quark", "raclette", "reibekäse", "ricotta",
      "sahne", "saure sahne", "schafskäse", "schlagsahne", "schmand",
      "schmelzkäse", "skyr", "sojamilch", "tilsiter", "tofu", "tzatziki",
      "ziegenkäse",
    ],
  },
  {
    id: "Nudeln & Soßen",
    icon: "🍝",
    color: "#d9825b",
    keywords: [
      "basmatireis", "bolognese", "cannelloni", "farfalle", "fusilli",
      "glasnudeln", "gnocchi", "jasminreis", "lasagne", "macaroni",
      "maultaschen", "milchreis", "nudel", "nudelsoße", "passierte", "pasta",
      "penne", "pesto", "ramen", "=reis", "rigatoni", "risotto", "risottoreis",
      "schupfnudeln", "spaghetti", "spätzle", "tagliatelle", "tomatenmark",
      "tomatensauce", "tomatensoße", "tortellini", "vollkornnudeln",
    ],
  },
  {
    id: "Konserven/Vorräte",
    icon: "🥫",
    color: "#b08b6e",
    keywords: [
      "agavendicksaft", "ahornsirup", "apfelmus", "backmischung", "backpulver",
      "balsamico", "bbq", "bohnen", "brühe", "brühwürfel", "bulgur",
      "cappuccino", "chiasamen", "cornflakes", "couscous", "curry",
      "currypaste", "dose", "dosentomaten", "erbsen", "erdnussbutter",
      "espresso", "essig", "früchtetee", "gelatine", "gewürz", "gewürzgurken",
      "grieß", "haferflocken", "honig", "kaffee", "kaffeefilter",
      "kaffeekapseln", "kaffeepads", "kakao", "kamillentee", "kapern",
      "ketchup", "kichererbsen", "kokosmilch", "kondensmilch", "konfitüre",
      "konserve", "kürbiskerne", "leinsamen", "linsen", "mais", "mandeln",
      "marmelade", "mayo", "mayonnaise", "mehl", "müsli", "natron",
      "nuss-nougat", "nutella", "=öl", "oliven", "olivenöl", "paniermehl",
      "peperoni", "pfeffer", "pfefferminztee", "polenta", "puderzucker",
      "pulver", "quinoa", "rapsöl", "reiswaffeln", "rosinen", "salz",
      "sambal", "sauerkraut", "semmelbrösel", "senf", "sesam", "sirup",
      "sojasauce", "sojasoße", "sonnenblumenkerne", "sonnenblumenöl",
      "speisestärke", "sriracha", "stärke", "suppe", "suppen", "tabasco",
      "tahini", "=tee", "thunfisch", "trockenhefe", "vanillezucker",
      "worcester", "zimt", "zucker",
    ],
  },
  {
    id: "TK-Waren",
    icon: "❄️",
    color: "#4da6cc",
    keywords: [
      "backfisch", "fischstäbchen", "frühlingsrollen", "kartoffelpuffer",
      "kroketten", "nuggets", "pizza", "pommes", "rahmspinat", "rösti",
      "schlemmerfilet", "tiefkühl", "wedges",
    ],
  },
  {
    id: "Eis",
    icon: "🍦",
    color: "#d58fb8",
    keywords: ["=eis", "eis am stiel", "eiscreme", "sorbet", "speiseeis", "wassereis"],
  },
  {
    id: "Getränke",
    icon: "🥤",
    color: "#3fa79d",
    keywords: [
      "apfelschorle", "aperol", "bier", "bitter lemon", "bionade", "brause",
      "cola", "eierlikör", "eistee", "energydrink", "fanta", "gin",
      "ginger ale", "glühwein", "hugo", "kombucha", "limo", "limonade",
      "likör", "malzbier", "mate", "mezzo mix", "mineralwasser", "nektar",
      "pils", "prosecco", "radler", "red bull", "rotwein", "rum", "saft",
      "schorle", "sekt", "smoothie", "spezi", "sprite", "sprudel", "tonic",
      "wasser", "=wein", "weißwein", "weizen", "whisky", "wodka",
    ],
  },
  {
    id: "Süßigkeiten",
    icon: "🍫",
    color: "#a5745a",
    keywords: [
      "bonbon", "brownie", "cashews", "chips", "cracker", "dominosteine",
      "erdnüsse", "flips", "fruchtgummi", "gummibär", "haribo", "haselnüsse",
      "kaugummi", "keks", "knabber", "lakritz", "lebkuchen", "lutscher",
      "marshmallow", "marzipan", "nachos", "nüsse", "pistazien", "popcorn",
      "praline", "riegel", "salzbrezeln", "salzstangen", "schoko", "schokolade",
      "spekulatius", "studentenfutter", "süßigkeit", "waffeln", "walnüsse",
      "weingummi",
    ],
  },
  {
    id: "Drogerie",
    icon: "🧴",
    color: "#ab7ac6",
    keywords: [
      "abschminktücher", "aftershave", "augentropfen", "badesalz",
      "binden", "bodylotion", "conditioner", "creme", "deo", "deoroller",
      "deospray", "desinfektionsspray", "duschbad", "duschgel", "feuchttücher",
      "gesichtscreme", "haargel", "haarkur", "haarspray", "haarspülung",
      "haarwachs", "handcreme", "handseife", "ibuprofen", "insektenspray",
      "kontaktlinsen", "kopfschmerztabletten", "kosmetiktücher", "labello",
      "lippenbalsam", "lotion", "mückenspray", "mundspülung", "nagellack",
      "nasenspray", "ohrstäbchen", "parfüm", "pflaster", "rasier",
      "rasiergel", "rasierklingen", "rasierschaum", "seife", "shampoo",
      "slipeinlagen", "sonnencreme", "tampon", "taschentücher", "tempo",
      "watte", "wattestäbchen", "windel", "zahnbürste", "zahnpasta",
      "zahnseide",
    ],
  },
  {
    id: "Haushalt",
    icon: "🧽",
    color: "#cfa93e",
    keywords: [
      "allzweckreiniger", "alufolie", "backpapier", "badreiniger", "batterie",
      "biomüllbeutel", "brillenputztücher", "desinfektionsmittel", "entkalker",
      "feuerzeug", "fleckenentferner", "frischhaltefolie", "gefrierbeutel",
      "gelbe säcke", "geschirrspültabs", "glasreiniger", "glühbirne",
      "gummihandschuhe", "kerze", "klarspüler", "klopapier", "küchenpapier",
      "küchenrolle", "lappen", "mikrofasertuch", "müllbeutel", "müllsäcke",
      "putztücher", "reiniger", "scheuermilch", "schwamm", "servietten",
      "spülmaschinensalz", "spülmaschinentabs", "spülmittel", "stahlwolle",
      "staubsaugerbeutel", "streichhölzer", "tabs", "teelichter",
      "toilettenpapier", "topfschwamm", "waschkapseln", "waschmittel",
      "waschpulver", "wc-ente", "wc-reiniger", "weichspüler", "zewa",
      "zündhölzer",
    ],
  },
  {
    id: "Tierbedarf",
    icon: "🐾",
    color: "#8c9a5b",
    keywords: [
      "futter", "hunde", "hundefutter", "hundesnack", "katze", "katzenfutter",
      "katzenmilch", "katzenstreu", "kauknochen", "leckerli", "nassfutter",
      "streu", "tierfutter", "trockenfutter", "vogelfutter",
    ],
  },
  {
    id: "Spielwaren",
    icon: "🧸",
    color: "#d18f4f",
    keywords: ["brettspiel", "lego", "playmobil", "puzzle", "spielkarten", "spielzeug"],
  },
  {
    id: "Schreibwaren",
    icon: "✏️",
    color: "#7d86c4",
    keywords: [
      "bleistift", "briefmarke", "briefumschlag", "druckerpapier", "filzstift",
      "geschenkpapier", "heft", "kleber", "klebestift", "kugelschreiber",
      "kuli", "marker", "notizblock", "papier", "radiergummi", "stift",
      "tesafilm", "textmarker",
    ],
  },
  {
    id: FALLBACK_CATEGORY,
    icon: "📦",
    color: "#8f969c",
    keywords: [],
  },
];

const DEFAULT_CATEGORY_MAP = Object.fromEntries(
  DEFAULT_CATEGORIES.map((cat) => [cat.id, cat])
);

const COLOR_PALETTE = [
  "#4caf50",
  "#2d8659",
  "#3fa79d",
  "#4da6cc",
  "#5c89d6",
  "#7d86c4",
  "#ab7ac6",
  "#d58fb8",
  "#c97b8b",
  "#c66a6a",
  "#d9825b",
  "#d18f4f",
  "#c99a5b",
  "#cfa93e",
  "#8c9a5b",
  "#a5745a",
  "#b08b6e",
  "#8f969c",
];

const ICON_CHOICES = [
  ..."🥦🍎🥕🍞🥖🥐🧀🥛🥚🥩🐟🍗🥓🍝🍚🥫🧂🫒🍯☕🍵🧃🥤🍺🍷🍫🍬🍪🍦❄️🧴🪥🧻🧽🧺🍼👶🐾💊🌱🔋💡🔧✏️🧸🎁👕🚗🏷️📦".match(
    /\p{Extended_Pictographic}\uFE0F?/gu
  ),
];

const UNIT_PATTERN =
  "(?:x|kg|g|mg|ml|cl|l|liter|stk\\.?|stück|st\\.?|pck\\.?|pkg\\.?|pack|packung(?:en)?|dose(?:n)?|flasche(?:n)?|fl\\.?|becher|glas|gläser|bund|netz(?:e)?|tafel(?:n)?|rolle(?:n)?|tüte(?:n)?|beutel|kasten|kästen|kopf|köpfe|scheibe(?:n)?|schale(?:n)?|kiste(?:n)?|tube(?:n)?)";

const LEADING_QTY_RE = new RegExp(
  `^(\\d+(?:[.,/]\\d+)?)\\s*(?:(${UNIT_PATTERN})(?=\\s|$)|(?=\\s))`,
  "i"
);

const TRAILING_QTY_RE = new RegExp(
  `\\s+(\\d+(?:[.,/]\\d+)?\\s*${UNIT_PATTERN})$`,
  "i"
);

/**
 * Split an item summary into optional quantity/unit and display name.
 * Preserves the full text if stripping would leave an empty name.
 */
function parseQuantity(summary) {
  const raw = String(summary ?? "").trim();
  if (!raw) return { qty: "", name: "" };

  const lead = raw.match(LEADING_QTY_RE);
  if (lead) {
    const qty = lead[0].trim();
    const rest = raw.slice(lead[0].length).trim();
    if (rest && !rest.startsWith("%")) {
      return { qty, name: rest };
    }
  }

  const trail = raw.match(TRAILING_QTY_RE);
  if (trail) {
    const qty = trail[1].trim();
    const rest = raw.slice(0, raw.length - trail[0].length).trim();
    if (rest) {
      return { qty, name: rest };
    }
  }

  return { qty: "", name: raw };
}

/**
 * Normalize an item summary into a canonical lookup key for deduplication and learning.
 */
function normalizeKey(summary) {
  const { name } = parseQuantity(summary);
  return name.toLowerCase().replace(/\s+/g, " ").trim();
}

/**
 * Classify a German shopping item into one of the default categories.
 * Priority: whole word (3) > German compound/plural word ending (2) > substring (1),
 * breaking ties by longer keyword length.
 */
function guessCategory(input) {
  const name = String(input ?? "").toLowerCase().trim();
  if (!name) return FALLBACK_CATEGORY;
  if (/^tk[ -]|tiefkühl|tiefgekühl/.test(name)) return "TK-Waren";

  const words = name.split(/[\s,()/+.-]+/).filter(Boolean);
  let best = FALLBACK_CATEGORY;
  let bestScore = 0;

  for (const cat of DEFAULT_CATEGORIES) {
    for (let keyword of cat.keywords) {
      const exactOnly = keyword.startsWith("=");
      if (exactOnly) keyword = keyword.slice(1);

      let rank = 0;
      if (words.includes(keyword) || (keyword.includes(" ") && name.includes(keyword))) {
        rank = 3;
      } else if (
        !exactOnly &&
        words.some((word) =>
          ["", "n", "en", "e", "s"].some((suffix) => word.endsWith(keyword + suffix))
        )
      ) {
        rank = 2;
      } else if (!exactOnly && name.includes(keyword)) {
        rank = 1;
      }

      const score = rank ? rank * 100 + keyword.length : 0;
      if (score > bestScore) {
        best = cat.id;
        bestScore = score;
      }
    }
  }

  return best;
}

function escapeHtml(value) {
  return String(value ?? "").replace(
    /[&<>"]/g,
    (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch])
  );
}

const HEX_COLOR_RE = /^#[0-9a-f]{6}$/i;

function normalizeHexColor(value) {
  if (typeof value !== "string") return null;
  const cleaned = value.trim();
  return HEX_COLOR_RE.test(cleaned) ? cleaned.toLowerCase() : null;
}

/**
 * Build a filesystem-safe download filename matching the backend format.
 */
function buildExportFilename(listName, exportedAtMs = Date.now()) {
  let raw = String(listName ?? "").trim().toLowerCase();
  raw = raw
    .replaceAll("ä", "ae")
    .replaceAll("ö", "oe")
    .replaceAll("ü", "ue")
    .replaceAll("ß", "ss");
  const slug = raw
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
    .replace(/^-+|-+$/g, "") || "backup";
  const datePart = new Date(exportedAtMs).toISOString().slice(0, 10);
  return `cartsmart-${slug}-${datePart}.json`;
}

/**
 * Convert Home Assistant todo items + CartSmart metadata into a CartSmart Android v1 backup object.
 */
function buildAndroidBackup({
  items = [],
  meta = {},
  includeHistory = true,
  includeMetadata = true,
  exportedAt = Date.now(),
} = {}) {
  const ts = Math.trunc(exportedAt);
  const cart = meta && typeof meta.cart === "object" && meta.cart ? meta.cart : {};
  const exportedItems = [];
  const usedIds = new Set();
  const openKeys = new Set();

  const makeUniqueId = (preferred, fallbackIdx) => {
    const base =
      typeof preferred === "string" && preferred.trim()
        ? preferred.trim()
        : `ha_${fallbackIdx}`;
    let candidate = base;
    let suffix = 1;
    while (usedIds.has(candidate)) {
      candidate = `${base}_${suffix}`;
      suffix += 1;
    }
    usedIds.add(candidate);
    return candidate;
  };

  const list = Array.isArray(items) ? items : [];

  for (let idx = 0; idx < list.length; idx += 1) {
    const item = list[idx];
    if (!item || item.status !== "needs_action") continue;
    const summary = String(item.summary ?? "").trim();
    if (!summary) continue;

    const uid = typeof item.uid === "string" ? item.uid : "";
    const id = makeUniqueId(uid, idx);
    const key = normalizeKey(summary);
    if (key) openKeys.add(key);

    exportedItems.push({
      id,
      summary,
      note: String(item.description ?? "").trim(),
      status: "NEEDS_ACTION",
      inCart: Boolean(uid && cart[uid]),
      sortOrder: exportedItems.length,
      updatedAt: ts,
    });
  }

  if (includeHistory) {
    const seenHistoryKeys = new Set();
    const selectedCompleted = [];
    for (let idx = list.length - 1; idx >= 0; idx -= 1) {
      const item = list[idx];
      if (!item || item.status !== "completed") continue;
      const summary = String(item.summary ?? "").trim();
      if (!summary) continue;
      const key = normalizeKey(summary);
      if (!key || openKeys.has(key) || seenHistoryKeys.has(key)) continue;
      seenHistoryKeys.add(key);
      selectedCompleted.push({ idx, item, summary });
    }
    selectedCompleted.reverse();
    for (const { idx, item, summary } of selectedCompleted) {
      exportedItems.push({
        id: makeUniqueId(item.uid, idx),
        summary,
        note: String(item.description ?? "").trim(),
        status: "COMPLETED",
        inCart: false,
        sortOrder: exportedItems.length,
        updatedAt: 0,
      });
    }
  }

  const learned = {};
  const order = [];
  const customCategories = [];
  const categoryEdits = [];

  if (includeMetadata && meta && typeof meta === "object") {
    if (meta.learned && typeof meta.learned === "object") {
      for (const [rawKey, rawCat] of Object.entries(meta.learned)) {
        if (typeof rawKey === "string" && typeof rawCat === "string") {
          const k = rawKey.trim().toLowerCase();
          const c = rawCat.trim();
          if (k && c) learned[k] = c;
        }
      }
    }

    const seenOrder = new Set();
    if (Array.isArray(meta.order)) {
      for (const catId of meta.order) {
        if (typeof catId === "string") {
          const cleaned = catId.trim();
          if (cleaned && !seenOrder.has(cleaned)) {
            order.push(cleaned);
            seenOrder.add(cleaned);
          }
        }
      }
    }

    const seenCustom = new Set();
    if (Array.isArray(meta.custom)) {
      meta.custom.forEach((entry, idx) => {
        if (!entry || typeof entry !== "object") return;
        const name = String(entry.name ?? "").trim().slice(0, 40);
        const catId = String(entry.id ?? name).trim().slice(0, 40);
        if (!name || !catId || catId === FALLBACK_CATEGORY || seenCustom.has(catId)) return;
        const icon = String(entry.icon ?? "🏷️").trim().slice(0, 8) || "🏷️";
        const colorHex =
          normalizeHexColor(entry.color) || COLOR_PALETTE[idx % COLOR_PALETTE.length];
        customCategories.push({ id: catId, name, icon, colorHex });
        seenCustom.add(catId);
      });
    }

    if (meta.edits && typeof meta.edits === "object") {
      for (const [rawCatId, patch] of Object.entries(meta.edits)) {
        const cleanId = typeof rawCatId === "string" ? rawCatId.trim() : "";
        if (!cleanId || !patch || typeof patch !== "object") continue;
        const editName =
          typeof patch.name === "string" && patch.name.trim()
            ? patch.name.trim().slice(0, 40)
            : null;
        const editIcon =
          typeof patch.icon === "string" && patch.icon.trim()
            ? patch.icon.trim().slice(0, 8)
            : null;
        const editColor = normalizeHexColor(patch.color);
        const hidden = Boolean(patch.hidden === true && cleanId !== FALLBACK_CATEGORY);
        if (editName !== null || editIcon !== null || editColor !== null || hidden) {
          categoryEdits.push({
            categoryId: cleanId,
            name: editName,
            icon: editIcon,
            colorHex: editColor,
            hidden,
          });
        }
      }
    }
  }

  return {
    version: 1,
    exportedAt: ts,
    items: exportedItems,
    learned,
    order,
    customCategories,
    categoryEdits,
  };
}

const ITEM_EMOJI_RULES = [
  ["apfel", "🍎"], ["äpfel", "🍎"], ["birne", "🍐"], ["banane", "🍌"],
  ["tomate", "🍅"], ["erdbeere", "🍓"], ["traube", "🍇"], ["weintraube", "🍇"],
  ["melone", "🍉"], ["wassermelone", "🍉"], ["orange", "🍊"], ["mandarine", "🍊"],
  ["zitrone", "🍋"], ["limette", "🍋"], ["kirsche", "🍒"], ["pfirsich", "🍑"],
  ["mango", "🥭"], ["ananas", "🍍"], ["kiwi", "🥝"], ["avocado", "🥑"],
  ["blaubeere", "🫐"], ["heidelbeere", "🫐"], ["karotte", "🥕"], ["möhre", "🥕"],
  ["kartoffel", "🥔"], ["süßkartoffel", "🍠"], ["zwiebel", "🧅"], ["knoblauch", "🧄"],
  ["gurke", "🥒"], ["salat", "🥬"], ["spinat", "🥬"], ["brokkoli", "🥦"],
  ["paprika", "🫑"], ["chili", "🌶️"], ["pilz", "🍄"], ["champignon", "🍄"],
  ["mais", "🌽"], ["aubergine", "🍆"], ["bohne", "🫘"], ["erbse", "🫛"],
  ["baguette", "🥖"], ["vollkornbrot", "🥖"], ["ciabatta", "🥖"], ["brot", "🍞"],
  ["toast", "🍞"], ["brötchen", "🥐"], ["croissant", "🥐"], ["brezel", "🥨"],
  ["laugen", "🥨"], ["bagel", "🥯"], ["kuchen", "🍰"], ["muffin", "🧁"],
  ["tortilla", "🫓"], ["wrap", "🫓"], ["fladenbrot", "🫓"],
  ["milch", "🥛"], ["hafermilch", "🥛"], ["sojamilch", "🥛"], ["mandelmilch", "🥛"],
  ["buttermilch", "🥛"], ["sahne", "🥛"], ["käse", "🧀"], ["gouda", "🧀"],
  ["mozzarella", "🧀"], ["parmesan", "🧀"], ["feta", "🧀"], ["cheddar", "🧀"],
  ["frischkäse", "🧀"], ["butter", "🧈"], ["margarine", "🧈"], ["=ei", "🥚"],
  ["eier", "🥚"], ["joghurt", "🥣"], ["quark", "🥣"], ["skyr", "🥣"],
  ["hackfleisch", "🥩"], ["=hack", "🥩"], ["steak", "🥩"], ["rind", "🥩"],
  ["schwein", "🥩"], ["schnitzel", "🥩"], ["fleisch", "🥩"], ["hähnchen", "🍗"],
  ["hühnchen", "🍗"], ["pute", "🍗"], ["ente", "🍗"], ["speck", "🥓"],
  ["schinken", "🥓"], ["salami", "🥓"], ["wurst", "🌭"], ["bratwurst", "🌭"],
  ["lachs", "🐟"], ["fisch", "🐟"], ["forelle", "🐟"], ["thunfisch", "🐟"],
  ["garnele", "🦐"], ["scampi", "🦐"],
  ["nudel", "🍝"], ["pasta", "🍝"], ["spaghetti", "🍝"], ["penne", "🍝"],
  ["fusilli", "🍝"], ["tortellini", "🍝"], ["=reis", "🍚"], ["risotto", "🍚"],
  ["pizza", "🍕"], ["pommes", "🍟"], ["eis", "🍦"], ["sorbet", "🍨"],
  ["kaffee", "☕"], ["espresso", "☕"], ["cappuccino", "☕"], ["=tee", "🍵"],
  ["wasser", "💧"], ["sprudel", "💧"], ["saft", "🧃"], ["cola", "🥤"],
  ["limo", "🥤"], ["bier", "🍺"], ["pils", "🍺"], ["radler", "🍺"],
  ["=wein", "🍷"], ["rotwein", "🍷"], ["weißwein", "🍷"], ["sekt", "🍾"],
  ["prosecco", "🍾"], ["honig", "🍯"], ["olivenöl", "🫒"], ["oliven", "🫒"],
  ["salz", "🧂"], ["pfeffer", "🧂"], ["zucker", "🧂"], ["mehl", "🌾"],
  ["schoko", "🍫"], ["keks", "🍪"], ["chips", "🥔"], ["popcorn", "🍿"],
  ["bonbon", "🍬"], ["haribo", "🍬"], ["nüsse", "🥜"], ["erdnüsse", "🥜"],
  ["zahnbürste", "🪥"], ["zahnpasta", "🪥"], ["seife", "🧼"], ["shampoo", "🧴"],
  ["duschgel", "🧴"], ["creme", "🧴"], ["klopapier", "🧻"], ["toilettenpapier", "🧻"],
  ["küchenrolle", "🧻"], ["küchenpapier", "🧻"], ["schwamm", "🧽"], ["waschmittel", "🧺"],
  ["batterie", "🔋"], ["kerze", "🕯️"], ["glühbirne", "💡"],
  ["hundefutter", "🐶"], ["katzenfutter", "🐱"], ["katzenstreu", "🐱"],
];

/**
 * Pick a vivid item-specific emoji when available, falling back to the category icon.
 */
function getItemEmoji(summary, fallbackIcon = "📦") {
  const key = normalizeKey(summary);
  if (!key) return fallbackIcon || "📦";
  const words = key.split(/[\s,()/+.-]+/).filter(Boolean);
  let bestEmoji = null;
  let bestScore = 0;

  for (const [rawKw, emoji] of ITEM_EMOJI_RULES) {
    const exactOnly = rawKw.startsWith("=");
    const kw = exactOnly ? rawKw.slice(1) : rawKw;
    let rank = 0;
    if (words.includes(kw) || (kw.includes(" ") && key.includes(kw))) {
      rank = 3;
    } else if (
      !exactOnly &&
      words.some((w) => ["", "n", "en", "e", "s"].some((s) => w.endsWith(kw + s)))
    ) {
      rank = 2;
    } else if (!exactOnly && key.includes(kw)) {
      rank = 1;
    }
    const score = rank ? rank * 100 + kw.length : 0;
    if (score > bestScore) {
      bestScore = score;
      bestEmoji = emoji;
    }
  }

  return bestEmoji || fallbackIcon || "📦";
}

const SVG = {
  plus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>`,
  lists: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1.25" fill="currentColor" stroke="none"/><circle cx="4.5" cy="12" r="1.25" fill="currentColor" stroke="none"/><circle cx="4.5" cy="18" r="1.25" fill="currentColor" stroke="none"/></svg>`,
  route: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6.5" cy="7" r="2.2"/><circle cx="17.5" cy="17" r="2.2"/><path d="M8.7 7H15a2.5 2.5 0 0 1 0 5H9a2.5 2.5 0 0 0 0 5h6.3"/></svg>`,
  download: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11m0 0-4-4m4 4 4-4M5 18.5h14"/></svg>`,
  share: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 13.3 7.6 4.4M15.8 6.3l-7.6 4.4"/></svg>`,
  copy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2.2"/><path d="M5 15H4.5A2.5 2.5 0 0 1 2 12.5v-8A2.5 2.5 0 0 1 4.5 2h8A2.5 2.5 0 0 1 15 4.5V5"/></svg>`,
  check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5.5 12.5 4.2 4.2L18.5 7.5"/></svg>`,
  edit: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16.5 4.5a2.12 2.12 0 0 1 3 3L8.5 18.5 4 20l1.5-4.5L16.5 4.5z"/></svg>`,
  trash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9.5 4h5M7 7l1 12.5a1.5 1.5 0 0 0 1.5 1.5h5a1.5 1.5 0 0 0 1.5-1.5L17 7"/></svg>`,
  drag: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9.2" cy="6.5" r="1.45"/><circle cx="14.8" cy="6.5" r="1.45"/><circle cx="9.2" cy="12" r="1.45"/><circle cx="14.8" cy="12" r="1.45"/><circle cx="9.2" cy="17.5" r="1.45"/><circle cx="14.8" cy="17.5" r="1.45"/></svg>`,
  close: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>`,
  up: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 15 6-6 6 6"/></svg>`,
  down: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`,
  undo: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>`,
  cart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="19.5" r="1.5"/><circle cx="17.5" cy="19.5" r="1.5"/><path d="M3 4h2.5l2.2 10.5a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.46-1.15L21 7.5H6.2"/></svg>`,
  chevron: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6.5 9.5 5.5 5.5 5.5-5.5"/></svg>`,
};

const CARD_STYLES = `
:host {
  display: block;
  --cs-accent: #2c9264;
  --cs-accent-bright: #34d387;
  --cs-accent-hover: #237952;
  --cs-base: var(--ha-card-background, var(--card-background-color, #ffffff));
  --cs-text: var(--primary-text-color, #16221c);
  --cs-muted: var(--secondary-text-color, #66756e);
  --cs-danger: var(--error-color, #d94b4b);
  --cs-surface: color-mix(in srgb, var(--cs-base) 68%, color-mix(in srgb, var(--cs-accent) 9%, var(--cs-base)));
  --cs-glass: color-mix(in srgb, var(--cs-base) 72%, transparent);
  --cs-glass-strong: color-mix(in srgb, var(--cs-base) 84%, transparent);
  --cs-pill-bg: color-mix(in srgb, var(--cs-base) 92%, transparent);
  --cs-glass-border: color-mix(in srgb, var(--cs-base) 74%, var(--cs-text) 12%);
  --cs-divider: color-mix(in srgb, var(--cs-text) 9%, transparent);
  --cs-shadow-xs: 0 2px 8px rgba(18, 48, 34, 0.06);
  --cs-shadow-sm: 0 4px 14px rgba(18, 48, 34, 0.07);
  --cs-shadow-md: 0 8px 24px rgba(18, 48, 34, 0.08);
  --cs-radius: 16px;
  --cs-radius-lg: 20px;
}

* { box-sizing: border-box; }

ha-card {
  display: block;
  position: relative;
  padding: 16px;
  color: var(--cs-text);
  overflow: visible;
  border-radius: 24px;
  background:
    radial-gradient(circle at 86% 12%, color-mix(in srgb, var(--cs-accent) 22%, transparent) 0%, transparent 46%),
    radial-gradient(circle at 12% 72%, color-mix(in srgb, var(--cs-accent) 16%, transparent) 0%, transparent 48%),
    radial-gradient(circle at 88% 82%, color-mix(in srgb, #52b788 15%, transparent) 0%, transparent 44%),
    linear-gradient(
      160deg,
      color-mix(in srgb, var(--cs-accent) 8%, var(--cs-base)) 0%,
      color-mix(in srgb, var(--cs-accent) 4%, var(--cs-base)) 48%,
      color-mix(in srgb, var(--cs-accent) 11%, var(--cs-base)) 100%
    );
  border: 1px solid var(--cs-glass-border);
}

.cs-card.compact { padding: 11px; }
.cs-card.compact .header { padding: 12px 14px; border-radius: 16px; }
.cs-card.compact .item { min-height: 44px; padding: 6px 10px; }
.cs-card.compact .item-tile { width: 32px; height: 32px; border-radius: 9px; font-size: 1.05rem; }
.cs-card.compact .group { margin-top: 9px; border-radius: 16px; }

svg {
  width: 20px;
  height: 20px;
  display: block;
  pointer-events: none;
}

button {
  font: inherit;
  color: inherit;
  border: 0;
  background: transparent;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  border-radius: 12px;
  transition: background-color 0.16s ease, transform 0.12s ease, opacity 0.16s ease, box-shadow 0.16s ease;
  -webkit-tap-highlight-color: transparent;
}

button:active { transform: scale(0.97); }
button:focus-visible,
input:focus-visible,
select:focus-visible {
  outline: 2px solid var(--cs-accent);
  outline-offset: 2px;
}

[hidden] { display: none !important; }

/* Floating Glass Header Card */
.header {
  display: flex;
  flex-direction: column;
  padding: 15px 16px 14px;
  margin-bottom: 13px;
  border-radius: var(--cs-radius-lg);
  background: var(--cs-glass-strong);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  border: 1px solid var(--cs-glass-border);
  box-shadow: var(--cs-shadow-md), inset 0 1px 0 rgba(255, 255, 255, 0.35);
}

.header-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.header-info {
  min-width: 0;
  flex: 1;
}

.card-title {
  font-size: 1.32rem;
  font-weight: 800;
  letter-spacing: -0.025em;
  line-height: 1.18;
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pills {
  display: flex;
  align-items: center;
  gap: 7px;
  flex-wrap: wrap;
  margin-top: 8px;
}

.pill {
  font-size: 0.78rem;
  font-weight: 600;
  padding: 4px 11px;
  border-radius: 999px;
  background: var(--cs-pill-bg);
  color: var(--cs-text);
  border: 1px solid var(--cs-glass-border);
  box-shadow: var(--cs-shadow-xs);
}

.pill.cart {
  background: linear-gradient(135deg, #279465 0%, #34a876 100%);
  color: #ffffff;
  border-color: transparent;
  box-shadow: 0 3px 10px rgba(39, 148, 101, 0.30);
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.icon-btn {
  width: 42px;
  height: 42px;
  border-radius: 13px;
  background: var(--cs-pill-bg);
  color: var(--cs-text);
  border: 1px solid var(--cs-glass-border);
  box-shadow: var(--cs-shadow-xs);
  flex-shrink: 0;
}

.icon-btn:hover {
  background: color-mix(in srgb, var(--cs-accent) 10%, var(--cs-pill-bg));
  box-shadow: var(--cs-shadow-sm);
}

.icon-btn.active {
  background: linear-gradient(135deg, #279465 0%, #34a876 100%);
  color: #ffffff;
  border-color: transparent;
  box-shadow: 0 4px 12px rgba(39, 148, 101, 0.30);
}

.progress-track {
  height: 7px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--cs-accent) 15%, transparent);
  overflow: hidden;
  margin-top: 13px;
}

.progress-fill {
  height: 100%;
  width: 0;
  border-radius: 999px;
  background: linear-gradient(90deg, #1f8d5d 0%, #3bd68b 100%);
  box-shadow: 0 0 10px rgba(59, 214, 139, 0.45);
  transition: width 0.28s cubic-bezier(0.22, 1, 0.36, 1);
}

/* Quick-add composer */
.composer {
  position: relative;
  margin-bottom: 13px;
}

.composer-row {
  display: flex;
  gap: 9px;
  align-items: stretch;
}

.input-wrap {
  position: relative;
  flex: 1;
  min-width: 0;
  min-height: 48px;
  display: flex;
  align-items: center;
  border-radius: 15px;
  border: 1px solid var(--cs-glass-border);
  background: var(--cs-glass-strong);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  box-shadow: var(--cs-shadow-sm), inset 0 1px 0 rgba(255, 255, 255, 0.3);
  transition: border-color 0.16s ease, box-shadow 0.16s ease;
}

.input-wrap:focus-within {
  border-color: var(--cs-accent);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--cs-accent) 18%, transparent), var(--cs-shadow-sm);
}

.input-wrap input {
  flex: 1;
  min-width: 0;
  width: 100%;
  border: 0;
  background: transparent;
  color: var(--cs-text);
  font: inherit;
  font-size: 0.96rem;
  padding: 11px 14px;
  outline: none;
}

.input-wrap input::placeholder {
  color: var(--cs-muted);
  opacity: 0.85;
}

.cat-preview {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  margin-right: 7px;
  border-radius: 999px;
  font-size: 0.76rem;
  font-weight: 600;
  white-space: nowrap;
  max-width: 150px;
  overflow: hidden;
  text-overflow: ellipsis;
  background: var(--cs-pill-bg);
  color: var(--cs-text);
  border: 1px solid var(--cs-glass-border);
  flex-shrink: 0;
}

.cat-preview:hover { filter: brightness(0.96); }

.add-btn {
  width: 48px;
  min-width: 48px;
  min-height: 48px;
  padding: 0;
  background: linear-gradient(135deg, #2b9467 0%, #3ba877 100%);
  color: #ffffff;
  border-radius: 14px;
  font-weight: 700;
  box-shadow: 0 6px 16px rgba(43, 148, 103, 0.30);
  flex-shrink: 0;
}

.add-btn:hover {
  background: linear-gradient(135deg, #237f57 0%, #31986a 100%);
  box-shadow: 0 8px 20px rgba(43, 148, 103, 0.36);
}

.add-btn svg { width: 22px; height: 22px; }

.suggestions {
  position: absolute;
  left: 0;
  right: 57px;
  top: calc(100% + 6px);
  z-index: 20;
  background: var(--cs-pill-bg);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  border: 1px solid var(--cs-glass-border);
  border-radius: 15px;
  box-shadow: 0 12px 28px rgba(18, 48, 34, 0.16);
  overflow: hidden;
}

.suggestion-item {
  width: 100%;
  justify-content: space-between;
  padding: 10px 14px;
  border-radius: 0;
  text-align: left;
  font-size: 0.92rem;
}

.suggestion-item:hover,
.suggestion-item.selected {
  background: color-mix(in srgb, var(--cs-accent) 11%, transparent);
}

.suggestion-cat {
  font-size: 0.76rem;
  color: var(--cs-muted);
  white-space: nowrap;
}

.quick-cat-picker {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 8px;
  padding: 10px;
  border-radius: 15px;
  background: var(--cs-glass-strong);
  border: 1px solid var(--cs-glass-border);
  box-shadow: var(--cs-shadow-xs);
}

.quick-cat-chip {
  padding: 5px 11px;
  border-radius: 999px;
  font-size: 0.78rem;
  background: var(--cs-pill-bg);
  border: 1px solid var(--cs-glass-border);
}

.quick-cat-chip.active {
  border-color: var(--cs-accent);
  background: color-mix(in srgb, var(--cs-accent) 18%, var(--cs-pill-bg));
  font-weight: 600;
}

/* Filter Bar (All / Open / Checked) */
.filter-bar {
  display: flex;
  gap: 4px;
  padding: 4px;
  margin-bottom: 12px;
  border-radius: 15px;
  background: var(--cs-glass-strong);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border: 1px solid var(--cs-glass-border);
  box-shadow: var(--cs-shadow-xs);
}

.filter-btn {
  flex: 1;
  min-height: 34px;
  padding: 4px 10px;
  border-radius: 11px;
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--cs-muted);
  white-space: nowrap;
}

.filter-btn:hover {
  color: var(--cs-text);
  background: color-mix(in srgb, var(--cs-base) 45%, transparent);
}

.filter-btn.active {
  background: linear-gradient(135deg, #279465 0%, #34a876 100%);
  color: #ffffff;
  box-shadow: 0 3px 10px rgba(39, 148, 101, 0.28);
}

.filter-count {
  font-size: 0.74rem;
  opacity: 0.82;
}

.filter-btn.active .filter-count {
  opacity: 0.92;
}

.cs-card.compact .filter-bar {
  margin-bottom: 9px;
  padding: 3px;
}

.cs-card.compact .filter-btn {
  min-height: 30px;
  font-size: 0.78rem;
}

/* Status / Error Banner */
.banner {
  padding: 12px 14px;
  border-radius: 15px;
  background: color-mix(in srgb, var(--cs-danger) 14%, var(--cs-glass-strong));
  border: 1px solid color-mix(in srgb, var(--cs-danger) 30%, transparent);
  color: var(--cs-danger);
  font-size: 0.9rem;
  margin-bottom: 12px;
}

/* Floating Frosted-Glass Category Groups */
.group {
  border-radius: var(--cs-radius-lg);
  background: color-mix(in srgb, var(--cat-color, var(--cs-accent)) 6%, var(--cs-glass-strong));
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid var(--cs-glass-border);
  box-shadow: var(--cs-shadow-md), inset 0 1px 0 rgba(255, 255, 255, 0.32);
  margin-top: 12px;
  overflow: visible;
}

.group:first-child { margin-top: 0; }

.group-header {
  width: 100%;
  justify-content: space-between;
  padding: 12px 14px 10px;
  border-radius: var(--cs-radius-lg) var(--cs-radius-lg) 0 0;
  font-weight: 700;
  font-size: 0.98rem;
  letter-spacing: -0.01em;
}

.group.collapsed .group-header {
  border-radius: var(--cs-radius-lg);
  padding-bottom: 12px;
}

.group-title {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.group-bar {
  width: 4.5px;
  height: 20px;
  border-radius: 999px;
  background: var(--cat-color, var(--cs-accent));
  flex-shrink: 0;
}

.group-meta {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--cs-muted);
  font-size: 0.78rem;
  font-weight: 700;
}

.group-meta svg {
  width: 18px;
  height: 18px;
  transition: transform 0.2s ease;
}

.group-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 26px;
  padding: 2px 9px;
  border-radius: 999px;
  font-size: 0.78rem;
  font-weight: 700;
  background: color-mix(in srgb, var(--cat-color, var(--cs-accent)) 22%, transparent);
  color: color-mix(in srgb, var(--cat-color, var(--cs-accent)) 68%, var(--cs-text));
}

.group.collapsed .group-meta svg { transform: rotate(-90deg); }
.group.collapsed .group-items { display: none; }

.group-items {
  padding: 0 10px 8px;
}

/* Item Rows */
.item {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 54px;
  padding: 7px 6px;
  border-radius: 14px;
  transition: background-color 0.16s ease, box-shadow 0.16s ease, transform 0.16s ease;
}

.item + .item::before {
  content: "";
  position: absolute;
  top: 0;
  left: 92px;
  right: 8px;
  height: 1px;
  background: var(--cs-divider);
  pointer-events: none;
}

.item.tap-row { cursor: pointer; }
.item.tap-row:hover {
  background: color-mix(in srgb, var(--cs-base) 42%, transparent);
}

.item.in-cart .item-name {
  text-decoration: line-through;
  color: var(--cs-muted);
}

.item.in-cart .item-note {
  opacity: 0.78;
}

.item.flash {
  animation: cs-flash 0.9s ease;
}

@keyframes cs-flash {
  0%, 100% { background: transparent; }
  30% { background: color-mix(in srgb, var(--cs-accent) 22%, transparent); }
}

.item.dragging {
  background: var(--cs-pill-bg);
  border: 1px solid var(--cs-glass-border);
  border-radius: 16px;
  box-shadow: 0 14px 32px rgba(18, 48, 34, 0.18);
  transform: rotate(-1deg) scale(1.015);
  z-index: 10;
}

.item.dragging::before { display: none; }

.check-btn {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  flex-shrink: 0;
}

.check-circle {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  border: 1.8px solid color-mix(in srgb, var(--cs-muted) 55%, transparent);
  background: color-mix(in srgb, var(--cs-base) 50%, transparent);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease;
}

.check-circle svg {
  width: 13px;
  height: 13px;
  color: #ffffff;
  opacity: 0;
  transform: scale(0.5);
  transition: opacity 0.16s ease, transform 0.16s ease;
}

.item.in-cart .check-circle {
  background: linear-gradient(135deg, #21b266 0%, #2fc575 100%);
  border-color: transparent;
  box-shadow: 0 2px 8px rgba(33, 178, 102, 0.35);
}

.item.in-cart .check-circle svg {
  opacity: 1;
  transform: scale(1);
}

.item-tile {
  width: 38px;
  height: 38px;
  border-radius: 11px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 1.28rem;
  line-height: 1;
  background: color-mix(in srgb, var(--cat-color, var(--cs-accent)) 16%, var(--cs-pill-bg));
  border: 1.5px solid var(--cs-glass-border);
  box-shadow: var(--cs-shadow-xs);
  flex-shrink: 0;
  user-select: none;
}

.item-body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 1px 0;
}

.item-main {
  display: flex;
  align-items: center;
  gap: 7px;
  flex-wrap: wrap;
}

.qty-badge {
  font-size: 0.76rem;
  font-weight: 600;
  padding: 2px 9px;
  border-radius: 999px;
  background: var(--cs-pill-bg);
  border: 1px solid var(--cs-glass-border);
  box-shadow: var(--cs-shadow-xs);
  color: var(--cs-muted);
  white-space: nowrap;
}

.item-name {
  font-size: 0.96rem;
  font-weight: 500;
  overflow-wrap: anywhere;
}

.item-note {
  font-size: 0.78rem;
  color: var(--cs-muted);
  overflow-wrap: anywhere;
}

.row-btn {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  color: var(--cs-muted);
  opacity: 0.78;
  flex-shrink: 0;
}

.row-btn svg { width: 17px; height: 17px; }

.row-btn:hover {
  opacity: 1;
  color: var(--cs-text);
  background: var(--cs-pill-bg);
}

.row-btn.danger:hover {
  opacity: 1;
  color: var(--cs-danger);
  background: color-mix(in srgb, var(--cs-danger) 12%, transparent);
}

.grip {
  width: 28px;
  height: 32px;
  border-radius: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--cs-muted);
  opacity: 0.55;
  cursor: grab;
  touch-action: pan-y;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
  transition: opacity 0.16s ease, color 0.16s ease, background-color 0.16s ease, transform 0.16s ease;
  flex-shrink: 0;
}

.grip svg { width: 18px; height: 18px; }
.grip:hover { opacity: 1; }
.grip.holding {
  opacity: 1;
  color: var(--cs-accent);
  background: color-mix(in srgb, var(--cs-accent) 16%, transparent);
  transform: scale(1.08);
}
.item.dragging .grip,
.route-row.dragging .grip {
  touch-action: none;
  cursor: grabbing;
  opacity: 1;
  color: var(--cs-accent);
}

/* Empty state */
.empty-state {
  text-align: center;
  padding: 28px 16px;
  border-radius: var(--cs-radius-lg);
  background: var(--cs-glass-strong);
  border: 1px solid var(--cs-glass-border);
  box-shadow: var(--cs-shadow-sm);
  color: var(--cs-muted);
}

.empty-icon {
  font-size: 2.1rem;
  margin-bottom: 6px;
}

.empty-title {
  font-weight: 700;
  color: var(--cs-text);
  margin-bottom: 3px;
}

.empty-sub {
  font-size: 0.85rem;
}

/* Checkout Bar */
.checkout-bar {
  display: flex;
  gap: 10px;
  margin-top: 15px;
}

.checkout-btn {
  flex: 1;
  min-height: 48px;
  padding: 0 18px;
  background: linear-gradient(135deg, #2b9467 0%, #3aa877 100%);
  color: #ffffff;
  font-weight: 700;
  font-size: 0.96rem;
  border-radius: 15px;
  box-shadow: 0 6px 18px rgba(43, 148, 103, 0.30);
}

.checkout-btn:hover {
  background: linear-gradient(135deg, #237f57 0%, #31986a 100%);
  box-shadow: 0 8px 22px rgba(43, 148, 103, 0.36);
}

.secondary-btn {
  min-height: 48px;
  padding: 0 22px;
  background: var(--cs-glass-strong);
  color: var(--cs-text);
  border: 1px solid var(--cs-glass-border);
  box-shadow: var(--cs-shadow-sm);
  font-weight: 600;
  font-size: 0.94rem;
  border-radius: 15px;
}

.secondary-btn:hover {
  background: var(--cs-pill-bg);
}

/* History / Recently bought */
.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 16px 2px 9px;
}

.section-title {
  font-size: 0.78rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--cs-muted);
  margin: 0;
}

.link-btn {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--cs-accent);
  padding: 4px 8px;
  border-radius: 999px;
}

.link-btn:hover {
  background: color-mix(in srgb, var(--cs-accent) 12%, transparent);
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.chip {
  min-height: 36px;
  padding: 5px 14px;
  border-radius: 999px;
  background: var(--cs-glass-strong);
  border: 1px solid var(--cs-glass-border);
  box-shadow: var(--cs-shadow-xs);
  font-size: 0.88rem;
  font-weight: 500;
  color: var(--cs-text);
}

.chip:hover {
  background: color-mix(in srgb, var(--cs-accent) 14%, var(--cs-pill-bg));
  border-color: color-mix(in srgb, var(--cs-accent) 35%, var(--cs-glass-border));
}

/* Store Route / Category Manager */
.manager-panel {
  border-radius: var(--cs-radius-lg);
  background: var(--cs-glass-strong);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid var(--cs-glass-border);
  box-shadow: var(--cs-shadow-md);
  padding: 14px;
  margin-bottom: 12px;
}

.manager-panel h4 {
  margin: 0 0 10px;
  font-size: 0.94rem;
  font-weight: 700;
}

.form-row {
  display: flex;
  gap: 8px;
  align-items: center;
}

.field-input,
.field-select {
  flex: 1;
  min-width: 0;
  font: inherit;
  padding: 10px 12px;
  border-radius: 12px;
  border: 1px solid var(--cs-glass-border);
  background: var(--cs-pill-bg);
  color: var(--cs-text);
}

.field-input.icon-input {
  flex: 0 0 54px;
  text-align: center;
  font-size: 1.15rem;
  padding: 8px 4px;
}

.field-error {
  margin-top: 6px;
  font-size: 0.82rem;
  color: var(--cs-danger);
  font-weight: 500;
}

.color-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  margin-top: 10px;
}

.color-swatch {
  width: 25px;
  height: 25px;
  border-radius: 50%;
  border: 2px solid transparent;
  padding: 0;
  box-shadow: var(--cs-shadow-xs);
}

.color-swatch.active {
  border-color: var(--cs-text);
  transform: scale(1.14);
}

.icon-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-top: 10px;
  max-height: 124px;
  overflow-y: auto;
}

.icon-choice {
  width: 36px;
  height: 36px;
  font-size: 1.18rem;
  background: var(--cs-pill-bg);
  border: 1px solid var(--cs-glass-border);
  border-radius: 10px;
}

.icon-choice.active {
  border-color: var(--cs-accent);
  background: color-mix(in srgb, var(--cs-accent) 16%, var(--cs-pill-bg));
}

.route-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.route-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 15px;
  background: var(--cs-glass-strong);
  border: 1px solid var(--cs-glass-border);
  box-shadow: var(--cs-shadow-xs);
}

.route-row.dragging {
  background: var(--cs-pill-bg);
  box-shadow: 0 12px 28px rgba(18, 48, 34, 0.18);
  transform: rotate(-0.8deg) scale(1.01);
  z-index: 5;
}

.route-index {
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--cs-muted);
  width: 20px;
  text-align: right;
  flex-shrink: 0;
}

.route-name {
  flex: 1;
  min-width: 0;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.confirm-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  padding: 11px 14px;
  border-radius: 15px;
  background: color-mix(in srgb, var(--cs-danger) 12%, var(--cs-pill-bg));
  border: 1px solid color-mix(in srgb, var(--cs-danger) 35%, transparent);
  margin-bottom: 10px;
  font-size: 0.88rem;
}

.confirm-actions {
  display: flex;
  gap: 6px;
}

.danger-btn {
  min-height: 36px;
  padding: 0 14px;
  background: var(--cs-danger);
  color: #ffffff;
  font-weight: 600;
  border-radius: 11px;
}

.small-btn {
  min-height: 36px;
  padding: 0 14px;
  background: var(--cs-surface);
  border: 1px solid var(--cs-glass-border);
  color: var(--cs-text);
  font-weight: 600;
  border-radius: 11px;
}

.primary-small-btn {
  min-height: 38px;
  padding: 0 14px;
  background: linear-gradient(135deg, #2b9467 0%, #3aa877 100%);
  color: #ffffff;
  font-weight: 600;
  border-radius: 11px;
  box-shadow: 0 3px 10px rgba(43, 148, 103, 0.28);
}

/* Modal Sheet (Item Edit & Android Export) */
.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 999;
  background: rgba(12, 26, 20, 0.42);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}

.modal-card {
  width: 100%;
  max-width: 420px;
  background: var(--cs-pill-bg);
  color: var(--cs-text);
  border-radius: 22px;
  padding: 18px;
  box-shadow: 0 20px 48px rgba(10, 32, 22, 0.28);
  border: 1px solid var(--cs-glass-border);
}

.modal-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.modal-head h3 {
  margin: 0;
  font-size: 1.06rem;
  font-weight: 700;
}

.modal-field {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin-bottom: 12px;
}

.modal-field label {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--cs-muted);
}

.modal-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 16px;
}

.modal-footer-right {
  display: flex;
  gap: 8px;
}

/* Toast */
.toast {
  position: sticky;
  bottom: 8px;
  margin-top: 12px;
  padding: 11px 14px;
  border-radius: 14px;
  background: #1a2822;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  font-size: 0.88rem;
  box-shadow: 0 8px 24px rgba(10, 28, 20, 0.30);
  z-index: 15;
}

.toast-action {
  color: #5ee3a0;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 8px;
  white-space: nowrap;
}

.toast-action:hover { background: rgba(255, 255, 255, 0.12); }

/* Export Modal */
.export-summary {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 12px;
}

.export-option {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 14px;
  background: var(--cs-surface);
  border: 1px solid var(--cs-glass-border);
  margin-bottom: 8px;
  cursor: pointer;
}

.export-option-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: 0.88rem;
  font-weight: 600;
}

.export-option-sub {
  font-size: 0.76rem;
  font-weight: 400;
  color: var(--cs-muted);
  line-height: 1.3;
}

.export-option input {
  width: 18px;
  height: 18px;
  margin-top: 2px;
  accent-color: var(--cs-accent);
  flex-shrink: 0;
}

.export-hint {
  font-size: 0.78rem;
  line-height: 1.4;
  color: var(--cs-muted);
  padding: 10px 12px;
  border-radius: 14px;
  border: 1px solid var(--cs-divider);
  margin: 10px 0 14px;
}

.export-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.export-actions-secondary {
  display: flex;
  gap: 8px;
}

.export-actions-secondary > button {
  flex: 1;
}

/* Multi-List Switcher Strip & List Manager */
.list-tabs {
  display: flex;
  align-items: center;
  gap: 7px;
  overflow-x: auto;
  scrollbar-width: none;
  padding: 2px 1px 4px;
  margin-bottom: 10px;
}

.list-tabs::-webkit-scrollbar {
  display: none;
}

.list-tab {
  min-height: 36px;
  padding: 5px 13px;
  border-radius: 999px;
  background: var(--cs-glass-strong);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border: 1px solid var(--cs-glass-border);
  box-shadow: var(--cs-shadow-xs);
  font-size: 0.84rem;
  font-weight: 600;
  color: var(--cs-text);
  white-space: nowrap;
  flex-shrink: 0;
}

.list-tab:hover {
  background: color-mix(in srgb, var(--cs-accent) 11%, var(--cs-pill-bg));
}

.list-tab.active {
  background: linear-gradient(135deg, #279465 0%, #34a876 100%);
  color: #ffffff;
  border-color: transparent;
  box-shadow: 0 4px 12px rgba(39, 148, 101, 0.28);
}

.list-tab-count {
  font-size: 0.72rem;
  font-weight: 700;
  padding: 1px 7px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--cs-text) 10%, transparent);
  color: var(--cs-muted);
}

.list-tab.active .list-tab-count {
  background: rgba(255, 255, 255, 0.22);
  color: #ffffff;
}

.list-tab-add {
  width: 34px;
  min-width: 34px;
  height: 34px;
  padding: 0;
  border-radius: 999px;
  background: var(--cs-glass-strong);
  border: 1px dashed var(--cs-glass-border);
  color: var(--cs-muted);
  flex-shrink: 0;
}

.list-tab-add svg {
  width: 17px;
  height: 17px;
}

.list-tab-add:hover {
  color: var(--cs-accent);
  border-color: var(--cs-accent);
  background: color-mix(in srgb, var(--cs-accent) 10%, var(--cs-pill-bg));
}

.cs-card.compact .list-tabs {
  margin-bottom: 8px;
}

.cs-card.compact .list-tab {
  min-height: 32px;
  padding: 4px 11px;
  font-size: 0.8rem;
}

.manager-hint {
  font-size: 0.78rem;
  color: var(--cs-muted);
  margin: -4px 0 10px;
  line-height: 1.35;
}

.list-row.active-list {
  border-color: color-mix(in srgb, var(--cs-accent) 55%, var(--cs-glass-border));
  background: color-mix(in srgb, var(--cs-accent) 9%, var(--cs-glass-strong));
}

.list-row-main {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 10px;
  justify-content: flex-start;
  text-align: left;
  padding: 2px 4px;
  border-radius: 10px;
}

.list-row-main:hover {
  background: color-mix(in srgb, var(--cs-base) 40%, transparent);
}

.list-row-icon {
  font-size: 1.24rem;
  line-height: 1;
  flex-shrink: 0;
}

.list-row-text {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.list-row-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 600;
  font-size: 0.94rem;
  min-width: 0;
}

.list-row-title-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.list-row-sub {
  font-size: 0.74rem;
  color: var(--cs-muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.list-badge {
  font-size: 0.68rem;
  font-weight: 700;
  padding: 1px 7px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--cs-accent) 18%, transparent);
  color: var(--cs-accent);
  flex-shrink: 0;
}

.confirm-bar-stack {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
}

.confirm-checkbox {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.82rem;
  color: var(--cs-text);
  cursor: pointer;
}

.confirm-checkbox input {
  width: 16px;
  height: 16px;
  accent-color: var(--cs-danger);
  flex-shrink: 0;
}

.confirm-note {
  font-size: 0.78rem;
  color: var(--cs-muted);
}

/* Per-list Category Scope Switcher */
.scope-toggle {
  display: flex;
  gap: 4px;
  padding: 4px;
  border-radius: 13px;
  background: var(--cs-surface);
  border: 1px solid var(--cs-glass-border);
  margin-bottom: 10px;
}

.scope-btn {
  flex: 1;
  min-height: 34px;
  padding: 4px 10px;
  border-radius: 10px;
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--cs-muted);
  white-space: nowrap;
}

.scope-btn:hover {
  color: var(--cs-text);
  background: color-mix(in srgb, var(--cs-base) 45%, transparent);
}

.scope-btn.active {
  background: linear-gradient(135deg, #279465 0%, #34a876 100%);
  color: #ffffff;
  box-shadow: 0 3px 10px rgba(39, 148, 101, 0.28);
}

.scope-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
}

.scope-actions > button {
  flex: 1;
  min-width: 150px;
  font-size: 0.82rem;
}

.scope-checkbox {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.84rem;
  font-weight: 500;
  color: var(--cs-text);
  cursor: pointer;
  margin-top: 2px;
}

.scope-checkbox input {
  width: 17px;
  height: 17px;
  accent-color: var(--cs-accent);
  flex-shrink: 0;
}

.list-badge.custom-cat {
  background: color-mix(in srgb, #5c89d6 18%, transparent);
  color: color-mix(in srgb, #5c89d6 75%, var(--cs-text));
}

.list-cat-mode-row {
  margin-top: 8px;
}
`;

const BaseHTMLElement = typeof HTMLElement !== "undefined" ? HTMLElement : class {};

class CartSmartCard extends BaseHTMLElement {
  constructor() {
    super();
    this._hass = null;
    this._config = {
      entity: "",
      title: "",
      show_header: true,
      show_lists: true,
      show_history: true,
      tap_row_to_check: true,
      compact: false,
    };
    this._items = [];
    this._meta = {
      cart: {},
      learned: {},
      order: [],
      custom: [],
      edits: {},
      lists: [],
      list_categories: {},
    };
    this._subscribedEntity = null;
    this._todoUnsub = null;
    this._metaUnsub = null;
    this._error = null;
    this._loading = true;
    this._routeMode = false;
    this._listsMode = false;
    this._activeEntity = null;
    this._activeListKey = null;
    this._editingListEntity = null;
    this._pendingDeleteList = null;
    this._pendingDeleteHaList = true;
    this._listFormError = null;
    this._listBusy = false;
    this._lastListTabsKey = null;
    this._collapsed = new Set();
    this._collapsedEntity = null;
    this._filterMode = "all";
    this._filterEntity = null;
    this._showAllHistory = false;
    this._dragging = false;
    this._cancelPendingDrag = null;
    this._suppressNextClick = false;
    this._editingItem = null;
    this._exportModalOpen = false;
    this._exportIncludeHistory = true;
    this._exportIncludeMetadata = true;
    this._editingCategoryId = null;
    this._selectedColor = COLOR_PALETTE[0];
    this._pendingDeleteCategory = null;
    this._pendingResetListCats = false;
    this._pendingCategoryOverride = null;
    this._showQuickCatPicker = false;
    this._suggestionIndex = -1;
    this._toastTimer = null;
    this._toast = null;
    this._flashUid = null;
    this._shellBuilt = false;
  }

  static getConfigElement() {
    return document.createElement("cartsmart-card-editor");
  }

  static getStubConfig(hass) {
    const todoEntity =
      hass?.states &&
      Object.keys(hass.states).find((id) => id.startsWith("todo."));
    return {
      entity: todoEntity || DEFAULT_ENTITY,
    };
  }

  setConfig(config) {
    const nextConfig = {
      entity: "",
      title: "",
      show_header: true,
      show_lists: true,
      show_history: true,
      tap_row_to_check: true,
      compact: false,
      ...(config || {}),
    };
    const prevEntity = this._resolveEntity();
    this._config = nextConfig;
    if (this._config.show_lists === false) {
      this._activeEntity = null;
      this._activeListKey = null;
      this._listsMode = false;
    } else {
      const storageKey = this._activeListStorageKey();
      if (this._activeListKey !== storageKey) {
        this._loadActiveEntity();
      }
    }
    const nextEntity = this._resolveEntity();
    if (this._collapsedEntity !== nextEntity) {
      this._loadCollapsedState(nextEntity);
    }
    if (this._filterEntity !== nextEntity) {
      this._loadFilterState(nextEntity);
    }

    if (this._shellBuilt) {
      this._applyCardFlags();
      if (prevEntity !== nextEntity) {
        this._resubscribeTodo();
      }
      this._render();
    }
  }

  getCardSize() {
    return 6;
  }

  getGridOptions() {
    return {
      columns: 12,
      min_columns: 6,
      rows: "auto",
      min_rows: 3,
    };
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._shellBuilt) {
      this._buildShell();
    }
    this._ensureSubscriptions();
    this._renderHeaderTitle();
    this._renderListTabs();
  }

  connectedCallback() {
    if (this._hass) {
      if (!this._shellBuilt) this._buildShell();
      this._ensureSubscriptions();
    }
  }

  disconnectedCallback() {
    this._cancelPendingDrag?.();
    this._unsubscribeAll();
    if (this._toastTimer) {
      clearTimeout(this._toastTimer);
      this._toastTimer = null;
    }
  }

  _baseEntity() {
    return (
      this._config.entity ||
      this._meta.default_entity ||
      this._meta.lists?.[0]?.entity_id ||
      DEFAULT_ENTITY
    );
  }

  _activeListStorageKey() {
    return `cartsmart:active_list:${this._config.entity || "default"}`;
  }

  _loadActiveEntity() {
    const key = this._activeListStorageKey();
    this._activeListKey = key;
    try {
      if (typeof localStorage === "undefined") {
        this._activeEntity = null;
        return;
      }
      const raw = localStorage.getItem(key);
      if (typeof raw === "string" && raw.startsWith("todo.") && raw.length > 5) {
        this._activeEntity = raw;
      } else {
        this._activeEntity = null;
      }
    } catch {
      this._activeEntity = null;
    }
  }

  _saveActiveEntity() {
    const key = this._activeListStorageKey();
    this._activeListKey = key;
    try {
      if (typeof localStorage === "undefined") return;
      if (!this._activeEntity || this._activeEntity === this._baseEntity()) {
        localStorage.removeItem(key);
      } else {
        localStorage.setItem(key, this._activeEntity);
      }
    } catch {
      // Ignore storage quota or private-mode restrictions
    }
  }

  _getManagedLists() {
    const raw = Array.isArray(this._meta.lists) ? this._meta.lists : [];
    if (raw.length > 0) {
      return raw
        .filter((l) => l && typeof l.entity_id === "string" && l.entity_id.startsWith("todo."))
        .map((l) => ({
          entity_id: l.entity_id,
          name:
            (typeof l.name === "string" && l.name.trim()) ||
            this._hass?.states?.[l.entity_id]?.attributes?.friendly_name ||
            l.entity_id.replace(/^todo\./, ""),
          icon: (typeof l.icon === "string" && l.icon.trim()) || DEFAULT_LIST_ICON,
          managed: Boolean(l.managed),
        }));
    }
    const base = this._baseEntity();
    const stateName = this._hass?.states?.[base]?.attributes?.friendly_name;
    return [
      {
        entity_id: base,
        name: stateName || this._config.title || "Einkaufsliste",
        icon: DEFAULT_LIST_ICON,
        managed: false,
      },
    ];
  }

  _resolveEntity() {
    const base = this._baseEntity();
    if (this._config.show_lists === false) {
      return base;
    }
    const lists = Array.isArray(this._meta.lists) ? this._meta.lists : [];
    if (this._activeEntity) {
      if (lists.length === 0) {
        return this._activeEntity;
      }
      if (
        lists.some((l) => l.entity_id === this._activeEntity) ||
        this._activeEntity === this._config.entity
      ) {
        return this._activeEntity;
      }
      return lists[0].entity_id;
    }
    if (this._config.entity) {
      return this._config.entity;
    }
    if (this._meta.default_entity) {
      return this._meta.default_entity;
    }
    if (lists.length > 0) {
      return lists[0].entity_id;
    }
    return DEFAULT_ENTITY;
  }

  _switchList(entityId, { closeManager = false } = {}) {
    if (typeof entityId !== "string" || !entityId.startsWith("todo.")) return;
    const prevEntity = this._resolveEntity();
    this._activeEntity = entityId;
    this._saveActiveEntity();
    if (closeManager) {
      this._listsMode = false;
      this._editingListEntity = null;
      this._pendingDeleteList = null;
    }
    const nextEntity = this._resolveEntity();
    if (this._collapsedEntity !== nextEntity) {
      this._loadCollapsedState(nextEntity);
    }
    if (this._filterEntity !== nextEntity) {
      this._loadFilterState(nextEntity);
    }
    if (prevEntity !== nextEntity) {
      this._items = [];
      this._showAllHistory = false;
      this._editingItem = null;
      this._editingCategoryId = null;
      this._pendingDeleteCategory = null;
      this._pendingResetListCats = false;
      this._resubscribeTodo();
    }
    this._render();
  }

  _collapsedStorageKey(entityId = this._resolveEntity()) {
    return `cartsmart:collapsed:${entityId}`;
  }

  _loadCollapsedState(entityId = this._resolveEntity()) {
    this._collapsedEntity = entityId;
    try {
      if (typeof localStorage === "undefined") {
        this._collapsed = new Set();
        return;
      }
      const raw = localStorage.getItem(this._collapsedStorageKey(entityId));
      if (!raw) {
        this._collapsed = new Set();
        return;
      }
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        this._collapsed = new Set(
          parsed.filter((id) => typeof id === "string" && id.trim())
        );
      } else {
        this._collapsed = new Set();
      }
    } catch {
      this._collapsed = new Set();
    }
  }

  _saveCollapsedState(entityId = this._resolveEntity()) {
    this._collapsedEntity = entityId;
    try {
      if (typeof localStorage === "undefined") return;
      const key = this._collapsedStorageKey(entityId);
      if (this._collapsed.size === 0) {
        localStorage.removeItem(key);
      } else {
        localStorage.setItem(key, JSON.stringify([...this._collapsed]));
      }
    } catch {
      // Ignore storage quota or private-mode restrictions
    }
  }

  _filterStorageKey(entityId = this._resolveEntity()) {
    return `cartsmart:filter:${entityId}`;
  }

  _loadFilterState(entityId = this._resolveEntity()) {
    this._filterEntity = entityId;
    try {
      if (typeof localStorage === "undefined") {
        this._filterMode = "all";
        return;
      }
      const raw = localStorage.getItem(this._filterStorageKey(entityId));
      this._filterMode = VALID_FILTERS.has(raw) ? raw : "all";
    } catch {
      this._filterMode = "all";
    }
  }

  _saveFilterState(entityId = this._resolveEntity()) {
    this._filterEntity = entityId;
    try {
      if (typeof localStorage === "undefined") return;
      const key = this._filterStorageKey(entityId);
      if (this._filterMode === "all") {
        localStorage.removeItem(key);
      } else {
        localStorage.setItem(key, this._filterMode);
      }
    } catch {
      // Ignore storage quota or private-mode restrictions
    }
  }

  _setFilterMode(mode) {
    const next = VALID_FILTERS.has(mode) ? mode : "all";
    if (this._filterMode === next) return;
    this._filterMode = next;
    this._saveFilterState();
    this._renderFilterBar();
    this._renderContent();
  }

  _getFilteredOpenItems() {
    const open = this._items.filter((i) => i.status === "needs_action");
    const cart = this._meta.cart || {};
    if (this._filterMode === "open") {
      return open.filter((i) => !cart[i.uid]);
    }
    if (this._filterMode === "cart") {
      return open.filter((i) => Boolean(cart[i.uid]));
    }
    return open;
  }

  _ensureSubscriptions() {
    if (!this._hass?.connection || !this.isConnected) return;

    if (!this._metaUnsub) {
      this._metaUnsub = this._hass.connection
        .subscribeMessage(
          (msg) => {
            const prevResolved = this._resolveEntity();
            this._meta = {
              cart: {},
              learned: {},
              order: [],
              custom: [],
              edits: {},
              lists: [],
              list_categories: {},
              ...msg,
            };
            if (
              this._activeEntity &&
              Array.isArray(this._meta.lists) &&
              this._meta.lists.length > 0 &&
              !this._meta.lists.some((l) => l.entity_id === this._activeEntity) &&
              this._activeEntity !== this._config.entity
            ) {
              this._activeEntity = this._meta.lists[0].entity_id;
              this._saveActiveEntity();
            }
            const resolved = this._resolveEntity();
            if (this._collapsedEntity !== resolved) {
              this._loadCollapsedState(resolved);
            }
            if (this._filterEntity !== resolved) {
              this._loadFilterState(resolved);
            }
            if (prevResolved !== resolved || this._subscribedEntity !== resolved) {
              this._items = [];
              this._resubscribeTodo();
            }
            this._render();
          },
          { type: "cartsmart/subscribe" }
        )
        .catch((err) => {
          this._metaUnsub = null;
          this._error = `CartSmart-Verbindung fehlgeschlagen: ${err?.message || err}`;
          this._render();
        });
    }

    const targetEntity = this._resolveEntity();
    if (this._collapsedEntity !== targetEntity) {
      this._loadCollapsedState(targetEntity);
    }
    if (this._filterEntity !== targetEntity) {
      this._loadFilterState(targetEntity);
    }
    if (!this._todoUnsub || this._subscribedEntity !== targetEntity) {
      this._resubscribeTodo();
    }
  }

  _resubscribeTodo() {
    if (this._todoUnsub) {
      this._todoUnsub.then((unsub) => unsub?.()).catch(() => {});
      this._todoUnsub = null;
    }
    this._subscribedEntity = null;
    if (!this._hass?.connection || !this.isConnected) return;

    const entityId = this._resolveEntity();
    this._subscribedEntity = entityId;
    this._loading = true;
    this._error = null;

    this._todoUnsub = this._hass.connection
      .subscribeMessage(
        (msg) => {
          this._items = Array.isArray(msg?.items) ? msg.items : [];
          this._loading = false;
          this._error = null;
          this._render();
        },
        { type: "todo/item/subscribe", entity_id: entityId }
      )
      .catch((err) => {
        this._todoUnsub = null;
        this._loading = false;
        this._error = `Liste "${entityId}" konnte nicht geladen werden (${err?.message || "nicht gefunden"}).`;
        this._render();
      });
  }

  _unsubscribeAll() {
    if (this._todoUnsub) {
      this._todoUnsub.then((unsub) => unsub?.()).catch(() => {});
      this._todoUnsub = null;
    }
    if (this._metaUnsub) {
      this._metaUnsub.then((unsub) => unsub?.()).catch(() => {});
      this._metaUnsub = null;
    }
    this._subscribedEntity = null;
  }

  async _updateMeta(payload) {
    try {
      await this._hass.callWS({ type: "cartsmart/update", ...payload });
    } catch (err) {
      this._showToast(`Speichern fehlgeschlagen: ${err?.message || err}`);
    }
  }

  async _updateCategoryMeta(payload) {
    const entityId = this._resolveEntity();
    if (this._hasCustomCategories(entityId)) {
      await this._updateMeta({ entity_id: entityId, ...payload });
    } else {
      await this._updateMeta(payload);
    }
  }

  async _setListCategoriesMode({ mode, useBuiltins, copyFromGlobal = false }) {
    const entityId = this._resolveEntity();
    const cfg = { entity_id: entityId, mode };
    if (typeof useBuiltins === "boolean") {
      cfg.use_builtins = useBuiltins;
    }
    if (copyFromGlobal) {
      cfg.copy_from_global = true;
    }
    this._editingCategoryId = null;
    this._pendingDeleteCategory = null;
    this._pendingResetListCats = false;
    await this._updateMeta({ list_categories_mode: cfg });
  }

  async _callTodo(service, data) {
    try {
      await this._hass.callService("todo", service, data, {
        entity_id: this._resolveEntity(),
      });
      return true;
    } catch (err) {
      this._showToast(`Aktion fehlgeschlagen: ${err?.message || err}`);
      return false;
    }
  }

  _hasCustomCategories(entityId = this._resolveEntity()) {
    const map = this._meta.list_categories;
    return Boolean(map && typeof map === "object" && Object.hasOwn(map, entityId));
  }

  _getCategoryScope(entityId = this._resolveEntity()) {
    const perList = this._meta.list_categories?.[entityId];
    if (perList && typeof perList === "object") {
      return {
        isCustom: true,
        useBuiltins: perList.use_builtins !== false,
        custom: Array.isArray(perList.custom) ? perList.custom : [],
        order: Array.isArray(perList.order) ? perList.order : [],
        edits: perList.edits && typeof perList.edits === "object" ? perList.edits : {},
        learned: perList.learned && typeof perList.learned === "object" ? perList.learned : {},
      };
    }
    return {
      isCustom: false,
      useBuiltins: true,
      custom: Array.isArray(this._meta.custom) ? this._meta.custom : [],
      order: Array.isArray(this._meta.order) ? this._meta.order : [],
      edits: this._meta.edits && typeof this._meta.edits === "object" ? this._meta.edits : {},
      learned: this._meta.learned && typeof this._meta.learned === "object" ? this._meta.learned : {},
    };
  }

  _getCustomCategories() {
    return this._getCategoryScope().custom;
  }

  _getCategoryId(cat) {
    return cat.id || cat.name;
  }

  _getAllCategoryIds() {
    const scope = this._getCategoryScope();
    const builtins = scope.useBuiltins
      ? DEFAULT_CATEGORIES.map((c) => c.id).filter((id) => id !== FALLBACK_CATEGORY)
      : [];
    const customIds = scope.custom.map((c) => this._getCategoryId(c));
    return [...builtins, ...customIds, FALLBACK_CATEGORY];
  }

  _isCategoryHidden(id) {
    return Boolean(this._getCategoryScope().edits?.[id]?.hidden);
  }

  _isBuiltinCategory(id) {
    return Object.hasOwn(DEFAULT_CATEGORY_MAP, id);
  }

  _hasBuiltinEdits(id) {
    const edit = this._getCategoryScope().edits?.[id];
    return Boolean(edit && (edit.name || edit.icon || edit.color));
  }

  _getOrderedCategories() {
    const scope = this._getCategoryScope();
    const visible = this._getAllCategoryIds().filter((id) => !this._isCategoryHidden(id));
    const savedOrder = scope.order;
    const ordered = savedOrder.filter((id) => visible.includes(id));

    for (const id of visible) {
      if (!ordered.includes(id)) {
        const fallbackIdx = ordered.indexOf(FALLBACK_CATEGORY);
        ordered.splice(fallbackIdx < 0 ? ordered.length : fallbackIdx, 0, id);
      }
    }
    return ordered;
  }

  _getCategoryInfo(id) {
    const scope = this._getCategoryScope();
    if (this._isBuiltinCategory(id)) {
      const base = DEFAULT_CATEGORY_MAP[id];
      const edit = scope.edits?.[id] || {};
      return {
        id,
        name: edit.name || base.id,
        icon: edit.icon || base.icon,
        color: edit.color || base.color,
      };
    }

    const customList = scope.custom;
    const index = customList.findIndex((c) => this._getCategoryId(c) === id);
    const found = customList[index];
    if (!found) {
      const fallback = DEFAULT_CATEGORY_MAP[FALLBACK_CATEGORY];
      return { id: FALLBACK_CATEGORY, name: fallback.id, icon: fallback.icon, color: fallback.color };
    }
    return {
      id,
      name: found.name,
      icon: found.icon || "🏷️",
      color: found.color || COLOR_PALETTE[index % COLOR_PALETTE.length],
    };
  }

  _getItemCategory(summary) {
    const itemKey = normalizeKey(summary);
    const scope = this._getCategoryScope();
    const ordered = this._getOrderedCategories();
    const learned = scope.learned?.[itemKey];
    if (learned && ordered.includes(learned)) return learned;
    if (scope.useBuiltins) {
      const guessed = guessCategory(itemKey);
      if (ordered.includes(guessed)) return guessed;
    }
    return FALLBACK_CATEGORY;
  }

  _getDisplayTitle() {
    const entityId = this._resolveEntity();
    const lists = Array.isArray(this._meta.lists) ? this._meta.lists : [];
    if (this._config.title && (this._config.show_lists === false || lists.length <= 1)) {
      return this._config.title;
    }
    const matched = lists.find((l) => l.entity_id === entityId);
    if (matched?.name) return matched.name;
    const stateObj = this._hass?.states?.[entityId];
    return stateObj?.attributes?.friendly_name || this._config.title || "Einkaufsliste";
  }

  _showToast(message, actionLabel = null, actionHandler = null) {
    if (this._toastTimer) clearTimeout(this._toastTimer);
    this._toast = { message, actionLabel, actionHandler };
    this._renderToast();
    this._toastTimer = setTimeout(() => {
      this._toast = null;
      this._renderToast();
    }, actionHandler ? 6500 : 3200);
  }

  _buildShell() {
    this._shellBuilt = true;
    const root = this.attachShadow({ mode: "open" });
    root.innerHTML = `
      <style>${CARD_STYLES}</style>
      <ha-card class="cs-card" id="card-root">
        <div class="header" id="header">
          <div class="header-top">
            <div class="header-info">
              <h3 class="card-title" id="card-title"></h3>
              <div class="pills" id="header-pills"></div>
            </div>
            <div class="header-actions">
              <button type="button" class="icon-btn" id="lists-btn" data-action="toggle-lists" title="Listen verwalten" aria-label="Listen verwalten">${SVG.lists}</button>
              <button type="button" class="icon-btn" id="route-btn" data-action="toggle-route" title="Ladenweg & Kategorien" aria-label="Ladenweg & Kategorien">${SVG.route}</button>
            </div>
          </div>
          <div class="progress-track" id="progress-track" hidden>
            <div class="progress-fill" id="progress-fill"></div>
          </div>
        </div>

        <div id="list-tabs-area"></div>

        <div class="composer" id="composer">
          <div class="composer-row">
            <div class="input-wrap">
              <input id="new-input" type="text" autocomplete="off" placeholder="z. B. 2 l Milch">
              <button type="button" class="cat-preview" id="cat-preview" data-action="toggle-quick-cat" hidden title="Kategorie vorab wählen"></button>
            </div>
            <button type="button" class="add-btn" data-action="add-item" title="Hinzufügen" aria-label="Hinzufügen">${SVG.plus}</button>
          </div>
          <div class="suggestions" id="suggestions" hidden></div>
          <div class="quick-cat-picker" id="quick-cat-picker" hidden></div>
        </div>

        <div class="banner" id="error-banner" hidden></div>
        <div id="filter-bar"></div>
        <div id="content"></div>
        <div id="checkout-area"></div>
        <div id="history-area"></div>
        <div id="toast-area"></div>
        <div id="modal-area"></div>
      </ha-card>
    `;

    this._applyCardFlags();
    this._bindEvents();
    this._render();
  }

  _applyCardFlags() {
    if (!this.shadowRoot) return;
    const card = this.shadowRoot.getElementById("card-root");
    card.classList.toggle("compact", Boolean(this._config.compact));
    this.shadowRoot.getElementById("header").hidden = this._config.show_header === false;
    const listsBtn = this.shadowRoot.getElementById("lists-btn");
    if (listsBtn) listsBtn.hidden = this._config.show_lists === false;
  }

  _bindEvents() {
    const root = this.shadowRoot;
    const input = root.getElementById("new-input");

    input.addEventListener("input", () => {
      this._suggestionIndex = -1;
      this._pendingCategoryOverride = null;
      this._showQuickCatPicker = false;
      this._renderComposerAssist();
    });

    input.addEventListener("keydown", (e) => {
      const suggestions = this._getSuggestions(input.value);
      if (e.key === "ArrowDown" && suggestions.length) {
        e.preventDefault();
        this._suggestionIndex = (this._suggestionIndex + 1) % suggestions.length;
        this._renderComposerAssist();
        return;
      }
      if (e.key === "ArrowUp" && suggestions.length) {
        e.preventDefault();
        this._suggestionIndex =
          this._suggestionIndex <= 0 ? suggestions.length - 1 : this._suggestionIndex - 1;
        this._renderComposerAssist();
        return;
      }
      if (e.key === "Escape") {
        this._suggestionIndex = -1;
        this._showQuickCatPicker = false;
        this._renderComposerAssist(true);
        return;
      }
      if (e.key === "Enter") {
        e.preventDefault();
        if (this._suggestionIndex >= 0 && suggestions[this._suggestionIndex]) {
          this._submitNewItem(suggestions[this._suggestionIndex].summary);
        } else {
          this._submitNewItem(input.value);
        }
      }
    });

    input.addEventListener("blur", () => {
      setTimeout(() => {
        if (!this.shadowRoot) return;
        const sugg = this.shadowRoot.getElementById("suggestions");
        if (sugg) sugg.hidden = true;
      }, 160);
    });

    root.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (this._editingItem) this._closeEditModal();
        if (this._exportModalOpen) this._closeExportModal();
      }
    });

    root.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".suggestion-item")) {
        e.preventDefault();
        return;
      }
      this._handlePointerDrag(e);
    });
    root.addEventListener("click", (e) => this._handleClick(e));
  }

  _getSuggestions(query) {
    const trimmed = query.trim().toLowerCase();
    if (trimmed.length < 2) return [];
    const openKeys = new Set(
      this._items
        .filter((i) => i.status === "needs_action")
        .map((i) => normalizeKey(i.summary))
    );
    const seen = new Set();
    const matches = [];
    for (let idx = this._items.length - 1; idx >= 0; idx -= 1) {
      const item = this._items[idx];
      if (item.status !== "completed") continue;
      const k = normalizeKey(item.summary);
      if (!k || seen.has(k) || openKeys.has(k)) continue;
      if (item.summary.toLowerCase().includes(trimmed) || k.includes(trimmed)) {
        seen.add(k);
        matches.push(item);
        if (matches.length >= 5) break;
      }
    }
    return matches;
  }

  _renderComposerAssist(forceHideSuggestions = false) {
    const root = this.shadowRoot;
    const input = root.getElementById("new-input");
    const preview = root.getElementById("cat-preview");
    const suggBox = root.getElementById("suggestions");
    const picker = root.getElementById("quick-cat-picker");
    const value = input.value.trim();

    if (!value) {
      preview.hidden = true;
      suggBox.hidden = true;
      picker.hidden = true;
      return;
    }

    const activeCatId = this._pendingCategoryOverride || this._getItemCategory(value);
    const info = this._getCategoryInfo(activeCatId);
    preview.hidden = false;
    preview.style.background = `color-mix(in srgb, ${info.color} 18%, transparent)`;
    preview.innerHTML = `${escapeHtml(info.icon)} ${escapeHtml(info.name)}`;

    const suggestions = forceHideSuggestions ? [] : this._getSuggestions(value);
    if (suggestions.length) {
      suggBox.hidden = false;
      suggBox.innerHTML = suggestions
        .map((item, idx) => {
          const catInfo = this._getCategoryInfo(this._getItemCategory(item.summary));
          return `<button type="button" class="suggestion-item ${idx === this._suggestionIndex ? "selected" : ""}" data-action="pick-suggestion" data-summary="${escapeHtml(item.summary)}">
            <span>${escapeHtml(item.summary)}</span>
            <span class="suggestion-cat">${escapeHtml(catInfo.icon)} ${escapeHtml(catInfo.name)}</span>
          </button>`;
        })
        .join("");
    } else {
      suggBox.hidden = true;
    }

    if (this._showQuickCatPicker) {
      picker.hidden = false;
      picker.innerHTML = this._getOrderedCategories()
        .map((catId) => {
          const c = this._getCategoryInfo(catId);
          return `<button type="button" class="quick-cat-chip ${catId === activeCatId ? "active" : ""}" data-action="pick-quick-cat" data-id="${escapeHtml(catId)}">${escapeHtml(c.icon)} ${escapeHtml(c.name)}</button>`;
        })
        .join("");
    } else {
      picker.hidden = true;
    }
  }

  async _submitNewItem(rawText) {
    const text = String(rawText ?? "").trim();
    if (!text) return;

    const input = this.shadowRoot.getElementById("new-input");
    const overrideCat = this._pendingCategoryOverride;
    input.value = "";
    this._pendingCategoryOverride = null;
    this._showQuickCatPicker = false;
    this._suggestionIndex = -1;
    this._renderComposerAssist(true);

    const itemKey = normalizeKey(text);
    if (overrideCat && itemKey) {
      await this._updateCategoryMeta({ learned: { [itemKey]: overrideCat } });
    }

    const existingOpen = this._items.find(
      (i) => i.status === "needs_action" && normalizeKey(i.summary) === itemKey
    );
    if (existingOpen) {
      if (existingOpen.summary !== text) {
        const parsedNew = parseQuantity(text);
        if (parsedNew.qty || existingOpen.summary.toLowerCase() !== text.toLowerCase()) {
          await this._callTodo("update_item", {
            item: existingOpen.uid,
            rename: text,
          });
          this._showToast(`Aktualisiert: ${text}`);
        } else {
          this._showToast(`„${existingOpen.summary}“ steht bereits auf der Liste`);
        }
      } else {
        this._showToast(`„${existingOpen.summary}“ steht bereits auf der Liste`);
      }
      this._flashItem(existingOpen.uid);
      return;
    }

    const existingCompleted = this._items.find(
      (i) => i.status === "completed" && normalizeKey(i.summary) === itemKey
    );
    if (existingCompleted) {
      const payload = { item: existingCompleted.uid, status: "needs_action" };
      if (existingCompleted.summary !== text) {
        payload.rename = text;
      }
      const ok = await this._callTodo("update_item", payload);
      if (ok && this._filterMode === "cart") {
        this._showToast(`Hinzugefügt: ${text} (im Filter „Abgehakt“ ausgeblendet)`, "Alle", () => {
          this._setFilterMode("all");
          this._toast = null;
          this._renderToast();
        });
      }
      return;
    }

    const added = await this._callTodo("add_item", { item: text });
    if (added && this._filterMode === "cart") {
      this._showToast(`Hinzugefügt: ${text} (im Filter „Abgehakt“ ausgeblendet)`, "Alle", () => {
        this._setFilterMode("all");
        this._toast = null;
        this._renderToast();
      });
    }
  }

  _flashItem(uid) {
    this._flashUid = uid;
    const row = this.shadowRoot?.querySelector(`.item[data-uid="${CSS.escape(uid)}"]`);
    if (row) {
      row.classList.remove("flash");
      void row.offsetWidth;
      row.classList.add("flash");
      row.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
    setTimeout(() => {
      if (this._flashUid === uid) this._flashUid = null;
    }, 1000);
  }

  async _handleCheckout() {
    const inCartItems = this._items.filter(
      (i) => i.status === "needs_action" && this._meta.cart[i.uid]
    );
    if (!inCartItems.length) return;
    const uids = inCartItems.map((i) => i.uid);
    const entityId = this._resolveEntity();

    let completedUids = [];
    try {
      const res = await this._hass.callWS({
        type: "cartsmart/checkout",
        entity_id: entityId,
        uids,
      });
      completedUids = Array.isArray(res?.completed) ? res.completed : uids;
    } catch {
      // Fallback for older backend without cartsmart/checkout
      for (const uid of uids) {
        const ok = await this._callTodo("update_item", { item: uid, status: "completed" });
        if (ok) completedUids.push(uid);
      }
      if (completedUids.length) {
        await this._updateMeta({
          cart: Object.fromEntries(completedUids.map((u) => [u, false])),
        });
      }
    }

    if (completedUids.length) {
      const label =
        completedUids.length === 1
          ? "1 Artikel abgehakt"
          : `${completedUids.length} Artikel abgehakt`;
      this._showToast(label, "Rückgängig", async () => {
        try {
          await this._hass.callWS({
            type: "cartsmart/undo_checkout",
            entity_id: entityId,
            uids: completedUids,
          });
        } catch {
          for (const uid of completedUids) {
            await this._callTodo("update_item", { item: uid, status: "needs_action" });
          }
          await this._updateMeta({
            cart: Object.fromEntries(completedUids.map((u) => [u, true])),
          });
        }
        this._toast = null;
        this._renderToast();
      });
    }
  }

  async _handleClearCart() {
    const openInCart = this._items
      .filter((i) => i.status === "needs_action" && this._meta.cart[i.uid])
      .map((i) => i.uid);
    if (!openInCart.length) return;
    await this._updateMeta({ clear_cart: openInCart });
  }

  _openEditModal(item) {
    this._exportModalOpen = false;
    this._editingItem = item;
    this._renderHeader();
    this._renderModal();
    requestAnimationFrame(() => {
      const nameInput = this.shadowRoot?.getElementById("modal-item-name");
      if (nameInput) {
        nameInput.focus();
        nameInput.select();
      }
    });
  }

  _closeEditModal() {
    this._editingItem = null;
    this._renderModal();
  }

  async _saveEditModal() {
    const item = this._editingItem;
    if (!item) return;
    const root = this.shadowRoot;
    const newName = root.getElementById("modal-item-name")?.value.trim();
    const newNote = root.getElementById("modal-item-note")?.value.trim() ?? "";
    const selectedCat = root.getElementById("modal-item-cat")?.value;
    if (!newName) return;

    const scope = this._getCategoryScope();
    const oldKey = normalizeKey(item.summary);
    const newKey = normalizeKey(newName);
    const autoCat = scope.useBuiltins ? guessCategory(newKey) : FALLBACK_CATEGORY;
    const hadLearned = Boolean(scope.learned?.[newKey] || scope.learned?.[oldKey]);

    if (selectedCat && (selectedCat !== autoCat || hadLearned)) {
      const learnedPatch = { [newKey]: selectedCat };
      if (oldKey && oldKey !== newKey && scope.learned?.[oldKey]) {
        learnedPatch[oldKey] = null;
      }
      await this._updateCategoryMeta({ learned: learnedPatch });
    }

    const todoPatch = { item: item.uid };
    let needsTodoUpdate = false;
    if (newName !== item.summary) {
      todoPatch.rename = newName;
      needsTodoUpdate = true;
    }
    const oldNote = (item.description || "").trim();
    if (newNote !== oldNote) {
      todoPatch.description = newNote;
      needsTodoUpdate = true;
    }
    if (needsTodoUpdate) {
      await this._callTodo("update_item", todoPatch);
    }

    this._closeEditModal();
  }

  async _resetLearnedCategory() {
    const item = this._editingItem;
    if (!item) return;
    const k = normalizeKey(item.summary);
    if (k) {
      await this._updateCategoryMeta({ learned: { [k]: null } });
    }
    const select = this.shadowRoot?.getElementById("modal-item-cat");
    if (select) {
      const scope = this._getCategoryScope();
      const ordered = this._getOrderedCategories();
      const guessed = scope.useBuiltins ? guessCategory(k) : FALLBACK_CATEGORY;
      select.value = ordered.includes(guessed) ? guessed : FALLBACK_CATEGORY;
    }
    const resetBtn = this.shadowRoot?.getElementById("modal-reset-learned");
    if (resetBtn) resetBtn.hidden = true;
  }

  async _deleteEditingItem() {
    const item = this._editingItem;
    if (!item) return;
    this._closeEditModal();
    await this._callTodo("remove_item", { item: item.uid });
    if (this._meta.cart[item.uid]) {
      await this._updateMeta({ cart: { [item.uid]: false } });
    }
  }

  _startCategoryForm(catId = null) {
    this._editingCategoryId = catId;
    this._pendingDeleteCategory = null;
    if (catId) {
      const info = this._getCategoryInfo(catId);
      this._selectedColor = info.color;
    } else {
      const nextIdx = this._getCustomCategories().length % COLOR_PALETTE.length;
      this._selectedColor = COLOR_PALETTE[nextIdx];
    }
    this._render();
    requestAnimationFrame(() => {
      const nameInput = this.shadowRoot?.getElementById("cat-name-input");
      if (nameInput) {
        nameInput.focus();
        if (catId) nameInput.select();
      }
      this.shadowRoot?.getElementById("cat-manager-form")?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    });
  }

  async _saveCategoryForm() {
    const root = this.shadowRoot;
    const nameInput = root.getElementById("cat-name-input");
    const iconInput = root.getElementById("cat-icon-input");
    const errorEl = root.getElementById("cat-form-error");
    const name = nameInput?.value.trim() || "";
    const icon = iconInput?.value.trim() || "🏷️";
    const id = this._editingCategoryId;

    if (!name) {
      if (errorEl) {
        errorEl.textContent = "Bitte einen Kategorienamen eingeben.";
        errorEl.hidden = false;
      }
      return;
    }

    const duplicate = this._getAllCategoryIds().some(
      (catId) =>
        catId !== id &&
        this._getCategoryInfo(catId).name.toLowerCase() === name.toLowerCase()
    );
    if (duplicate) {
      if (errorEl) {
        errorEl.textContent =
          "Diese Kategorie gibt es bereits (eventuell unter den gelöschten).";
        errorEl.hidden = false;
      }
      return;
    }

    if (id) {
      await this._updateCategoryMeta({
        edit_category: { id, name, icon, color: this._selectedColor },
      });
    } else {
      await this._updateCategoryMeta({
        add_category: {
          id: `c_${Date.now().toString(36)}`,
          name,
          icon,
          color: this._selectedColor,
        },
      });
    }

    this._editingCategoryId = null;
    this._render();
  }

  _startListForm(entityId = null) {
    this._listsMode = true;
    this._routeMode = false;
    this._editingListEntity = entityId;
    this._pendingDeleteList = null;
    this._listFormError = null;
    this._render();
    requestAnimationFrame(() => {
      const nameInput = this.shadowRoot?.getElementById("list-name-input");
      if (nameInput) {
        nameInput.focus();
        if (entityId) nameInput.select();
      }
      this.shadowRoot?.getElementById("list-manager-form")?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    });
  }

  async _saveListForm() {
    if (this._listBusy) return;
    const root = this.shadowRoot;
    const nameInput = root?.getElementById("list-name-input");
    const iconInput = root?.getElementById("list-icon-input");
    const catModeSelect = root?.getElementById("list-cat-mode-select");
    const name = nameInput?.value.trim() || "";
    const icon = iconInput?.value.trim() || DEFAULT_LIST_ICON;
    const categoryMode = catModeSelect?.value || "global";
    const editingEntity = this._editingListEntity;

    if (!name) {
      this._listFormError = "Bitte einen Listennamen eingeben.";
      this._renderContent();
      return;
    }

    const lists = this._getManagedLists();
    const duplicate = lists.some(
      (l) => l.entity_id !== editingEntity && l.name.toLowerCase() === name.toLowerCase()
    );
    if (duplicate) {
      this._listFormError = "Eine Liste mit diesem Namen existiert bereits.";
      this._renderContent();
      return;
    }

    this._listBusy = true;
    this._listFormError = null;
    this._renderContent();

    try {
      if (editingEntity) {
        await this._hass.callWS({
          type: "cartsmart/update_list",
          entity_id: editingEntity,
          name,
          icon,
        });
        this._editingListEntity = null;
        this._showToast(`Liste „${name}“ aktualisiert`);
      } else {
        const res = await this._hass.callWS({
          type: "cartsmart/create_list",
          name,
          icon,
          category_mode: categoryMode,
        });
        const created = res?.list;
        this._editingListEntity = null;
        if (created?.entity_id) {
          this._switchList(created.entity_id, { closeManager: true });
          if (categoryMode === "custom_blank") {
            this._showToast(
              `Liste „${created.name}“ angelegt`,
              "Kategorien",
              () => {
                this._routeMode = true;
                this._listsMode = false;
                this._toast = null;
                this._render();
              }
            );
          } else {
            this._showToast(`Liste „${created.name}“ angelegt`);
          }
          return;
        }
      }
    } catch (err) {
      const code = err?.code;
      if (code === "already_exists") {
        this._listFormError =
          "Diese Home-Assistant-Liste ist bereits in CartSmart vorhanden.";
      } else {
        this._listFormError = `Liste konnte nicht gespeichert werden: ${err?.message || err}`;
      }
    } finally {
      this._listBusy = false;
      this._render();
    }
  }

  async _linkExistingList() {
    if (this._listBusy) return;
    const select = this.shadowRoot?.getElementById("link-list-select");
    const entityId = select?.value;
    if (!entityId) return;

    this._listBusy = true;
    this._renderContent();
    try {
      const res = await this._hass.callWS({
        type: "cartsmart/add_list",
        entity_id: entityId,
      });
      const added = res?.list;
      if (added?.entity_id) {
        this._switchList(added.entity_id, { closeManager: true });
        this._showToast(`Liste „${added.name}“ verknüpft`);
        return;
      }
    } catch (err) {
      this._showToast(`Verknüpfen fehlgeschlagen: ${err?.message || err}`);
    } finally {
      this._listBusy = false;
      this._render();
    }
  }

  async _confirmDeleteList() {
    if (this._listBusy || !this._pendingDeleteList) return;
    const entityId = this._pendingDeleteList;
    const listEntry = this._getManagedLists().find((l) => l.entity_id === entityId);
    const deleteHaList = Boolean(listEntry?.managed && this._pendingDeleteHaList);

    this._listBusy = true;
    this._renderContent();
    try {
      const res = await this._hass.callWS({
        type: "cartsmart/delete_list",
        entity_id: entityId,
        delete_ha_list: deleteHaList,
      });
      this._pendingDeleteList = null;
      if (this._editingListEntity === entityId) {
        this._editingListEntity = null;
      }
      if (this._activeEntity === entityId) {
        this._activeEntity = res?.default_entity || null;
        this._saveActiveEntity();
      }
      const deletedMsg = res?.deleted_ha_list
        ? `Liste „${listEntry?.name || entityId}“ (inkl. HA-Liste) gelöscht`
        : `Liste „${listEntry?.name || entityId}“ entfernt`;
      this._showToast(deletedMsg);
    } catch (err) {
      this._showToast(`Löschen fehlgeschlagen: ${err?.message || err}`);
    } finally {
      this._listBusy = false;
      this._render();
    }
  }

  async _moveList(entityId, delta) {
    const lists = this._getManagedLists();
    const order = lists.map((l) => l.entity_id);
    const idx = order.indexOf(entityId);
    const targetIdx = idx + delta;
    if (idx < 0 || targetIdx < 0 || targetIdx >= order.length) return;
    [order[idx], order[targetIdx]] = [order[targetIdx], order[idx]];
    await this._updateMeta({ lists_order: order });
  }

  _openExportModal() {
    this._editingItem = null;
    this._exportModalOpen = true;
    this._renderHeader();
    this._renderModal();
  }

  _closeExportModal() {
    this._exportModalOpen = false;
    this._renderHeader();
    this._renderModal();
  }

  _buildCurrentAndroidBackup(exportedAt = Date.now()) {
    const scope = this._getCategoryScope();
    return buildAndroidBackup({
      items: this._items,
      meta: {
        ...this._meta,
        learned: scope.learned,
        order: scope.order,
        custom: scope.custom,
        edits: scope.edits,
      },
      includeHistory: this._exportIncludeHistory,
      includeMetadata: this._exportIncludeMetadata,
      exportedAt,
    });
  }

  _canShareFiles() {
    if (
      typeof navigator === "undefined" ||
      typeof navigator.share !== "function" ||
      typeof navigator.canShare !== "function" ||
      typeof File === "undefined"
    ) {
      return false;
    }
    try {
      const probe = new File(["{}"], "cartsmart-backup.json", {
        type: "application/json",
      });
      return navigator.canShare({ files: [probe] });
    } catch {
      return false;
    }
  }

  _triggerBlobDownload(jsonText, filename) {
    const blob = new Blob([jsonText], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.rel = "noopener";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async _downloadAndroidBackup() {
    const filename = buildExportFilename(this._getDisplayTitle());

    if (this._meta.export_url && this._hass?.callWS) {
      try {
        const params = new URLSearchParams({
          entity_id: this._resolveEntity(),
          include_history: this._exportIncludeHistory ? "1" : "0",
          include_metadata: this._exportIncludeMetadata ? "1" : "0",
        });
        const signed = await this._hass.callWS({
          type: "auth/sign_path",
          path: `${this._meta.export_url}?${params.toString()}`,
        });
        if (signed?.path) {
          const url = this._hass.hassUrl
            ? this._hass.hassUrl(signed.path)
            : signed.path;
          const link = document.createElement("a");
          link.href = url;
          link.download = filename;
          link.rel = "noopener";
          document.body.appendChild(link);
          link.click();
          link.remove();
          this._closeExportModal();
          this._showToast(`Export gestartet: ${filename}`);
          return;
        }
      } catch {
        // Fall back to local Blob download when signed HTTP path is unavailable
      }
    }

    try {
      const jsonText = JSON.stringify(this._buildCurrentAndroidBackup(), null, 2);
      this._triggerBlobDownload(jsonText, filename);
      this._closeExportModal();
      this._showToast(`Export erstellt: ${filename}`);
    } catch (err) {
      this._showToast(`Export fehlgeschlagen: ${err?.message || err}`);
    }
  }

  async _shareAndroidBackup() {
    const filename = buildExportFilename(this._getDisplayTitle());
    try {
      const jsonText = JSON.stringify(this._buildCurrentAndroidBackup(), null, 2);
      const file = new File([jsonText], filename, { type: "application/json" });
      await navigator.share({
        files: [file],
        title: `CartSmart: ${this._getDisplayTitle()}`,
      });
      this._closeExportModal();
      this._showToast(`Export geteilt: ${filename}`);
    } catch (err) {
      if (err?.name === "AbortError") return;
      this._showToast(`Teilen fehlgeschlagen: ${err?.message || err}`);
    }
  }

  async _copyAndroidBackup() {
    try {
      const jsonText = JSON.stringify(this._buildCurrentAndroidBackup(), null, 2);
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(jsonText);
      } else {
        const ta = document.createElement("textarea");
        ta.value = jsonText;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
      }
      this._closeExportModal();
      this._showToast("CartSmart-JSON in Zwischenablage kopiert");
    } catch (err) {
      this._showToast(`Kopieren fehlgeschlagen: ${err?.message || err}`);
    }
  }

  async _handleClick(e) {
    if (this._suppressNextClick) {
      this._suppressNextClick = false;
      return;
    }
    const actionEl = e.target.closest("[data-action]");
    if (!actionEl) {
      // Optional row-tap to toggle cart
      if (this._config.tap_row_to_check !== false && !this._routeMode && !this._listsMode) {
        const row = e.target.closest(".item[data-uid]");
        if (row && !e.target.closest("button, .grip")) {
          const uid = row.dataset.uid;
          await this._updateMeta({ cart: { [uid]: !this._meta.cart[uid] } });
        }
      }
      return;
    }

    const { action, id, uid, summary, color, icon, filter, entity, mode } = actionEl.dataset;

    switch (action) {
      case "set-filter":
        this._setFilterMode(filter);
        break;

      case "open-export":
        this._openExportModal();
        break;

      case "export-download":
        await this._downloadAndroidBackup();
        break;

      case "export-share":
        await this._shareAndroidBackup();
        break;

      case "export-copy":
        await this._copyAndroidBackup();
        break;

      case "toggle-lists":
        this._listsMode = !this._listsMode;
        if (this._listsMode) {
          this._routeMode = false;
          this._editingCategoryId = null;
          this._pendingDeleteCategory = null;
          this._pendingResetListCats = false;
        }
        this._editingListEntity = null;
        this._pendingDeleteList = null;
        this._render();
        break;

      case "open-new-list":
        this._startListForm(null);
        break;

      case "switch-list":
        this._switchList(entity, { closeManager: false });
        break;

      case "select-list":
        this._switchList(entity, { closeManager: true });
        break;

      case "pick-list-icon": {
        const iconInput = this.shadowRoot.getElementById("list-icon-input");
        if (iconInput) iconInput.value = icon;
        this.shadowRoot
          .querySelectorAll(".icon-choice[data-action='pick-list-icon']")
          .forEach((b) => b.classList.toggle("active", b.dataset.icon === icon));
        break;
      }

      case "save-list":
        await this._saveListForm();
        break;

      case "cancel-list":
        this._editingListEntity = null;
        this._render();
        break;

      case "edit-list":
        this._startListForm(entity);
        break;

      case "ask-delete-list": {
        const target = this._getManagedLists().find((l) => l.entity_id === entity);
        this._pendingDeleteList = entity;
        this._pendingDeleteHaList = Boolean(target?.managed);
        this._renderContent();
        break;
      }

      case "cancel-delete-list":
        this._pendingDeleteList = null;
        this._renderContent();
        break;

      case "confirm-delete-list":
        await this._confirmDeleteList();
        break;

      case "move-list-up":
        await this._moveList(entity, -1);
        break;

      case "move-list-down":
        await this._moveList(entity, 1);
        break;

      case "link-existing-list":
        await this._linkExistingList();
        break;

      case "toggle-route":
        this._routeMode = !this._routeMode;
        if (this._routeMode) {
          this._listsMode = false;
          this._editingListEntity = null;
          this._pendingDeleteList = null;
        }
        this._editingCategoryId = null;
        this._pendingDeleteCategory = null;
        this._pendingResetListCats = false;
        this._render();
        break;

      case "set-cat-scope": {
        const scope = this._getCategoryScope();
        if (mode === "custom" && !scope.isCustom) {
          await this._setListCategoriesMode({
            mode: "custom",
            useBuiltins: true,
            copyFromGlobal: true,
          });
        } else if (mode === "global" && scope.isCustom) {
          const hasData =
            scope.custom.length > 0 ||
            Object.keys(scope.edits).length > 0 ||
            Object.keys(scope.learned).length > 0 ||
            scope.order.length > 0;
          if (hasData) {
            this._pendingResetListCats = true;
            this._renderContent();
          } else {
            await this._setListCategoriesMode({ mode: "global" });
          }
        }
        break;
      }

      case "enable-custom-cats-blank":
        await this._setListCategoriesMode({
          mode: "custom",
          useBuiltins: false,
          copyFromGlobal: false,
        });
        break;

      case "enable-custom-cats-copy":
        await this._setListCategoriesMode({
          mode: "custom",
          useBuiltins: true,
          copyFromGlobal: true,
        });
        break;

      case "cancel-reset-list-cats":
        this._pendingResetListCats = false;
        this._renderContent();
        break;

      case "confirm-reset-list-cats":
        await this._setListCategoriesMode({ mode: "global" });
        break;

      case "add-item":
        await this._submitNewItem(this.shadowRoot.getElementById("new-input").value);
        break;

      case "pick-suggestion":
        await this._submitNewItem(summary);
        break;

      case "toggle-quick-cat":
        this._showQuickCatPicker = !this._showQuickCatPicker;
        this._renderComposerAssist(true);
        break;

      case "pick-quick-cat":
        this._pendingCategoryOverride = id;
        this._showQuickCatPicker = false;
        this._renderComposerAssist(true);
        this.shadowRoot.getElementById("new-input")?.focus();
        break;

      case "toggle-group":
        if (this._collapsed.has(id)) this._collapsed.delete(id);
        else this._collapsed.add(id);
        this._saveCollapsedState();
        this._renderContent();
        break;

      case "toggle-cart":
        await this._updateMeta({ cart: { [uid]: !this._meta.cart[uid] } });
        break;

      case "edit-item": {
        const item = this._items.find((i) => i.uid === uid);
        if (item) this._openEditModal(item);
        break;
      }

      case "modal-backdrop":
        if (e.target === actionEl) {
          if (this._editingItem) this._closeEditModal();
          if (this._exportModalOpen) this._closeExportModal();
        }
        break;

      case "modal-close":
        if (this._editingItem) this._closeEditModal();
        if (this._exportModalOpen) this._closeExportModal();
        break;

      case "modal-save":
        await this._saveEditModal();
        break;

      case "modal-delete":
        await this._deleteEditingItem();
        break;

      case "modal-reset-learned":
        await this._resetLearnedCategory();
        break;

      case "checkout":
        await this._handleCheckout();
        break;

      case "clear-cart":
        await this._handleClearCart();
        break;

      case "toast-action":
        if (this._toast?.actionHandler) {
          await this._toast.actionHandler();
        }
        break;

      case "add-again":
        await this._submitNewItem(summary);
        break;

      case "toggle-history":
        this._showAllHistory = !this._showAllHistory;
        this._renderHistory();
        break;

      case "pick-icon": {
        const iconInput = this.shadowRoot.getElementById("cat-icon-input");
        if (iconInput) iconInput.value = icon;
        this.shadowRoot
          .querySelectorAll(".icon-choice[data-action='pick-icon']")
          .forEach((b) => b.classList.toggle("active", b.dataset.icon === icon));
        break;
      }

      case "pick-color":
        this._selectedColor = color;
        this.shadowRoot
          .querySelectorAll(".color-swatch")
          .forEach((b) => b.classList.toggle("active", b.dataset.color === color));
        break;

      case "save-cat":
        await this._saveCategoryForm();
        break;

      case "cancel-cat":
        this._editingCategoryId = null;
        this._render();
        break;

      case "reset-cat":
        if (this._editingCategoryId) {
          await this._updateCategoryMeta({ reset_category: this._editingCategoryId });
          this._editingCategoryId = null;
          this._render();
        }
        break;

      case "edit-cat":
        this._startCategoryForm(id);
        break;

      case "ask-delete-cat":
        this._pendingDeleteCategory = id;
        this._renderContent();
        break;

      case "cancel-delete-cat":
        this._pendingDeleteCategory = null;
        this._renderContent();
        break;

      case "confirm-delete-cat":
        if (this._pendingDeleteCategory) {
          const catToRemove = this._pendingDeleteCategory;
          this._pendingDeleteCategory = null;
          if (this._editingCategoryId === catToRemove) this._editingCategoryId = null;
          if (this._collapsed.delete(catToRemove)) {
            this._saveCollapsedState();
          }
          await this._updateCategoryMeta({ remove_category: catToRemove });
        }
        break;

      case "restore-cat":
        await this._updateCategoryMeta({ restore_category: id });
        break;

      case "move-cat-up": {
        const order = this._getOrderedCategories();
        const idx = order.indexOf(id);
        if (idx > 0) {
          [order[idx - 1], order[idx]] = [order[idx], order[idx - 1]];
          await this._updateCategoryMeta({ order });
        }
        break;
      }

      case "move-cat-down": {
        const order = this._getOrderedCategories();
        const idx = order.indexOf(id);
        if (idx >= 0 && idx < order.length - 1) {
          [order[idx], order[idx + 1]] = [order[idx + 1], order[idx]];
          await this._updateCategoryMeta({ order });
        }
        break;
      }

      default:
        break;
    }
  }

  _handlePointerDrag(e) {
    const grip = e.target.closest(".grip");
    if (!grip || this._dragging) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;

    const dragType = grip.dataset.dragType;
    const row = grip.closest(dragType === "category" ? ".route-row" : ".item");
    if (!row) return;
    const container = row.parentNode;
    if (!container) return;

    this._cancelPendingDrag?.();

    const pointerId = e.pointerId;
    const startX = e.clientX;
    const startY = e.clientY;
    const rowSelector = dragType === "category" ? ".route-row" : ".item";

    let holdTimer = null;
    let dragActive = false;
    let initialPrevSibling = null;

    const onContextMenu = (ev) => {
      ev.preventDefault();
    };

    const onTouchMove = (ev) => {
      if (dragActive) {
        ev.preventDefault();
      }
    };

    const cleanup = () => {
      if (holdTimer) {
        clearTimeout(holdTimer);
        holdTimer = null;
      }
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onEnd);
      window.removeEventListener("pointercancel", onEnd);
      window.removeEventListener("touchmove", onTouchMove);
      grip.removeEventListener("contextmenu", onContextMenu);
      grip.classList.remove("holding");
      row.classList.remove("dragging");
      if (this._cancelPendingDrag === cancelBeforeDrag) {
        this._cancelPendingDrag = null;
      }
    };

    const cancelBeforeDrag = () => {
      cleanup();
      this._dragging = false;
    };

    const activateDrag = () => {
      holdTimer = null;
      dragActive = true;
      this._dragging = true;
      initialPrevSibling = row.previousElementSibling;
      grip.classList.remove("holding");
      row.classList.add("dragging");
      try {
        navigator?.vibrate?.(15);
      } catch {
        // Ignore unsupported vibration API
      }
      if (grip.setPointerCapture) {
        try {
          grip.setPointerCapture(pointerId);
        } catch {
          // Ignore capture failure on synthetic events
        }
      }
      window.addEventListener("touchmove", onTouchMove, { passive: false });
    };

    const onMove = (ev) => {
      if (ev.pointerId !== pointerId) return;

      if (!dragActive) {
        if (Math.hypot(ev.clientX - startX, ev.clientY - startY) > DRAG_CANCEL_PX) {
          cancelBeforeDrag();
        }
        return;
      }

      for (const other of container.querySelectorAll(rowSelector)) {
        if (other === row) continue;
        if (dragType !== "category" && !other.querySelector(".grip")) continue;
        const box = other.getBoundingClientRect();
        if (ev.clientY > box.top && ev.clientY < box.bottom) {
          const insertBeforeNode =
            ev.clientY < box.top + box.height / 2 ? other : other.nextSibling;
          container.insertBefore(row, insertBeforeNode);
          break;
        }
      }
    };

    const onEnd = async (ev) => {
      if (ev.pointerId !== pointerId) return;
      const wasActive = dragActive;
      cleanup();

      if (!wasActive) return;

      this._suppressNextClick = true;
      setTimeout(() => {
        this._suppressNextClick = false;
      }, 120);

      const orderChanged = row.previousElementSibling !== initialPrevSibling;
      try {
        if (orderChanged) {
          if (dragType === "category") {
            const nextOrder = [...container.querySelectorAll(".route-row")].map(
              (el) => el.dataset.catId
            );
            await this._updateCategoryMeta({ order: nextOrder });
          } else {
            const msg = {
              type: "todo/item/move",
              entity_id: this._resolveEntity(),
              uid: grip.dataset.uid,
            };
            const prevGrip = row.previousElementSibling?.querySelector(".grip");
            if (prevGrip?.dataset?.uid) {
              msg.previous_uid = prevGrip.dataset.uid;
            }
            await this._hass.callWS(msg);
          }
        }
      } catch (err) {
        this._showToast(`Sortieren fehlgeschlagen: ${err?.message || err}`);
      } finally {
        this._dragging = false;
        this._render();
      }
    };

    this._cancelPendingDrag = cancelBeforeDrag;
    grip.classList.add("holding");
    grip.addEventListener("contextmenu", onContextMenu);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onEnd);
    window.addEventListener("pointercancel", onEnd);
    holdTimer = setTimeout(activateDrag, DRAG_HOLD_MS);
  }

  _renderHeaderTitle() {
    if (!this.shadowRoot) return;
    const titleEl = this.shadowRoot.getElementById("card-title");
    if (titleEl) titleEl.textContent = this._getDisplayTitle();
  }

  _render() {
    if (!this._shellBuilt || this._dragging) return;
    this._renderHeader();
    this._renderListTabs(true);
    this._renderError();
    this._renderFilterBar();
    this._renderContent();
    this._renderCheckout();
    this._renderHistory();
    this._renderToast();
    this._renderModal();
  }

  _renderHeader() {
    const root = this.shadowRoot;
    this._renderHeaderTitle();
    const open = this._items.filter((i) => i.status === "needs_action");
    const inCart = open.filter((i) => this._meta.cart[i.uid]).length;

    const pills = root.getElementById("header-pills");
    const openText = open.length === 1 ? "1 Artikel" : `${open.length} Artikel`;
    pills.innerHTML =
      `<span class="pill">${openText}</span>` +
      (inCart ? `<span class="pill cart">${inCart} im Wagen</span>` : "");

    const track = root.getElementById("progress-track");
    const fill = root.getElementById("progress-fill");
    if (open.length > 0) {
      track.hidden = false;
      fill.style.width = `${Math.round((inCart / open.length) * 100)}%`;
    } else {
      track.hidden = true;
      fill.style.width = "0%";
    }

    const listsBtn = root.getElementById("lists-btn");
    if (listsBtn) {
      listsBtn.hidden = this._config.show_lists === false;
      listsBtn.classList.toggle("active", this._listsMode);
    }
    const routeBtn = root.getElementById("route-btn");
    routeBtn.classList.toggle("active", this._routeMode);
    root.getElementById("composer").hidden = this._routeMode || this._listsMode;
  }

  _getListOpenCount(entityId) {
    if (entityId === this._resolveEntity() && !this._loading) {
      return this._items.filter((i) => i.status === "needs_action").length;
    }
    const rawState = this._hass?.states?.[entityId]?.state;
    if (rawState !== undefined && rawState !== null && /^\d+$/.test(String(rawState))) {
      return Number(rawState);
    }
    return null;
  }

  _renderListTabs(force = false) {
    const area = this.shadowRoot?.getElementById("list-tabs-area");
    if (!area) return;
    const lists = this._getManagedLists();
    const visible =
      this._config.show_lists !== false &&
      !this._routeMode &&
      !this._listsMode &&
      lists.length > 1;

    if (!visible) {
      if (this._lastListTabsKey !== "") {
        area.innerHTML = "";
        this._lastListTabsKey = "";
      }
      return;
    }

    const activeEntity = this._resolveEntity();
    const key = lists
      .map((l) => `${l.entity_id}:${l.name}:${l.icon}:${this._getListOpenCount(l.entity_id)}`)
      .join("|") + `@${activeEntity}`;
    if (!force && this._lastListTabsKey === key) {
      return;
    }
    this._lastListTabsKey = key;

    area.innerHTML = `
      <div class="list-tabs" role="tablist" aria-label="Einkaufslisten">
        ${lists
          .map((l) => {
            const active = l.entity_id === activeEntity;
            const count = this._getListOpenCount(l.entity_id);
            return `
              <button
                type="button"
                role="tab"
                aria-selected="${active ? "true" : "false"}"
                class="list-tab ${active ? "active" : ""}"
                data-action="switch-list"
                data-entity="${escapeHtml(l.entity_id)}"
              >
                <span aria-hidden="true">${escapeHtml(l.icon)}</span>
                <span>${escapeHtml(l.name)}</span>
                ${count !== null && count > 0 ? `<span class="list-tab-count">${count}</span>` : ""}
              </button>
            `;
          })
          .join("")}
        <button
          type="button"
          class="list-tab-add"
          data-action="open-new-list"
          title="Neue Liste anlegen"
          aria-label="Neue Liste anlegen"
        >${SVG.plus}</button>
      </div>
    `;
  }

  _renderError() {
    const banner = this.shadowRoot.getElementById("error-banner");
    if (this._error) {
      banner.hidden = false;
      banner.textContent = this._error;
    } else {
      banner.hidden = true;
    }
  }

  _renderFilterBar() {
    const area = this.shadowRoot?.getElementById("filter-bar");
    if (!area) return;
    const allOpen = this._items.filter((i) => i.status === "needs_action");
    if (this._routeMode || this._listsMode || !allOpen.length) {
      area.innerHTML = "";
      return;
    }

    const cart = this._meta.cart || {};
    const checkedCount = allOpen.filter((i) => Boolean(cart[i.uid])).length;
    const remainingCount = allOpen.length - checkedCount;
    const options = [
      { id: "all", label: "Alle", count: allOpen.length },
      { id: "open", label: "Offen", count: remainingCount },
      { id: "cart", label: "Abgehakt", count: checkedCount },
    ];

    area.innerHTML = `
      <div class="filter-bar" role="group" aria-label="Artikel filtern">
        ${options
          .map(
            (opt) => `
              <button
                type="button"
                class="filter-btn ${this._filterMode === opt.id ? "active" : ""}"
                data-action="set-filter"
                data-filter="${opt.id}"
                aria-pressed="${this._filterMode === opt.id ? "true" : "false"}"
              >
                <span>${opt.label}</span>
                <span class="filter-count">${opt.count}</span>
              </button>
            `
          )
          .join("")}
      </div>
    `;
  }

  _renderContent() {
    const container = this.shadowRoot.getElementById("content");
    if (this._listsMode) {
      container.innerHTML = this._renderListManagerHtml();
      const listInput = this.shadowRoot.getElementById("list-name-input");
      if (listInput) {
        listInput.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            this._saveListForm();
          }
        });
      }
      const deleteHaCheckbox = this.shadowRoot.getElementById("confirm-delete-ha-list");
      if (deleteHaCheckbox) {
        deleteHaCheckbox.addEventListener("change", (ev) => {
          this._pendingDeleteHaList = ev.target.checked;
        });
      }
      return;
    }

    if (this._routeMode) {
      container.innerHTML = this._renderRouteManagerHtml();
      const catInput = this.shadowRoot.getElementById("cat-name-input");
      if (catInput) {
        catInput.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            this._saveCategoryForm();
          }
        });
      }
      const builtinsToggle = this.shadowRoot.getElementById("toggle-use-builtins");
      if (builtinsToggle) {
        builtinsToggle.addEventListener("change", (ev) => {
          this._setListCategoriesMode({
            mode: "custom",
            useBuiltins: ev.target.checked,
          });
        });
      }
      return;
    }

    if (this._loading && !this._items.length && !this._error) {
      container.innerHTML = `<div class="empty-state"><div class="empty-sub">Einkaufsliste wird geladen…</div></div>`;
      return;
    }

    const allOpen = this._items.filter((i) => i.status === "needs_action");
    if (!allOpen.length) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">🛒</div>
          <div class="empty-title">Alles erledigt!</div>
          <div class="empty-sub">Füge oben einen Artikel hinzu oder wähle aus „Schon mal gekauft“.</div>
        </div>
      `;
      return;
    }

    const open = this._getFilteredOpenItems();
    if (!open.length) {
      const isOpenFilter = this._filterMode === "open";
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">${isOpenFilter ? "✅" : "🛒"}</div>
          <div class="empty-title">${isOpenFilter ? "Alle Artikel sind abgehakt!" : "Noch keine Artikel abgehakt"}</div>
          <div class="empty-sub">${isOpenFilter ? "Du kannst den Einkauf unten abschließen oder alle Artikel einblenden." : "Tippe Artikel an, um sie in den Wagen zu legen, oder zeige alle Artikel."}</div>
          <div style="margin-top:10px">
            <button type="button" class="link-btn" data-action="set-filter" data-filter="all">Alle anzeigen</button>
          </div>
        </div>
      `;
      return;
    }

    const order = this._getOrderedCategories();
    const cart = this._meta.cart;
    const tapClass = this._config.tap_row_to_check !== false ? "tap-row" : "";

    const groupsHtml = order
      .map((catId) => {
        const rows = open
          .filter((item) => this._getItemCategory(item.summary) === catId)
          .sort((a, b) => Number(Boolean(cart[a.uid])) - Number(Boolean(cart[b.uid])));
        if (!rows.length) return "";

        const info = this._getCategoryInfo(catId);
        const collapsed = this._collapsed.has(catId);
        const catInCart = rows.filter((i) => cart[i.uid]).length;
        const countLabel =
          this._filterMode === "all" && catInCart
            ? `${catInCart}/${rows.length}`
            : `${rows.length}`;

        const rowsHtml = rows
          .map((item) => {
            const inCart = Boolean(cart[item.uid]);
            const parsed = parseQuantity(item.summary);
            const note = (item.description || "").trim();
            const flashClass = this._flashUid === item.uid ? "flash" : "";
            const itemEmoji = getItemEmoji(item.summary, info.icon);

            return `
              <div class="item ${tapClass} ${inCart ? "in-cart" : ""} ${flashClass}" data-uid="${escapeHtml(item.uid)}">
                <button type="button" class="check-btn" data-action="toggle-cart" data-uid="${escapeHtml(item.uid)}" aria-label="${inCart ? "Aus dem Wagen nehmen" : "In den Wagen legen"}">
                  <span class="check-circle">${SVG.check}</span>
                </button>
                <span class="item-tile" aria-hidden="true">${escapeHtml(itemEmoji)}</span>
                <div class="item-body">
                  <div class="item-main">
                    <span class="item-name">${escapeHtml(parsed.name || item.summary)}</span>
                    ${parsed.qty ? `<span class="qty-badge">${escapeHtml(parsed.qty)}</span>` : ""}
                  </div>
                  ${note ? `<div class="item-note">${escapeHtml(note)}</div>` : ""}
                </div>
                ${inCart ? "" : `<span class="grip" data-drag-type="item" data-uid="${escapeHtml(item.uid)}" title="Gedrückt halten zum Sortieren">${SVG.drag}</span>`}
                <button type="button" class="row-btn" data-action="edit-item" data-uid="${escapeHtml(item.uid)}" title="Bearbeiten" aria-label="Bearbeiten">${SVG.edit}</button>
              </div>
            `;
          })
          .join("");

        return `
          <div class="group ${collapsed ? "collapsed" : ""}" style="--cat-color:${escapeHtml(info.color)}">
            <button type="button" class="group-header" data-action="toggle-group" data-id="${escapeHtml(catId)}">
              <span class="group-title">
                <span class="group-bar" aria-hidden="true"></span>
                <span>${escapeHtml(info.name)}</span>
              </span>
              <span class="group-meta">
                ${SVG.chevron}
                <span class="group-count">${countLabel}</span>
              </span>
            </button>
            <div class="group-items">${rowsHtml}</div>
          </div>
        `;
      })
      .join("");

    container.innerHTML = groupsHtml;
  }

  _renderRouteManagerHtml() {
    const scope = this._getCategoryScope();
    const listTitle = this._getDisplayTitle();
    const order = this._getOrderedCategories();
    const editingId = this._editingCategoryId;
    const editingInfo = editingId ? this._getCategoryInfo(editingId) : null;
    const activeIcon = editingInfo ? editingInfo.icon : "🏷️";
    const activeColor = this._selectedColor;
    const canReset = Boolean(
      editingId && this._isBuiltinCategory(editingId) && this._hasBuiltinEdits(editingId)
    );

    const resetScopeConfirmHtml = this._pendingResetListCats
      ? `
        <div class="confirm-bar">
          <div class="confirm-bar-stack">
            <span>Eigene Kategorien für <strong>${escapeHtml(listTitle)}</strong> verwerfen und wieder die gemeinsamen Standard-Kategorien nutzen?</span>
            <div class="confirm-actions">
              <button type="button" class="danger-btn" data-action="confirm-reset-list-cats">Verwerfen</button>
              <button type="button" class="small-btn" data-action="cancel-reset-list-cats">Abbrechen</button>
            </div>
          </div>
        </div>
      `
      : "";

    const scopePanelHtml = `
      <div class="manager-panel" id="cat-scope-panel">
        <h4>Kategorien für „${escapeHtml(listTitle)}“</h4>
        <div class="scope-toggle" role="group" aria-label="Kategorie-Modus für diese Liste">
          <button type="button" class="scope-btn ${!scope.isCustom ? "active" : ""}" data-action="set-cat-scope" data-mode="global" aria-pressed="${!scope.isCustom ? "true" : "false"}">Standard (geteilt)</button>
          <button type="button" class="scope-btn ${scope.isCustom ? "active" : ""}" data-action="set-cat-scope" data-mode="custom" aria-pressed="${scope.isCustom ? "true" : "false"}">Eigene Kategorien</button>
        </div>
        ${
          scope.isCustom
            ? `
              <div class="manager-hint" style="margin-top:0">Änderungen hier gelten ausschließlich für <strong>${escapeHtml(listTitle)}</strong>.</div>
              <label class="scope-checkbox">
                <input id="toggle-use-builtins" type="checkbox" ${scope.useBuiltins ? "checked" : ""}>
                <span>17 Supermarkt-Standardkategorien einbeziehen</span>
              </label>
            `
            : `
              <div class="manager-hint" style="margin-top:0">Nutzt die gemeinsamen Standard-Kategorien. Für eine eigene Struktur (z. B. Baumarkt, Drogerie, Urlaub):</div>
              <div class="scope-actions">
                <button type="button" class="small-btn" data-action="enable-custom-cats-blank">Leer starten (nur eigene)</button>
                <button type="button" class="small-btn" data-action="enable-custom-cats-copy">Vorlage kopieren</button>
              </div>
            `
        }
      </div>
    `;

    const confirmHtml = this._pendingDeleteCategory
      ? `
        <div class="confirm-bar">
          <span>Kategorie <strong>${escapeHtml(this._getCategoryInfo(this._pendingDeleteCategory).name)}</strong> löschen? Artikel werden neu zugeordnet.</span>
          <div class="confirm-actions">
            <button type="button" class="danger-btn" data-action="confirm-delete-cat">Löschen</button>
            <button type="button" class="small-btn" data-action="cancel-delete-cat">Abbrechen</button>
          </div>
        </div>
      `
      : "";

    const formTitle = editingId
      ? "Kategorie bearbeiten"
      : scope.isCustom
        ? `Neue Kategorie für „${listTitle}“`
        : "Neue Kategorie (Standard)";

    const formHtml = `
      <div class="manager-panel" id="cat-manager-form">
        <h4>${escapeHtml(formTitle)}</h4>
        <div class="form-row">
          <input id="cat-icon-input" class="field-input icon-input" value="${escapeHtml(editingInfo ? editingInfo.icon : "")}" placeholder="🏷️" maxlength="8" aria-label="Icon">
          <input id="cat-name-input" class="field-input" value="${escapeHtml(editingInfo ? editingInfo.name : "")}" placeholder="Kategoriename" maxlength="40" aria-label="Name">
          <button type="button" class="primary-small-btn" data-action="save-cat" title="Speichern">${SVG.check}</button>
          ${editingId ? `<button type="button" class="small-btn" data-action="cancel-cat" title="Abbrechen">${SVG.close}</button>` : ""}
        </div>
        <div class="field-error" id="cat-form-error" hidden></div>
        <div class="color-grid">
          ${COLOR_PALETTE.map(
            (hex) =>
              `<button type="button" class="color-swatch ${hex.toLowerCase() === activeColor.toLowerCase() ? "active" : ""}" style="background:${hex}" data-action="pick-color" data-color="${hex}" aria-label="Farbe ${hex}"></button>`
          ).join("")}
        </div>
        <div class="icon-grid">
          ${ICON_CHOICES.map(
            (emoji) =>
              `<button type="button" class="icon-choice ${emoji === activeIcon ? "active" : ""}" data-action="pick-icon" data-icon="${emoji}">${emoji}</button>`
          ).join("")}
        </div>
        ${canReset ? `<div style="margin-top:8px"><button type="button" class="link-btn" data-action="reset-cat">Auf Standard zurücksetzen</button></div>` : ""}
      </div>
    `;

    const routeRowsHtml = order
      .map((catId, index) => {
        const info = this._getCategoryInfo(catId);
        const isFallback = catId === FALLBACK_CATEGORY;
        return `
          <div class="route-row" data-cat-id="${escapeHtml(catId)}" style="--cat-color:${escapeHtml(info.color)}">
            <span class="group-bar" aria-hidden="true"></span>
            <span class="grip" data-drag-type="category" data-cat-id="${escapeHtml(catId)}" title="Gedrückt halten zum Sortieren">${SVG.drag}</span>
            <span class="route-index">${index + 1}.</span>
            <span class="route-name">${escapeHtml(info.icon)} ${escapeHtml(info.name)}</span>
            <button type="button" class="row-btn" data-action="move-cat-up" data-id="${escapeHtml(catId)}" ${index === 0 ? "disabled style='opacity:.25'" : ""} title="Nach oben">${SVG.up}</button>
            <button type="button" class="row-btn" data-action="move-cat-down" data-id="${escapeHtml(catId)}" ${index === order.length - 1 ? "disabled style='opacity:.25'" : ""} title="Nach unten">${SVG.down}</button>
            <button type="button" class="row-btn" data-action="edit-cat" data-id="${escapeHtml(catId)}" title="Bearbeiten">${SVG.edit}</button>
            ${isFallback ? "" : `<button type="button" class="row-btn danger" data-action="ask-delete-cat" data-id="${escapeHtml(catId)}" title="Löschen">${SVG.trash}</button>`}
          </div>
        `;
      })
      .join("");

    const hiddenCats = this._getAllCategoryIds().filter((id) => this._isCategoryHidden(id));
    const hiddenHtml = hiddenCats.length
      ? `
        <div class="section-header"><h4 class="section-title">Gelöschte Kategorien</h4></div>
        <div class="chips">
          ${hiddenCats
            .map((id) => {
              const info = this._getCategoryInfo(id);
              return `<button type="button" class="chip" data-action="restore-cat" data-id="${escapeHtml(id)}">↺ ${escapeHtml(info.icon)} ${escapeHtml(info.name)}</button>`;
            })
            .join("")}
        </div>
      `
      : "";

    const emptyCustomHint =
      scope.isCustom && !scope.useBuiltins && scope.custom.length === 0
        ? `<div class="manager-hint" style="margin:2px 2px 10px">Noch keine eigenen Kategorien angelegt — erstelle oben z. B. Werkzeug, Farben oder Holz.</div>`
        : "";

    return `
      ${scopePanelHtml}
      ${resetScopeConfirmHtml}
      ${formHtml}
      ${confirmHtml}
      <div class="section-header">
        <h4 class="section-title">Ladenweg (gedrückt halten &amp; ziehen oder Pfeile)</h4>
      </div>
      ${emptyCustomHint}
      <div class="route-list">${routeRowsHtml}</div>
      ${hiddenHtml}
    `;
  }

  _renderListManagerHtml() {
    const lists = this._getManagedLists();
    const activeEntity = this._resolveEntity();
    const editingEntity = this._editingListEntity;
    const editingEntry = editingEntity
      ? lists.find((l) => l.entity_id === editingEntity) || null
      : null;
    const activeIcon = editingEntry ? editingEntry.icon : DEFAULT_LIST_ICON;
    const busyAttr = this._listBusy ? "disabled" : "";

    const pendingEntry = this._pendingDeleteList
      ? lists.find((l) => l.entity_id === this._pendingDeleteList) || null
      : null;

    const confirmHtml = pendingEntry
      ? `
        <div class="confirm-bar">
          <div class="confirm-bar-stack">
            <span>Liste <strong>${escapeHtml(pendingEntry.name)}</strong> aus CartSmart entfernen?</span>
            ${
              pendingEntry.managed
                ? `
                  <label class="confirm-checkbox">
                    <input id="confirm-delete-ha-list" type="checkbox" ${this._pendingDeleteHaList ? "checked" : ""}>
                    <span>Zugehörige Home-Assistant-To-do-Liste (${escapeHtml(pendingEntry.entity_id)}) ebenfalls löschen</span>
                  </label>
                `
                : `<span class="confirm-note">Die externe Home-Assistant-Liste (${escapeHtml(pendingEntry.entity_id)}) bleibt erhalten.</span>`
            }
            <div class="confirm-actions">
              <button type="button" class="danger-btn" data-action="confirm-delete-list" ${busyAttr}>Entfernen</button>
              <button type="button" class="small-btn" data-action="cancel-delete-list" ${busyAttr}>Abbrechen</button>
            </div>
          </div>
        </div>
      `
      : "";

    const categoryModeSelectHtml = editingEntry
      ? ""
      : `
        <div class="form-row list-cat-mode-row">
          <select id="list-cat-mode-select" class="field-select" aria-label="Kategorien für neue Liste" ${busyAttr}>
            <option value="global">Kategorien: Standard (geteilt)</option>
            <option value="custom_blank">Kategorien: Eigene (leer starten)</option>
            <option value="custom_copy">Kategorien: Eigene (Supermarkt-Vorlage kopieren)</option>
          </select>
        </div>
      `;

    const formHtml = `
      <div class="manager-panel" id="list-manager-form">
        <h4>${editingEntry ? "Liste bearbeiten" : "Neue Liste anlegen"}</h4>
        ${
          editingEntry
            ? `<div class="manager-hint">Home-Assistant-Entität: ${escapeHtml(editingEntry.entity_id)}</div>`
            : `<div class="manager-hint">Erstellt automatisch eine eigene lokale To-do-Liste in Home Assistant.</div>`
        }
        <div class="form-row">
          <input id="list-icon-input" class="field-input icon-input" value="${escapeHtml(editingEntry ? editingEntry.icon : DEFAULT_LIST_ICON)}" placeholder="${DEFAULT_LIST_ICON}" maxlength="8" aria-label="Listen-Icon" ${busyAttr}>
          <input id="list-name-input" class="field-input" value="${escapeHtml(editingEntry ? editingEntry.name : "")}" placeholder="z. B. Baumarkt, Drogerie, Urlaub" maxlength="40" aria-label="Listenname" ${busyAttr}>
          <button type="button" class="primary-small-btn" data-action="save-list" title="${editingEntry ? "Speichern" : "Liste anlegen"}" ${busyAttr}>${editingEntry ? SVG.check : SVG.plus}</button>
          ${editingEntry ? `<button type="button" class="small-btn" data-action="cancel-list" title="Abbrechen" ${busyAttr}>${SVG.close}</button>` : ""}
        </div>
        ${categoryModeSelectHtml}
        <div class="field-error" id="list-form-error" ${this._listFormError ? "" : "hidden"}>${escapeHtml(this._listFormError || "")}</div>
        <div class="icon-grid">
          ${LIST_ICON_CHOICES.map(
            (emoji) =>
              `<button type="button" class="icon-choice ${emoji === activeIcon ? "active" : ""}" data-action="pick-list-icon" data-icon="${emoji}" ${busyAttr}>${emoji}</button>`
          ).join("")}
        </div>
      </div>
    `;

    const canDelete = lists.length > 1;
    const rowsHtml = lists
      .map((entry, index) => {
        const isActive = entry.entity_id === activeEntity;
        const hasOwnCats = this._hasCustomCategories(entry.entity_id);
        const count = this._getListOpenCount(entry.entity_id);
        const countText =
          count === null ? "" : count === 1 ? " · 1 offen" : ` · ${count} offen`;
        return `
          <div class="route-row list-row ${isActive ? "active-list" : ""}" data-entity="${escapeHtml(entry.entity_id)}">
            <button type="button" class="list-row-main" data-action="select-list" data-entity="${escapeHtml(entry.entity_id)}" title="Zu dieser Liste wechseln">
              <span class="list-row-icon" aria-hidden="true">${escapeHtml(entry.icon)}</span>
              <span class="list-row-text">
                <span class="list-row-title">
                  <span class="list-row-title-name">${escapeHtml(entry.name)}</span>
                  ${isActive ? `<span class="list-badge">Aktiv</span>` : ""}
                  ${hasOwnCats ? `<span class="list-badge custom-cat">Eigene Kat.</span>` : ""}
                </span>
                <span class="list-row-sub">${escapeHtml(entry.entity_id)}${countText}</span>
              </span>
            </button>
            ${
              lists.length > 1
                ? `
                  <button type="button" class="row-btn" data-action="move-list-up" data-entity="${escapeHtml(entry.entity_id)}" ${index === 0 || this._listBusy ? "disabled style='opacity:.25'" : ""} title="Nach oben">${SVG.up}</button>
                  <button type="button" class="row-btn" data-action="move-list-down" data-entity="${escapeHtml(entry.entity_id)}" ${index === lists.length - 1 || this._listBusy ? "disabled style='opacity:.25'" : ""} title="Nach unten">${SVG.down}</button>
                `
                : ""
            }
            <button type="button" class="row-btn" data-action="edit-list" data-entity="${escapeHtml(entry.entity_id)}" title="Umbenennen / Icon ändern" ${busyAttr}>${SVG.edit}</button>
            ${
              canDelete
                ? `<button type="button" class="row-btn danger" data-action="ask-delete-list" data-entity="${escapeHtml(entry.entity_id)}" title="Liste entfernen" ${busyAttr}>${SVG.trash}</button>`
                : ""
            }
          </div>
        `;
      })
      .join("");

    const managedIds = new Set(lists.map((l) => l.entity_id));
    const unlinkedTodos = Object.keys(this._hass?.states || {})
      .filter((id) => id.startsWith("todo.") && !managedIds.has(id))
      .sort();

    const linkExistingHtml = unlinkedTodos.length
      ? `
        <div class="manager-panel" style="margin-top:12px;margin-bottom:0">
          <h4>Vorhandene Home-Assistant-Liste verknüpfen</h4>
          <div class="form-row">
            <select id="link-list-select" class="field-select" aria-label="Vorhandene To-do-Liste" ${busyAttr}>
              ${unlinkedTodos
                .map((id) => {
                  const fname = this._hass?.states?.[id]?.attributes?.friendly_name;
                  const label = fname ? `${fname} (${id})` : id;
                  return `<option value="${escapeHtml(id)}">${escapeHtml(label)}</option>`;
                })
                .join("")}
            </select>
            <button type="button" class="small-btn" data-action="link-existing-list" ${busyAttr}>Verknüpfen</button>
          </div>
        </div>
      `
      : "";

    return `
      ${formHtml}
      ${confirmHtml}
      <div class="section-header">
        <h4 class="section-title">Meine Listen (${lists.length})</h4>
      </div>
      <div class="route-list">${rowsHtml}</div>
      ${linkExistingHtml}
    `;
  }

  _renderCheckout() {
    const area = this.shadowRoot.getElementById("checkout-area");
    if (this._routeMode || this._listsMode) {
      area.innerHTML = "";
      return;
    }
    const inCartCount = this._items.filter(
      (i) => i.status === "needs_action" && this._meta.cart[i.uid]
    ).length;

    if (!inCartCount) {
      area.innerHTML = "";
      return;
    }

    area.innerHTML = `
      <div class="checkout-bar">
        <button type="button" class="checkout-btn" data-action="checkout">
          Einkauf abschließen (${inCartCount})
        </button>
        <button type="button" class="secondary-btn" data-action="clear-cart" title="Alle Markierungen im Wagen entfernen">
          Leeren
        </button>
      </div>
    `;
  }

  _renderHistory() {
    const area = this.shadowRoot.getElementById("history-area");
    if (this._routeMode || this._listsMode || this._config.show_history === false) {
      area.innerHTML = "";
      return;
    }

    const openKeys = new Set(
      this._items
        .filter((i) => i.status === "needs_action")
        .map((i) => normalizeKey(i.summary))
    );
    const seen = new Set();
    const recent = [];
    for (let idx = this._items.length - 1; idx >= 0; idx -= 1) {
      const item = this._items[idx];
      if (item.status !== "completed") continue;
      const k = normalizeKey(item.summary);
      if (!k || seen.has(k) || openKeys.has(k)) continue;
      seen.add(k);
      recent.push(item);
    }

    if (!recent.length) {
      area.innerHTML = "";
      return;
    }

    const limit = this._showAllHistory ? recent.length : 10;
    const shown = recent.slice(0, limit);
    const hasMore = recent.length > 10;

    area.innerHTML = `
      <div class="section-header">
        <h4 class="section-title">Schon mal gekauft</h4>
        ${hasMore ? `<button type="button" class="link-btn" data-action="toggle-history">${this._showAllHistory ? "Weniger" : `Alle (${recent.length})`}</button>` : ""}
      </div>
      <div class="chips">
        ${shown
          .map(
            (item) =>
              `<button type="button" class="chip" data-action="add-again" data-summary="${escapeHtml(item.summary)}">+ ${escapeHtml(item.summary)}</button>`
          )
          .join("")}
      </div>
    `;
  }

  _renderToast() {
    const area = this.shadowRoot?.getElementById("toast-area");
    if (!area) return;
    if (!this._toast) {
      area.innerHTML = "";
      return;
    }
    area.innerHTML = `
      <div class="toast" role="status">
        <span>${escapeHtml(this._toast.message)}</span>
        ${this._toast.actionLabel ? `<button type="button" class="toast-action" data-action="toast-action">${SVG.undo} ${escapeHtml(this._toast.actionLabel)}</button>` : ""}
      </div>
    `;
  }

  _renderModal() {
    const area = this.shadowRoot?.getElementById("modal-area");
    if (!area) return;

    if (this._exportModalOpen) {
      this._renderExportModal(area);
      return;
    }

    const item = this._editingItem;
    if (!item) {
      area.innerHTML = "";
      return;
    }

    const currentCat = this._getItemCategory(item.summary);
    const itemKey = normalizeKey(item.summary);
    const isLearned = Boolean(this._getCategoryScope().learned?.[itemKey]);
    const ordered = this._getOrderedCategories();

    area.innerHTML = `
      <div class="modal-backdrop" data-action="modal-backdrop">
        <div class="modal-card" role="dialog" aria-modal="true" aria-label="Artikel bearbeiten">
          <div class="modal-head">
            <h3>Artikel bearbeiten</h3>
            <button type="button" class="row-btn" data-action="modal-close" aria-label="Schließen">${SVG.close}</button>
          </div>
          <div class="modal-field">
            <label for="modal-item-name">Artikel (mit optionaler Menge)</label>
            <input id="modal-item-name" class="field-input" value="${escapeHtml(item.summary)}">
          </div>
          <div class="modal-field">
            <label for="modal-item-note">Notiz (optional)</label>
            <input id="modal-item-note" class="field-input" value="${escapeHtml(item.description || "")}" placeholder="z. B. Bio, 3,5 % oder Marke">
          </div>
          <div class="modal-field">
            <label for="modal-item-cat">Kategorie</label>
            <select id="modal-item-cat" class="field-select">
              ${ordered
                .map((catId) => {
                  const info = this._getCategoryInfo(catId);
                  return `<option value="${escapeHtml(catId)}" ${catId === currentCat ? "selected" : ""}>${escapeHtml(info.icon)} ${escapeHtml(info.name)}</option>`;
                })
                .join("")}
            </select>
            ${isLearned ? `<button type="button" class="link-btn" id="modal-reset-learned" data-action="modal-reset-learned" style="align-self:flex-start">Automatische Kategorie wiederherstellen</button>` : ""}
          </div>
          <div class="modal-footer">
            <button type="button" class="danger-btn" data-action="modal-delete">${SVG.trash} Löschen</button>
            <div class="modal-footer-right">
              <button type="button" class="small-btn" data-action="modal-close">Abbrechen</button>
              <button type="button" class="primary-small-btn" data-action="modal-save">${SVG.check} Speichern</button>
            </div>
          </div>
        </div>
      </div>
    `;

    const submitOnEnter = (ev) => {
      if (ev.key === "Enter") {
        ev.preventDefault();
        this._saveEditModal();
      }
    };
    this.shadowRoot.getElementById("modal-item-name")?.addEventListener("keydown", submitOnEnter);
    this.shadowRoot.getElementById("modal-item-note")?.addEventListener("keydown", submitOnEnter);
  }

  _renderExportModal(area) {
    const backup = this._buildCurrentAndroidBackup();
    const openCount = backup.items.filter((i) => i.status === "NEEDS_ACTION").length;
    const historyCount = backup.items.filter((i) => i.status === "COMPLETED").length;
    const learnedCount = Object.keys(backup.learned).length;
    const customCount = backup.customCategories.length;
    const canShare = this._canShareFiles();

    const pills = [
      `<span class="pill">${openCount === 1 ? "1 offener Artikel" : `${openCount} offene Artikel`}</span>`,
    ];
    if (this._exportIncludeHistory && historyCount > 0) {
      pills.push(`<span class="pill">${historyCount} Verlauf</span>`);
    }
    if (this._exportIncludeMetadata) {
      if (customCount > 0) {
        pills.push(
          `<span class="pill">${customCount === 1 ? "1 eigene Kategorie" : `${customCount} eigene Kategorien`}</span>`
        );
      }
      if (learnedCount > 0) {
        pills.push(`<span class="pill">${learnedCount} gelernt</span>`);
      }
    }

    area.innerHTML = `
      <div class="modal-backdrop" data-action="modal-backdrop">
        <div class="modal-card" role="dialog" aria-modal="true" aria-label="Für CartSmart Android exportieren">
          <div class="modal-head">
            <h3>Für CartSmart Android exportieren</h3>
            <button type="button" class="row-btn" data-action="modal-close" aria-label="Schließen">${SVG.close}</button>
          </div>
          <div class="export-summary">${pills.join("")}</div>
          <label class="export-option">
            <span class="export-option-text">
              <span>Verlauf („Schon mal gekauft“) einschließen</span>
              <span class="export-option-sub">Übernimmt erledigte Artikel für Vorschläge &amp; Schnellauswahl.</span>
            </span>
            <input id="export-include-history" type="checkbox" ${this._exportIncludeHistory ? "checked" : ""}>
          </label>
          <label class="export-option">
            <span class="export-option-text">
              <span>Ladenweg &amp; Kategorien einschließen</span>
              <span class="export-option-sub">Übernimmt Reihenfolge, eigene/bearbeitete Kategorien und gelernte Zuordnungen.</span>
            </span>
            <input id="export-include-metadata" type="checkbox" ${this._exportIncludeMetadata ? "checked" : ""}>
          </label>
          <div class="export-hint">
            In <strong>CartSmart Android</strong> unter <strong>Einstellungen → Offline-Sync &amp; Backup</strong> als JSON-Datei importieren („Zusammenführen“ oder „Backup komplett wiederherstellen“).
          </div>
          <div class="export-actions">
            <button type="button" class="checkout-btn" data-action="export-download">
              ${SVG.download} JSON-Datei herunterladen
            </button>
            <div class="export-actions-secondary">
              ${canShare ? `<button type="button" class="secondary-btn" data-action="export-share">${SVG.share} Teilen</button>` : ""}
              <button type="button" class="secondary-btn" data-action="export-copy">
                ${SVG.copy} JSON kopieren
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    this.shadowRoot
      .getElementById("export-include-history")
      ?.addEventListener("change", (ev) => {
        this._exportIncludeHistory = ev.target.checked;
        this._renderModal();
      });
    this.shadowRoot
      .getElementById("export-include-metadata")
      ?.addEventListener("change", (ev) => {
        this._exportIncludeMetadata = ev.target.checked;
        this._renderModal();
      });
  }
}

class CartSmartCardEditor extends BaseHTMLElement {
  constructor() {
    super();
    this._hass = null;
    this._config = {};
    this._renderedTodosKey = null;
  }

  setConfig(config) {
    this._config = {
      entity: "",
      title: "",
      show_header: true,
      show_lists: true,
      show_history: true,
      tap_row_to_check: true,
      compact: false,
      ...(config || {}),
    };
    this._renderEditor(true);
  }

  set hass(hass) {
    this._hass = hass;
    this._renderEditor(false);
  }

  _emitConfig(patch) {
    this._config = { ...this._config, ...patch };
    const clean = { ...this._config };
    if (!clean.title) delete clean.title;
    if (!clean.entity) delete clean.entity;
    this.dispatchEvent(
      new CustomEvent("config-changed", {
        detail: { config: clean },
        bubbles: true,
        composed: true,
      })
    );
  }

  _renderEditor(force) {
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" });
    }
    const todos = Object.keys(this._hass?.states || {})
      .filter((id) => id.startsWith("todo."))
      .sort();
    const todosKey = todos.join("|");
    if (!force && this._renderedTodosKey === todosKey) {
      return;
    }
    this._renderedTodosKey = todosKey;
    const currentEntity = this._config.entity || "";

    const activeId = this.shadowRoot.activeElement?.id;
    this.shadowRoot.innerHTML = `
      <style>
        .editor { display: flex; flex-direction: column; gap: 12px; padding: 8px 0; font-family: inherit; color: var(--primary-text-color); }
        .field { display: flex; flex-direction: column; gap: 4px; }
        .field label { font-size: 0.85rem; font-weight: 600; color: var(--secondary-text-color); }
        input[type="text"], select {
          font: inherit;
          padding: 9px 10px;
          border-radius: 8px;
          border: 1px solid var(--divider-color, rgba(127,127,127,.3));
          background: var(--card-background-color, transparent);
          color: var(--primary-text-color);
        }
        .toggle { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 4px 0; cursor: pointer; }
        .toggle-text { display: flex; flex-direction: column; gap: 2px; }
        .hint { font-size: 0.76rem; color: var(--secondary-text-color); line-height: 1.3; }
        .toggle input { width: 18px; height: 18px; accent-color: #2d8659; flex-shrink: 0; }
      </style>
      <div class="editor">
        <div class="field">
          <label for="ed-entity">Standard-To-do-Liste</label>
          <select id="ed-entity">
            <option value="">Standard der Integration verwenden</option>
            ${todos
              .map((id) => {
                const name = this._hass?.states?.[id]?.attributes?.friendly_name;
                const label = name ? `${name} (${id})` : id;
                return `<option value="${escapeHtml(id)}" ${id === currentEntity ? "selected" : ""}>${escapeHtml(label)}</option>`;
              })
              .join("")}
            ${currentEntity && !todos.includes(currentEntity) ? `<option value="${escapeHtml(currentEntity)}" selected>${escapeHtml(currentEntity)}</option>` : ""}
          </select>
          <span class="hint">Ohne Auswahl nutzt die Karte automatisch die in der Integration konfigurierte Liste.</span>
        </div>
        <div class="field">
          <label for="ed-title">Kartentitel (optional)</label>
          <input id="ed-title" type="text" value="${escapeHtml(this._config.title || "")}" placeholder="Name der To-do-Liste">
        </div>
        <label class="toggle">
          <span class="toggle-text">
            <span>Kopfzeile &amp; Fortschrittsbalken anzeigen</span>
            <span class="hint">Zeigt Titel, offene Artikel, Wagen-Zähler und Aktionen.</span>
          </span>
          <input id="ed-header" type="checkbox" ${this._config.show_header !== false ? "checked" : ""}>
        </label>
        <label class="toggle">
          <span class="toggle-text">
            <span>Listenauswahl &amp; Listenverwaltung anzeigen</span>
            <span class="hint">Ermöglicht das Anlegen, Verwalten und Wechseln mehrerer Einkaufslisten.</span>
          </span>
          <input id="ed-lists" type="checkbox" ${this._config.show_lists !== false ? "checked" : ""}>
        </label>
        <label class="toggle">
          <span class="toggle-text">
            <span>„Schon mal gekauft“ anzeigen</span>
            <span class="hint">Schnellauswahl zuletzt erledigter Artikel unter der Liste.</span>
          </span>
          <input id="ed-history" type="checkbox" ${this._config.show_history !== false ? "checked" : ""}>
        </label>
        <label class="toggle">
          <span class="toggle-text">
            <span>Ganze Zeile antippen zum Abhaken</span>
            <span class="hint">Erleichtert das Abhaken mit dem Daumen im Supermarkt.</span>
          </span>
          <input id="ed-tap" type="checkbox" ${this._config.tap_row_to_check !== false ? "checked" : ""}>
        </label>
        <label class="toggle">
          <span class="toggle-text">
            <span>Kompakte Ansicht</span>
            <span class="hint">Reduziert Abstände für Dashboards mit vielen Artikeln.</span>
          </span>
          <input id="ed-compact" type="checkbox" ${this._config.compact ? "checked" : ""}>
        </label>
      </div>
    `;

    const r = this.shadowRoot;
    r.getElementById("ed-entity")?.addEventListener("change", (e) =>
      this._emitConfig({ entity: e.target.value })
    );
    r.getElementById("ed-title")?.addEventListener("change", (e) =>
      this._emitConfig({ title: e.target.value.trim() })
    );
    r.getElementById("ed-header")?.addEventListener("change", (e) =>
      this._emitConfig({ show_header: e.target.checked })
    );
    r.getElementById("ed-lists")?.addEventListener("change", (e) =>
      this._emitConfig({ show_lists: e.target.checked })
    );
    r.getElementById("ed-history")?.addEventListener("change", (e) =>
      this._emitConfig({ show_history: e.target.checked })
    );
    r.getElementById("ed-tap")?.addEventListener("change", (e) =>
      this._emitConfig({ tap_row_to_check: e.target.checked })
    );
    r.getElementById("ed-compact")?.addEventListener("change", (e) =>
      this._emitConfig({ compact: e.target.checked })
    );
    if (activeId) {
      r.getElementById(activeId)?.focus();
    }
  }
}

if (typeof customElements !== "undefined") {
  if (!customElements.get("cartsmart-card")) {
    customElements.define("cartsmart-card", CartSmartCard);
  }
  if (!customElements.get("cartsmart-card-editor")) {
    customElements.define("cartsmart-card-editor", CartSmartCardEditor);
  }
}

if (typeof window !== "undefined") {
  window.customCards = window.customCards || [];
  if (!window.customCards.some((c) => c.type === "cartsmart-card")) {
    window.customCards.push({
      type: "cartsmart-card",
      name: "HA CartSmart",
      description: "Smarte Einkaufsliste mit automatischen Kategorien, Ladenweg und Einkaufswagen.",
      preview: true,
    });
  }
}

export {
  DEFAULT_CATEGORIES,
  COLOR_PALETTE,
  ICON_CHOICES,
  LIST_ICON_CHOICES,
  DRAG_HOLD_MS,
  DRAG_CANCEL_PX,
  parseQuantity,
  normalizeKey,
  guessCategory,
  getItemEmoji,
  buildAndroidBackup,
  buildExportFilename,
  CartSmartCard,
  CartSmartCardEditor,
};
