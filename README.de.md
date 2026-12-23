<p align="center"><img src="custom_components/cartsmart/brand/icon.png" alt="HA CartSmart Icon" width="128"></p>

# HA CartSmart

**Smart Shopping Lists for Home Assistant**

Eine bessere Einkaufsliste für Home Assistant. Basis bleibt eine normale To-do-Liste, Sprachsteuerung und Automationen funktionieren also weiter.

*[English version](README.md)*

## Funktionen
- Automatische Kategorien mit Icons und Farben (lokal, ohne Cloud oder KI)
- Manuelle Zuordnung, die sich die Liste merkt
- Kategorien anlegen, umbenennen, löschen, mit wählbarem Icon
- Anzahl der offenen Artikel
- Kategorien in der Reihenfolge deines Ladenwegs
- Artikel innerhalb einer Kategorie per Drag & Drop sortieren
- "Im Wagen" markieren und Einkauf abschließen
- "Schon mal gekauft" zum schnellen Wiederhinzufügen
- Ereignis und Vorlage für Push-Nachrichten bei neuen Artikeln

## Inhalt
- [Installation](#installation)
- [Bedienung](#bedienung)
- [Benachrichtigungen](#benachrichtigungen)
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
2. **Neue Liste anlegen** (über Local To-do, Vorschlag `Einkaufsliste`) oder **Vorhandene Liste verwenden**. Gibt es die Liste schon, wird nichts doppelt angelegt. Später über **Konfigurieren** änderbar
3. Browser neu laden, dann die Karte hinzufügen:

```yaml
type: custom:cartsmart-card
entity: todo.einkaufsliste
```

Die Karte wird von der Integration geladen. Eine Dashboard-Ressource ist nicht nötig.

### Aktualisieren
Neue Version laden, Home Assistant neu starten, Browser neu laden. In der Companion-App bei Bedarf den Frontend-Cache zurücksetzen.

### Probleme
| Problem | Lösung |
|---|---|
| "Custom element doesn't exist" | Integration hinzugefügt? Browser-Cache leeren |
| Keine Benachrichtigung | Nach dem Update neu gestartet? Richtige Liste in der Integration gewählt? |
| Falsche Kategorie | Über ✎ zuordnen, wird gemerkt |

## Bedienung

| Aktion | So geht's |
|---|---|
| Artikel hinzufügen | Eingeben (z. B. `2 l Milch`), Enter oder ＋ |
| In den Wagen legen | ○ antippen |
| Einkauf abschließen | Taste unter der Liste, erledigt alle Artikel im Wagen |
| Bearbeiten, Kategorie ändern, löschen | ✎ antippen, Feld erscheint oben |
| Innerhalb einer Kategorie sortieren | Am Griff ☰ ziehen |
| Ladenweg ändern | ⇅ antippen, Kategorien mit ▲ verschieben |
| Eigene Kategorie anlegen | ⇅ antippen, Icon auswählen (oder Emoji eingeben), Name eingeben, ✓. Artikel dann über ✎ zuordnen |
| Kategorie umbenennen / Icon ändern | ⇅ antippen, ✎ neben der Kategorie |
| Kategorie löschen / wiederherstellen | ⇅ antippen, 🗑 bzw. ↺ (alle außer „Sonstiges“ lassen sich löschen) |
| Wieder auf die Liste setzen | Unter "Schon mal gekauft" antippen |

### Kategorieerkennung
1. Deine eigene Zuordnung hat immer Vorrang.
2. "TK" am Anfang oder "tiefkühl" im Namen ergibt TK-Waren.
3. Sonst zählt die Wortliste: ganzes Wort vor Wortende vor Wortbestandteil.
4. Ohne Treffer: Sonstiges.

Gleiche Artikel mit anderer Menge gelten als derselbe Artikel. Die neue Angabe ersetzt die alte.

Zuordnungen, Ladenweg und "im Wagen" gelten für alle Benutzer und Geräte.

## Benachrichtigungen

### Vorlage (Blueprint)
[![Blueprint importieren](https://my.home-assistant.io/badges/blueprint_import.svg)](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2Fkeesedip%2FHA-CartSmart%2Fblob%2Fmain%2Fblueprints%2Fautomation%2Fcartsmart%2Fbenachrichtigung.yaml)

HACS installiert Blueprints nicht mit. Deshalb über die Schaltfläche oben oder **Einstellungen → Automationen → Blueprints → Blueprint importieren** mit dieser Adresse:

`https://github.com/keesedip/HA-CartSmart/blob/main/blueprints/automation/cartsmart/benachrichtigung.yaml`

Danach eine Automation aus dem Blueprint erstellen, Liste und Handys wählen.

Die Vorlage bildet den Dienstnamen aus dem Gerätenamen (`notify.mobile_app_<gerätename>`). Wurde ein Handy nach der Einrichtung umbenannt, kann der Name abweichen. Prüfe ihn dann unter **Entwicklerwerkzeuge → Aktionen**.

### Eigene Automationen
Ereignis `cartsmart_item_added`:

| Feld | Inhalt |
|---|---|
| `entity_id` | überwachte Liste |
| `item` | neue Artikel, durch Komma getrennt |
| `open` | Anzahl offener Artikel |

Es wird auch ausgelöst, wenn ein erledigter Artikel wieder auf die Liste kommt.

```yaml
triggers:
  - trigger: event
    event_type: cartsmart_item_added
actions:
  - action: persistent_notification.create
    data:
      message: "Neu: {{ trigger.event.data.item }}"
```

## Technik und Entwicklung

| Datei | Aufgabe |
|---|---|
| `__init__.py` | Speicher, WebSocket-Befehle, Ereignis, Laden der Karte |
| `config_flow.py` | Einrichtung und Optionen |
| `frontend/card.js` | Karte und Kategorieerkennung |

### Daten
Artikel liegen in der To-do-Liste. Zusatzdaten (im Wagen, gelernte Kategorien, Ladenweg) liegen in `.storage/cartsmart`.

### WebSocket
- `cartsmart/subscribe`
- `cartsmart/update` mit `cart`, `learned`, `order`, `add_category`, `edit_category`, `remove_category`, `restore_category`

### Wörter ergänzen
In `card.js` unter `CATS` eintragen. `=` vor einem Wort bedeutet: nur als ganzes Wort. Test: `node tests/guess.test.js`

### Bekannte Grenzen
- Nur deutsche Oberfläche und Wortliste
- Eine überwachte Liste für das Ereignis; die Zusatzdaten sind für alle Karten gemeinsam
- Mengen werden nicht addiert

### Neue Version
Version in `manifest.json` erhöhen, `CHANGELOG.md` ergänzen, GitHub-Release anlegen.

## Lizenz
MIT, siehe [LICENSE](LICENSE)
