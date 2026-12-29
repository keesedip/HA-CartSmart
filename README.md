<p align="center">
  <img src="custom_components/cartsmart/brand/icon.png" alt="HA CartSmart Icon" width="128">
</p>

<h1 align="center">HA CartSmart</h1>

<p align="center">
  <strong>Smart Shopping Lists for Home Assistant</strong><br>
  Automatic categories, store route ordering, shopping cart mode, and visual card editor — built on top of a standard Home Assistant <code>todo</code> list so Assist, voice assistants, and automations keep working.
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
- **Multiple lists backed by HA to-do lists** — create, rename, icon-customize, reorder, switch, and delete multiple shopping lists directly in the card; each new list automatically creates a dedicated Home Assistant `local_todo` list in the background (existing `todo.*` lists can also be linked)
- **Local automatic categorization** — 17 built-in categories with icons, colors, and a comprehensive German grocery dictionary (100% local, no cloud or AI)
- **Live category preview & autocomplete** — see the matched category while typing, override it with one tap before adding, or pick from previously bought suggestions
- **Smart quantity badges & item notes** — leading and trailing quantities (`2 l Milch`, `500g Hackfleisch`, `Sahne 2x`, `1/2 Brot`) render as clean badges; optional notes sync via the standard `todo` item `description`
- **Self-learning assignments** — manual category choices are remembered automatically across devices and can be reset back to auto-detection anytime
- **Full category & store route manager** — reorder aisles via **Drag & Drop** or `▲`/`▼`, create custom categories with 18 colors and an emoji picker, edit/hide/restore built-in categories, or reset them to defaults
- **Shopping cart & checkout with Undo** — progress bar, collapsible aisles, touch-friendly rows, "Clear cart", and "Complete shopping trip" with a 6-second **Undo** toast
- **Visual Lovelace Card Editor & Sections support** — configure every card option directly in the Home Assistant UI (`cartsmart-card-editor`) with native Sections grid layout (`getGridOptions`)
- **Export for CartSmart Android** — export the current list including notes, in-cart status, purchase history, store route, custom/edited categories, and learned mappings as an importable JSON file for [CartSmart Android](https://github.com/keesedip/CartSmart-Android) via `cartsmart.export_android` or `/api/cartsmart/export`
- **Home Assistant services, events & blueprint** — `cartsmart.checkout`, `cartsmart.clear_cart`, `cartsmart.export_android`, `cartsmart_item_added` event, and push notification blueprint with optional sender exclusion

---

## Installation

### Prerequisites
- A recent Home Assistant version (2024.10+ recommended)
- No pre-existing to-do list is required — HA CartSmart can create one via **Local To-do** during setup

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
3. You can switch the linked list anytime via **Configure** on the integration card
4. Reload your browser — the Lovelace card is registered automatically (no manual dashboard resource needed)

### Updating from v1.x
Download v2.0.0 in HACS, restart Home Assistant, and reload your browser (in the Companion App, clear the frontend cache if needed). All existing data in `.storage/cartsmart` (cart state, learned items, store route, custom categories, and edits) is migrated automatically.

---

## Dashboard Card & Options

Add **HA CartSmart** via **Edit dashboard → Add card → HA CartSmart** and configure it in the visual editor, or paste YAML:

```yaml
type: custom:cartsmart-card
entity: todo.einkaufsliste
```

If `entity` is omitted, the card automatically uses the list configured in the HA CartSmart integration.

<p align="center">
  <img src="docs/images/manager-editor.png" alt="Store Route Manager and Visual Card Editor" width="880">
</p>

| Option | Type | Default | Description |
|---|---|---|---|
| `entity` | `string` | Integration list | Home Assistant `todo.*` entity |
| `title` | `string` | Entity friendly name | Optional custom header title |
| `show_header` | `boolean` | `true` | Show header, open/in-cart count badges, progress bar, and header action buttons |
| `show_lists` | `boolean` | `true` | Show multi-list switcher bar and list manager (create/manage/switch lists) |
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
| **Sort items inside an aisle** | Press and hold the `⋮⋮` handle, then drag |
| **Filter by status** | Switch between **Alle**, **Offen**, and **Abgehakt** in the filter bar — remembered per list across reloads |
| **Collapse / expand an aisle** | Tap the category header — remembered per list across reloads |
| **Create & manage multiple lists** | Tap the lists icon in the top-right header: create new lists with custom icons (automatically creates a dedicated HA `local_todo` list), link existing `todo.*` lists, rename, reorder, or delete; when multiple lists exist, a tab bar lets you switch with one tap |
| **Reorder store route & edit categories** | Tap the route icon in the top-right header: drag categories or use `▲`/`▼`, create/edit categories with custom color & icon, delete/restore, or reset edited defaults |
| **Re-add a previously bought item** | Tap any chip under **Schon mal gekauft** (tap **Alle** to expand beyond 10 items) |

### Duplicate & Quantity Handling
Items with the same normalized name (e.g. `Milch`, `2 l Milch`, `Milch 2x`, `2 Becher Sahne`) are recognized as the same product:
- Re-adding a completed item reactivates it with the new text/quantity.
- Adding an already-open item with a new quantity updates it in place and highlights the row.
- Learned categories, store route, and cart state are shared across all household users and devices.

---

## Categories & Automatic Detection

HA CartSmart ships with 17 built-in categories:

🥦 `Obst/Gemüse` · 🥖 `Brot/Backwaren` · 🥓 `Aufschnitt` · 🥩 `Fleischtheke` · 🥛 `Kühltheke` · 🍝 `Nudeln & Soßen` · 🥫 `Konserven/Vorräte` · ❄️ `TK-Waren` · 🍦 `Eis` · 🥤 `Getränke` · 🍫 `Süßigkeiten` · 🧴 `Drogerie` · 🧽 `Haushalt` · 🐾 `Tierbedarf` · 🧸 `Spielwaren` · ✏️ `Schreibwaren` · 📦 `Sonstiges`

### Detection Priority
1. **Manual override** — your learned assignment always wins (can be reset in the edit dialog).
2. **Frozen food prefix** — `TK ` / `TK-` at the start or `tiefkühl` anywhere matches **TK-Waren**.
3. **German word list** — whole word beats German compound/plural ending (e.g. `Orangensaft` → `Saft` → **Getränke**) beats substring; longer matches break ties.
4. **Fallback** — unmatched items go to **Sonstiges**.

---

## Voice Control (Assist)

Because items live in a standard Home Assistant `todo` list, Home Assistant Assist and voice integrations work out of the box (e.g. *"Füge 2 Liter Milch zur Einkaufsliste hinzu"*). Newly added items immediately appear in the right category and trigger `cartsmart_item_added`.

---

## Notifications & Automations

### Push Notification Blueprint

[![Import blueprint](https://my.home-assistant.io/badges/blueprint_import.svg)](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2Fkeesedip%2FHA-CartSmart%2Fblob%2Fmain%2Fblueprints%2Fautomation%2Fcartsmart%2Fbenachrichtigung.yaml)

HACS does not install blueprints automatically. Click the button above or import under **Settings → Automations → Blueprints**:

`https://github.com/keesedip/HA-CartSmart/blob/main/blueprints/automation/cartsmart/benachrichtigung.yaml`

**Blueprint inputs:**
- **Einkaufsliste**: must match the list configured in HA CartSmart
- **Handys**: Companion App devices (`notify.mobile_app_<device_name>` is derived from the device name — if a phone was renamed after setup, verify the action name under **Developer tools → Actions**)
- **Absender nicht benachrichtigen** *(default: on)*: skips devices linked to the `person` who added the item
- **Titel** & **Ziel beim Antippen**: notification title and dashboard path (e.g. `/lovelace/einkauf`)

### Event: `cartsmart_item_added`
Fired whenever new items are added or completed items are reactivated on the monitored list.

| Field | Type | Description |
|---|---|---|
| `entity_id` | `string` | Monitored to-do list |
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
- **`cartsmart.checkout`**: marks all items currently in the cart as completed and clears their cart status (optional `entity_id`, defaults to the configured list).
- **`cartsmart.clear_cart`**: clears "in cart" marks without completing items (optional `entity_id`).
- **`cartsmart.export_android`**: generates a CartSmart Android v1 JSON backup for the current list, optionally returns it as service response data, and writes it to disk when `output_path` is provided (optional `entity_id`, `include_history`, `include_metadata`, `output_path`).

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
| `Custom element doesn't exist: cartsmart-card` | Ensure the **HA CartSmart** integration is added under **Devices & services**, restart Home Assistant, and hard-reload the browser |
| Old card version after update | Reload the browser; in the Companion App go to **Settings → Companion App → Debugging → Reset frontend cache** |
| No push notifications | Check that the integration and blueprint point to the same `todo.*` list; if testing with your own phone, temporarily disable **Absender nicht benachrichtigen** |
| Phone doesn't receive blueprint push | Verify the actual service name (`notify.mobile_app_...`) under **Developer tools → Actions** if the device was renamed after onboarding |
| Item landed in the wrong category | Tap `✎`, select the desired category, and save — CartSmart remembers it for future trips |
| Card shows "Liste konnte nicht geladen werden" | Open the visual card editor and select an existing `todo.*` list (or leave it on the integration default) |

---

## Technical Details & Development

| File | Responsibility |
|---|---|
| `custom_components/cartsmart/const.py` | Shared domain, event, service, and storage constants |
| `custom_components/cartsmart/store.py` | Validated, normalized metadata store (`.storage/cartsmart`) |
| `custom_components/cartsmart/backup.py` | Converter producing CartSmart Android v1 JSON backups |
| `custom_components/cartsmart/__init__.py` | Integration setup, static card serving, export HTTP endpoint (`/api/cartsmart/export`), list watcher, WebSocket API, HA services |
| `custom_components/cartsmart/config_flow.py` | Setup wizard and options flow |
| `custom_components/cartsmart/services.yaml` | Service schemas for Home Assistant Actions UI |
| `custom_components/cartsmart/frontend/card.js` | Zero-dependency Web Components (`cartsmart-card`, `cartsmart-card-editor`) and German classifier |
| `blueprints/automation/cartsmart/benachrichtigung.yaml` | Companion App notification blueprint |

### Storage & WebSocket API
- Items (`summary`, `description`, `status`, order) stay in your Home Assistant `todo` entity.
- Extra metadata (`cart`, `learned`, `order`, `custom`, `edits`) is stored in `.storage/cartsmart`.
- **HTTP endpoint**: `GET /api/cartsmart/export` (authenticated / signed) downloads the current list as a CartSmart Android v1 JSON file.
- **WebSocket commands**:
  - `cartsmart/subscribe` — streams metadata snapshots including `default_entity` and `export_url`
  - `cartsmart/update` — supports `cart`, `clear_cart`, `learned` (`null` to unlearn), `order`, `add_category`, `edit_category`, `reset_category`, `remove_category`, `restore_category`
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
