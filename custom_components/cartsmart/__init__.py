"""Speichert Zusatzdaten (im Wagen, gelernte Kategorien, Ladenweg)."""
import asyncio
from pathlib import Path

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.components.frontend import add_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.core import callback
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.event import async_track_state_change_event
from homeassistant.helpers.start import async_at_started
from homeassistant.helpers.dispatcher import async_dispatcher_connect, async_dispatcher_send
from homeassistant.helpers.storage import Store
from homeassistant.loader import async_get_integration

DOMAIN = "cartsmart"
CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)
URL = "/cartsmart/card.js"
DEFAULT_LIST = "todo.einkaufsliste"


async def async_setup(hass, config):
    store = Store(hass, 1, DOMAIN)
    data = await store.async_load()
    if data is None:
        # Einmalige Übernahme der Daten aus der Testphase (früherer Name).
        data = await Store(hass, 1, "einkaufsliste_plus").async_load()
        if data:
            await store.async_save(data)
    data = data or {"cart": {}, "learned": {}, "order": []}
    hass.data[DOMAIN] = (store, data)
    path = str(Path(__file__).parent / "frontend" / "card.js")
    await hass.http.async_register_static_paths([StaticPathConfig(URL, path, False)])
    # Die Version aus der manifest.json sorgt dafür, dass der Browser neue Karten lädt.
    integration = await async_get_integration(hass, DOMAIN)
    add_extra_js_url(hass, f"{URL}?v={integration.version}")
    websocket_api.async_register_command(hass, ws_subscribe)
    websocket_api.async_register_command(hass, ws_update)
    return True


async def async_setup_entry(hass, entry):
    """Meldet neu offene Artikel, auch wieder aktivierte."""
    entity_id = entry.options.get("entity_id", entry.data.get("entity_id", DEFAULT_LIST))
    known = None
    lock = asyncio.Lock()

    async def check(context=None):
        nonlocal known
        async with lock:
            state = hass.states.get(entity_id)
            if state is None or state.state in ("unavailable", "unknown"):
                return
            result = await hass.services.async_call(
                "todo", "get_items", {"entity_id": entity_id, "status": ["needs_action"]},
                blocking=True, return_response=True)
            items = {i["uid"]: i["summary"] for i in result[entity_id]["items"]}
            new = [name for uid, name in items.items() if known is not None and uid not in known]
            known = set(items)
            if new:
                hass.bus.async_fire(f"{DOMAIN}_item_added",
                                    {"entity_id": entity_id, "item": ", ".join(new), "open": len(items)}, context=context)

    async def changed(event):
        await check(event.context)

    async def started(_):
        await check()

    entry.async_on_unload(async_track_state_change_event(hass, [entity_id], changed))
    entry.async_on_unload(async_at_started(hass, started))
    entry.async_on_unload(entry.add_update_listener(async_reload))
    return True


async def async_reload(hass, entry):
    await hass.config_entries.async_reload(entry.entry_id)


async def async_unload_entry(hass, entry):
    return True


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/subscribe"})
@callback
def ws_subscribe(hass, connection, msg):
    @callback
    def send():
        connection.send_message(websocket_api.event_message(msg["id"], hass.data[DOMAIN][1]))

    connection.subscriptions[msg["id"]] = async_dispatcher_connect(hass, DOMAIN, send)
    connection.send_result(msg["id"])
    send()


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/update",
    vol.Optional("cart"): {str: bool},
    vol.Optional("learned"): {str: str},
    vol.Optional("order"): [str],
    vol.Optional("add_category"): {
        vol.Optional("id"): vol.All(str, vol.Length(min=1, max=40)),
        vol.Required("name"): vol.All(str, vol.Length(min=1, max=40)),
        vol.Required("icon"): vol.All(str, vol.Length(max=8)),
    },
    vol.Optional("edit_category"): {
        vol.Required("id"): vol.All(str, vol.Length(min=1, max=40)),
        vol.Required("name"): vol.All(str, vol.Length(min=1, max=40)),
        vol.Required("icon"): vol.All(str, vol.Length(max=8)),
    },
    vol.Optional("remove_category"): str,
    vol.Optional("restore_category"): str,
})
@callback
def ws_update(hass, connection, msg):
    store, data = hass.data[DOMAIN]
    for uid, inside in msg.get("cart", {}).items():
        if inside:
            data["cart"][uid] = True
        else:
            data["cart"].pop(uid, None)
    data["learned"].update(msg.get("learned", {}))
    if "order" in msg:
        data["order"] = msg["order"]
    custom = data.setdefault("custom", [])
    edits = data.setdefault("edits", {})  # Änderungen an Standardkategorien
    if "add_category" in msg:
        new = dict(msg["add_category"])
        new.setdefault("id", new["name"])
        if all(c.get("id", c["name"]) != new["id"] for c in custom):
            custom.append(new)
    if "edit_category" in msg:
        new = msg["edit_category"]
        own = next((c for c in custom if c.get("id", c["name"]) == new["id"]), None)
        if own is not None:
            own.update(new)
        else:
            edits.setdefault(new["id"], {}).update(name=new["name"], icon=new["icon"])
    if (cat := msg.get("remove_category")) and cat != "Sonstiges":
        rest = [c for c in custom if c.get("id", c["name"]) != cat]
        if len(rest) == len(custom):
            edits.setdefault(cat, {})["hidden"] = True
        data["custom"] = rest
        data["order"] = [c for c in data["order"] if c != cat]
        data["learned"] = {k: v for k, v in data["learned"].items() if v != cat}
    if "restore_category" in msg:
        edits.get(msg["restore_category"], {}).pop("hidden", None)
    store.async_delay_save(lambda: data, 1)
    async_dispatcher_send(hass, DOMAIN)
    connection.send_result(msg["id"])
