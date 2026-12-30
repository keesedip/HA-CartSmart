<p align="center">
  <img src="custom_components/cartsmart/brand/icon.png" alt="HA CartSmart Icon" width="128">
</p>

<h1 align="center">HA CartSmart</h1>

<p align="center">
  <strong>Smart Shopping Lists for Home Assistant</strong><br>
  Multiple lists, automatic categories, store route ordering, status filter bar, shopping cart mode, and visual card editor — built on top of standard Home Assistant <code>todo</code> lists so Assist, voice assistants, and automations keep working.
</p>

<p align="center">
  <a href="https://github.com/keesedip/HA-CartSmart/releases"><img src="https://img.shields.io/github/v/release/keesedip/HA-CartSmart?style=flat-square&color=2d8659" alt="Release"></a>
  <a href="https://github.com/keesedip/HA-CartSmart/actions/workflows/validate.yml"><img src="https://img.shields.io/github/actions/workflow/status/keesedip/HA-CartSmart/validate.yml?branch=main&label=validate&style=flat-square" alt="Validate"></a>
  <a href="https://hacs.xyz/"><img src="https://img.shields.io/badge/HACS-Custom-41BDF5.svg?style=flat-square" alt="HACS Custom"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/keesedip/HA-CartSmart?style=flat-square" alt="MIT License"></a>
</p>

<p align="center">
  <em>The card UI, German item dictionary, and blueprint are currently German only.</em> · <a href="README.de.md"><strong>🇩🇪 Deutsche Version</strong></a>
</p>

<p align="center">
  <img src="docs/images/preview-light-dark.png" alt="HA CartSmart Light and Dark Mode Preview" width="880">
</p>

---

