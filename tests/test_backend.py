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


def _load_cartsmart_modules():
    """Load const.py, store.py, and backup.py without requiring homeassistant installed."""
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

    backup_spec = importlib.util.spec_from_file_location(
        f"{pkg_name}.backup", COMP_DIR / "backup.py"
    )
    backup_mod = importlib.util.module_from_spec(backup_spec)
    sys.modules[f"{pkg_name}.backup"] = backup_mod
    backup_spec.loader.exec_module(backup_mod)
    return const_mod, store_mod, backup_mod


CONST, STORE_MOD, BACKUP_MOD = _load_cartsmart_modules()
CartSmartStore = STORE_MOD.CartSmartStore
normalize_data = STORE_MOD.normalize_data
build_android_backup = BACKUP_MOD.build_android_backup
build_export_filename = BACKUP_MOD.build_export_filename
normalize_key = BACKUP_MOD.normalize_key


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
            {
                "cart": {},
                "learned": {},
                "order": [],
                "custom": [],
                "edits": {},
                "lists": [],
            },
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
        self.assertEqual(data["lists"], [])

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

        # Payload includes default_entity and optional export_url
        payload = store.as_payload(
            default_entity="todo.supermarkt",
            export_url=CONST.EXPORT_URL,
        )
        self.assertEqual(payload["default_entity"], "todo.supermarkt")
        self.assertEqual(payload["export_url"], "/api/cartsmart/export")

    async def test_multi_list_lifecycle_and_normalization(self):
        normalized = normalize_data(
            {
                "lists": [
                    {"entity_id": "TODO.Einkaufsliste", "name": "Supermarkt", "icon": "🛒", "managed": True},
                    {"entity_id": "todo.einkaufsliste", "name": "Duplicate"},
                    {"entity_id": "sensor.not_a_todo", "name": "Invalid"},
                    {"entity_id": "todo.baumarkt_sued", "name": "", "icon": ""},
                    "not-a-dict",
                ]
            }
        )
        self.assertEqual(
            normalized["lists"],
            [
                {
                    "entity_id": "todo.einkaufsliste",
                    "name": "Supermarkt",
                    "icon": "🛒",
                    "managed": True,
                },
                {
                    "entity_id": "todo.baumarkt_sued",
                    "name": "Baumarkt Sued",
                    "icon": "🛒",
                    "managed": False,
                },
            ],
        )

        store = CartSmartStore(MemoryStorage())
        await store.async_load()

        # ensure_list adds once and preserves existing metadata
        self.assertTrue(
            store.ensure_list(
                entity_id="todo.einkaufsliste", name="Einkaufsliste", managed=True
            )
        )
        self.assertFalse(
            store.ensure_list(
                entity_id="todo.einkaufsliste", name="Geändert", managed=False
            )
        )
        self.assertEqual(store.get_list("todo.einkaufsliste")["name"], "Einkaufsliste")

        # add_list rejects non-todo and duplicates
        self.assertIsNone(store.add_list(entity_id="light.bad", name="Bad"))
        self.assertIsNone(store.add_list(entity_id="todo.einkaufsliste", name="Dup"))

        created = store.add_list(
            entity_id="todo.baumarkt", name="Baumarkt", icon="🔧", managed=True
        )
        self.assertEqual(
            created,
            {
                "entity_id": "todo.baumarkt",
                "name": "Baumarkt",
                "icon": "🔧",
                "managed": True,
            },
        )
        store.add_list(entity_id="todo.drogerie", name="Drogerie", icon="🧴", managed=False)

        # update_list renames & updates icon; blank name rejected
        self.assertIsNone(store.update_list(entity_id="todo.baumarkt", name="   "))
        updated = store.update_list(entity_id="todo.baumarkt", name="OBI", icon="🛠️")
        self.assertEqual(updated["name"], "OBI")
        self.assertEqual(updated["icon"], "🛠️")

        # set_lists_order reorders and preserves any unlisted entities at end
        self.assertTrue(store.set_lists_order(["todo.drogerie", "todo.missing"]))
        self.assertEqual(
            store.list_entity_ids(),
            ["todo.drogerie", "todo.einkaufsliste", "todo.baumarkt"],
        )
        self.assertFalse(
            store.set_lists_order(["todo.drogerie", "todo.einkaufsliste", "todo.baumarkt"])
        )

        # remove_list deletes and returns entry
        removed = store.remove_list("todo.baumarkt")
        self.assertEqual(removed["entity_id"], "todo.baumarkt")
        self.assertIsNone(store.remove_list("todo.baumarkt"))
        self.assertEqual(store.list_entity_ids(), ["todo.drogerie", "todo.einkaufsliste"])

        payload = store.as_payload(default_entity="todo.einkaufsliste")
        self.assertEqual(len(payload["lists"]), 2)


