<p align="center">
  <img src="custom_components/cartsmart/brand/icon.png" alt="HA CartSmart Icon" width="128">
</p>

<h1 align="center">HA CartSmart</h1>

<p align="center">
  <strong>Smarte Einkaufslisten für Home Assistant</strong><br>
  Automatische Kategorien, Ladenweg-Sortierung, Einkaufswagen-Modus und visueller Karten-Editor – auf Basis einer normalen Home-Assistant-<code>todo</code>-Liste, sodass Assist, Sprachsteuerung und Automationen nahtlos weiterfunktionieren.
</p>

<p align="center">
  <a href="https://github.com/keesedip/HA-CartSmart/releases"><img src="https://img.shields.io/github/v/release/keesedip/HA-CartSmart?style=flat-square&color=2d8659" alt="Release"></a>
  <a href="https://github.com/keesedip/HA-CartSmart/actions/workflows/validate.yml"><img src="https://img.shields.io/github/actions/workflow/status/keesedip/HA-CartSmart/validate.yml?branch=main&label=validate&style=flat-square" alt="Validate"></a>
  <a href="https://hacs.xyz/"><img src="https://img.shields.io/badge/HACS-Custom-41BDF5.svg?style=flat-square" alt="HACS Custom"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/keesedip/HA-CartSmart?style=flat-square" alt="MIT Lizenz"></a>
</p>

<p align="center">
  <a href="README.md"><strong>🇬🇧 English version</strong></a>
</p>

<p align="center">
  <img src="docs/images/preview-light-dark.png" alt="HA CartSmart Vorschau im Light und Dark Mode" width="880">
</p>

---