## Contents
- [Features](#features)
- [Installation](#installation)
- [Dashboard Card & Options](#dashboard-card--options)
- [Usage](#usage)
- [Categories & Automatic Detection](#categories--automatic-detection)
- [Voice Control (Assist)](#voice-control-assist)
- [Notifications & Automations](#notifications--automations)
- [Troubleshooting](#troubleshooting)
- [Technical Details & Development](#technical-details--development)
- [License](#license)

---

## Features
- **Multiple lists backed by HA to-do lists** — create, rename, icon-customize, reorder, switch via tab bar, and delete multiple shopping lists directly in the card; each new list automatically creates a dedicated Home Assistant `local_todo` list in the background (existing `todo.*` lists can also be linked)
- **Per-list custom categories** — every list can either share the global default categories or define its own independent set of categories, store route order, colors, icons, and learned assignments (start blank without grocery aisles for e.g. hardware/travel lists, or clone the grocery template)
- **Frosted-glass Light & Dark design** — floating translucent cards, gradient progress bar, vertical category color bars, smart product emoji tiles, and trailing quantity pills — with automatic content-hash cache-busting on updates
- **Local automatic categorization** — 17 built-in categories with icons, colors, and a comprehensive German grocery dictionary (100% local, no cloud or AI)
- **Live category preview & autocomplete** — see the matched category while typing, override it with one tap before adding, or pick from previously bought suggestions
- **Smart quantity badges & item notes** — leading and trailing quantities (`2 l Milch`, `500g Hackfleisch`, `Sahne 2x`, `1/2 Brot`) render as clean badges; optional notes sync via the standard `todo` item `description`
- **Self-learning assignments** — manual category choices are remembered automatically across devices (and isolated per list when per-list categories are enabled) and can be reset back to auto-detection anytime
- **Status filter bar & persistent view state** — filter between **Alle**, **Offen**, and **Abgehakt**; the selected filter, collapsed aisles, and active list are remembered across page reloads (`localStorage`)
- **Full category & store route manager** — reorder aisles and items via **press-and-hold drag** (`350 ms` on the `⋮⋮` handle to prevent accidental drags while scrolling) or `▲`/`▼`, create custom categories with 18 colors and an emoji picker, edit/hide/restore built-in categories, or reset them to defaults
- **Shopping cart & checkout with Undo** — progress bar, collapsible aisles, touch-friendly rows, "Clear cart", and "Complete shopping trip" with a 6-second **Undo** toast
- **Visual Lovelace Card Editor & Sections support** — configure every card option directly in the Home Assistant UI (`cartsmart-card-editor`) with native Sections grid layout (`getGridOptions`)
- **Export for CartSmart Android** — export any list including notes, in-cart status, purchase history, store route, custom/edited categories (resolving per-list categories automatically), and learned mappings as an importable JSON file (v1) for [CartSmart Android](https://github.com/keesedip/CartSmart-Android) via `cartsmart.export_android` or `/api/cartsmart/export`
- **Home Assistant services, events & blueprint** — `cartsmart.checkout`, `cartsmart.clear_cart`, `cartsmart.export_android`, `cartsmart_item_added` event (across all managed lists), and push notification blueprint with optional sender exclusion

---

## Installation

### Prerequisites
- A recent Home Assistant version (2024.10+ recommended)
- No pre-existing to-do list is required — HA CartSmart can create one via **Local To-do** during setup (and any additional lists directly inside the card)

### Option 1: HACS (Recommended)

[![Open your Home Assistant instance and open a repository inside the Home Assistant Community Store.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=keesedip&repository=HA-CartSmart&category=integration)

Or manually in HACS:
1. Open **HACS** → menu `⋮` → **Custom repositories**
2. Add `https://github.com/keesedip/HA-CartSmart` with category **Integration**
3. Download **HA CartSmart** and restart Home Assistant

### Option 2: Manual
Copy `custom_components/cartsmart` into your `/config/custom_components/` directory and restart Home Assistant.

### Integration Setup

[![Open your Home Assistant instance and start setting up a new integration.](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=cartsmart)

1. Go to **Settings → Devices & services → Add integration → HA CartSmart**
2. Choose **Create a new list** (creates a Local To-do list, suggested name `Einkaufsliste`) or **Use an existing list**
3. You can change the default list anytime via **Configure** on the integration card, and create or link additional lists directly in the dashboard card's List Manager
4. Reload your browser — the Lovelace card is registered automatically (no manual dashboard resource needed)

### Updating
Download the new version in HACS and restart Home Assistant. Starting with v2.1.1, `card.js` is served with an automatic content-hash query string (`?v=<version>-<hash>`) so browsers and the Companion App pick up frontend updates immediately (reset the Companion App frontend cache only if needed). All existing data in `.storage/cartsmart` (cart state, learned items, store route, custom categories, edits, lists, and per-list categories) is preserved and automatically migrated from v1.x.

---

## Dashboard Card & Options

Add **HA CartSmart** via **Edit dashboard → Add card → HA CartSmart** and configure it in the visual editor, or paste YAML:

```yaml
type: custom:cartsmart-card
entity: todo.einkaufsliste
```

If `entity` is omitted, the card automatically uses the default list configured in the HA CartSmart integration. While `show_lists` is enabled (default), you can switch between all managed lists right in the card; set `show_lists: false` to pin a card to a single fixed `entity`.

<p align="center">
  <img src="docs/images/manager-editor.png" alt="List Manager, Store Route, and Visual Card Editor" width="880">
</p>

| Option | Type | Default | Description |
|---|---|---|---|
| `entity` | `string` | Integration list | Default Home Assistant `todo.*` entity for this card |
| `title` | `string` | Entity friendly name | Optional custom header title (when showing a single list or `show_lists: false`) |
| `show_header` | `boolean` | `true` | Show header, open/in-cart count badges, progress bar, and header action buttons |
| `show_lists` | `boolean` | `true` | Show multi-list switcher bar and list manager (create, manage & switch lists) |
| `show_history` | `boolean` | `true` | Show the "Schon mal gekauft" (previously bought) quick-add section |
| `tap_row_to_check` | `boolean` | `true` | Tap anywhere on a row to toggle its "in cart" status |
| `compact` | `boolean` | `false` | Reduce row spacing for dense dashboards |

---

## Usage

| Action | How |
|---|---|
| **Add an item** | Type it (e.g. `2 l Milch` or `Sahne 2x`), optionally pick an autocomplete suggestion or tap the live category chip to choose a category upfront, then press Enter or `+` |
| **Put in / remove from cart** | Tap the item row or its circular check button |
| **Complete shopping trip** | Tap **Einkauf abschließen** below the list — a toast lets you undo for 6 seconds. Tap **Leeren** to clear cart marks without completing |
| **Edit item, note, or category** | Tap the pencil icon (`✎`) to open the edit dialog — rename, add a note (e.g. `Bio 3,5 %`), switch category, reset a learned category, or delete |
| **Sort items inside an aisle** | Press and hold (`350 ms`) the `⋮⋮` handle, then drag |
| **Filter by status** | Switch between **Alle**, **Offen**, and **Abgehakt** in the filter bar — remembered per list across reloads |
| **Collapse / expand an aisle** | Tap the category header — remembered per list across reloads |
| **Create & manage multiple lists** | Tap the lists icon in the top-right header: create new lists with custom icon, name & category mode (shared default, start blank, or copy template), link existing `todo.*` lists, rename (synced to HA), reorder via `▲`/`▼`, or delete (optionally deleting the local HA list too); with 2+ lists, a tab bar lets you switch with one tap |
| **Reorder store route & per-list categories** | Tap the route icon in the top-right header: switch between **Standard (geteilt)** and **Eigene Kategorien** (including whether to include the 17 grocery defaults); press-and-hold drag categories or use `▲`/`▼`, create/edit categories with custom color & icon, delete/restore, or reset edited defaults |
| **Re-add a previously bought item** | Tap any chip under **Schon mal gekauft** (tap **Alle** to expand beyond 10 items) |

### Duplicate & Quantity Handling
Items with the same normalized name (e.g. `Milch`, `2 l Milch`, `Milch 2x`, `2 Becher Sahne`) are recognized as the same product:
- Re-adding a completed item reactivates it with the new text/quantity.
- Adding an already-open item with a new quantity updates it in place and highlights the row.
- Learned categories, store route, managed lists, and cart state are shared across all household users and devices.

---

## Categories & Automatic Detection

HA CartSmart ships with 17 built-in categories:

🥦 `Obst/Gemüse` · 🥖 `Brot/Backwaren` · 🥓 `Aufschnitt` · 🥩 `Fleischtheke` · 🥛 `Kühltheke` · 🍝 `Nudeln & Soßen` · 🥫 `Konserven/Vorräte` · ❄️ `TK-Waren` · 🍦 `Eis` · 🥤 `Getränke` · 🍫 `Süßigkeiten` · 🧴 `Drogerie` · 🧽 `Haushalt` · 🐾 `Tierbedarf` · 🧸 `Spielwaren` · ✏️ `Schreibwaren` · 📦 `Sonstiges`

### Detection Priority
1. **Manual override** — your learned assignment always wins (can be reset in the edit dialog; stored per list when per-list categories are enabled).
2. **Frozen food prefix** — `TK ` / `TK-` at the start or `tiefkühl` anywhere matches **TK-Waren** (when built-in categories are enabled for the list).
3. **German word list** — whole word beats German compound/plural ending (e.g. `Orangensaft` → `Saft` → **Getränke**) beats substring; longer matches break ties (when built-in categories are enabled).
4. **Fallback** — unmatched items go to **Sonstiges**.

---

## Voice Control (Assist)

Because every CartSmart list is backed by a standard Home Assistant `todo` entity, Home Assistant Assist and voice integrations work out of the box across all your lists (e.g. *"Füge 2 Liter Milch zur Einkaufsliste hinzu"*). Newly added items immediately appear in the right category and trigger `cartsmart_item_added` for that list.

---

## Notifications & Automations

### Push Notification Blueprint

[![Import blueprint](https://my.home-assistant.io/badges/blueprint_import.svg)](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2Fkeesedip%2FHA-CartSmart%2Fblob%2Fmain%2Fblueprints%2Fautomation%2Fcartsmart%2Fbenachrichtigung.yaml)

HACS does not install blueprints automatically. Click the button above or import under **Settings → Automations → Blueprints**:

`https://github.com/keesedip/HA-CartSmart/blob/main/blueprints/automation/cartsmart/benachrichtigung.yaml`

**Blueprint inputs:**
- **Einkaufsliste**: any to-do list managed by HA CartSmart (the default list or any list created/linked via the List Manager)
- **Handys**: Companion App devices (`notify.mobile_app_<device_name>` is derived from the device name — if a phone was renamed after setup, verify the action name under **Developer tools → Actions**)
- **Absender nicht benachrichtigen** *(default: on)*: skips devices linked to the `person` who added the item
- **Titel** & **Ziel beim Antippen**: notification title and dashboard path (e.g. `/lovelace/einkauf`)

### Event: `cartsmart_item_added`
Fired automatically for **all** lists managed by HA CartSmart whenever new items are added or completed items are reactivated.

| Field | Type | Description |
|---|---|---|
| `entity_id` | `string` | Affected to-do list |
| `item` | `string` | Newly open items, comma-separated |
| `items` | `list[string]` | Individual newly open item names |
| `open` | `int` | Total count of open items |

```yaml
triggers:
  - trigger: event
    event_type: cartsmart_item_added
    event_data:
      entity_id: todo.einkaufsliste
actions:
  - action: persistent_notification.create
    data:
      title: "🛒 Einkaufsliste"
      message: "Neu auf der Liste: {{ trigger.event.data.item }} ({{ trigger.event.data.open }} offen)"
```

### Services (`cartsmart.checkout`, `cartsmart.clear_cart` & `cartsmart.export_android`)
- **`cartsmart.checkout`**: marks all items currently in the cart as completed and clears their cart status (optional `entity_id`, defaults to the configured default list).
- **`cartsmart.clear_cart`**: clears "in cart" marks without completing items (optional `entity_id`; omit to clear marks across all lists).
- **`cartsmart.export_android`**: generates a CartSmart Android v1 JSON backup for the chosen list, optionally returns it as service response data, and writes it to disk when `output_path` is provided (optional `entity_id`, `include_history`, `include_metadata`, `output_path`).

#### Example: Auto-checkout when leaving the supermarket
```yaml
alias: "CartSmart: Einkauf beim Verlassen des Supermarkts abschließen"
triggers:
  - trigger: zone
    entity_id: person.max
    zone: zone.supermarkt
    event: leave
actions:
  - action: cartsmart.checkout
    data:
      entity_id: todo.einkaufsliste
```

---

## Troubleshooting

| Problem | Solution |
|---|---|
| `Custom element doesn't exist: cartsmart-card` | Ensure the **HA CartSmart** integration is added under **Devices & services**, restart Home Assistant, and reload the browser |
| Old card version after update | Restart Home Assistant after updating via HACS (automatic cache-busting applies from v2.1.1); if the Companion App still caches an older asset, go to **Settings → Companion App → Debugging → Reset frontend cache** |
| No push notifications | Check that the `todo.*` list selected in the blueprint is managed by CartSmart (default list or added in the List Manager); if testing with your own phone, temporarily disable **Absender nicht benachrichtigen** |
| Phone doesn't receive blueprint push | Verify the actual service name (`notify.mobile_app_...`) under **Developer tools → Actions** if the device was renamed after onboarding |
| Item landed in the wrong category | Tap `✎`, select the desired category, and save — CartSmart remembers it for future trips |
| Card shows "Liste konnte nicht geladen werden" | Switch to an existing list in the List Manager or select a valid `todo.*` entity in the visual card editor |

---

## Technical Details & Development

| File | Responsibility |
|---|---|
| `custom_components/cartsmart/const.py` | Shared domain, event, service, and storage constants |
| `custom_components/cartsmart/store.py` | Validated, normalized metadata store (`.storage/cartsmart`) including multi-list registry and per-list categories |
| `custom_components/cartsmart/todo_lists.py` | Home Assistant helpers for creating, checking, renaming, and deleting `local_todo` lists |
| `custom_components/cartsmart/backup.py` | Converter producing CartSmart Android v1 JSON backups |
| `custom_components/cartsmart/__init__.py` | Integration setup, static card serving with content-hash cache-busting, export HTTP endpoint (`/api/cartsmart/export`), multi-list watcher, WebSocket API, HA services |
| `custom_components/cartsmart/config_flow.py` | Setup wizard and options flow |
| `custom_components/cartsmart/services.yaml` | Service schemas for Home Assistant Actions UI |
| `custom_components/cartsmart/frontend/card.js` | Zero-dependency Web Components (`cartsmart-card`, `cartsmart-card-editor`), frosted-glass UI, multi-list UI, and German classifier |
| `blueprints/automation/cartsmart/benachrichtigung.yaml` | Companion App notification blueprint |

### Storage, `localStorage` & WebSocket API
- **Items** (`summary`, `description`, `status`, order) stay in each Home Assistant `todo` entity.
- **Shared metadata** (`cart`, `learned`, `order`, `custom`, `edits`, `lists`, `list_categories`) is stored in `.storage/cartsmart`.
- **Per-device view state** (`localStorage`):
  - `cartsmart:active_list:<base>` — last selected list per card
  - `cartsmart:collapsed:<entity_id>` — collapsed categories per list
  - `cartsmart:filter:<entity_id>` — active status filter (`all` / `open` / `cart`) per list
- **HTTP endpoint**: `GET /api/cartsmart/export` (authenticated / signed) downloads the requested list (`?entity_id=...`) as a CartSmart Android v1 JSON file.
- **WebSocket commands**:
  - `cartsmart/subscribe` — streams metadata snapshots including `lists`, `list_categories`, `default_entity`, and `export_url`
  - `cartsmart/update` — supports `entity_id` (optional scope for per-list category mutations), `list_categories_mode` (`global` / `custom` with `use_builtins` & `copy_from_global`), `cart`, `clear_cart`, `learned` (`null` to unlearn), `order`, `lists_order`, `add_category`, `edit_category`, `reset_category`, `remove_category`, `restore_category`
  - `cartsmart/create_list` — creates a new Home Assistant `local_todo` list in the background and registers it in CartSmart (optional `category_mode`: `global`, `custom_blank`, `custom_copy`)
  - `cartsmart/add_list` — links an existing Home Assistant `todo.*` list into CartSmart
  - `cartsmart/update_list` — updates a list's name (synced to HA) and icon
  - `cartsmart/delete_list` — removes a list (and its per-list category config) from CartSmart and optionally deletes its underlying `local_todo` list when `delete_ha_list: true`
  - `cartsmart/checkout` & `cartsmart/undo_checkout` — server-side batch completion and undo

### Adding Keywords & Running Tests
Edit `DEFAULT_CATEGORIES` in `custom_components/cartsmart/frontend/card.js` (prefix a word with `=` for whole-word-only matching) and run the test suites:

```bash
node tests/guess.test.js
node tests/card.test.js
python3 -m unittest discover -s tests -p "test_*.py" -v
```

### Releasing
1. Bump `version` in `custom_components/cartsmart/manifest.json`
2. Update `CHANGELOG.md`
3. Create a GitHub Release matching the version tag

---

## Support the Project

HA CartSmart is and will remain completely free and open source. If it helps you in everyday life and you'd like to say thanks with a coffee:

☕ [Support via PayPal](https://www.paypal.me/payfourit)

---

## License
MIT — see [LICENSE](LICENSE).