class TestAndroidBackupExport(unittest.TestCase):
    def test_build_export_filename(self):
        ts = 1_798_459_200_000  # 2026-12-28T12:00:00Z
        self.assertEqual(
            build_export_filename("Wocheneinkauf (Süd)!", ts),
            "cartsmart-wocheneinkauf-sued-2026-12-28.json",
        )
        self.assertEqual(
            build_export_filename("   ", ts),
            "cartsmart-backup-2026-12-28.json",
        )

    def test_normalize_key_matches_quantities(self):
        self.assertEqual(normalize_key("2 l Milch"), "milch")
        self.assertEqual(normalize_key("Sahne 2x"), "sahne")
        self.assertEqual(normalize_key("3,5 % Milch"), "3,5 % milch")

    def test_build_android_backup_full_and_minimal(self):
        ts = 1_798_459_200_000
        items = [
            {
                "uid": "u1",
                "summary": "2 l Milch",
                "description": "Bio 3,5 %",
                "status": "needs_action",
            },
            {"uid": "u2", "summary": "Brot", "status": "needs_action"},
            {"uid": "u3", "summary": "1 l Milch", "status": "completed"},
            {"uid": "u4", "summary": "1 kg Kaffee", "status": "completed"},
            {
                "uid": "u5",
                "summary": "500g Kaffee",
                "description": "Bohnen",
                "status": "completed",
            },
            {"uid": "u6", "summary": "   ", "status": "needs_action"},
        ]
        meta = {
            "cart": {"u1": True, "u5": True},
            "learned": {" Hafermilch ": "Getränke"},
            "order": ["Obst/Gemüse", "Kühltheke", "Obst/Gemüse"],
            "custom": [
                {"id": "c_bio", "name": "Bioladen", "icon": "🌱", "color": "#2D8659"},
                {"id": "c_nocolor", "name": "Baumarkt", "icon": "🔧"},
                {"id": "Sonstiges", "name": "Sonstiges", "icon": "📦"},
            ],
            "edits": {
                "Obst/Gemüse": {
                    "name": "Frischetheke",
                    "icon": "🥗",
                    "color": "#4CAF50",
                },
                "Spielwaren": {"hidden": True},
                "Sonstiges": {"hidden": True},
            },
        }

        backup = build_android_backup(
            items=items,
            meta=meta,
            include_history=True,
            include_metadata=True,
            exported_at=ts,
        )
        self.assertEqual(backup["version"], 1)
        self.assertEqual(backup["exportedAt"], ts)
        self.assertEqual(
            backup["items"],
            [
                {
                    "id": "u1",
                    "summary": "2 l Milch",
                    "note": "Bio 3,5 %",
                    "status": "NEEDS_ACTION",
                    "inCart": True,
                    "sortOrder": 0,
                    "updatedAt": ts,
                },
                {
                    "id": "u2",
                    "summary": "Brot",
                    "note": "",
                    "status": "NEEDS_ACTION",
                    "inCart": False,
                    "sortOrder": 1,
                    "updatedAt": ts,
                },
                {
                    "id": "u5",
                    "summary": "500g Kaffee",
                    "note": "Bohnen",
                    "status": "COMPLETED",
                    "inCart": False,
                    "sortOrder": 2,
                    "updatedAt": 0,
                },
            ],
        )
        self.assertEqual(backup["learned"], {"hafermilch": "Getränke"})
        self.assertEqual(backup["order"], ["Obst/Gemüse", "Kühltheke"])
        self.assertEqual(
            backup["customCategories"],
            [
                {
                    "id": "c_bio",
                    "name": "Bioladen",
                    "icon": "🌱",
                    "colorHex": "#2d8659",
                },
                {
                    "id": "c_nocolor",
                    "name": "Baumarkt",
                    "icon": "🔧",
                    "colorHex": "#2d8659",
                },
            ],
        )
        self.assertEqual(
            backup["categoryEdits"],
            [
                {
                    "categoryId": "Obst/Gemüse",
                    "name": "Frischetheke",
                    "icon": "🥗",
                    "colorHex": "#4caf50",
                    "hidden": False,
                },
                {
                    "categoryId": "Spielwaren",
                    "name": None,
                    "icon": None,
                    "colorHex": None,
                    "hidden": True,
                },
            ],
        )

        minimal = build_android_backup(
            items=items,
            meta=meta,
            include_history=False,
            include_metadata=False,
            exported_at=ts,
        )
        self.assertEqual(len(minimal["items"]), 2)
        self.assertEqual(minimal["learned"], {})
        self.assertEqual(minimal["order"], [])
        self.assertEqual(minimal["customCategories"], [])
        self.assertEqual(minimal["categoryEdits"], [])

    def test_duplicate_and_missing_uids_get_unique_ids(self):
        backup = build_android_backup(
            items=[
                {"uid": "dup", "summary": "Apfel", "status": "needs_action"},
                {"uid": "dup", "summary": "Birne", "status": "needs_action"},
                {"summary": "Banane", "status": "needs_action"},
            ],
            meta={},
            exported_at=1000,
        )
        ids = [item["id"] for item in backup["items"]]
        self.assertEqual(len(ids), len(set(ids)))
        self.assertTrue(all(ids))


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
