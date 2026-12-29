"""Constants for the HA CartSmart integration."""
from __future__ import annotations

DOMAIN = "cartsmart"

CONF_ENTITY_ID = "entity_id"

DEFAULT_NAME = "Einkaufsliste"
DEFAULT_LIST = "todo.einkaufsliste"
FALLBACK_CATEGORY = "Sonstiges"

STORAGE_KEY = DOMAIN
LEGACY_STORAGE_KEY = "einkaufsliste_plus"
STORAGE_VERSION = 1
STORAGE_SAVE_DELAY = 1.0

CARD_URL = "/cartsmart/card.js"
EXPORT_URL = "/api/cartsmart/export"

EVENT_ITEM_ADDED = f"{DOMAIN}_item_added"
SIGNAL_UPDATED = f"{DOMAIN}_updated"

SERVICE_CHECKOUT = "checkout"
SERVICE_CLEAR_CART = "clear_cart"
SERVICE_EXPORT_ANDROID = "export_android"

COLOR_PALETTE: tuple[str, ...] = (
    "#4caf50",
    "#2d8659",
    "#3fa79d",
    "#4da6cc",
    "#5c89d6",
    "#7d86c4",
    "#ab7ac6",
    "#d58fb8",
    "#c97b8b",
    "#c66a6a",
    "#d9825b",
    "#d18f4f",
    "#c99a5b",
    "#cfa93e",
    "#8c9a5b",
    "#a5745a",
    "#b08b6e",
    "#8f969c",
)
