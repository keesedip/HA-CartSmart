"""Config and options flow for HA CartSmart."""
from __future__ import annotations

import asyncio
from typing import Any

import voluptuous as vol

from homeassistant import config_entries
from homeassistant.core import callback
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.helpers import entity_registry as er, selector
from homeassistant.util import slugify

from .const import CONF_ENTITY_ID, DEFAULT_LIST, DEFAULT_NAME, DOMAIN

CREATE_ENTITY_TIMEOUT_STEPS = 40
CREATE_ENTITY_POLL_INTERVAL = 0.05


def _build_list_schema(default: str | None) -> vol.Schema:
    key = (
        vol.Required(CONF_ENTITY_ID, default=default)
        if default
        else vol.Required(CONF_ENTITY_ID)
    )
    return vol.Schema(
        {
            key: selector.EntitySelector(
                selector.EntitySelectorConfig(domain="todo")
            )
        }
    )


class CartSmartConfigFlow(config_entries.ConfigFlow, domain=DOMAIN):
    """Handle the initial setup of HA CartSmart."""

    VERSION = 1

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> config_entries.ConfigFlowResult:
        """Let the user create a new to-do list or pick an existing one."""
        await self.async_set_unique_id(DOMAIN)
        self._abort_if_unique_id_configured()

        exists = self.hass.states.get(DEFAULT_LIST) is not None
        menu_options = ["existing", "new"] if exists else ["new", "existing"]
        return self.async_show_menu(step_id="user", menu_options=menu_options)

    async def async_step_existing(
        self, user_input: dict[str, Any] | None = None
    ) -> config_entries.ConfigFlowResult:
        """Select an existing Home Assistant to-do entity."""
        if user_input is not None:
            return self._finish(user_input[CONF_ENTITY_ID])

        default = DEFAULT_LIST if self.hass.states.get(DEFAULT_LIST) else None
        return self.async_show_form(
            step_id="existing",
            data_schema=_build_list_schema(default),
        )

    async def async_step_new(
        self, user_input: dict[str, Any] | None = None
    ) -> config_entries.ConfigFlowResult:
        """Create a new local_todo list and connect CartSmart to it."""
        errors: dict[str, str] = {}
        if user_input is not None:
            name = user_input["name"].strip()
            if not name:
                errors["name"] = "invalid_name"
            else:
                entity_id = await self._async_create_list(name)
                if entity_id:
                    return self._finish(entity_id)
                errors["base"] = "create_failed"

        return self.async_show_form(
            step_id="new",
            errors=errors,
            data_schema=vol.Schema(
                {vol.Required("name", default=DEFAULT_NAME): str}
            ),
        )

    def _finish(self, entity_id: str) -> config_entries.ConfigFlowResult:
        return self.async_create_entry(
            title="HA CartSmart",
            data={CONF_ENTITY_ID: entity_id},
        )

    async def _async_create_list(self, name: str) -> str | None:
        """Create a Local To-do list or reuse an existing one with the same slug."""
        result = await self.hass.config_entries.flow.async_init(
            "local_todo",
            context={"source": config_entries.SOURCE_USER},
            data={"todo_list_name": name},
        )
        if result["type"] == FlowResultType.CREATE_ENTRY:
            entry = result["result"]
        else:
            target_slug = slugify(name)
            entry = next(
                (
                    e
                    for e in self.hass.config_entries.async_entries("local_todo")
                    if e.data.get("storage_key") == target_slug
                ),
                None,
            )

        if entry is None:
            return None

        registry = er.async_get(self.hass)
        for _ in range(CREATE_ENTITY_TIMEOUT_STEPS):
            entities = er.async_entries_for_config_entry(registry, entry.entry_id)
            entity_id = next(
                (e.entity_id for e in entities if e.domain == "todo"), None
            )
            if entity_id:
                return entity_id
            await asyncio.sleep(CREATE_ENTITY_POLL_INTERVAL)

        return None

    @staticmethod
    @callback
    def async_get_options_flow(
        config_entry: config_entries.ConfigEntry,
    ) -> CartSmartOptionsFlow:
        """Return the options flow handler."""
        return CartSmartOptionsFlow()


class CartSmartOptionsFlow(config_entries.OptionsFlow):
    """Allow changing the monitored to-do list after setup."""

    async def async_step_init(
        self, user_input: dict[str, Any] | None = None
    ) -> config_entries.ConfigFlowResult:
        if user_input is not None:
            return self.async_create_entry(data=user_input)

        current = self.config_entry.options.get(
            CONF_ENTITY_ID,
            self.config_entry.data.get(CONF_ENTITY_ID, DEFAULT_LIST),
        )
        return self.async_show_form(
            step_id="init",
            data_schema=_build_list_schema(current),
        )
