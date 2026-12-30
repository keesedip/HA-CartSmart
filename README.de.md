<p align="center">
  <img src="custom_components/cartsmart/brand/icon.png" alt="HA CartSmart Icon" width="128">
</p>

<h1 align="center">HA CartSmart</h1>

<p align="center">
  <strong>Smarte Einkaufslisten für Home Assistant</strong><br>
  Mehrere Listen, automatische Kategorien, Ladenweg-Sortierung, Filterleiste, Einkaufswagen-Modus und visueller Karten-Editor – auf Basis normaler Home-Assistant-<code>todo</code>-Listen, sodass Assist, Sprachsteuerung und Automationen nahtlos weiterfunktionieren.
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
- **Mehrere Listen mit eigenen HA-To-do-Listen** — beliebig viele Listen (z. B. Supermarkt, Baumarkt, Drogerie) direkt in der Karte mit Icon anlegen, umbenennen, sortieren, per Tab-Leiste wechseln und entfernen; im Hintergrund legt CartSmart automatisch eigene Home-Assistant-`local_todo`-Listen an (vorhandene `todo.*`-Listen lassen sich ebenfalls verknüpfen)
- **Eigene Kategorien pro Liste** — jede Liste kann entweder die gemeinsamen Standard-Kategorien nutzen oder komplett eigene Kategorien, Ladenwege, Farben, Icons und gelernte Artikel-Zuordnungen erhalten (wahlweise leer ohne Supermarkt-Kategorien für z. B. Baumarkt/Urlaub oder als Kopie der Supermarkt-Vorlage)
- **Modernes Frosted-Glass-Design (Light & Dark Mode)** — schwebende Glaskarten, Fortschrittsbalken mit Verlauf, vertikale Kategorie-Farbbalken, passende Produkt-Emoji-Kacheln und nachgestellte Mengen-Pills — inkl. automatischem Cache-Busting bei Updates
- **Automatische lokale Kategorisierung** — 17 Standardkategorien mit Icons, Farben und umfangreicher deutscher Wortliste (100 % lokal, ohne Cloud oder KI)
- **Live-Kategorievorschau & Autovervollständigung** — erkannte Kategorie direkt beim Tippen sehen, bei Bedarf mit einem Tipp vorab ändern oder Vorschläge aus „Schon mal gekauft“ übernehmen
- **Mengen-Badges & Artikelnotizen** — voran- und nachgestellte Mengen (`2 l Milch`, `500g Hackfleisch`, `Sahne 2x`, `1/2 Brot`) werden sauber als Badge dargestellt; optionale Notizen werden im Standardfeld `description` der To-do-Liste gespeichert
- **Lernfähige Zuordnung** — manuelle Zuordnungen werden geräteübergreifend (und bei eigenen Listen-Kategorien getrennt pro Liste) gemerkt und lassen sich jederzeit wieder auf die automatische Erkennung zurücksetzen
- **Filterleiste & gemerkter Ansichts-Zustand** — per Filterleiste zwischen **Alle**, **Offen** und **Abgehakt** umschalten; sowohl der aktive Filter als auch ein-/ausgeklappte Kategorien und die zuletzt gewählte Liste bleiben beim Neuladen erhalten (`localStorage`)
- **Komplette Ladenweg- & Kategorieverwaltung** — Kategorien und Artikel per **Gedrückt halten & Ziehen** (Hold-to-Drag am `⋮⋮`-Griff, verhindert versehentliches Verschieben beim Scrollen) oder `▲`/`▼` sortieren, eigene Kategorien mit 18 Farben & Emoji-Auswahl anlegen, Standardkategorien bearbeiten, ausblenden, wiederherstellen oder zurücksetzen
- **Einkaufswagen & Abschluss mit Rückgängig** — Fortschrittsbalken, einklappbare Kategorien, daumenfreundliche Zeilen, „Leeren“-Taste und „Einkauf abschließen“ mit 6-Sekunden-**Rückgängig**-Toast
- **Visueller Karten-Editor & Sections-Layout** — alle Kartenoptionen direkt in der Home-Assistant-Oberfläche konfigurierbar (`cartsmart-card-editor`) inkl. nativer Grid-Unterstützung (`getGridOptions`)
- **Export für CartSmart Android** — jede Liste samt Notizen, Einkaufswagen-Status, Verlauf („Schon mal gekauft“), Ladenweg, Kategorien (inkl. eigener Listen-Kategorien) und gelernten Zuordnungen als importierbare JSON-Datei (v1) für [CartSmart Android](https://github.com/keesedip/CartSmart-Android) per Aktion `cartsmart.export_android` oder Endpunkt `/api/cartsmart/export` erstellen
- **Home-Assistant-Dienste, Events & Blueprint** — `cartsmart.checkout`, `cartsmart.clear_cart`, `cartsmart.export_android`, Ereignis `cartsmart_item_added` (für alle verwalteten Listen) und Push-Blueprint mit optionalem Ausschluss des Absenders

---

## Installation

### Voraussetzungen
- Eine aktuelle Home-Assistant-Version (empfohlen: 2024.10+)
- Eine bestehende To-do-Liste ist nicht nötig — HA CartSmart kann sie bei der Einrichtung (und später jederzeit in der Listenverwaltung) über **Local To-do** automatisch anlegen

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
3. Die Standardliste lässt sich später über **Konfigurieren** ändern; weitere Listen kannst du direkt in der Dashboard-Karte über die Listenverwaltung anlegen oder verknüpfen
4. Browser neu laden — die Karte wird automatisch von der Integration registriert (keine manuelle Dashboard-Ressource nötig)

### Aktualisieren
Neue Version über HACS laden und Home Assistant neu starten. Ab v2.1.1 wird `card.js` automatisch mit einem Content-Hash (`?v=<version>-<hash>`) ausgeliefert, sodass Browser und Companion App Updates direkt übernehmen (nur bei Bedarf Frontend-Cache zurücksetzen). Alle vorhandenen Daten in `.storage/cartsmart` (Wagen, gelernte Artikel, Ladenweg, eigene Kategorien, Bearbeitungen, Listen und Listen-Kategorien) bleiben erhalten bzw. werden von v1.x automatisch migriert.

---

## Dashboard-Karte & Optionen

Die Karte **HA CartSmart** einfach über **Dashboard bearbeiten → Karte hinzufügen → HA CartSmart** im visuellen Editor hinzufügen, oder per YAML:

```yaml
type: custom:cartsmart-card
entity: todo.einkaufsliste
```

Wird `entity` weggelassen, nutzt die Karte automatisch die in der HA-CartSmart-Integration konfigurierte Standardliste. Solange `show_lists` aktiv ist (Standard), kannst du in der Karte jederzeit zwischen allen verwalteten Listen wechseln; mit `show_lists: false` bleibt die Karte fest auf die konfigurierte `entity` fixiert.

<p align="center">
  <img src="docs/images/manager-editor.png" alt="Listenverwaltung, Ladenweg und visueller Karten-Editor" width="880">
</p>

| Option | Typ | Standard | Beschreibung |
|---|---|---|---|
| `entity` | `string` | Liste der Integration | Standard-To-do-Entität (`todo.*`) dieser Karte |
| `title` | `string` | Anzeigename der Liste | Optionaler eigener Kartentitel (bei nur einer Liste bzw. `show_lists: false`) |
| `show_header` | `boolean` | `true` | Kopfzeile, Artikel-/Wagen-Badges, Fortschrittsbalken und Aktions-Tasten anzeigen |
| `show_lists` | `boolean` | `true` | Listenauswahl-Leiste und Listenverwaltung (mehrere Listen anlegen, verwalten & wechseln) anzeigen |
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
| **Innerhalb einer Kategorie sortieren** | Am Griff `⋮⋮` kurz gedrückt halten (`350 ms`) und ziehen |
| **Nach Status filtern** | Über die Filterleiste zwischen **Alle**, **Offen** und **Abgehakt** wechseln — die Auswahl bleibt pro Liste beim Neuladen gespeichert |
| **Kategorie ein- / ausklappen** | Auf den Kategoriekopf tippen — der Zustand bleibt pro Liste beim Neuladen gespeichert |
| **Mehrere Listen anlegen & verwalten** | Listen-Symbol oben rechts antippen: neue Listen mit Icon, Namen & Kategorie-Modus (Standard, leer starten oder Vorlage kopieren) anlegen, vorhandene `todo.*`-Listen verknüpfen, umbenennen (inkl. HA-Sync), per `▲`/`▼` sortieren oder entfernen (optional inkl. Löschen der lokalen HA-Liste); ab 2 Listen erscheint zusätzlich eine Tab-Leiste zum schnellen Wechseln |
| **Ladenweg & Kategorien (pro Liste) verwalten** | Routen-Symbol oben rechts antippen: oben zwischen **Standard (geteilt)** und **Eigene Kategorien** (inkl. Option für Supermarkt-Standardkategorien) umschalten; Kategorien per Gedrückt-halten & Ziehen oder `▲`/`▼` ordnen, mit Farbe & Emoji anlegen/bearbeiten, löschen/wiederherstellen oder Standard wiederherstellen |
| **Erledigten Artikel erneut hinzufügen** | Unter **Schon mal gekauft** antippen (bei mehr als 10 Artikeln über **Alle** erweiterbar) |

### Duplikate & Mengenangaben
Artikel mit demselben Grundnamen (z. B. `Milch`, `2 l Milch`, `Milch 2x`, `2 Becher Sahne`) werden als derselbe Artikel erkannt:
- Ein bereits erledigter Artikel wird mit dem neuen Text bzw. der neuen Menge wieder aktiviert.
- Ein bereits offener Artikel wird bei neuer Mengenangabe direkt aktualisiert und kurz hervorgehoben.
- Gelernte Kategorien, Ladenweg, Listen und Einkaufswagen gelten gemeinsam für alle Benutzer und Geräte im Haushalt.

---

## Kategorien & automatische Erkennung

HA CartSmart bringt 17 Standardkategorien mit:

🥦 `Obst/Gemüse` · 🥖 `Brot/Backwaren` · 🥓 `Aufschnitt` · 🥩 `Fleischtheke` · 🥛 `Kühltheke` · 🍝 `Nudeln & Soßen` · 🥫 `Konserven/Vorräte` · ❄️ `TK-Waren` · 🍦 `Eis` · 🥤 `Getränke` · 🍫 `Süßigkeiten` · 🧴 `Drogerie` · 🧽 `Haushalt` · 🐾 `Tierbedarf` · 🧸 `Spielwaren` · ✏️ `Schreibwaren` · 📦 `Sonstiges`

### Erkennungsregeln
1. **Eigene Zuordnung** — manuell gesetzte Kategorien haben immer Vorrang (im Bearbeitungs-Modal jederzeit zurücksetzbar; bei Listen mit eigenen Kategorien gelten sie pro Liste).
2. **Tiefkühl-Erkennung** — `TK ` / `TK-` am Anfang oder `tiefkühl` im Namen ergibt **TK-Waren** (sofern die Standardkategorien für diese Liste aktiv sind).
3. **Deutsche Wortliste** — ganzes Wort schlägt Wortende/Zusammensetzung (z. B. `Orangensaft` → `Saft` → **Getränke**) schlägt Wortbestandteil; bei Gleichstand gewinnt der längere Treffer (bei aktiven Standardkategorien).
4. **Standard** — ohne Treffer landet der Artikel in **Sonstiges**.

---

## Sprachsteuerung (Assist)

Da jede CartSmart-Liste im Hintergrund eine reguläre Home-Assistant-`todo`-Liste ist, funktionieren Home Assistant Assist und Sprachassistenten ohne Zusatzkonfiguration mit allen deinen Listen (z. B. *„Füge 2 Liter Milch zur Einkaufsliste hinzu“* oder *„Füge Schrauben zur Baumarkt-Liste hinzu“*). Neue Artikel landen sofort in der passenden Kategorie und lösen `cartsmart_item_added` für die jeweilige Liste aus.

---

## Benachrichtigungen & Automationen

### Push-Benachrichtigungs-Blueprint

[![Blueprint importieren](https://my.home-assistant.io/badges/blueprint_import.svg)](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2Fkeesedip%2FHA-CartSmart%2Fblob%2Fmain%2Fblueprints%2Fautomation%2Fcartsmart%2Fbenachrichtigung.yaml)

HACS installiert Blueprints nicht mit. Über die Schaltfläche oben oder **Einstellungen → Automationen → Blueprints → Blueprint importieren** einbinden:

`https://github.com/keesedip/HA-CartSmart/blob/main/blueprints/automation/cartsmart/benachrichtigung.yaml`

**Eingaben im Blueprint:**
- **Einkaufsliste**: eine beliebige von HA CartSmart verwaltete To-do-Liste (Standardliste oder eine in der Listenverwaltung angelegte/verknüpfte Liste)
- **Handys**: Geräte mit Companion App (der Dienst `notify.mobile_app_<gerätename>` wird aus dem Gerätenamen abgeleitet – falls ein Handy nachträglich umbenannt wurde, den Dienstnamen unter **Entwicklerwerkzeuge → Aktionen** prüfen)
- **Absender nicht benachrichtigen** *(Standard: aktiv)*: überspringt Geräte, die der hinzufügenden `person` zugeordnet sind
- **Titel** & **Ziel beim Antippen**: Überschrift und Dashboard-Pfad (z. B. `/lovelace/einkauf`)

### Ereignis `cartsmart_item_added`
Wird automatisch für **alle** von CartSmart verwalteten Listen ausgelöst, sobald neue Artikel hinzugefügt oder erledigte Artikel wieder auf eine Liste gesetzt werden.

| Feld | Typ | Inhalt |
|---|---|---|
| `entity_id` | `string` | Betroffene To-do-Liste |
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
- **`cartsmart.checkout`**: markiert alle Artikel im Wagen als erledigt und leert den Wagen-Status (optional `entity_id`, Standard: konfigurierte Standardliste).
- **`cartsmart.clear_cart`**: entfernt nur die „Im Wagen“-Markierungen ohne Artikel abzuhaken (optional `entity_id`; ohne Angabe werden Markierungen aller Listen geleert).
- **`cartsmart.export_android`**: erstellt ein CartSmart-Android-JSON-Backup (v1) der gewählten Liste, gibt es optional als Antwortdaten zurück und schreibt es bei gesetztem `output_path` direkt als Datei (optional `entity_id`, `include_history`, `include_metadata`, `output_path`).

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
| `Custom element doesn't exist: cartsmart-card` | Prüfen, ob die Integration **HA CartSmart** unter **Geräte & Dienste** eingerichtet ist, Home Assistant neu starten und Browser neu laden |
| Alte Kartenversion nach einem Update | Home Assistant nach dem HACS-Update neu starten (ab v2.1.1 greift automatisches Cache-Busting); falls die Companion App dennoch eine alte Version zeigt, unter **Einstellungen → Companion App → Fehlerbehebung → Frontend-Cache zurücksetzen** leeren |
| Keine Push-Benachrichtigung | Prüfen, ob die im Blueprint gewählte `todo.*`-Liste in CartSmart (als Standardliste oder in der Listenverwaltung) eingetragen ist; beim Selbsttest ggf. **Absender nicht benachrichtigen** deaktivieren |
| Ein Handy erhält keine Blueprint-Push | Falls das Gerät nach der Einrichtung umbenannt wurde, den exakten Namen (`notify.mobile_app_...`) unter **Entwicklerwerkzeuge → Aktionen** prüfen |
| Artikel landet in falscher Kategorie | `✎` antippen, richtige Kategorie wählen und speichern — CartSmart merkt sich die Zuordnung |
| Karte meldet „Liste konnte nicht geladen werden“ | In der Listenverwaltung eine vorhandene Liste wählen oder im visuellen Karten-Editor eine gültige `todo.*`-Liste einstellen |

---

## Technik & Entwicklung

| Datei | Aufgabe |
|---|---|
| `custom_components/cartsmart/const.py` | Gemeinsame Konstanten (Domäne, Events, Dienste, Speicher) |
| `custom_components/cartsmart/store.py` | Validierter, normalisierter Metadatenspeicher (`.storage/cartsmart`) inkl. Multi-Listen- & Pro-Liste-Kategorieverwaltung |
| `custom_components/cartsmart/todo_lists.py` | Home-Assistant-Helfer zum Anlegen, Prüfen, Umbenennen und Löschen von `local_todo`-Listen |
| `custom_components/cartsmart/backup.py` | Export-Konverter für das CartSmart-Android-JSON-Format (v1) |
| `custom_components/cartsmart/__init__.py` | Setup, statische Karte mit Content-Hash-Cache-Busting, Export-HTTP-Endpunkt (`/api/cartsmart/export`), Multi-Listen-Überwachung, WebSocket-API, Dienste |
| `custom_components/cartsmart/config_flow.py` | Einrichtungs- und Optionsdialog |
| `custom_components/cartsmart/services.yaml` | Dienst-Schemata für Home Assistant Aktionen |
| `custom_components/cartsmart/frontend/card.js` | Abhängigkeitsfreie Web Components (`cartsmart-card`, `cartsmart-card-editor`), Frosted-Glass-UI, Multi-Listen-UI & Wortliste |
| `blueprints/automation/cartsmart/benachrichtigung.yaml` | Push-Benachrichtigungs-Blueprint |

### Speicher, `localStorage` & WebSocket-API
- **Artikel** (`summary`, `description`, `status`, Reihenfolge) liegen direkt in der jeweiligen Home-Assistant-`todo`-Entität.
- **Gemeinsame Metadaten** (`cart`, `learned`, `order`, `custom`, `edits`, `lists`, `list_categories`) liegen in `.storage/cartsmart`.
- **Gerätelokale Ansichtszustände** (`localStorage`):
  - `cartsmart:active_list:<basis>` — zuletzt ausgewählte Liste pro Karte
  - `cartsmart:collapsed:<entity_id>` — eingeklappte Kategorien je Liste
  - `cartsmart:filter:<entity_id>` — aktiver Statusfilter (`all` / `open` / `cart`) je Liste
- **HTTP-Endpunkt**: `GET /api/cartsmart/export` (authentifiziert / signiert) liefert die gewählte Liste (`?entity_id=...`) als Download im CartSmart-Android-JSON-Format (v1).
- **WebSocket-Befehle**:
  - `cartsmart/subscribe` — liefert den aktuellen Metadaten-Stand inkl. `lists`, `list_categories`, `default_entity` und `export_url`
  - `cartsmart/update` — unterstützt `entity_id` (optional für listenbezogene Kategorie-Updates), `list_categories_mode` (`global` / `custom` inkl. `use_builtins` & `copy_from_global`), `cart`, `clear_cart`, `learned` (`null` zum Verlernen), `order`, `lists_order`, `add_category`, `edit_category`, `reset_category`, `remove_category`, `restore_category`
  - `cartsmart/create_list` — legt im Hintergrund eine neue HA-`local_todo`-Liste an und registriert sie in CartSmart (optional `category_mode`: `global`, `custom_blank`, `custom_copy`)
  - `cartsmart/add_list` — verknüpft eine bestehende HA-`todo.*`-Liste mit CartSmart
  - `cartsmart/update_list` — ändert Name (inkl. HA-Synchronisation) und Icon einer Liste
  - `cartsmart/delete_list` — entfernt eine Liste (samt eventueller eigener Kategorien) aus CartSmart und löscht bei `delete_ha_list: true` optional die zugrunde liegende `local_todo`-Liste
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
