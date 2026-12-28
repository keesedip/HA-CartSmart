"""CartSmart Android backup export builder for HA CartSmart."""
from __future__ import annotations

from datetime import datetime, timezone
import re
import time
from typing import Any

from .const import COLOR_PALETTE, FALLBACK_CATEGORY
from .store import HEX_COLOR_RE

BACKUP_VERSION = 1

_UNIT_PATTERN = (
    r"(?:x|kg|g|mg|ml|cl|l|liter|stk\.?|stück|st\.?|pck\.?|pkg\.?|pack|"
    r"packung(?:en)?|dose(?:n)?|flasche(?:n)?|fl\.?|becher|glas|gläser|"
    r"bund|netz(?:e)?|tafel(?:n)?|rolle(?:n)?|tüte(?:n)?|beutel|kasten|"
    r"kästen|kopf|köpfe|scheibe(?:n)?|schale(?:n)?|kiste(?:n)?|tube(?:n)?)"
)

_LEADING_QTY_RE = re.compile(
    rf"^(\d+(?:[.,/]\d+)?)\s*(?:({_UNIT_PATTERN})(?=\s|$)|(?=\s))",
    re.IGNORECASE,
)

_TRAILING_QTY_RE = re.compile(
    rf"\s+(\d+(?:[.,/]\d+)?\s*{_UNIT_PATTERN})$",
    re.IGNORECASE,
)

_MULTI_SPACE_RE = re.compile(r"\s+")
_SLUG_UNSAFE_RE = re.compile(r"[^a-z0-9]+")


def parse_quantity(summary: str) -> tuple[str, str]:
    """Split an item summary into optional quantity/unit and display name."""
    raw = str(summary or "").strip()
    if not raw:
        return "", ""

    lead = _LEADING_QTY_RE.match(raw)
    if lead:
        qty = lead.group(0).strip()
        rest = raw[lead.end() :].strip()
        if rest and not rest.startswith("%"):
            return qty, rest

    trail = _TRAILING_QTY_RE.search(raw)
    if trail:
        qty = trail.group(1).strip()
        rest = raw[: trail.start()].strip()
        if rest:
            return qty, rest

    return "", raw


def normalize_key(summary: str) -> str:
    """Normalize an item summary into a canonical lookup key matching CartSmart Android."""
    _, name = parse_quantity(summary)
    return _MULTI_SPACE_RE.sub(" ", name.lower()).strip()


def _normalize_color(value: Any) -> str | None:
    if isinstance(value, str):
        cleaned = value.strip()
        if HEX_COLOR_RE.match(cleaned):
            return cleaned.lower()
    return None


def build_export_filename(
    list_name: str | None = None,
    exported_at_ms: int | None = None,
) -> str:
    """Build a safe download filename like cartsmart-einkaufsliste-2026-12-28.json."""
    raw = str(list_name or "").strip().lower()
    for src, dst in (("ä", "ae"), ("ö", "oe"), ("ü", "ue"), ("ß", "ss")):
        raw = raw.replace(src, dst)
    slug = _SLUG_UNSAFE_RE.sub("-", raw).strip("-")[:40].strip("-")
    if not slug:
        slug = "backup"

    ts_ms = int(exported_at_ms if exported_at_ms is not None else time.time() * 1000)
    dt = datetime.fromtimestamp(ts_ms / 1000, tz=timezone.utc)
    return f"cartsmart-{slug}-{dt.strftime('%Y-%m-%d')}.json"


def _unique_id(preferred: Any, fallback_index: int, used: set[str]) -> str:
    base = str(preferred).strip() if isinstance(preferred, str) else ""
    if not base:
        base = f"ha_{fallback_index}"
    candidate = base
    suffix = 1
    while candidate in used:
        candidate = f"{base}_{suffix}"
        suffix += 1
    used.add(candidate)
    return candidate


