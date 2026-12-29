"""Helpers for creating, renaming, and removing Home Assistant local_todo lists."""
from __future__ import annotations

import asyncio
from typing import Any

from homeassistant import config_entries
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.helpers import entity_registry as er
from homeassistant.util import slugify

CREATE_ENTITY_TIMEOUT_STEPS = 40
CREATE_ENTITY_POLL_INTERVAL = 0.05
STATE_READY_TIMEOUT_STEPS = 20


def is_local_todo_entity(hass: HomeAssistant, entity_id: str) -> bool:
    """Return True if entity_id belongs to a Home Assistant local_todo config entry."""
    registry = er.async_get(hass)
    ent = registry.async_get(entity_id)
    if ent is None or not ent.config_entry_id:
        return False
    config_entry = hass.config_entries.async_get_entry(ent.config_entry_id)
    return config_entry is not None and config_entry.domain == "local_todo"


async def async_create_local_todo_list(
    hass: HomeAssistant,
    name: str,
    *,
    allow_existing: bool = True,
) -> tuple[str | None, bool]:
    """Create a Local To-do list (or reuse one with the same slug) and return (entity_id, created_new)."""
    cleaned_name = name.strip()
    if not cleaned_name:
        return None, False

    result: dict[str, Any] = await hass.config_entries.flow.async_init(
        "local_todo",
        context={"source": config_entries.SOURCE_USER},
        data={"todo_list_name": cleaned_name},
    )

    entry: config_entries.ConfigEntry | None = None
    created_new = False

    if result["type"] == FlowResultType.CREATE_ENTRY:
        entry = result["result"]
        created_new = True
    else:
        if result["type"] == FlowResultType.FORM and result.get("flow_id"):
            hass.config_entries.flow.async_abort(result["flow_id"])
        if allow_existing:
            target_slug = slugify(cleaned_name)
            entry = next(
                (
                    e
                    for e in hass.config_entries.async_entries("local_todo")
                    if e.data.get("storage_key") == target_slug
                ),
                None,
            )

    if entry is None:
        return None, False

    registry = er.async_get(hass)
    entity_id: str | None = None
    for _ in range(CREATE_ENTITY_TIMEOUT_STEPS):
        entities = er.async_entries_for_config_entry(registry, entry.entry_id)
        entity_id = next(
            (e.entity_id for e in entities if e.domain == "todo"), None
        )
        if entity_id:
            break
        await asyncio.sleep(CREATE_ENTITY_POLL_INTERVAL)

    if not entity_id:
        return None, created_new

    for _ in range(STATE_READY_TIMEOUT_STEPS):
        state = hass.states.get(entity_id)
        if state is not None and state.state not in ("unavailable", "unknown"):
            break
        await asyncio.sleep(CREATE_ENTITY_POLL_INTERVAL)

    return entity_id, created_new


async def async_rename_todo_list(
    hass: HomeAssistant,
    entity_id: str,
    new_name: str,
) -> None:
    """Update the entity display name and (for local_todo) its config entry title."""
    cleaned = new_name.strip()
    if not cleaned:
        return
    registry = er.async_get(hass)
    ent = registry.async_get(entity_id)
    if ent is None:
        return
    registry.async_update_entity(entity_id, name=cleaned)
    if ent.config_entry_id:
        config_entry = hass.config_entries.async_get_entry(ent.config_entry_id)
        if config_entry is not None and config_entry.domain == "local_todo":
            hass.config_entries.async_update_entry(config_entry, title=cleaned)


async def async_delete_local_todo_list(
    hass: HomeAssistant,
    entity_id: str,
) -> bool:
    """Delete the underlying local_todo config entry if entity_id belongs to local_todo."""
    registry = er.async_get(hass)
    ent = registry.async_get(entity_id)
    if ent is None or not ent.config_entry_id:
        return False
    config_entry = hass.config_entries.async_get_entry(ent.config_entry_id)
    if config_entry is None or config_entry.domain != "local_todo":
        return False
    await hass.config_entries.async_remove(config_entry.entry_id)
    return True
