"""Persistent metadata store for HA CartSmart."""
from __future__ import annotations

import copy
import re
from typing import Any, Protocol

from .const import FALLBACK_CATEGORY, STORAGE_SAVE_DELAY

HEX_COLOR_RE = re.compile(r"^#[0-9a-fA-F]{6}$")


class StorageBackend(Protocol):
    """Minimal protocol matching Home Assistant's Store helper."""

    async def async_load(self) -> dict[str, Any] | None: ...
    async def async_save(self, data: dict[str, Any]) -> None: ...
    def async_delay_save(self, data_func: Any, delay: float) -> None: ...


def _empty_data() -> dict[str, Any]:
    return {
        "cart": {},
        "learned": {},
        "order": [],
        "custom": [],
        "edits": {},
    }


def _normalize_color(value: Any) -> str | None:
    if isinstance(value, str):
        cleaned = value.strip()
        if HEX_COLOR_RE.match(cleaned):
            return cleaned.lower()
    return None


def normalize_data(raw: Any) -> dict[str, Any]:
    """Sanitize and normalize loaded storage data while preserving v1 compatibility."""
    if not isinstance(raw, dict):
        return _empty_data()

    cart: dict[str, bool] = {}
    if isinstance(raw.get("cart"), dict):
        for uid, active in raw["cart"].items():
            if isinstance(uid, str) and uid and active:
                cart[uid] = True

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

    return {
        "cart": cart,
        "learned": learned,
        "order": order,
        "custom": custom,
        "edits": edits,
    }


class CartSmartStore:
    """Manages persistent CartSmart metadata (cart, learned categories, store route)."""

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

    def update_learned(self, updates: dict[str, str | None]) -> bool:
        """Set or remove (via None/empty string) learned item->category overrides."""
        changed = False
        learned = self._data["learned"]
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

    def set_order(self, order: list[str]) -> bool:
        """Set deduplicated category order."""
        deduped: list[str] = []
        seen: set[str] = set()
        for cat_id in order:
            cleaned = cat_id.strip()
            if cleaned and cleaned not in seen:
                deduped.append(cleaned)
                seen.add(cleaned)
        if deduped != self._data["order"]:
            self._data["order"] = deduped
            return True
        return False

    def add_category(
        self,
        *,
        name: str,
        icon: str,
        cat_id: str | None = None,
        color: str | None = None,
    ) -> bool:
        """Add a new custom category."""
        clean_name = name.strip()[:40]
        if not clean_name:
            return False
        clean_id = (cat_id or clean_name).strip()[:40]
        if not clean_id or clean_id == FALLBACK_CATEGORY:
            return False
        custom = self._data["custom"]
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
    ) -> bool:
        """Edit an existing custom or built-in category."""
        clean_id = cat_id.strip()[:40]
        clean_name = name.strip()[:40]
        if not clean_id or not clean_name:
            return False
        clean_icon = icon.strip()[:8] or "🏷️"
        clean_color = _normalize_color(color)

        custom = self._data["custom"]
        own = next((c for c in custom if c.get("id", c["name"]) == clean_id), None)
        if own is not None:
            own["id"] = clean_id
            own["name"] = clean_name
            own["icon"] = clean_icon
            if clean_color:
                own["color"] = clean_color
            return True

        patch = self._data["edits"].setdefault(clean_id, {})
        patch["name"] = clean_name
        patch["icon"] = clean_icon
        if clean_color:
            patch["color"] = clean_color
        return True

    def reset_category(self, cat_id: str) -> bool:
        """Reset customizations (name/icon/color) of a built-in category back to defaults."""
        edits = self._data["edits"]
        if cat_id not in edits:
            return False
        was_hidden = edits[cat_id].get("hidden") is True
        if was_hidden:
            edits[cat_id] = {"hidden": True}
        else:
            edits.pop(cat_id, None)
        return True

    def remove_category(self, cat_id: str) -> bool:
        """Delete a custom category or hide a built-in category (except Sonstiges)."""
        if not cat_id or cat_id == FALLBACK_CATEGORY:
            return False
        custom = self._data["custom"]
        remaining = [c for c in custom if c.get("id", c["name"]) != cat_id]
        if len(remaining) < len(custom):
            self._data["custom"] = remaining
        else:
            self._data["edits"].setdefault(cat_id, {})["hidden"] = True

        self._data["order"] = [c for c in self._data["order"] if c != cat_id]
        self._data["learned"] = {
            k: v for k, v in self._data["learned"].items() if v != cat_id
        }
        return True

    def restore_category(self, cat_id: str) -> bool:
        """Restore a previously hidden built-in category."""
        patch = self._data["edits"].get(cat_id)
        if not patch or not patch.get("hidden"):
            return False
        patch.pop("hidden", None)
        if not patch:
            self._data["edits"].pop(cat_id, None)
        return True
