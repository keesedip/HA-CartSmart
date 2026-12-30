"""Persistent metadata store for HA CartSmart."""
from __future__ import annotations

import copy
import re
from typing import Any, Protocol

from .const import FALLBACK_CATEGORY, STORAGE_SAVE_DELAY

HEX_COLOR_RE = re.compile(r"^#[0-9a-fA-F]{6}$")
DEFAULT_LIST_ICON = "🛒"


class StorageBackend(Protocol):
    """Minimal protocol matching Home Assistant's Store helper."""

    async def async_load(self) -> dict[str, Any] | None: ...
    async def async_save(self, data: dict[str, Any]) -> None: ...
    def async_delay_save(self, data_func: Any, delay: float) -> None: ...


def _empty_category_bundle(*, include_use_builtins: bool = False) -> dict[str, Any]:
    bundle: dict[str, Any] = {
        "learned": {},
        "order": [],
        "custom": [],
        "edits": {},
    }
    if include_use_builtins:
        bundle["use_builtins"] = True
    return bundle


def _empty_data() -> dict[str, Any]:
    return {
        "cart": {},
        **_empty_category_bundle(),
        "lists": [],
        "list_categories": {},
    }


def _normalize_color(value: Any) -> str | None:
    if isinstance(value, str):
        cleaned = value.strip()
        if HEX_COLOR_RE.match(cleaned):
            return cleaned.lower()
    return None


def _normalize_todo_entity_id(value: Any) -> str | None:
    if not isinstance(value, str):
        return None
    cleaned = value.strip().lower()
    if cleaned.startswith("todo.") and len(cleaned) > 5 and " " not in cleaned:
        return cleaned
    return None


def _fallback_list_name(entity_id: str) -> str:
    slug = entity_id.removeprefix("todo.").replace("_", " ").strip()
    return (slug.title() if slug else "Liste")[:40]


def _normalize_category_bundle(
    raw: Any,
    *,
    include_use_builtins: bool = False,
) -> dict[str, Any]:
    """Sanitize a category bundle (learned, order, custom, edits, optional use_builtins)."""
    if not isinstance(raw, dict):
        return _empty_category_bundle(include_use_builtins=include_use_builtins)

    learned: dict[str, str] = {}
    if isinstance(raw.get("learned"), dict):
        for item_key, cat_id in raw["learned"].items():
            if isinstance(item_key, str) and isinstance(cat_id, str):
                k = item_key.strip().lower()
                c = cat_id.strip()
                if k and c:
                    learned[k] = c

    order: list[str] = []
    seen_order: set[str] = set()
    if isinstance(raw.get("order"), list):
        for cat_id in raw["order"]:
            if isinstance(cat_id, str) and cat_id and cat_id not in seen_order:
                order.append(cat_id)
                seen_order.add(cat_id)

    custom: list[dict[str, str]] = []
    seen_custom: set[str] = set()
    if isinstance(raw.get("custom"), list):
        for entry in raw["custom"]:
            if not isinstance(entry, dict):
                continue
            name = str(entry.get("name", "")).strip()[:40]
            cat_id = str(entry.get("id", name)).strip()[:40]
            if not name or not cat_id or cat_id == FALLBACK_CATEGORY or cat_id in seen_custom:
                continue
            icon = str(entry.get("icon", "🏷️")).strip()[:8] or "🏷️"
            item: dict[str, str] = {"id": cat_id, "name": name, "icon": icon}
            color = _normalize_color(entry.get("color"))
            if color:
                item["color"] = color
            custom.append(item)
            seen_custom.add(cat_id)

    edits: dict[str, dict[str, Any]] = {}
    if isinstance(raw.get("edits"), dict):
        for cat_id, patch in raw["edits"].items():
            if not isinstance(cat_id, str) or not cat_id or not isinstance(patch, dict):
                continue
            clean_patch: dict[str, Any] = {}
            if isinstance(patch.get("name"), str) and patch["name"].strip():
                clean_patch["name"] = patch["name"].strip()[:40]
            if isinstance(patch.get("icon"), str) and patch["icon"].strip():
                clean_patch["icon"] = patch["icon"].strip()[:8]
            color = _normalize_color(patch.get("color"))
            if color:
                clean_patch["color"] = color
            if patch.get("hidden") is True and cat_id != FALLBACK_CATEGORY:
                clean_patch["hidden"] = True
            if clean_patch:
                edits[cat_id] = clean_patch

    bundle: dict[str, Any] = {
        "learned": learned,
        "order": order,
        "custom": custom,
        "edits": edits,
    }
    if include_use_builtins:
        bundle["use_builtins"] = bool(raw.get("use_builtins", True))
    return bundle


