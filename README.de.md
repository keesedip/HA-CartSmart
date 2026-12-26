<p align="center"><img src="custom_components/cartsmart/brand/icon.png" alt="HA CartSmart Icon" width="128"></p>

# HA CartSmart

**Smart Shopping Lists for Home Assistant**

Eine bessere Einkaufsliste für Home Assistant auf Basis einer normalen `todo`-Liste — Sprachsteuerung, Companion App und Automationen funktionieren also nahtlos weiter.

*[English version](README.md)*

## Funktionen
- **Automatische lokale Kategorisierung** mit Icons, Farben und umfangreicher deutscher Wortliste (ohne Cloud oder KI)
- **Live-Kategorievorschau & Autovervollständigung** beim Tippen — Kategorie bei Bedarf direkt vor dem Hinzufügen wählen
- **Mengen-Badges & Artikelnotizen** (gespeichert in den Standardfeldern `summary` und `description` der To-do-Liste)
- **Lernfähige Zuordnung**, die sich jederzeit wieder auf automatische Erkennung zurücksetzen lässt
- **Komplette Kategorieverwaltung** — Kategorien anlegen, umbenennen, Icon & Farbe wählen, löschen, wiederherstellen oder auf Standard zurücksetzen
- **Ladenweg per Drag & Drop** (oder ▲/▼) ordnen sowie Artikel innerhalb einer Kategorie per Drag & Drop sortieren
- **Einkaufswagen-Modus** mit Fortschrittsbalken, einklappbaren Kategorien, „Leeren“-Taste und **Einkauf abschließen mit Rückgängig-Toast**
- **Visueller Karten-Editor** im Home-Assistant-Dashboard + Unterstützung für das Sections-Layout (`getGridOptions`)
- **Home-Assistant-Dienste** (`cartsmart.checkout`, `cartsmart.clear_cart`), Ereignis `cartsmart_item_added` und Push-Blueprint (optional ohne Benachrichtigung an den Absender)

