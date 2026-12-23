import voluptuous as vol

from homeassistant import config_entries
from homeassistant.core import callback
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.helpers import entity_registry as er, selector
from homeassistant.util import slugify

DOMAIN = "cartsmart"
DEFAULT_NAME = "Einkaufsliste"
DEFAULT_LIST = "todo.einkaufsliste"


def list_schema(default):
    key = vol.Required("entity_id", default=default) if default else vol.Required("entity_id")
    return vol.Schema({
        key: selector.EntitySelector(selector.EntitySelectorConfig(domain="todo"))
    })


class Flow(config_entries.ConfigFlow, domain=DOMAIN):
    VERSION = 1

    async def async_step_user(self, user_input=None):
        exists = self.hass.states.get(DEFAULT_LIST) is not None
        return self.async_show_menu(
            step_id="user",
            menu_options=["existing", "new"] if exists else ["new", "existing"])

    async def async_step_existing(self, user_input=None):
        if user_input is not None:
            return self._finish(user_input["entity_id"])
        default = DEFAULT_LIST if self.hass.states.get(DEFAULT_LIST) else None
        return self.async_show_form(step_id="existing", data_schema=list_schema(default))

    async def async_step_new(self, user_input=None):
        errors = {}
        if user_input is not None:
            name = user_input["name"].strip()
            entity_id = await self._create_list(name) if name else None
            if entity_id:
                return self._finish(entity_id)
            errors["base"] = "create_failed"
        return self.async_show_form(
            step_id="new", errors=errors,
            data_schema=vol.Schema({vol.Required("name", default=DEFAULT_NAME): str}))

    def _finish(self, entity_id):
        return self.async_create_entry(title="HA CartSmart", data={"entity_id": entity_id})

    async def _create_list(self, name):
        """Legt eine Local-To-do-Liste an oder nutzt die gleichnamige vorhandene."""
        result = await self.hass.config_entries.flow.async_init(
            "local_todo", context={"source": config_entries.SOURCE_USER},
            data={"todo_list_name": name})
        if result["type"] == FlowResultType.CREATE_ENTRY:
            entry = result["result"]
        else:
            entry = next((e for e in self.hass.config_entries.async_entries("local_todo")
                          if e.data.get("storage_key") == slugify(name)), None)
        if entry is None:
            return None
        await self.hass.async_block_till_done()
        entities = er.async_entries_for_config_entry(er.async_get(self.hass), entry.entry_id)
        return next((e.entity_id for e in entities if e.domain == "todo"), None)

    @staticmethod
    @callback
    def async_get_options_flow(config_entry):
        return Options()


class Options(config_entries.OptionsFlow):
    async def async_step_init(self, user_input=None):
        if user_input is not None:
            return self.async_create_entry(data=user_input)
        entry = self.config_entry
        current = entry.options.get("entity_id", entry.data.get("entity_id", DEFAULT_LIST))
        return self.async_show_form(step_id="init", data_schema=list_schema(current))