def normalize_data(raw: Any) -> dict[str, Any]:
    """Sanitize and normalize loaded storage data while preserving v1 compatibility."""
    if not isinstance(raw, dict):
        return _empty_data()

    cart: dict[str, bool] = {}
    if isinstance(raw.get("cart"), dict):
        for uid, active in raw["cart"].items():
            if isinstance(uid, str) and uid and active:
                cart[uid] = True

    global_bundle = _normalize_category_bundle(raw, include_use_builtins=False)

    lists: list[dict[str, Any]] = []
    seen_lists: set[str] = set()
    if isinstance(raw.get("lists"), list):
        for entry in raw["lists"]:
            if not isinstance(entry, dict):
                continue
            entity_id = _normalize_todo_entity_id(entry.get("entity_id"))
            if not entity_id or entity_id in seen_lists:
                continue
            raw_name = entry.get("name")
            name = (
                raw_name.strip()[:40]
                if isinstance(raw_name, str) and raw_name.strip()
                else _fallback_list_name(entity_id)
            )
            raw_icon = entry.get("icon")
            icon = (
                raw_icon.strip()[:8]
                if isinstance(raw_icon, str) and raw_icon.strip()
                else DEFAULT_LIST_ICON
            )
            lists.append(
                {
                    "entity_id": entity_id,
                    "name": name,
                    "icon": icon,
                    "managed": bool(entry.get("managed", False)),
                }
            )
            seen_lists.add(entity_id)

    list_categories: dict[str, dict[str, Any]] = {}
    if isinstance(raw.get("list_categories"), dict):
        for raw_entity, raw_bundle in raw["list_categories"].items():
            entity_id = _normalize_todo_entity_id(raw_entity)
            if not entity_id or not isinstance(raw_bundle, dict):
                continue
            list_categories[entity_id] = _normalize_category_bundle(
                raw_bundle, include_use_builtins=True
            )

    return {
        "cart": cart,
        **global_bundle,
        "lists": lists,
        "list_categories": list_categories,
    }


