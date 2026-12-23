<p align="center"><img src="custom_components/cartsmart/brand/icon.png" alt="HA CartSmart Icon" width="128"></p>

# HA CartSmart

**Smart Shopping Lists for Home Assistant**

A better shopping list for Home Assistant, based on a standard to-do list, so voice control and automations keep working.

*The user interface, item recognition and blueprint are currently German only. [Deutsche Version](README.de.md)*

## Contents
- [Features](#features)
- [Installation](#installation)
- [Usage](#usage)
- [Notifications](#notifications)
- [Technical details](#technical-details)
- [License](#license)

## Features
- Automatic categories with icons and colors (local, no cloud or AI)
- Manual category assignment that the list remembers
- Create, rename and delete categories, with an icon picker
- Count of open items
- Categories ordered to match your route through the store
- Drag and drop sorting within a category
- Mark items as "in the cart" and complete your shopping trip
- "Previously bought" for quickly adding items again
- Event and blueprint for push notifications about new items

## Installation
A recent Home Assistant version is required. HA CartSmart can create the to-do list for you.

### HACS
1. Open HACS, menu ⋮, **Custom repositories**
2. Add `https://github.com/keesedip/HA-CartSmart` with type **Integration**
3. Download **HA CartSmart** and restart Home Assistant

### Manual
Copy `custom_components/cartsmart` to `/config/custom_components/` and restart.

### Setup
1. **Settings → Devices & services → Add integration → HA CartSmart**
2. **Create a new list** (via Local To-do, suggested name `Einkaufsliste`) or **use an existing list**. You can change it later with **Configure**
3. Reload your browser and add the card (no dashboard resource needed):

```yaml
type: custom:cartsmart-card
entity: todo.einkaufsliste
```

### Updating
Download the new version, restart Home Assistant and reload the browser. In the companion app, reset the frontend cache if needed.

### Troubleshooting
| Problem | Solution |
|---|---|
| "Custom element doesn't exist" | Is the integration added? Clear the browser cache |
| No notification | Restarted after updating? Correct list selected? |
| Wrong category | Assign it with ✎, the list remembers it |

## Usage
| Action | How |
|---|---|
| Add an item | Type it (e.g. `2 l Milch`), press Enter or ＋ |
| Put it in the cart | Tap ○ |
| Finish shopping | Button below the list completes all items in the cart |
| Edit, change category, delete | Tap ✎, the form appears at the top |
| Sort within a category | Drag the ☰ handle |
| Change the store route | Tap ⇅, move categories with ▲ |
| Create your own category | Tap ⇅, pick an icon (or type an emoji), enter a name, tap ✓. Then assign items with ✎ |
| Rename a category / change its icon | Tap ⇅, then ✎ next to the category |
| Delete / restore a category | Tap ⇅, then 🗑 or ↺ (all except "Sonstiges" can be deleted) |
| Add an item again | Tap it under "Schon mal gekauft" (previously bought) |

### How categories are detected
1. Your own assignment always wins.
2. "TK" at the start or "tiefkühl" in the name means frozen food.
3. Otherwise the word list is used: whole word before word ending before substring.
4. No match: "Sonstiges" (other).

The same item with a different quantity counts as one item; the new entry replaces the old one. Assignments, store route and cart status are shared by all users and devices.

## Notifications
### Blueprint
[![Import blueprint](https://my.home-assistant.io/badges/blueprint_import.svg)](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2Fkeesedip%2FHA-CartSmart%2Fblob%2Fmain%2Fblueprints%2Fautomation%2Fcartsmart%2Fbenachrichtigung.yaml)

HACS does not install blueprints. Use the button above, or import this address under **Settings → Automations → Blueprints**:

`https://github.com/keesedip/HA-CartSmart/blob/main/blueprints/automation/cartsmart/benachrichtigung.yaml`

Then create an automation and choose your list and phones. The service name is derived from the device name (`notify.mobile_app_<device_name>`). If a phone was renamed, check the name under **Developer tools → Actions**.

### Your own automations
The event `cartsmart_item_added` fires for new items and for completed items that are added again.

| Field | Content |
|---|---|
| `entity_id` | monitored list |
| `item` | new items, comma separated |
| `open` | number of open items |

```yaml
triggers:
  - trigger: event
    event_type: cartsmart_item_added
actions:
  - action: persistent_notification.create
    data:
      message: "New: {{ trigger.event.data.item }}"
```

## Technical details
| File | Purpose |
|---|---|
| `__init__.py` | Storage, WebSocket commands, event, loading the card |
| `config_flow.py` | Setup and options |
| `frontend/card.js` | Card and category detection |

Items are stored in the to-do list. Extra data (cart, learned categories, store route) is stored in `.storage/cartsmart`.

**WebSocket:** `cartsmart/subscribe` and `cartsmart/update` (`cart`, `learned`, `order`, `add_category`, `edit_category`, `remove_category`, `restore_category`)

**Adding words:** edit `CATS` in `card.js`. A leading `=` means whole word only. Test with `node tests/guess.test.js`.

**Known limitations:** German only; one monitored list for the event; extra data is shared by all cards; quantities are not added up.

**Releasing:** bump the version in `manifest.json`, update `CHANGELOG.md`, create a GitHub release.

## License
MIT, see [LICENSE](LICENSE)
