"""Unit tests for HA CartSmart store and integration metadata."""
from __future__ import annotations

import importlib.util
import json
from pathlib import Path
import sys
import types
import unittest

ROOT = Path(__file__).resolve().parent.parent
COMP_DIR = ROOT / "custom_components" / "cartsmart"


def _load_cartsmart_store_module():
    """Load const.py and store.py without requiring homeassistant installed."""
    pkg_name = "cartsmart_test_pkg"
    pkg = types.ModuleType(pkg_name)
    pkg.__path__ = [str(COMP_DIR)]
    sys.modules[pkg_name] = pkg

    const_spec = importlib.util.spec_from_file_location(
        f"{pkg_name}.const", COMP_DIR / "const.py"
    )
    const_mod = importlib.util.module_from_spec(const_spec)
    sys.modules[f"{pkg_name}.const"] = const_mod
    const_spec.loader.exec_module(const_mod)

    store_spec = importlib.util.spec_from_file_location(
        f"{pkg_name}.store", COMP_DIR / "store.py"
    )
    store_mod = importlib.util.module_from_spec(store_spec)
    sys.modules[f"{pkg_name}.store"] = store_mod
    store_spec.loader.exec_module(store_mod)
    return const_mod, store_mod


CONST, STORE_MOD = _load_cartsmart_store_module()
CartSmartStore = STORE_MOD.CartSmartStore
normalize_data = STORE_MOD.normalize_data


class MemoryStorage:
    """In-memory mock matching Home Assistant Store API."""

    def __init__(self, initial=None):
        self.data = initial
        self.saved_count = 0
        self.delayed_count = 0

    async def async_load(self):
        return self.data

    async def async_save(self, data):
        self.data = data
        self.saved_count += 1

    def async_delay_save(self, data_func, delay):
        self.data = data_func()
        self.delayed_count += 1


