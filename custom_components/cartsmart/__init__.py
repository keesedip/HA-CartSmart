"""HA CartSmart integration for Home Assistant."""
from __future__ import annotations

import asyncio
from dataclasses import dataclass
import logging
from pathlib import Path
from typing import Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.components.frontend import add_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import Context, Event, HomeAssistant, ServiceCall, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.dispatcher import (
    async_dispatcher_connect,
    async_dispatcher_send,
)
from homeassistant.helpers.event import async_track_state_change_event
from homeassistant.helpers.start import async_at_started
from homeassistant.helpers.storage import Store
from homeassistant.loader import async_get_integration

from .const import (
    CARD_URL,
    CONF_ENTITY_ID,
    DEFAULT_LIST,
    DOMAIN,
    EVENT_ITEM_ADDED,
    LEGACY_STORAGE_KEY,
    SERVICE_CHECKOUT,
    SERVICE_CLEAR_CART,
    SIGNAL_UPDATED,
    STORAGE_KEY,
    STORAGE_VERSION,
)
from .store import CartSmartStore, HEX_COLOR_RE

_LOGGER = logging.getLogger(__name__)

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

COLOR_SCHEMA = vol.All(str, vol.Match(HEX_COLOR_RE))

SERVICE_ENTITY_SCHEMA = vol.Schema({vol.Optional(CONF_ENTITY_ID): cv.entity_id})


@dataclass
class CartSmartRuntime:
    """Runtime container stored in hass.data[DOMAIN]."""

    store: CartSmartStore
    default_entity: str = DEFAULT_LIST


def _get_runtime(hass: HomeAssistant) -> CartSmartRuntime:
    return hass.data[DOMAIN]


def _notify_frontend(hass: HomeAssistant) -> None:
    async_dispatcher_send(hass, SIGNAL_UPDATED)


async def _async_get_todo_items(
    hass: HomeAssistant,
    entity_id: str,
    status: list[str] | None = None,
) -> list[dict[str, Any]] | None:
    """Safely fetch items from a Home Assistant to-do entity."""
    state = hass.states.get(entity_id)
    if state is None or state.state in ("unavailable", "unknown"):
        return None
    service_data: dict[str, Any] = {"entity_id": entity_id}
    if status is not None:
        service_data["status"] = status
    try:
        result = await hass.services.async_call(
            "todo",
            "get_items",
            service_data,
            blocking=True,
            return_response=True,
        )
    except (HomeAssistantError, KeyError, ValueError) as err:
        _LOGGER.warning("Could not read items from %s: %s", entity_id, err)
        return None

    if not isinstance(result, dict):
        return None
    entity_data = result.get(entity_id)
    if not isinstance(entity_data, dict):
        return None
    items = entity_data.get("items")
    return items if isinstance(items, list) else None


async def _async_checkout_items(
    hass: HomeAssistant,
    entity_id: str,
    uids: list[str] | None = None,
    context: Context | None = None,
) -> tuple[list[str], list[str]]:
    """Complete items in the cart for the given to-do list."""
    runtime = _get_runtime(hass)
    store = runtime.store

    if uids is None:
        open_items = await _async_get_todo_items(hass, entity_id, status=["needs_action"])
        if open_items is None:
            return [], []
        cart = store.data["cart"]
        target_uids = [
            item["uid"]
            for item in open_items
            if isinstance(item.get("uid"), str) and cart.get(item["uid"])
        ]
    else:
        target_uids = [uid for uid in uids if isinstance(uid, str) and uid]

    completed: list[str] = []
    failed: list[str] = []

    for uid in target_uids:
        try:
            await hass.services.async_call(
                "todo",
                "update_item",
                {"entity_id": entity_id, "item": uid, "status": "completed"},
                blocking=True,
                context=context,
            )
            completed.append(uid)
        except HomeAssistantError as err:
            _LOGGER.warning("Failed to complete item %s on %s: %s", uid, entity_id, err)
            failed.append(uid)

    if completed:
        store.clear_cart(completed)
        store.schedule_save()
        _notify_frontend(hass)

    return completed, failed