def build_android_backup(
    *,
    items: list[dict[str, Any]],
    meta: dict[str, Any],
    include_history: bool = True,
    include_metadata: bool = True,
    exported_at: int | None = None,
) -> dict[str, Any]:
    """Convert HA CartSmart list items + store metadata into a CartSmart Android v1 backup."""
    ts = int(exported_at if exported_at is not None else time.time() * 1000)
    raw_cart = meta.get("cart") if isinstance(meta, dict) else None
    cart: dict[str, bool] = raw_cart if isinstance(raw_cart, dict) else {}

    exported_items: list[dict[str, Any]] = []
    used_ids: set[str] = set()
    open_keys: set[str] = set()

    # 1. Open items first, preserving Home Assistant list order.
    for idx, item in enumerate(items or []):
        if not isinstance(item, dict):
            continue
        if item.get("status") != "needs_action":
            continue
        summary = str(item.get("summary") or "").strip()
        if not summary:
            continue

        uid = item.get("uid")
        item_id = _unique_id(uid, idx, used_ids)
        key = normalize_key(summary)
        if key:
            open_keys.add(key)

        exported_items.append(
            {
                "id": item_id,
                "summary": summary,
                "note": str(item.get("description") or "").strip(),
                "status": "NEEDS_ACTION",
                "inCart": bool(isinstance(uid, str) and cart.get(uid)),
                "sortOrder": len(exported_items),
                "updatedAt": ts,
            }
        )

    # 2. Optional completed items for "Schon mal gekauft" history.
    # Keep the latest occurrence per normalized key (matching card.js & Android ViewModel)
    # and use updatedAt=0 so Android Merge never overwrites active local open items.
    if include_history:
        seen_history_keys: set[str] = set()
        selected_completed: list[tuple[int, dict[str, Any]]] = []
        all_items = items or []
        for idx in range(len(all_items) - 1, -1, -1):
            item = all_items[idx]
            if not isinstance(item, dict) or item.get("status") != "completed":
                continue
            summary = str(item.get("summary") or "").strip()
            if not summary:
                continue
            key = normalize_key(summary)
            if not key or key in open_keys or key in seen_history_keys:
                continue
            seen_history_keys.add(key)
            selected_completed.append((idx, item))

        selected_completed.reverse()
        for idx, item in selected_completed:
            summary = str(item.get("summary") or "").strip()
            item_id = _unique_id(item.get("uid"), idx, used_ids)
            exported_items.append(
                {
                    "id": item_id,
                    "summary": summary,
                    "note": str(item.get("description") or "").strip(),
                    "status": "COMPLETED",
                    "inCart": False,
                    "sortOrder": len(exported_items),
                    "updatedAt": 0,
                }
            )

    learned: dict[str, str] = {}
    order: list[str] = []
    custom_categories: list[dict[str, str]] = []
    category_edits: list[dict[str, Any]] = []

    if include_metadata and isinstance(meta, dict):
        if isinstance(meta.get("learned"), dict):
            for raw_key, raw_cat in meta["learned"].items():
                if isinstance(raw_key, str) and isinstance(raw_cat, str):
                    k = raw_key.strip().lower()
                    c = raw_cat.strip()
                    if k and c:
                        learned[k] = c

        seen_order: set[str] = set()
        if isinstance(meta.get("order"), list):
            for cat_id in meta["order"]:
                if isinstance(cat_id, str):
                    cleaned = cat_id.strip()
                    if cleaned and cleaned not in seen_order:
                        order.append(cleaned)
                        seen_order.add(cleaned)

        seen_custom: set[str] = set()
        if isinstance(meta.get("custom"), list):
            for idx, entry in enumerate(meta["custom"]):
                if not isinstance(entry, dict):
                    continue
                name = str(entry.get("name") or "").strip()[:40]
                cat_id = str(entry.get("id") or name).strip()[:40]
                if not name or not cat_id or cat_id == FALLBACK_CATEGORY or cat_id in seen_custom:
                    continue
                icon = str(entry.get("icon") or "🏷️").strip()[:8] or "🏷️"
                color_hex = (
                    _normalize_color(entry.get("color"))
                    or COLOR_PALETTE[idx % len(COLOR_PALETTE)]
                )
                custom_categories.append(
                    {
                        "id": cat_id,
                        "name": name,
                        "icon": icon,
                        "colorHex": color_hex,
                    }
                )
                seen_custom.add(cat_id)

        if isinstance(meta.get("edits"), dict):
            for cat_id, patch in meta["edits"].items():
                if not isinstance(cat_id, str) or not cat_id.strip() or not isinstance(patch, dict):
                    continue
                clean_id = cat_id.strip()
                edit_name = (
                    patch["name"].strip()[:40]
                    if isinstance(patch.get("name"), str) and patch["name"].strip()
                    else None
                )
                edit_icon = (
                    patch["icon"].strip()[:8]
                    if isinstance(patch.get("icon"), str) and patch["icon"].strip()
                    else None
                )
                edit_color = _normalize_color(patch.get("color"))
                hidden = bool(patch.get("hidden") is True and clean_id != FALLBACK_CATEGORY)
                if edit_name is not None or edit_icon is not None or edit_color is not None or hidden:
                    category_edits.append(
                        {
                            "categoryId": clean_id,
                            "name": edit_name,
                            "icon": edit_icon,
                            "colorHex": edit_color,
                            "hidden": hidden,
                        }
                    )

    return {
        "version": BACKUP_VERSION,
        "exportedAt": ts,
        "items": exported_items,
        "learned": learned,
        "order": order,
        "customCategories": custom_categories,
        "categoryEdits": category_edits,
    }
