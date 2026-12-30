"""HA CartSmart integration for Home Assistant."""
from __future__ import annotations

import asyncio
from collections.abc import Callable
from dataclasses import dataclass
import hashlib
import json
import logging
from pathlib import Path
from typing import Any

from aiohttp import web
import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.components.frontend import add_extra_js_url
from homeassistant.components.http import HomeAssistantView, StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import (
    Context,
    Event,
    HomeAssistant,
    ServiceCall,
    ServiceResponse,
    SupportsResponse,
    callback,
)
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

from .backup import build_android_backup, build_export_filename
from .const import (
    CARD_URL,
    CONF_ENTITY_ID,
    DEFAULT_LIST,
    DOMAIN,
    EVENT_ITEM_ADDED,
    EXPORT_URL,
    LEGACY_STORAGE_KEY,
    SERVICE_CHECKOUT,
    SERVICE_CLEAR_CART,
    SERVICE_EXPORT_ANDROID,
    SIGNAL_UPDATED,
    STORAGE_KEY,
    STORAGE_VERSION,
)
from .store import CartSmartStore, DEFAULT_LIST_ICON, HEX_COLOR_RE
from .todo_lists import (
    async_create_local_todo_list,
    async_delete_local_todo_list,
    async_rename_todo_list,
    is_local_todo_entity,
)

_LOGGER = logging.getLogger(__name__)

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

COLOR_SCHEMA = vol.All(str, vol.Match(HEX_COLOR_RE))

SERVICE_ENTITY_SCHEMA = vol.Schema({vol.Optional(CONF_ENTITY_ID): cv.entity_id})

SERVICE_EXPORT_ANDROID_SCHEMA = vol.Schema(
    {
        vol.Optional(CONF_ENTITY_ID): cv.entity_id,
        vol.Optional("include_history", default=True): cv.boolean,
        vol.Optional("include_metadata", default=True): cv.boolean,
        vol.Optional("output_path"): cv.string,
    }
)


@dataclass
class CartSmartRuntime:
    """Runtime container stored in hass.data[DOMAIN]."""

    store: CartSmartStore
    default_entity: str = DEFAULT_LIST
    refresh_watchers: Callable[[], None] | None = None


def _get_runtime(hass: HomeAssistant) -> CartSmartRuntime:
    return hass.data[DOMAIN]


def _notify_frontend(hass: HomeAssistant) -> None:
    async_dispatcher_send(hass, SIGNAL_UPDATED)


def _entity_friendly_name(hass: HomeAssistant, entity_id: str) -> str:
    state = hass.states.get(entity_id)
    if state is not None:
        friendly = state.attributes.get("friendly_name")
        if isinstance(friendly, str) and friendly.strip():
            return friendly.strip()[:40]
    slug = entity_id.removeprefix("todo.").replace("_", " ").strip()
    return (slug.title() if slug else "Liste")[:40]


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


def _write_export_file(path_str: str, content: str) -> None:
    """Write exported JSON content to disk (executed in thread pool)."""
    target = Path(path_str)
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(content, encoding="utf-8")


async def _async_build_android_export(
    hass: HomeAssistant,
    entity_id: str,
    *,
    include_history: bool = True,
    include_metadata: bool = True,
) -> tuple[dict[str, Any], str] | None:
    """Build a CartSmart Android backup payload and filename for a to-do entity."""
    statuses = ["needs_action", "completed"] if include_history else ["needs_action"]
    items = await _async_get_todo_items(hass, entity_id, status=statuses)
    if items is None:
        return None

    runtime = _get_runtime(hass)
    payload = build_android_backup(
        items=items,
        meta=runtime.store.as_export_meta(entity_id),
        include_history=include_history,
        include_metadata=include_metadata,
    )

    state = hass.states.get(entity_id)
    friendly_name = (
        state.attributes.get("friendly_name")
        if state is not None and isinstance(state.attributes.get("friendly_name"), str)
        else entity_id.removeprefix("todo.")
    )
    filename = build_export_filename(friendly_name, payload["exportedAt"])
    return payload, filename