class TestCartSmartStore(unittest.IsolatedAsyncioTestCase):
    async def test_empty_load_initializes_defaults(self):
        backend = MemoryStorage(None)
        store = CartSmartStore(backend)
        data = await store.async_load()
        self.assertEqual(
            data,
            {"cart": {}, "learned": {}, "order": [], "custom": [], "edits": {}},
        )

    async def test_legacy_migration(self):
        primary = MemoryStorage(None)
        legacy = MemoryStorage(
            {
                "cart": {"u1": True, "u2": False},
                "learned": {"  Milch ": "Getränke"},
                "order": ["Getränke", "Getränke", "Obst/Gemüse"],
            }
        )
        store = CartSmartStore(primary, legacy)
        data = await store.async_load()
        self.assertEqual(primary.saved_count, 1)
        self.assertEqual(data["cart"], {"u1": True})
        self.assertEqual(data["learned"], {"milch": "Getränke"})
        self.assertEqual(data["order"], ["Getränke", "Obst/Gemüse"])

    async def test_cart_update_and_clear(self):
        store = CartSmartStore(MemoryStorage())
        await store.async_load()

        self.assertTrue(store.update_cart({"a": True, "b": True}))
        self.assertFalse(store.update_cart({"a": True}))
        self.assertEqual(store.data["cart"], {"a": True, "b": True})

        removed = store.clear_cart(["a", "missing"])
        self.assertEqual(removed, ["a"])
        self.assertEqual(store.data["cart"], {"b": True})

        removed_all = store.clear_cart()
        self.assertEqual(removed_all, ["b"])
        self.assertEqual(store.data["cart"], {})

    async def test_learned_set_and_unlearn(self):
        store = CartSmartStore(MemoryStorage())
        await store.async_load()

        self.assertTrue(store.update_learned({"Hafermilch": "Getränke"}))
        self.assertEqual(store.data["learned"], {"hafermilch": "Getränke"})

        self.assertTrue(store.update_learned({"Hafermilch": None}))
        self.assertEqual(store.data["learned"], {})

    async def test_category_lifecycle_and_colors(self):
        store = CartSmartStore(MemoryStorage())
        await store.async_load()

        # Blank name rejected
        self.assertFalse(store.add_category(name="   ", icon="🌱"))

        # Valid custom category with color
        self.assertTrue(
            store.add_category(
                cat_id="c_bio", name="Bioladen", icon="🌱", color="#2D8659"
            )
        )
        self.assertEqual(
            store.data["custom"],
            [{"id": "c_bio", "name": "Bioladen", "icon": "🌱", "color": "#2d8659"}],
        )

        # Duplicate ID rejected
        self.assertFalse(
            store.add_category(cat_id="c_bio", name="Andere", icon="🍀")
        )

        # Edit custom category
        self.assertTrue(
            store.edit_category(
                cat_id="c_bio", name="Bio-Markt", icon="🥬", color="#4caf50"
            )
        )
        self.assertEqual(store.data["custom"][0]["name"], "Bio-Markt")
        self.assertEqual(store.data["custom"][0]["color"], "#4caf50")

        # Edit and reset built-in category
        self.assertTrue(
            store.edit_category(
                cat_id="Getränke", name="Drinks", icon="🍺", color="#123456"
            )
        )
        self.assertEqual(store.data["edits"]["Getränke"]["name"], "Drinks")
        self.assertTrue(store.reset_category("Getränke"))
        self.assertNotIn("Getränke", store.data["edits"])

        # Remove built-in hides it and cleans order + learned
        store.set_order(["Getränke", "c_bio", "Sonstiges"])
        store.update_learned({"cola": "Getränke", "tofu": "c_bio"})
        self.assertTrue(store.remove_category("Getränke"))
        self.assertTrue(store.data["edits"]["Getränke"]["hidden"])
        self.assertNotIn("Getränke", store.data["order"])
        self.assertNotIn("cola", store.data["learned"])

        # Restore built-in
        self.assertTrue(store.restore_category("Getränke"))
        self.assertNotIn("Getränke", store.data["edits"])

        # Protect Sonstiges from deletion
        self.assertFalse(store.remove_category("Sonstiges"))

        # Payload includes default_entity
        payload = store.as_payload(default_entity="todo.supermarkt")
        self.assertEqual(payload["default_entity"], "todo.supermarkt")


class TestIntegrationMetadata(unittest.TestCase):
    def test_manifest_hassfest_ordering(self):
        manifest = json.loads((COMP_DIR / "manifest.json").read_text("utf-8"))
        keys = list(manifest.keys())
        self.assertEqual(keys[:2], ["domain", "name"])
        self.assertEqual(keys[2:], sorted(keys[2:]))
        self.assertEqual(manifest["domain"], "cartsmart")

    def test_translations_match_strings_keys(self):
        def flatten_keys(obj, prefix=""):
            out = set()
            for k, v in obj.items():
                path = f"{prefix}.{k}" if prefix else k
                if isinstance(v, dict):
                    out |= flatten_keys(v, path)
                else:
                    out.add(path)
            return out

        base = flatten_keys(json.loads((COMP_DIR / "strings.json").read_text("utf-8")))
        en = flatten_keys(
            json.loads((COMP_DIR / "translations" / "en.json").read_text("utf-8"))
        )
        de = flatten_keys(
            json.loads((COMP_DIR / "translations" / "de.json").read_text("utf-8"))
        )
        self.assertEqual(base, en, "en.json keys must match strings.json")
        self.assertEqual(base, de, "de.json keys must match strings.json")

    def test_hacs_json_valid(self):
        hacs = json.loads((ROOT / "hacs.json").read_text("utf-8"))
        self.assertEqual(hacs["name"], "HA CartSmart")

    def test_python_files_compile(self):
        for py_file in COMP_DIR.glob("*.py"):
            compile(py_file.read_text("utf-8"), str(py_file), "exec")


if __name__ == "__main__":
    unittest.main()
