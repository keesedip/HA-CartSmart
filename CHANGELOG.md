# Änderungen

## 2.2.0
- **Eigene Kategorien pro Liste**: Jede Einkaufsliste kann wahlweise die gemeinsamen Standard-Kategorien nutzen oder komplett eigene Kategorien (inkl. eigener Reihenfolge, Farben, Icons und gelernter Artikel-Zuordnungen) definieren
  - Beim Anlegen einer neuen Liste oder jederzeit unter **Ladenweg & Kategorien** lässt sich zwischen **Standard (geteilt)**, **Eigene Kategorien (leer starten — ideal für Baumarkt, Drogerie, Urlaub)** und **Vorlage kopieren** wählen
  - Option **„17 Supermarkt-Standardkategorien einbeziehen“** pro Liste umschaltbar; beim Löschen einer Liste oder Zurückwechseln auf Standard werden die listenbezogenen Kategorien sauber aufgeräumt
  - Auch der CartSmart-Android-Export (`cartsmart.export_android` / `/api/cartsmart/export`) berücksichtigt automatisch die jeweiligen Kategorien der exportierten Liste

## 2.1.1
- **Mehrere Listen anlegen & verwalten**: Über die Listenverwaltung in der Karte lassen sich beliebig viele Einkaufslisten (mit Icon, Name und Sortierung) anlegen, umbenennen, sortieren, wechseln und entfernen — für jede neue Liste wird im Hintergrund automatisch eine eigene Home-Assistant-`local_todo`-Liste angelegt (optional lassen sich auch bereits vorhandene `todo.*`-Listen verknüpfen und beim Entfernen lokale HA-Listen mitlöschen)
- **Filter „Alle / Offen / Abgehakt“**: Über die Filterleiste lassen sich wahlweise alle Artikel, nur noch offene oder nur bereits abgehakte Artikel anzeigen — die Auswahl bleibt pro Liste beim Neuladen gespeichert (`localStorage`)
- **Gedrückt halten zum Sortieren**: Artikel und Kategorien müssen am Verschiebe-Griff (`⋮⋮`) erst kurz gedrückt gehalten werden (`350 ms`), bevor der Drag-Modus startet — verhindert versehentliches Verschieben beim Scrollen auf dem Smartphone
- **Gemerkter Ein-/Ausklapp-Zustand**: Eingeklappte Kategorien werden je Liste im Browser/App-Speicher (`localStorage`) gespeichert und bleiben beim Neuladen der Seite erhalten
- **Export-/Backup-Button aus der Kopfzeile entfernt**: Der Download-Button in der Karte wurde für eine aufgeräumtere Oberfläche entfernt (der Dienst `cartsmart.export_android` und `/api/cartsmart/export` bleiben weiterhin verfügbar)
- **Automatisches Cache-Busting**: `card.js` wird beim Laden automatisch mit einem kurzen Content-Hash versehen (`?v=<version>-<hash>`), sodass Browser und Companion App Design-Updates sofort ohne manuelles Cache-Leeren übernehmen

## 2.1.0
- **Export für CartSmart Android**: Export-Button & Modal in der Karte, authentifizierter Download-Endpunkt (`/api/cartsmart/export`) sowie Dienst `cartsmart.export_android` für kompatible `CartSmartBackup`-v1-JSON-Dateien
- **Neues Frosted-Glass-Design**: Schwebende Glas-Karten im Hell- und Dunkelmodus, Fortschrittsbalken mit Verlauf, vertikale Kategorie-Farbbalken, Produkt-Emoji-Kacheln und nachgestellte Mengen-Pills

## 2.0.0
### Oberfläche & Bedienung
- Komplett überarbeitete Lovelace-Karte mit Fortschrittsbalken, einklappbaren Kategorien, Mengen-Badges (z. B. `2 l`, `500g`), Notizen (`description`) und Touch-optimierten Zeilen
- Visueller Karten-Editor (`cartsmart-card-editor`) für Liste, Titel, Kopfzeile, Verlauf, Zeilen-Antippen und Kompaktansicht sowie Unterstützung für Home Assistant Sections (`getGridOptions`)
- Live-Kategorievorschau beim Tippen (inkl. Vorab-Auswahl) und Autovervollständigung aus „Schon mal gekauft“
- Einkauf abschließen mit 6-Sekunden-„Rückgängig“-Toast und „Wagen leeren“-Schaltfläche
- Artikel-Bearbeitung als sauberes Modal (inkl. Notiz und „Automatische Kategorie wiederherstellen“) — keine Browser-`alert()`/`confirm()`-Dialoge mehr
- Ladenweg-Verwaltung mit Drag & Drop sowie ▲/▼-Schaltflächen, Farbauswahl für eigene & Standardkategorien und Zurücksetzen bearbeiteter Standardkategorien
- Deutlich erweiterte und bereinigte deutsche Wortliste (u. a. Fisch, Kräuter, Backzutaten, Drogerie & Haushalt) sowie verbesserte Mengenerkennung (auch nachgestellte Mengen wie `Sahne 2x`)

### Integration & Automationen
- Sauber gekapselter `CartSmartStore` (`store.py`, `const.py`) mit Daten-Normalisierung, Farbspeicherung, Verlern-Funktion und 100 % Abwärtskompatibilität zu `.storage/cartsmart`
- Neue WebSocket-Befehle `cartsmart/checkout` und `cartsmart/undo_checkout` sowie `default_entity` in `cartsmart/subscribe`
- Neue Home-Assistant-Dienste `cartsmart.checkout` und `cartsmart.clear_cart` (z. B. für Geofencing-Automationen)
- Stabilere Listenüberwachung ohne `async_block_till_done()` im Config Flow, mit Fehlerbehandlung und `items`-Liste im Ereignis `cartsmart_item_added`
- Blueprint-Update: Absender optional von Push-Benachrichtigungen ausschließen + korrekter Singular/Plural
- Erweiterte Frontend- & Python-Backend-Tests in CI

## 1.2.1
- Fehler behoben: Die Karte war seit 1.2.0 unsichtbar

## 1.2.0
- Alle Kategorien umbenennen, mit anderem Icon versehen oder löschen (gelöschte Standardkategorien lassen sich wiederherstellen)
- Icon-Auswahl für Kategorien
- Anzahl der offenen Artikel in der Karte

## 1.1.0
- Eigene Kategorien mit Icon anlegen und löschen
- Icon für die Integration

## 1.0.1
- Version wird nur noch in der `manifest.json` gepflegt
- Automatische Prüfung und `.gitignore` ergänzt

## 1.0.0
- Erste öffentliche Version
- Kategorieerkennung bevorzugt ganze Wörter und Wortenden, deutlich größere Wortliste
- Liste bei der Einrichtung automatisch anlegen oder wählen
- Drag & Drop innerhalb der Kategorien
- Blueprint für Push-Nachrichten