class CartSmartExportView(HomeAssistantView):
    """Authenticated HTTP endpoint returning a CartSmart Android JSON backup download."""

    url = EXPORT_URL
    name = "api:cartsmart:export"
    requires_auth = True

    async def get(self, request: web.Request) -> web.Response:
        """Serve the current list as a downloadable CartSmart Android JSON file."""
        hass: HomeAssistant = request.app["hass"]
        runtime = _get_runtime(hass)
        entity_id = request.query.get(CONF_ENTITY_ID) or runtime.default_entity
        if not entity_id or not entity_id.startswith("todo."):
            return web.json_response(
                {"error": "Invalid to-do entity_id"},
                status=400,
            )

        include_history = request.query.get("include_history", "1").lower() not in (
            "0",
            "false",
            "no",
        )
        include_metadata = request.query.get("include_metadata", "1").lower() not in (
            "0",
            "false",
            "no",
        )

        result = await _async_build_android_export(
            hass,
            entity_id,
            include_history=include_history,
            include_metadata=include_metadata,
        )
        if result is None:
            return web.json_response(
                {"error": f"Could not read to-do list '{entity_id}'"},
                status=404,
            )

        payload, filename = result
        body = json.dumps(payload, ensure_ascii=False, indent=2)
        return web.Response(
            text=body,
            content_type="application/json",
            charset="utf-8",
            headers={
                "Content-Disposition": f'attachment; filename="{filename}"',
                "Cache-Control": "no-store",
            },
        )


