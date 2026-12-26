<p align="center"><img src="custom_components/cartsmart/brand/icon.png" alt="HA CartSmart Icon" width="128"></p>

# HA CartSmart

**Smart Shopping Lists for Home Assistant**

A better shopping list for Home Assistant, built on top of a standard `todo` entity so voice control, companion apps, and automations keep working seamlessly.

*The card UI, item recognition, and blueprint are currently German only. [Deutsche Version](README.de.md)*

## Contents
- [Features](#features)
- [Installation](#installation)
- [Usage](#usage)
- [Notifications & Services](#notifications--services)
- [Technical details](#technical-details)
- [License](#license)

## Features
- **Automatic local categorization** with icons, colors, and a comprehensive German grocery dictionary (no cloud or AI)
- **Live category preview & autocomplete** while typing, with one-tap category override before adding
- **Quantity badges & item notes** (stored in standard `todo` item `summary` and `description`)
- **Learned manual assignments** that can be reset back to auto-detection anytime
- **Full category management** — create, rename, recolor, pick icons, hide, restore, or reset defaults
- **Store route ordering** via drag & drop or ▲/▼ buttons, plus drag & drop sorting within each category
- **Shopping cart mode** with live progress bar, collapsible aisles, "Clear cart", and **Checkout with Undo toast**
- **Visual Lovelace Card Editor** + Sections dashboard grid support (`getGridOptions`)
- **Home Assistant services** (`cartsmart.checkout`, `cartsmart.clear_cart`), `cartsmart_item_added` event, and push notification blueprint (with optional sender exclusion)

## Installation
A recent Home Assistant version is required. HA CartSmart can create the to-do list for you during setup.

### HACS
1. Open HACS → menu ⋮ → **Custom repositories**
2. Add `https://github.com/keesedip/HA-CartSmart` with type **Integration**
3. Download **HA CartSmart** and restart Home Assistant

### Manual
Copy `custom_components/cartsmart` to `/config/custom_components/` and restart Home Assistant.

### Setup
1. **Settings → Devices & services → Add integration → HA CartSmart**
2. Choose **Create a new list** (via Local To-do, suggested name `Einkaufsliste`) or **Use an existing list**. You can change it later via **Configure**
3. Reload your browser and add the **HA CartSmart** card using the visual dashboard editor (no manual dashboard resource needed), or in YAML:

```yaml
type: custom:cartsmart-card
entity: todo.einkaufsliste
```

If `entity` is omitted, the card automatically uses the list configured in the integration.

#### Card options
| Option | Default | Description |
|---|---|---|
| `entity` | integration list | To-do entity (`todo.*`) |
| `title` | entity name | Custom card title |
| `show_header` | `true` | Show header, item count pills, and progress bar |
| `show_history` | `true` | Show "Schon mal gekauft" quick-add chips |
| `tap_row_to_check` | `true` | Tap anywhere on a row to toggle "in cart" |
| `compact` | `false` | Compact row spacing |

### Updating
Download the new version, restart Home Assistant, and reload the browser. In the Companion App, reset the frontend cache if needed. Existing data in `.storage/cartsmart` is migrated automatically.

## Usage
| Action | How |
|---|---|
| Add an item | Type it (e.g. `2 l Milch`), pick an autocomplete suggestion or tap the category preview chip, press Enter or `+` |
| Put it in the cart | Tap the row or circle |
| Finish shopping | Tap **Einkauf abschließen** (with Undo toast) or **Leeren** to clear marks |
| Edit item, note, or category | Tap the pencil icon to open the edit modal |
| Sort within a category | Drag the `⋮⋮` handle |
| Edit store route & categories | Tap the route icon in the header; drag categories or use ▲/▼, edit icon/color/name, or delete/restore |
| Collapse an aisle | Tap the category header |
| Add a past item again | Tap it under **Schon mal gekauft** |

## Notifications & Services

### Blueprint
[![Import blueprint](https://my.home-assistant.io/badges/blueprint_import.svg)](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2Fkeesedip%2FHA-CartSmart%2Fblob%2Fmain%2Fblueprints%2Fautomation%2Fcartsmart%2Fbenachrichtigung.yaml)

HACS does not install blueprints automatically. Use the button above or import under **Settings → Automations → Blueprints**:

`https://github.com/keesedip/HA-CartSmart/blob/main/blueprints/automation/cartsmart/benachrichtigung.yaml`

The blueprint optionally skips devices belonging to the person who added the item (`absender_ausschliessen`, enabled by default).

### Event: `cartsmart_item_added`
Fires when new items are added or completed items are re-added to the monitored list.

| Field | Content |
|---|---|
| `entity_id` | Monitored list |
| `item` | Newly open items, comma-separated |
| `items` | List of newly open item names |
| `open` | Total number of open items |

### Services
- `cartsmart.checkout` — completes all items currently in the cart (optional `entity_id`, defaults to the configured list)
- `cartsmart.clear_cart` — removes "in cart" marks without completing items (optional `entity_id`)

## Technical details
| File | Purpose |
|---|---|
| `const.py` | Shared constants |
| `store.py` | Validated, normalized metadata store (`.storage/cartsmart`) |
| `__init__.py` | Integration setup, list watcher, WebSocket API, HA services |
| `config_flow.py` | Config & options flow |
| `services.yaml` | Home Assistant service definitions |
| `frontend/card.js` | Lovelace card, visual card editor, and German item classifier |

**WebSocket commands:**
- `cartsmart/subscribe`
- `cartsmart/update` (`cart`, `clear_cart`, `learned`, `order`, `add_category`, `edit_category`, `reset_category`, `remove_category`, `restore_category`)
- `cartsmart/checkout` & `cartsmart/undo_checkout`

**Tests:**
```bash
node tests/guess.test.js
node tests/card.test.js
python3 -m unittest discover -s tests -p "test_*.py" -v
```

## License
MIT, see [LICENSE](LICENSE)