## Inhalt
- [Installation](#installation)
- [Bedienung](#bedienung)
- [Benachrichtigungen & Dienste](#benachrichtigungen--dienste)
- [Technik und Entwicklung](#technik-und-entwicklung)
- [Lizenz](#lizenz)

## Installation

### Voraussetzungen
- Eine aktuelle Home-Assistant-Version
- Eine To-do-Liste ist nicht nötig, HA CartSmart kann sie bei der Einrichtung anlegen

### Über HACS
1. HACS öffnen, Menü ⋮, **Benutzerdefinierte Repositories**
2. `https://github.com/keesedip/HA-CartSmart` eintragen, Typ **Integration**
3. **HA CartSmart** herunterladen und Home Assistant neu starten

### Manuell
`custom_components/cartsmart` nach `/config/custom_components/` kopieren und neu starten.

### Einrichten
1. **Einstellungen → Geräte & Dienste → Integration hinzufügen → HA CartSmart**
2. **Neue Liste anlegen** (über Local To-do, Vorschlag `Einkaufsliste`) oder **Vorhandene Liste verwenden**. Später über **Konfigurieren** änderbar
3. Browser neu laden und die Karte **HA CartSmart** bequem über den visuellen Karten-Editor hinzufügen (keine Dashboard-Ressource nötig), oder per YAML:

```yaml
type: custom:cartsmart-card
entity: todo.einkaufsliste
```

Wird `entity` weggelassen, nutzt die Karte automatisch die in der Integration gewählte Liste.

#### Karten-Optionen
| Option | Standard | Beschreibung |
|---|---|---|
| `entity` | Liste der Integration | To-do-Entität (`todo.*`) |
| `title` | Name der Liste | Eigener Kartentitel |
| `show_header` | `true` | Kopfzeile, Artikelzähler und Fortschrittsbalken anzeigen |
| `show_history` | `true` | Bereich „Schon mal gekauft“ anzeigen |
| `tap_row_to_check` | `true` | Ganze Zeile antippen legt Artikel in den Wagen |
| `compact` | `false` | Kompakte Zeilenhöhe |

### Aktualisieren
Neue Version laden, Home Assistant neu starten, Browser neu laden. In der Companion App bei Bedarf den Frontend-Cache zurücksetzen. Vorhandene Daten aus `.storage/cartsmart` bleiben vollständig erhalten.

## Bedienung

| Aktion | So geht's |
|---|---|
| Artikel hinzufügen | Eingeben (z. B. `2 l Milch`), Vorschlag oder Kategorievorschau antippen, Enter oder `+` |
| In den Wagen legen | Zeile oder Kreis antippen |
| Einkauf abschließen | **Einkauf abschließen** antippen (mit 6-Sekunden-„Rückgängig“-Toast) oder **Leeren** |
| Bearbeiten, Notiz, Kategorie, löschen | Stift-Symbol antippen — öffnet das Bearbeitungs-Modal |
| Innerhalb einer Kategorie sortieren | Am Griff `⋮⋮` ziehen |
| Ladenweg & Kategorien verwalten | Listen-Symbol oben rechts antippen: per Drag & Drop oder ▲/▼ sortieren, Farbe/Icon/Name bearbeiten, löschen oder wiederherstellen |
| Kategorie einklappen | Kategoriekopf antippen |
| Wieder auf die Liste setzen | Unter **Schon mal gekauft** antippen |

### Kategorieerkennung
1. Deine eigene Zuordnung hat immer Vorrang (lässt sich im Bearbeitungs-Modal auch wieder zurücksetzen).
2. „TK“ am Anfang oder „tiefkühl“ im Namen ergibt **TK-Waren**.
3. Sonst zählt die Wortliste: ganzes Wort vor Wortende vor Wortbestandteil (bei Gleichstand gewinnt der längere Treffer).
4. Ohne Treffer: **Sonstiges**.

Gleiche Artikel mit anderer Menge (voran- oder nachgestellt, z. B. `2 l Milch` oder `Milch 2x`) werden als derselbe Artikel erkannt.

## Benachrichtigungen & Dienste

### Vorlage (Blueprint)
[![Blueprint importieren](https://my.home-assistant.io/badges/blueprint_import.svg)](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2Fkeesedip%2FHA-CartSmart%2Fblob%2Fmain%2Fblueprints%2Fautomation%2Fcartsmart%2Fbenachrichtigung.yaml)

HACS installiert Blueprints nicht mit. Über die Schaltfläche oben oder **Einstellungen → Automationen → Blueprints → Blueprint importieren** einbinden:

`https://github.com/keesedip/HA-CartSmart/blob/main/blueprints/automation/cartsmart/benachrichtigung.yaml`

Optional lässt sich **Absender nicht benachrichtigen** aktivieren (Standard: an), sodass das eigene Handy beim Hinzufügen nicht mitklingelt.

### Ereignis `cartsmart_item_added`
Wird ausgelöst, sobald neue Artikel hinzugefügt oder erledigte Artikel wieder aktiviert werden.

| Feld | Inhalt |
|---|---|
| `entity_id` | Überwachte Liste |
| `item` | Neue Artikel, durch Komma getrennt |
| `items` | Liste der einzelnen neuen Artikelnamen |
| `open` | Anzahl offener Artikel |

### Dienste
- `cartsmart.checkout` — markiert alle Artikel im Wagen als erledigt (optional `entity_id`, Standard: konfigurierte Liste)
- `cartsmart.clear_cart` — entfernt die „Im Wagen“-Markierung ohne Artikel abzuhaken (optional `entity_id`)

## Technik und Entwicklung

| Datei | Aufgabe |
|---|---|
| `const.py` | Gemeinsame Konstanten |
| `store.py` | Validierter Metadatenspeicher (`.storage/cartsmart`) |
| `__init__.py` | Setup, Listenüberwachung, WebSocket-API, Dienste |
| `config_flow.py` | Einrichtung und Optionen |
| `services.yaml` | Dienst-Definitionen |
| `frontend/card.js` | Lovelace-Karte, visueller Karten-Editor und Kategorieerkennung |

### WebSocket-Befehle
- `cartsmart/subscribe`
- `cartsmart/update` (`cart`, `clear_cart`, `learned`, `order`, `add_category`, `edit_category`, `reset_category`, `remove_category`, `restore_category`)
- `cartsmart/checkout` & `cartsmart/undo_checkout`

### Tests ausführen
```bash
node tests/guess.test.js
node tests/card.test.js
python3 -m unittest discover -s tests -p "test_*.py" -v
```

## Lizenz
MIT, siehe [LICENSE](LICENSE)