## Inhalt
- [Funktionen](#funktionen)
- [Installation](#installation)
- [Dashboard-Karte & Optionen](#dashboard-karte--optionen)
- [Bedienung](#bedienung)
- [Kategorien & automatische Erkennung](#kategorien--automatische-erkennung)
- [Sprachsteuerung (Assist)](#sprachsteuerung-assist)
- [Benachrichtigungen & Automationen](#benachrichtigungen--automationen)
- [Fehlerbehebung](#fehlerbehebung)
- [Technik & Entwicklung](#technik--entwicklung)
- [Lizenz](#lizenz)

---

## Funktionen
- **Mehrere Listen mit eigenen HA-To-do-Listen** — beliebig viele Listen (z. B. Supermarkt, Baumarkt, Drogerie) direkt in der Karte anlegen, mit Icon versehen, umbenennen, sortieren, wechseln und entfernen; im Hintergrund legt CartSmart automatisch eigene Home-Assistant-`local_todo`-Listen an
- **Automatische lokale Kategorisierung** — 17 Standardkategorien mit Icons, Farben und umfangreicher deutscher Wortliste (100 % lokal, ohne Cloud oder KI)
- **Live-Kategorievorschau & Autovervollständigung** — erkannte Kategorie direkt beim Tippen sehen, bei Bedarf mit einem Tipp vorab ändern oder Vorschläge aus „Schon mal gekauft“ übernehmen
- **Mengen-Badges & Artikelnotizen** — voran- und nachgestellte Mengen (`2 l Milch`, `500g Hackfleisch`, `Sahne 2x`, `1/2 Brot`) werden sauber als Badge dargestellt; optionale Notizen werden im Standardfeld `description` der To-do-Liste gespeichert
- **Lernfähige Zuordnung** — manuelle Zuordnungen werden geräteübergreifend gemerkt und lassen sich jederzeit wieder auf die automatische Erkennung zurücksetzen
- **Komplette Ladenweg- & Kategorieverwaltung** — Kategorien per **Drag & Drop** oder `▲`/`▼` sortieren, eigene Kategorien mit 18 Farben & Emoji-Auswahl anlegen, Standardkategorien bearbeiten, ausblenden, wiederherstellen oder zurücksetzen
- **Einkaufswagen & Abschluss mit Rückgängig** — Fortschrittsbalken, einklappbare Kategorien, daumenfreundliche Zeilen, „Leeren“-Taste und „Einkauf abschließen“ mit 6-Sekunden-**Rückgängig**-Toast
- **Visueller Karten-Editor & Sections-Layout** — alle Kartenoptionen direkt in der Home-Assistant-Oberfläche konfigurierbar (`cartsmart-card-editor`) inkl. nativer Grid-Unterstützung (`getGridOptions`)
- **Export für CartSmart Android** — aktuelle Liste samt Notizen, Einkaufswagen-Status, Verlauf („Schon mal gekauft“), Ladenweg, Kategorien und gelernten Zuordnungen als importierbare JSON-Datei für [CartSmart Android](https://github.com/keesedip/CartSmart-Android) per Aktion `cartsmart.export_android` oder Endpunkt `/api/cartsmart/export` erstellen
- **Home-Assistant-Dienste, Events & Blueprint** — `cartsmart.checkout`, `cartsmart.clear_cart`, `cartsmart.export_android`, Ereignis `cartsmart_item_added` und Push-Blueprint mit optionalem Ausschluss des Absenders

---

## Installation

### Voraussetzungen
- Eine aktuelle Home-Assistant-Version (empfohlen: 2024.10+)
- Eine bestehende To-do-Liste ist nicht nötig — HA CartSmart kann sie bei der Einrichtung über **Local To-do** automatisch anlegen

### Option 1: Über HACS (empfohlen)

[![Repository in HACS öffnen](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=keesedip&repository=HA-CartSmart&category=integration)

Oder manuell in HACS:
1. **HACS** öffnen → Menü `⋮` → **Benutzerdefinierte Repositories**
2. `https://github.com/keesedip/HA-CartSmart` mit Typ **Integration** hinzufügen
3. **HA CartSmart** herunterladen und Home Assistant neu starten

### Option 2: Manuell
Den Ordner `custom_components/cartsmart` nach `/config/custom_components/` kopieren und Home Assistant neu starten.

### Integration einrichten

[![Integration in Home Assistant hinzufügen](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=cartsmart)

1. **Einstellungen → Geräte & Dienste → Integration hinzufügen → HA CartSmart**
2. **Neue Liste anlegen** (erstellt eine Local-To-do-Liste, Vorschlag `Einkaufsliste`) oder **Vorhandene Liste verwenden**
3. Die verknüpfte Liste lässt sich später jederzeit über **Konfigurieren** ändern
4. Browser neu laden — die Karte wird automatisch von der Integration registriert (keine manuelle Dashboard-Ressource nötig)

### Aktualisieren von v1.x
Version 2.0.0 über HACS laden, Home Assistant neu starten und den Browser neu laden (in der Companion App ggf. Frontend-Cache zurücksetzen). Alle vorhandenen Daten in `.storage/cartsmart` (Wagen, gelernte Artikel, Ladenweg, eigene Kategorien und Bearbeitungen) werden automatisch übernommen.

---

## Dashboard-Karte & Optionen

Die Karte **HA CartSmart** einfach über **Dashboard bearbeiten → Karte hinzufügen → HA CartSmart** im visuellen Editor hinzufügen, oder per YAML:

```yaml
type: custom:cartsmart-card
entity: todo.einkaufsliste
```

Wird `entity` weggelassen, nutzt die Karte automatisch die in der HA-CartSmart-Integration konfigurierte Liste.

<p align="center">
  <img src="docs/images/manager-editor.png" alt="Ladenweg-Verwaltung und visueller Karten-Editor" width="880">
</p>

| Option | Typ | Standard | Beschreibung |
|---|---|---|---|
| `entity` | `string` | Liste der Integration | Home-Assistant-Entität (`todo.*`) |
| `title` | `string` | Anzeigename der Liste | Optionaler eigener Kartentitel |
| `show_header` | `boolean` | `true` | Kopfzeile, Artikel-/Wagen-Badges, Fortschrittsbalken und Aktions-Tasten anzeigen |
| `show_lists` | `boolean` | `true` | Listenauswahl-Leiste und Listenverwaltung (mehrere Listen anlegen/wechseln) anzeigen |
| `show_history` | `boolean` | `true` | Bereich „Schon mal gekauft“ unter der Liste anzeigen |
| `tap_row_to_check` | `boolean` | `true` | Ganze Zeile antippen legt den Artikel in den Wagen |
| `compact` | `boolean` | `false` | Kompaktere Zeilenhöhe für dichte Dashboards |

---

## Bedienung

| Aktion | So geht's |
|---|---|
| **Artikel hinzufügen** | Eingeben (z. B. `2 l Milch` oder `Sahne 2x`), optional Vorschlag oder Kategorievorschau antippen, Enter oder `+` |
| **In den Wagen legen / entfernen** | Zeile oder Kreis antippen |
| **Einkauf abschließen** | **Einkauf abschließen** antippen — ein Toast erlaubt 6 Sekunden lang „Rückgängig“. **Leeren** entfernt nur die Wagen-Markierungen |
| **Artikel, Notiz oder Kategorie bearbeiten** | Stift-Symbol (`✎`) antippen — öffnet das Bearbeitungs-Modal für Name, Notiz (z. B. `Bio 3,5 %`), Kategorie, Zurücksetzen oder Löschen |
| **Innerhalb einer Kategorie sortieren** | Am Griff `⋮⋮` kurz gedrückt halten und ziehen |
| **Nach Status filtern** | Über die Filterleiste zwischen **Alle**, **Offen** und **Abgehakt** wechseln — die Auswahl bleibt pro Liste gespeichert |
| **Kategorie ein- / ausklappen** | Auf den Kategoriekopf tippen — der Zustand bleibt beim Neuladen pro Liste gespeichert |
| **Mehrere Listen anlegen & verwalten** | Listen-Symbol oben rechts antippen: neue Listen mit Icon anlegen (erstellt automatisch eine eigene HA-`local_todo`-Liste), vorhandene `todo.*`-Listen verknüpfen, umbenennen, sortieren oder entfernen; bei mehreren Listen erscheint zusätzlich eine Tab-Leiste zum schnellen Wechseln |
| **Ladenweg & Kategorien verwalten** | Routen-Symbol oben rechts antippen: Kategorien per Drag & Drop oder `▲`/`▼` ordnen, mit Farbe & Emoji anlegen/bearbeiten, löschen/wiederherstellen oder Standard wiederherstellen |
| **Erledigten Artikel erneut hinzufügen** | Unter **Schon mal gekauft** antippen (bei mehr als 10 Artikeln über **Alle** erweiterbar) |

### Duplikate & Mengenangaben
Artikel mit demselben Grundnamen (z. B. `Milch`, `2 l Milch`, `Milch 2x`, `2 Becher Sahne`) werden als derselbe Artikel erkannt:
- Ein bereits erledigter Artikel wird mit dem neuen Text bzw. der neuen Menge wieder aktiviert.
- Ein bereits offener Artikel wird bei neuer Mengenangabe direkt aktualisiert und kurz hervorgehoben.
- Gelernte Kategorien, Ladenweg und Einkaufswagen gelten gemeinsam für alle Benutzer und Geräte im Haushalt.

---

## Kategorien & automatische Erkennung

HA CartSmart bringt 17 Standardkategorien mit:

🥦 `Obst/Gemüse` · 🥖 `Brot/Backwaren` · 🥓 `Aufschnitt` · 🥩 `Fleischtheke` · 🥛 `Kühltheke` · 🍝 `Nudeln & Soßen` · 🥫 `Konserven/Vorräte` · ❄️ `TK-Waren` · 🍦 `Eis` · 🥤 `Getränke` · 🍫 `Süßigkeiten` · 🧴 `Drogerie` · 🧽 `Haushalt` · 🐾 `Tierbedarf` · 🧸 `Spielwaren` · ✏️ `Schreibwaren` · 📦 `Sonstiges`

### Erkennungsregeln
1. **Eigene Zuordnung** — manuell gesetzte Kategorien haben immer Vorrang (im Bearbeitungs-Modal jederzeit zurücksetzbar).
2. **Tiefkühl-Erkennung** — `TK ` / `TK-` am Anfang oder `tiefkühl` im Namen ergibt **TK-Waren**.
3. **Deutsche Wortliste** — ganzes Wort schlägt Wortende/Zusammensetzung (z. B. `Orangensaft` → `Saft` → **Getränke**) schlägt Wortbestandteil; bei Gleichstand gewinnt der längere Treffer.
4. **Standard** — ohne Treffer landet der Artikel in **Sonstiges**.

---

## Sprachsteuerung (Assist)

Da alle Artikel in einer regulären Home-Assistant-`todo`-Liste liegen, funktionieren Home Assistant Assist und Sprachassistenten ohne Zusatzkonfiguration (z. B. *„Füge 2 Liter Milch zur Einkaufsliste hinzu“*). Neue Artikel landen sofort in der passenden Kategorie und lösen `cartsmart_item_added` aus.

---

## Benachrichtigungen & Automationen

### Push-Benachrichtigungs-Blueprint

[![Blueprint importieren](https://my.home-assistant.io/badges/blueprint_import.svg)](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2Fkeesedip%2FHA-CartSmart%2Fblob%2Fmain%2Fblueprints%2Fautomation%2Fcartsmart%2Fbenachrichtigung.yaml)

HACS installiert Blueprints nicht mit. Über die Schaltfläche oben oder **Einstellungen → Automationen → Blueprints → Blueprint importieren** einbinden:

`https://github.com/keesedip/HA-CartSmart/blob/main/blueprints/automation/cartsmart/benachrichtigung.yaml`

**Eingaben im Blueprint:**
- **Einkaufsliste**: muss derselben Liste wie in der HA-CartSmart-Integration entsprechen
- **Handys**: Geräte mit Companion App (der Dienst `notify.mobile_app_<gerätename>` wird aus dem Gerätenamen abgeleitet – falls ein Handy nachträglich umbenannt wurde, den Dienstnamen unter **Entwicklerwerkzeuge → Aktionen** prüfen)
- **Absender nicht benachrichtigen** *(Standard: aktiv)*: überspringt Geräte, die der hinzufügenden `person` zugeordnet sind
- **Titel** & **Ziel beim Antippen**: Überschrift und Dashboard-Pfad (z. B. `/lovelace/einkauf`)

### Ereignis `cartsmart_item_added`
Wird ausgelöst, sobald neue Artikel hinzugefügt oder erledigte Artikel wieder auf die Liste gesetzt werden.

| Feld | Typ | Inhalt |
|---|---|---|
| `entity_id` | `string` | Überwachte To-do-Liste |
| `item` | `string` | Neue Artikel, durch Komma getrennt |
| `items` | `list[string]` | Liste der einzelnen neuen Artikelnamen |
| `open` | `int` | Gesamtzahl offener Artikel |

```yaml
triggers:
  - trigger: event
    event_type: cartsmart_item_added
    event_data:
      entity_id: todo.einkaufsliste
actions:
  - action: persistent_notification.create
    data:
      title: "🛒 Einkaufsliste"
      message: "Neu auf der Liste: {{ trigger.event.data.item }} ({{ trigger.event.data.open }} offen)"
```

### Dienste (`cartsmart.checkout`, `cartsmart.clear_cart` & `cartsmart.export_android`)
- **`cartsmart.checkout`**: markiert alle Artikel im Wagen als erledigt und leert den Wagen-Status (optional `entity_id`, Standard: konfigurierte Liste).
- **`cartsmart.clear_cart`**: entfernt nur die „Im Wagen“-Markierungen ohne Artikel abzuhaken (optional `entity_id`).
- **`cartsmart.export_android`**: erstellt ein CartSmart-Android-JSON-Backup (v1) der aktuellen Liste, gibt es optional als Antwortdaten zurück und schreibt es bei gesetztem `output_path` direkt als Datei (optional `entity_id`, `include_history`, `include_metadata`, `output_path`).

#### Beispiel: Einkauf beim Verlassen des Supermarkts automatisch abschließen
```yaml
alias: "CartSmart: Einkauf beim Verlassen des Supermarkts abschließen"
triggers:
  - trigger: zone
    entity_id: person.max
    zone: zone.supermarkt
    event: leave
actions:
  - action: cartsmart.checkout
    data:
      entity_id: todo.einkaufsliste
```

---

## Fehlerbehebung

| Problem | Lösung |
|---|---|
| `Custom element doesn't exist: cartsmart-card` | Prüfen, ob die Integration **HA CartSmart** unter **Geräte & Dienste** eingerichtet ist, Home Assistant neu starten und Browser-Cache leeren |
| Alte Kartenversion nach einem Update | Browser neu laden; in der Companion App unter **Einstellungen → Companion App → Fehlerbehebung → Frontend-Cache zurücksetzen** |
| Keine Push-Benachrichtigung | Prüfen, ob in Integration und Blueprint dieselbe `todo.*`-Liste gewählt ist; beim Selbsttest ggf. **Absender nicht benachrichtigen** deaktivieren |
| Ein Handy erhält keine Blueprint-Push | Falls das Gerät nach der Einrichtung umbenannt wurde, den exakten Namen (`notify.mobile_app_...`) unter **Entwicklerwerkzeuge → Aktionen** prüfen |
| Artikel landet in falscher Kategorie | `✎` antippen, richtige Kategorie wählen und speichern — CartSmart merkt sich die Zuordnung |
| Karte meldet „Liste konnte nicht geladen werden“ | Visuellen Karten-Editor öffnen und eine vorhandene `todo.*`-Liste wählen (oder auf Standard der Integration lassen) |

---

## Technik & Entwicklung

| Datei | Aufgabe |
|---|---|
| `custom_components/cartsmart/const.py` | Gemeinsame Konstanten (Domäne, Events, Dienste, Speicher) |
| `custom_components/cartsmart/store.py` | Validierter, normalisierter Metadatenspeicher (`.storage/cartsmart`) |
| `custom_components/cartsmart/backup.py` | Export-Konverter für das CartSmart-Android-JSON-Format (v1) |
| `custom_components/cartsmart/__init__.py` | Setup, statische Karte, Export-HTTP-Endpunkt (`/api/cartsmart/export`), Listenüberwachung, WebSocket-API, Dienste |
| `custom_components/cartsmart/config_flow.py` | Einrichtungs- und Optionsdialog |
| `custom_components/cartsmart/services.yaml` | Dienst-Schemata für Home Assistant Aktionen |
| `custom_components/cartsmart/frontend/card.js` | Abhängigkeitsfreie Web Components (`cartsmart-card`, `cartsmart-card-editor`) & Wortliste |
| `blueprints/automation/cartsmart/benachrichtigung.yaml` | Push-Benachrichtigungs-Blueprint |

### Speicher & WebSocket-API
- Artikel (`summary`, `description`, `status`, Reihenfolge) liegen direkt in der Home-Assistant-`todo`-Entität.
- Zusatzdaten (`cart`, `learned`, `order`, `custom`, `edits`) liegen in `.storage/cartsmart`.
- **HTTP-Endpunkt**: `GET /api/cartsmart/export` (authentifiziert / signiert) liefert die aktuelle Liste als Download im CartSmart-Android-JSON-Format.
- **WebSocket-Befehle**:
  - `cartsmart/subscribe` — liefert den aktuellen Metadaten-Stand inkl. `default_entity` und `export_url`
  - `cartsmart/update` — unterstützt `cart`, `clear_cart`, `learned` (`null` zum Verlernen), `order`, `add_category`, `edit_category`, `reset_category`, `remove_category`, `restore_category`
  - `cartsmart/checkout` & `cartsmart/undo_checkout` — serverseitiger Einkaufsabschluss und Rückgängig-Funktion

### Wörter ergänzen & Tests ausführen
Neue Begriffe in `DEFAULT_CATEGORIES` in `custom_components/cartsmart/frontend/card.js` eintragen (`=` vor einem Wort = nur exakter Ganzwort-Treffer) und Tests ausführen:

```bash
node tests/guess.test.js
node tests/card.test.js
python3 -m unittest discover -s tests -p "test_*.py" -v
```

### Neue Version veröffentlichen
1. `version` in `custom_components/cartsmart/manifest.json` erhöhen
2. `CHANGELOG.md` ergänzen
3. Passendes GitHub-Release mit Versions-Tag anlegen

---

## Projekt unterstützen

HA CartSmart ist und bleibt komplett kostenlos und Open Source. Wenn dir die Integration im Alltag hilft und du dich freiwillig für einen Kaffee bedanken möchtest:

☕ [Über PayPal unterstützen](https://www.paypal.me/payfourit)

---

## Lizenz
MIT — siehe [LICENSE](LICENSE).
