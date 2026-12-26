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

EVENT_ITEM_ADDED = f"{DOMAIN}_item_added"
SIGNAL_UPDATED = f"{DOMAIN}_updated"

SERVICE_CHECKOUT = "checkout"
SERVICE_CLEAR_CART = "clear_cart"
