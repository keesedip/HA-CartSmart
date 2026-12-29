"""Config and options flow for HA CartSmart."""
from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant import config_entries
from homeassistant.core import callback
from homeassistant.helpers import selector

from .const import CONF_ENTITY_ID, DEFAULT_LIST, DEFAULT_NAME, DOMAIN
from .todo_lists import async_create_local_todo_list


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
                entity_id, _ = await async_create_local_todo_list(self.hass, name)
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