async def async_setup(hass: HomeAssistant, config: dict[str, Any]) -> bool:
    """Set up the HA CartSmart component (storage, static frontend, WS & services)."""
    primary_store = Store(hass, STORAGE_VERSION, STORAGE_KEY)
    legacy_store = Store(hass, STORAGE_VERSION, LEGACY_STORAGE_KEY)
    cart_store = CartSmartStore(primary_store, legacy_store)
    await cart_store.async_load()

    hass.data[DOMAIN] = CartSmartRuntime(store=cart_store, default_entity=DEFAULT_LIST)

    card_path = str(Path(__file__).parent / "frontend" / "card.js")
    await hass.http.async_register_static_paths(
        [StaticPathConfig(CARD_URL, card_path, cache_headers=True)]
    )

    integration = await async_get_integration(hass, DOMAIN)
    add_extra_js_url(hass, f"{CARD_URL}?v={integration.version}")

    websocket_api.async_register_command(hass, ws_subscribe)
    websocket_api.async_register_command(hass, ws_update)
    websocket_api.async_register_command(hass, ws_checkout)
    websocket_api.async_register_command(hass, ws_undo_checkout)

    async def handle_checkout_service(call: ServiceCall) -> None:
        runtime = _get_runtime(hass)
        entity_id = call.data.get(CONF_ENTITY_ID, runtime.default_entity)
        await _async_checkout_items(hass, entity_id, context=call.context)

    async def handle_clear_cart_service(call: ServiceCall) -> None:
        runtime = _get_runtime(hass)
        entity_id = call.data.get(CONF_ENTITY_ID)
        if entity_id:
            open_items = await _async_get_todo_items(hass, entity_id)
            if open_items is None:
                return
            uids = [
                item["uid"]
                for item in open_items
                if isinstance(item.get("uid"), str)
            ]
            removed = runtime.store.clear_cart(uids)
        else:
            removed = runtime.store.clear_cart()
        if removed:
            runtime.store.schedule_save()
            _notify_frontend(hass)

    if not hass.services.has_service(DOMAIN, SERVICE_CHECKOUT):
        hass.services.async_register(
            DOMAIN,
            SERVICE_CHECKOUT,
            handle_checkout_service,
            schema=SERVICE_ENTITY_SCHEMA,
        )
    if not hass.services.has_service(DOMAIN, SERVICE_CLEAR_CART):
        hass.services.async_register(
            DOMAIN,
            SERVICE_CLEAR_CART,
            handle_clear_cart_service,
            schema=SERVICE_ENTITY_SCHEMA,
        )

    return True


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Watch the configured to-do list and fire events for newly open items."""
    entity_id = entry.options.get(
        CONF_ENTITY_ID, entry.data.get(CONF_ENTITY_ID, DEFAULT_LIST)
    )
    runtime = _get_runtime(hass)
    runtime.default_entity = entity_id
    _notify_frontend(hass)

    known_uids: set[str] | None = None
    lock = asyncio.Lock()

    async def check_list(context: Context | None = None) -> None:
        nonlocal known_uids
        async with lock:
            raw_items = await _async_get_todo_items(
                hass, entity_id, status=["needs_action"]
            )
            if raw_items is None:
                return
            items = {
                item["uid"]: item.get("summary", "")
                for item in raw_items
                if isinstance(item.get("uid"), str)
            }
            if known_uids is not None:
                added = [
                    name
                    for uid, name in items.items()
                    if uid not in known_uids and name
                ]
            else:
                added = []
            known_uids = set(items)
            if added:
                hass.bus.async_fire(
                    EVENT_ITEM_ADDED,
                    {
                        CONF_ENTITY_ID: entity_id,
                        "item": ", ".join(added),
                        "items": added,
                        "open": len(items),
                    },
                    context=context,
                )

    async def handle_state_changed(event: Event) -> None:
        await check_list(event.context)

    async def handle_started(_: HomeAssistant) -> None:
        await check_list()

    entry.async_on_unload(
        async_track_state_change_event(hass, [entity_id], handle_state_changed)
    )
    entry.async_on_unload(async_at_started(hass, handle_started))
    entry.async_on_unload(entry.add_update_listener(async_reload_entry))
    return True


async def async_reload_entry(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Reload config entry when options change."""
    await hass.config_entries.async_reload(entry.entry_id)


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Unload a config entry."""
    return True


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/subscribe"})
@callback
def ws_subscribe(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Subscribe to CartSmart metadata updates."""

    @callback
    def send_update() -> None:
        runtime = _get_runtime(hass)
        payload = runtime.store.as_payload(default_entity=runtime.default_entity)
        connection.send_message(websocket_api.event_message(msg["id"], payload))

    connection.subscriptions[msg["id"]] = async_dispatcher_connect(
        hass, SIGNAL_UPDATED, send_update
    )
    connection.send_result(msg["id"])
    send_update()


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/update",
        vol.Optional("cart"): {str: bool},
        vol.Optional("clear_cart"): vol.Any(bool, [str]),
        vol.Optional("learned"): {str: vol.Any(str, None)},
        vol.Optional("order"): [str],
        vol.Optional("add_category"): {
            vol.Optional("id"): vol.All(str, vol.Length(min=1, max=40)),
            vol.Required("name"): vol.All(str, vol.Length(min=1, max=40)),
            vol.Required("icon"): vol.All(str, vol.Length(max=8)),
            vol.Optional("color"): COLOR_SCHEMA,
        },
        vol.Optional("edit_category"): {
            vol.Required("id"): vol.All(str, vol.Length(min=1, max=40)),
            vol.Required("name"): vol.All(str, vol.Length(min=1, max=40)),
            vol.Required("icon"): vol.All(str, vol.Length(max=8)),
            vol.Optional("color"): COLOR_SCHEMA,
        },
        vol.Optional("reset_category"): vol.All(str, vol.Length(min=1, max=40)),
        vol.Optional("remove_category"): str,
        vol.Optional("restore_category"): str,
    }
)
@callback
def ws_update(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Apply metadata updates from the frontend card."""
    store = _get_runtime(hass).store
    changed = False

    if "cart" in msg:
        changed |= store.update_cart(msg["cart"])

    if "clear_cart" in msg:
        target = msg["clear_cart"]
        if target is True:
            changed |= bool(store.clear_cart())
        elif isinstance(target, list):
            changed |= bool(store.clear_cart(target))

    if "learned" in msg:
        changed |= store.update_learned(msg["learned"])

    if "order" in msg:
        changed |= store.set_order(msg["order"])

    if "add_category" in msg:
        cat = msg["add_category"]
        changed |= store.add_category(
            cat_id=cat.get("id"),
            name=cat["name"],
            icon=cat["icon"],
            color=cat.get("color"),
        )

    if "edit_category" in msg:
        cat = msg["edit_category"]
        changed |= store.edit_category(
            cat_id=cat["id"],
            name=cat["name"],
            icon=cat["icon"],
            color=cat.get("color"),
        )

    if "reset_category" in msg:
        changed |= store.reset_category(msg["reset_category"])

    if "remove_category" in msg:
        changed |= store.remove_category(msg["remove_category"])

    if "restore_category" in msg:
        changed |= store.restore_category(msg["restore_category"])

    if changed:
        store.schedule_save()
        _notify_frontend(hass)

    connection.send_result(msg["id"])


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/checkout",
        vol.Required("entity_id"): cv.entity_id,
        vol.Optional("uids"): [str],
    }
)
@websocket_api.async_response
async def ws_checkout(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Complete all (or selected) in-cart items on a to-do list."""
    completed, failed = await _async_checkout_items(
        hass,
        msg["entity_id"],
        uids=msg.get("uids"),
        context=connection.context(msg),
    )
    connection.send_result(
        msg["id"],
        {"completed": completed, "failed": failed},
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/undo_checkout",
        vol.Required("entity_id"): cv.entity_id,
        vol.Required("uids"): [str],
    }
)
@websocket_api.async_response
async def ws_undo_checkout(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Restore recently checked-out items back to open + in-cart."""
    entity_id = msg["entity_id"]
    context = connection.context(msg)
    restored: list[str] = []

    for uid in msg["uids"]:
        if not uid:
            continue
        try:
            await hass.services.async_call(
                "todo",
                "update_item",
                {"entity_id": entity_id, "item": uid, "status": "needs_action"},
                blocking=True,
                context=context,
            )
            restored.append(uid)
        except HomeAssistantError as err:
            _LOGGER.warning("Failed to restore item %s on %s: %s", uid, entity_id, err)

    if restored:
        store = _get_runtime(hass).store
        store.update_cart({uid: True for uid in restored})
        store.schedule_save()
        _notify_frontend(hass)

    connection.send_result(msg["id"], {"restored": restored})