def _card_content_hash(card_path: str) -> str:
    """Compute a short content hash for cache-busting the static frontend card."""
    return hashlib.sha256(Path(card_path).read_bytes()).hexdigest()[:8]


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
    hass.http.register_view(CartSmartExportView())

    integration = await async_get_integration(hass, DOMAIN)
    card_hash = await hass.async_add_executor_job(_card_content_hash, card_path)
    add_extra_js_url(hass, f"{CARD_URL}?v={integration.version}-{card_hash}")

    websocket_api.async_register_command(hass, ws_subscribe)
    websocket_api.async_register_command(hass, ws_update)
    websocket_api.async_register_command(hass, ws_checkout)
    websocket_api.async_register_command(hass, ws_undo_checkout)
    websocket_api.async_register_command(hass, ws_create_list)
    websocket_api.async_register_command(hass, ws_add_list)
    websocket_api.async_register_command(hass, ws_update_list)
    websocket_api.async_register_command(hass, ws_delete_list)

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

    async def handle_export_android_service(call: ServiceCall) -> ServiceResponse:
        runtime = _get_runtime(hass)
        entity_id = call.data.get(CONF_ENTITY_ID, runtime.default_entity)
        include_history = bool(call.data.get("include_history", True))
        include_metadata = bool(call.data.get("include_metadata", True))

        result = await _async_build_android_export(
            hass,
            entity_id,
            include_history=include_history,
            include_metadata=include_metadata,
        )
        if result is None:
            raise HomeAssistantError(f"Could not read to-do list '{entity_id}'")

        payload, _ = result
        output_path = call.data.get("output_path")
        if isinstance(output_path, str) and output_path.strip():
            cleaned_path = output_path.strip()
            if not hass.config.is_allowed_path(cleaned_path):
                raise HomeAssistantError(
                    f"Access to path '{cleaned_path}' is not allowed in Home Assistant configuration"
                )
            content = json.dumps(payload, ensure_ascii=False, indent=2)
            await hass.async_add_executor_job(_write_export_file, cleaned_path, content)

        return payload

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
    if not hass.services.has_service(DOMAIN, SERVICE_EXPORT_ANDROID):
        hass.services.async_register(
            DOMAIN,
            SERVICE_EXPORT_ANDROID,
            handle_export_android_service,
            schema=SERVICE_EXPORT_ANDROID_SCHEMA,
            supports_response=SupportsResponse.OPTIONAL,
        )

    return True


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Watch all managed to-do lists and fire events for newly open items."""
    entity_id = entry.options.get(
        CONF_ENTITY_ID, entry.data.get(CONF_ENTITY_ID, DEFAULT_LIST)
    )
    runtime = _get_runtime(hass)
    runtime.default_entity = entity_id

    if runtime.store.ensure_list(
        entity_id=entity_id,
        name=_entity_friendly_name(hass, entity_id),
        managed=is_local_todo_entity(hass, entity_id),
    ):
        runtime.store.schedule_save()

    _notify_frontend(hass)

    known_uids: dict[str, set[str]] = {}
    locks: dict[str, asyncio.Lock] = {}
    unsub_state_listener: Callable[[], None] | None = None

    def _watched_entities() -> list[str]:
        return list(
            dict.fromkeys([runtime.default_entity, *runtime.store.list_entity_ids()])
        )

    async def check_list(target_entity: str, context: Context | None = None) -> None:
        lock = locks.setdefault(target_entity, asyncio.Lock())
        async with lock:
            raw_items = await _async_get_todo_items(
                hass, target_entity, status=["needs_action"]
            )
            if raw_items is None:
                return
            items = {
                item["uid"]: item.get("summary", "")
                for item in raw_items
                if isinstance(item.get("uid"), str)
            }
            prev = known_uids.get(target_entity)
            if prev is not None:
                added = [
                    name
                    for uid, name in items.items()
                    if uid not in prev and name
                ]
            else:
                added = []
            known_uids[target_entity] = set(items)
            if added:
                hass.bus.async_fire(
                    EVENT_ITEM_ADDED,
                    {
                        CONF_ENTITY_ID: target_entity,
                        "item": ", ".join(added),
                        "items": added,
                        "open": len(items),
                    },
                    context=context,
                )

    async def handle_state_changed(event: Event) -> None:
        changed_entity = event.data.get("entity_id")
        if isinstance(changed_entity, str) and changed_entity:
            await check_list(changed_entity, event.context)

    @callback
    def refresh_watchers() -> None:
        nonlocal unsub_state_listener
        if unsub_state_listener is not None:
            unsub_state_listener()
            unsub_state_listener = None
        entities = _watched_entities()
        entity_set = set(entities)
        for stale in list(known_uids):
            if stale not in entity_set:
                known_uids.pop(stale, None)
                locks.pop(stale, None)
        if entities:
            unsub_state_listener = async_track_state_change_event(
                hass, entities, handle_state_changed
            )
        if hass.is_running:
            for ent_id in entities:
                if ent_id not in known_uids:
                    hass.async_create_task(check_list(ent_id))

    async def handle_started(_: HomeAssistant) -> None:
        for ent_id in _watched_entities():
            await check_list(ent_id)

    runtime.refresh_watchers = refresh_watchers
    refresh_watchers()

    @callback
    def cleanup_watchers() -> None:
        nonlocal unsub_state_listener
        if runtime.refresh_watchers is refresh_watchers:
            runtime.refresh_watchers = None
        if unsub_state_listener is not None:
            unsub_state_listener()
            unsub_state_listener = None

    entry.async_on_unload(cleanup_watchers)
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
        payload = runtime.store.as_payload(
            default_entity=runtime.default_entity,
            export_url=EXPORT_URL,
        )
        connection.send_message(websocket_api.event_message(msg["id"], payload))

    connection.subscriptions[msg["id"]] = async_dispatcher_connect(
        hass, SIGNAL_UPDATED, send_update
    )
    connection.send_result(msg["id"])
    send_update()


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/update",
        vol.Optional("entity_id"): cv.entity_id,
        vol.Optional("list_categories_mode"): {
            vol.Required("entity_id"): cv.entity_id,
            vol.Required("mode"): vol.In(["global", "custom"]),
            vol.Optional("use_builtins"): bool,
            vol.Optional("copy_from_global", default=False): bool,
        },
        vol.Optional("cart"): {str: bool},
        vol.Optional("clear_cart"): vol.Any(bool, [str]),
        vol.Optional("learned"): {str: vol.Any(str, None)},
        vol.Optional("order"): [str],
        vol.Optional("lists_order"): [str],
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
    target_entity = msg.get("entity_id")

    if "list_categories_mode" in msg:
        cfg = msg["list_categories_mode"]
        changed |= store.set_list_categories_mode(
            cfg["entity_id"],
            mode=cfg["mode"],
            use_builtins=cfg.get("use_builtins"),
            copy_from_global=bool(cfg.get("copy_from_global", False)),
        )

    if "cart" in msg:
        changed |= store.update_cart(msg["cart"])

    if "clear_cart" in msg:
        target = msg["clear_cart"]
        if target is True:
            changed |= bool(store.clear_cart())
        elif isinstance(target, list):
            changed |= bool(store.clear_cart(target))

    if "learned" in msg:
        changed |= store.update_learned(msg["learned"], entity_id=target_entity)

    if "order" in msg:
        changed |= store.set_order(msg["order"], entity_id=target_entity)

    if "lists_order" in msg:
        changed |= store.set_lists_order(msg["lists_order"])

    if "add_category" in msg:
        cat = msg["add_category"]
        changed |= store.add_category(
            cat_id=cat.get("id"),
            name=cat["name"],
            icon=cat["icon"],
            color=cat.get("color"),
            entity_id=target_entity,
        )

    if "edit_category" in msg:
        cat = msg["edit_category"]
        changed |= store.edit_category(
            cat_id=cat["id"],
            name=cat["name"],
            icon=cat["icon"],
            color=cat.get("color"),
            entity_id=target_entity,
        )

    if "reset_category" in msg:
        changed |= store.reset_category(
            msg["reset_category"], entity_id=target_entity
        )

    if "remove_category" in msg:
        changed |= store.remove_category(
            msg["remove_category"], entity_id=target_entity
        )

    if "restore_category" in msg:
        changed |= store.restore_category(
            msg["restore_category"], entity_id=target_entity
        )

    if changed:
        store.schedule_save()
        _notify_frontend(hass)

    connection.send_result(msg["id"])


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/create_list",
        vol.Required("name"): vol.All(str, vol.Length(min=1, max=40)),
        vol.Optional("icon", default=DEFAULT_LIST_ICON): vol.All(str, vol.Length(max=8)),
        vol.Optional("category_mode", default="global"): vol.In(
            ["global", "custom_blank", "custom_copy"]
        ),
    }
)
@websocket_api.async_response
async def ws_create_list(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Create a new Home Assistant local_todo list and register it in CartSmart."""
    name = msg["name"].strip()[:40]
    if not name:
        connection.send_error(msg["id"], "invalid_name", "List name must not be empty")
        return

    entity_id, created_new = await async_create_local_todo_list(
        hass, name, allow_existing=True
    )
    if not entity_id:
        connection.send_error(
            msg["id"],
            "create_failed",
            "Could not create Home Assistant local_todo list",
        )
        return

    runtime = _get_runtime(hass)
    if runtime.store.get_list(entity_id) is not None:
        connection.send_error(
            msg["id"],
            "already_exists",
            f"List '{entity_id}' is already managed by CartSmart",
        )
        return

    icon = msg.get("icon", DEFAULT_LIST_ICON)
    entry = runtime.store.add_list(
        entity_id=entity_id,
        name=name,
        icon=icon,
        managed=is_local_todo_entity(hass, entity_id),
    )
    if entry is None:
        connection.send_error(msg["id"], "create_failed", "Could not register list")
        return

    category_mode = msg.get("category_mode", "global")
    if category_mode == "custom_blank":
        runtime.store.set_list_categories_mode(
            entity_id,
            mode="custom",
            use_builtins=False,
            copy_from_global=False,
        )
    elif category_mode == "custom_copy":
        runtime.store.set_list_categories_mode(
            entity_id,
            mode="custom",
            use_builtins=True,
            copy_from_global=True,
        )

    if not created_new:
        await async_rename_todo_list(hass, entity_id, entry["name"])

    await runtime.store.async_save()
    if runtime.refresh_watchers is not None:
        runtime.refresh_watchers()
    _notify_frontend(hass)

    connection.send_result(
        msg["id"],
        {"list": entry, "created_ha_list": created_new},
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/add_list",
        vol.Required("entity_id"): cv.entity_id,
        vol.Optional("name"): vol.All(str, vol.Length(min=1, max=40)),
        vol.Optional("icon", default=DEFAULT_LIST_ICON): vol.All(str, vol.Length(max=8)),
    }
)
@websocket_api.async_response
async def ws_add_list(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Link an existing Home Assistant todo.* entity into CartSmart."""
    entity_id = msg["entity_id"].strip().lower()
    if not entity_id.startswith("todo.") or hass.states.get(entity_id) is None:
        connection.send_error(
            msg["id"], "not_found", f"To-do entity '{entity_id}' not found"
        )
        return

    runtime = _get_runtime(hass)
    if runtime.store.get_list(entity_id) is not None:
        connection.send_error(
            msg["id"],
            "already_exists",
            f"List '{entity_id}' is already managed by CartSmart",
        )
        return

    name = (msg.get("name") or _entity_friendly_name(hass, entity_id)).strip()[:40]
    icon = msg.get("icon", DEFAULT_LIST_ICON)
    entry = runtime.store.add_list(
        entity_id=entity_id,
        name=name,
        icon=icon,
        managed=is_local_todo_entity(hass, entity_id),
    )
    if entry is None:
        connection.send_error(msg["id"], "invalid_entity", "Could not register list")
        return

    await runtime.store.async_save()
    if runtime.refresh_watchers is not None:
        runtime.refresh_watchers()
    _notify_frontend(hass)

    connection.send_result(msg["id"], {"list": entry})


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/update_list",
        vol.Required("entity_id"): cv.entity_id,
        vol.Optional("name"): vol.All(str, vol.Length(min=1, max=40)),
        vol.Optional("icon"): vol.All(str, vol.Length(max=8)),
    }
)
@websocket_api.async_response
async def ws_update_list(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Rename or change the icon of a CartSmart list (syncs name to HA)."""
    entity_id = msg["entity_id"].strip().lower()
    runtime = _get_runtime(hass)

    if runtime.store.get_list(entity_id) is None:
        connection.send_error(
            msg["id"], "not_found", f"List '{entity_id}' is not registered in CartSmart"
        )
        return

    entry = runtime.store.update_list(
        entity_id=entity_id,
        name=msg.get("name"),
        icon=msg.get("icon"),
    )
    if entry is None:
        connection.send_error(msg["id"], "invalid_name", "Invalid list update")
        return

    if "name" in msg:
        await async_rename_todo_list(hass, entity_id, entry["name"])

    await runtime.store.async_save()
    _notify_frontend(hass)
    connection.send_result(msg["id"], {"list": entry})


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/delete_list",
        vol.Required("entity_id"): cv.entity_id,
        vol.Optional("delete_ha_list", default=False): bool,
    }
)
@websocket_api.async_response
async def ws_delete_list(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Remove a list from CartSmart and optionally delete its local_todo list in HA."""
    entity_id = msg["entity_id"].strip().lower()
    runtime = _get_runtime(hass)

    if runtime.store.get_list(entity_id) is None:
        connection.send_error(
            msg["id"], "not_found", f"List '{entity_id}' is not registered in CartSmart"
        )
        return

    if len(runtime.store.data["lists"]) <= 1:
        connection.send_error(
            msg["id"],
            "cannot_delete_last_list",
            "The last remaining list cannot be deleted",
        )
        return

    open_items = await _async_get_todo_items(hass, entity_id)
    if open_items:
        uids = [
            item["uid"]
            for item in open_items
            if isinstance(item.get("uid"), str)
        ]
        runtime.store.clear_cart(uids)

    removed = runtime.store.remove_list(entity_id)
    if removed is None:
        connection.send_error(msg["id"], "not_found", "List could not be removed")
        return

    default_changed = False
    if runtime.default_entity == entity_id and runtime.store.data["lists"]:
        runtime.default_entity = runtime.store.data["lists"][0]["entity_id"]
        default_changed = True

    deleted_ha_list = False
    if msg.get("delete_ha_list"):
        deleted_ha_list = await async_delete_local_todo_list(hass, entity_id)

    await runtime.store.async_save()
    if runtime.refresh_watchers is not None:
        runtime.refresh_watchers()
    _notify_frontend(hass)

    if default_changed:
        for cfg_entry in hass.config_entries.async_entries(DOMAIN):
            configured = cfg_entry.options.get(
                CONF_ENTITY_ID, cfg_entry.data.get(CONF_ENTITY_ID)
            )
            if configured == entity_id:
                new_data = {**cfg_entry.data, CONF_ENTITY_ID: runtime.default_entity}
                new_options = (
                    {**cfg_entry.options, CONF_ENTITY_ID: runtime.default_entity}
                    if CONF_ENTITY_ID in cfg_entry.options
                    else cfg_entry.options
                )
                hass.config_entries.async_update_entry(
                    cfg_entry, data=new_data, options=new_options
                )

    connection.send_result(
        msg["id"],
        {
            "removed": removed,
            "deleted_ha_list": deleted_ha_list,
            "default_entity": runtime.default_entity,
        },
    )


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