class CartSmartStore:
    """Manages persistent CartSmart metadata (cart, learned categories, store route, lists)."""

    def __init__(
        self,
        backend: StorageBackend,
        legacy_backend: StorageBackend | None = None,
    ) -> None:
        self._backend = backend
        self._legacy_backend = legacy_backend
        self._data: dict[str, Any] = _empty_data()

    @property
    def data(self) -> dict[str, Any]:
        return self._data

    def _category_target(self, entity_id: str | None = None) -> dict[str, Any]:
        """Return per-list category scope if configured for entity_id, else global data."""
        cleaned = _normalize_todo_entity_id(entity_id) if entity_id else None
        if cleaned and cleaned in self._data["list_categories"]:
            return self._data["list_categories"][cleaned]
        return self._data

    async def async_load(self) -> dict[str, Any]:
        """Load data from storage, migrating legacy storage once if present."""
        raw = await self._backend.async_load()
        if raw is None and self._legacy_backend is not None:
            legacy = await self._legacy_backend.async_load()
            if legacy:
                self._data = normalize_data(legacy)
                await self._backend.async_save(self._data)
                return self._data
        self._data = normalize_data(raw)
        return self._data

    def schedule_save(self) -> None:
        """Schedule a debounced write to disk."""
        self._backend.async_delay_save(lambda: copy.deepcopy(self._data), STORAGE_SAVE_DELAY)

    async def async_save(self) -> None:
        """Persist data immediately."""
        await self._backend.async_save(copy.deepcopy(self._data))

    def as_payload(
        self,
        default_entity: str | None = None,
        export_url: str | None = None,
    ) -> dict[str, Any]:
        """Build the WebSocket payload sent to frontend cards."""
        payload = copy.deepcopy(self._data)
        if default_entity:
            payload["default_entity"] = default_entity
        if export_url:
            payload["export_url"] = export_url
        return payload

    def as_export_meta(self, entity_id: str | None = None) -> dict[str, Any]:
        """Build effective metadata dict (resolving per-list categories) for backup export."""
        target = self._category_target(entity_id)
        return {
            "cart": copy.deepcopy(self._data["cart"]),
            "learned": copy.deepcopy(target["learned"]),
            "order": copy.deepcopy(target["order"]),
            "custom": copy.deepcopy(target["custom"]),
            "edits": copy.deepcopy(target["edits"]),
        }

    def has_custom_categories(self, entity_id: str) -> bool:
        """Return True if entity_id has its own per-list category configuration."""
        cleaned = _normalize_todo_entity_id(entity_id)
        return bool(cleaned and cleaned in self._data["list_categories"])

    def set_list_categories_mode(
        self,
        entity_id: str,
        *,
        mode: str,
        use_builtins: bool | None = None,
        copy_from_global: bool = False,
    ) -> bool:
        """Switch a list between shared global categories ('global') and its own ('custom')."""
        cleaned = _normalize_todo_entity_id(entity_id)
        if not cleaned:
            return False

        list_cats = self._data["list_categories"]
        if mode == "global":
            if cleaned in list_cats:
                list_cats.pop(cleaned, None)
                return True
            return False

        if mode != "custom":
            return False

        existing = list_cats.get(cleaned)
        if existing is None:
            if copy_from_global:
                bundle = {
                    "learned": copy.deepcopy(self._data["learned"]),
                    "order": copy.deepcopy(self._data["order"]),
                    "custom": copy.deepcopy(self._data["custom"]),
                    "edits": copy.deepcopy(self._data["edits"]),
                    "use_builtins": True if use_builtins is None else bool(use_builtins),
                }
            else:
                bundle = _empty_category_bundle(include_use_builtins=True)
                bundle["use_builtins"] = True if use_builtins is None else bool(use_builtins)
            list_cats[cleaned] = bundle
            return True

        changed = False
        if use_builtins is not None and existing.get("use_builtins", True) != bool(use_builtins):
            existing["use_builtins"] = bool(use_builtins)
            changed = True
        return changed

    def update_cart(self, updates: dict[str, bool]) -> bool:
        """Mark or unmark item UIDs as in the cart."""
        changed = False
        cart = self._data["cart"]
        for uid, in_cart in updates.items():
            if not uid:
                continue
            if in_cart:
                if not cart.get(uid):
                    cart[uid] = True
                    changed = True
            elif uid in cart:
                cart.pop(uid, None)
                changed = True
        return changed

    def clear_cart(self, uids: list[str] | None = None) -> list[str]:
        """Remove specific UIDs (or all UIDs) from the cart and return removed UIDs."""
        cart = self._data["cart"]
        if uids is None:
            removed = list(cart.keys())
            cart.clear()
            return removed
        removed = []
        for uid in uids:
            if uid in cart:
                cart.pop(uid, None)
                removed.append(uid)
        return removed

    def update_learned(
        self,
        updates: dict[str, str | None],
        *,
        entity_id: str | None = None,
    ) -> bool:
        """Set or remove (via None/empty string) learned item->category overrides."""
        changed = False
        learned = self._category_target(entity_id)["learned"]
        for raw_key, cat_id in updates.items():
            key = raw_key.strip().lower()
            if not key:
                continue
            if cat_id is None or not str(cat_id).strip():
                if key in learned:
                    learned.pop(key, None)
                    changed = True
            else:
                cleaned_cat = str(cat_id).strip()
                if learned.get(key) != cleaned_cat:
                    learned[key] = cleaned_cat
                    changed = True
        return changed

    def set_order(
        self,
        order: list[str],
        *,
        entity_id: str | None = None,
    ) -> bool:
        """Set deduplicated category order."""
        target = self._category_target(entity_id)
        deduped: list[str] = []
        seen: set[str] = set()
        for cat_id in order:
            cleaned = cat_id.strip()
            if cleaned and cleaned not in seen:
                deduped.append(cleaned)
                seen.add(cleaned)
        if deduped != target["order"]:
            target["order"] = deduped
            return True
        return False

    def add_category(
        self,
        *,
        name: str,
        icon: str,
        cat_id: str | None = None,
        color: str | None = None,
        entity_id: str | None = None,
    ) -> bool:
        """Add a new custom category."""
        clean_name = name.strip()[:40]
        if not clean_name:
            return False
        clean_id = (cat_id or clean_name).strip()[:40]
        if not clean_id or clean_id == FALLBACK_CATEGORY:
            return False
        custom = self._category_target(entity_id)["custom"]
        if any(c.get("id", c["name"]) == clean_id for c in custom):
            return False
        clean_icon = icon.strip()[:8] or "🏷️"
        entry: dict[str, str] = {"id": clean_id, "name": clean_name, "icon": clean_icon}
        clean_color = _normalize_color(color)
        if clean_color:
            entry["color"] = clean_color
        custom.append(entry)
        return True

    def edit_category(
        self,
        *,
        cat_id: str,
        name: str,
        icon: str,
        color: str | None = None,
        entity_id: str | None = None,
    ) -> bool:
        """Edit an existing custom or built-in category."""
        clean_id = cat_id.strip()[:40]
        clean_name = name.strip()[:40]
        if not clean_id or not clean_name:
            return False
        clean_icon = icon.strip()[:8] or "🏷️"
        clean_color = _normalize_color(color)

        target = self._category_target(entity_id)
        custom = target["custom"]
        own = next((c for c in custom if c.get("id", c["name"]) == clean_id), None)
        if own is not None:
            own["id"] = clean_id
            own["name"] = clean_name
            own["icon"] = clean_icon
            if clean_color:
                own["color"] = clean_color
            return True

        patch = target["edits"].setdefault(clean_id, {})
        patch["name"] = clean_name
        patch["icon"] = clean_icon
        if clean_color:
            patch["color"] = clean_color
        return True

    def reset_category(self, cat_id: str, *, entity_id: str | None = None) -> bool:
        """Reset customizations (name/icon/color) of a built-in category back to defaults."""
        edits = self._category_target(entity_id)["edits"]
        if cat_id not in edits:
            return False
        was_hidden = edits[cat_id].get("hidden") is True
        if was_hidden:
            edits[cat_id] = {"hidden": True}
        else:
            edits.pop(cat_id, None)
        return True

    def remove_category(self, cat_id: str, *, entity_id: str | None = None) -> bool:
        """Delete a custom category or hide a built-in category (except Sonstiges)."""
        if not cat_id or cat_id == FALLBACK_CATEGORY:
            return False
        target = self._category_target(entity_id)
        custom = target["custom"]
        remaining = [c for c in custom if c.get("id", c["name"]) != cat_id]
        if len(remaining) < len(custom):
            target["custom"] = remaining
        else:
            target["edits"].setdefault(cat_id, {})["hidden"] = True

        target["order"] = [c for c in target["order"] if c != cat_id]
        target["learned"] = {
            k: v for k, v in target["learned"].items() if v != cat_id
        }
        return True

    def restore_category(self, cat_id: str, *, entity_id: str | None = None) -> bool:
        """Restore a previously hidden built-in category."""
        edits = self._category_target(entity_id)["edits"]
        patch = edits.get(cat_id)
        if not patch or not patch.get("hidden"):
            return False
        patch.pop("hidden", None)
        if not patch:
            edits.pop(cat_id, None)
        return True

    def get_list(self, entity_id: str) -> dict[str, Any] | None:
        """Return a copy of the registered list entry for entity_id, or None."""
        cleaned = _normalize_todo_entity_id(entity_id)
        if not cleaned:
            return None
        for entry in self._data["lists"]:
            if entry["entity_id"] == cleaned:
                return copy.deepcopy(entry)
        return None

    def list_entity_ids(self) -> list[str]:
        """Return all registered to-do entity IDs in display order."""
        return [entry["entity_id"] for entry in self._data["lists"]]

    def ensure_list(
        self,
        *,
        entity_id: str,
        name: str | None = None,
        icon: str = DEFAULT_LIST_ICON,
        managed: bool = False,
    ) -> bool:
        """Register entity_id if not yet tracked; preserves existing entry if present."""
        cleaned = _normalize_todo_entity_id(entity_id)
        if not cleaned:
            return False
        if any(entry["entity_id"] == cleaned for entry in self._data["lists"]):
            return False
        clean_name = (
            name.strip()[:40]
            if isinstance(name, str) and name.strip()
            else _fallback_list_name(cleaned)
        )
        clean_icon = icon.strip()[:8] if isinstance(icon, str) and icon.strip() else DEFAULT_LIST_ICON
        self._data["lists"].append(
            {
                "entity_id": cleaned,
                "name": clean_name,
                "icon": clean_icon,
                "managed": bool(managed),
            }
        )
        return True

    def add_list(
        self,
        *,
        entity_id: str,
        name: str,
        icon: str = DEFAULT_LIST_ICON,
        managed: bool = False,
    ) -> dict[str, Any] | None:
        """Add a new list entry; returns the created entry or None if invalid/duplicate."""
        cleaned = _normalize_todo_entity_id(entity_id)
        if not cleaned:
            return None
        if any(entry["entity_id"] == cleaned for entry in self._data["lists"]):
            return None
        clean_name = name.strip()[:40] if isinstance(name, str) else ""
        if not clean_name:
            clean_name = _fallback_list_name(cleaned)
        clean_icon = icon.strip()[:8] if isinstance(icon, str) and icon.strip() else DEFAULT_LIST_ICON
        entry: dict[str, Any] = {
            "entity_id": cleaned,
            "name": clean_name,
            "icon": clean_icon,
            "managed": bool(managed),
        }
        self._data["lists"].append(entry)
        return copy.deepcopy(entry)

    def update_list(
        self,
        *,
        entity_id: str,
        name: str | None = None,
        icon: str | None = None,
        managed: bool | None = None,
    ) -> dict[str, Any] | None:
        """Update name, icon, or managed flag of a registered list."""
        cleaned = _normalize_todo_entity_id(entity_id)
        if not cleaned:
            return None
        target = next(
            (entry for entry in self._data["lists"] if entry["entity_id"] == cleaned),
            None,
        )
        if target is None:
            return None
        if name is not None:
            clean_name = name.strip()[:40]
            if not clean_name:
                return None
            target["name"] = clean_name
        if icon is not None:
            target["icon"] = icon.strip()[:8] or DEFAULT_LIST_ICON
        if managed is not None:
            target["managed"] = bool(managed)
        return copy.deepcopy(target)

    def remove_list(self, entity_id: str) -> dict[str, Any] | None:
        """Remove a registered list (and its per-list category config) and return it."""
        cleaned = _normalize_todo_entity_id(entity_id)
        if not cleaned:
            return None
        lists = self._data["lists"]
        for idx, entry in enumerate(lists):
            if entry["entity_id"] == cleaned:
                self._data["list_categories"].pop(cleaned, None)
                return copy.deepcopy(lists.pop(idx))
        return None

    def set_lists_order(self, entity_ids: list[str]) -> bool:
        """Reorder registered lists according to entity_ids, keeping any unlisted items at the end."""
        lists = self._data["lists"]
        if len(lists) <= 1:
            return False
        by_id = {entry["entity_id"]: entry for entry in lists}
        reordered: list[dict[str, Any]] = []
        seen: set[str] = set()
        for raw_id in entity_ids:
            cleaned = _normalize_todo_entity_id(raw_id)
            if cleaned and cleaned in by_id and cleaned not in seen:
                reordered.append(by_id[cleaned])
                seen.add(cleaned)
        for entry in lists:
            if entry["entity_id"] not in seen:
                reordered.append(entry)
                seen.add(entry["entity_id"])
        if [e["entity_id"] for e in reordered] != [e["entity_id"] for e in lists]:
            self._data["lists"] = reordered
            return True
        return False

