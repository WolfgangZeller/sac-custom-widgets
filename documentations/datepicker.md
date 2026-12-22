# UI5 Datepicker

## Beschreibung

Datepicker für SAP Analytics Cloud (SAC) auf Basis von `sap.m.DatePicker` bzw. `sap.m.DateRangeSelection`. Benutzer können ein Datum oder einen Datumsbereich über den Kalender oder per Tastatureingabe auswählen. Die Breite des Controls entspricht 100 % des SAC-Containers; die Höhe und das Standarddesign ergeben sich aus dem SAPUI5-Theme. Die bisherige Datei `light.css` entfällt.

### Builder

- **Datumsformat:** `dd.MM.yyyy` (Standard), `yyyy-MM-dd`, `MM/dd/yyyy`, `MMM, yyyy` oder `yyyy`. Ein bereits gespeichertes abweichendes Format wird ebenfalls angezeigt.
- **Zeitraum-Auswahl:** Umschaltung zwischen Einzel- und Bereichsauswahl. Der gespeicherte Startwert bleibt beim Wechsel erhalten.
- **Minimaldatum / Maximaldatum:** Optionale untere und obere Datumsgrenzen. Ein Minimaldatum nach dem Maximaldatum wird abgelehnt. Vorhandene Datumswerte außerhalb gültiger Grenzen werden auf die entsprechende Grenze gesetzt. Bei aktivierter Bereichsauswahl wird ein Enddatum vor dem Startdatum auf das Startdatum gesetzt.

### Styling

Text- und Hintergrundfarbe des Datumsfelds können unabhängig voneinander über Checkbox, Farbauswahl und HEX-Code (`#RRGGBB`) konfiguriert werden. Ohne aktivierte Farboption gelten die Theme-Farben. Das Kalender-Popup bleibt unverändert. Das Styling-Panel enthält lediglich lokal begrenztes Layout-CSS; der Datepicker selbst verwendet kein eigenes Stylesheet. Die optionalen Farben werden als Inline-Styles auf das Control angewendet.

### Installation

- In SAC: `ui5-datepicker.json` hochladen.
- Auf dem Webserver bzw. als Widget-Ressourcen: `ui5-datepicker.js`, `builder-panel.js`, `styling-panel.js` unverändert bereitstellen. Die relativen URLs der JSON beibehalten.
- Aufgrund der geänderten Widget-ID (`wzeller.datepicker` → `wzeller.ui5.datepicker`) müssen alte Instanzen gegebenenfalls ersetzt werden.
- Die SRI-Werte beziehen sich auf die exakten JavaScript-Dateibytes im ZIP. Dateien nicht nachträglich bearbeiten oder per Copy-and-paste übertragen.

## Methoden

| Methode | Rückgabe | Beschreibung |
|---|---|---|
| `clear()` | – | Entfernt Start- und Enddatum. |
| `getDateValue()` | `Date` | Liefert das ausgewählte Datum bzw. Startdatum, andernfalls `undefined`. |
| `setDateValue(dv: Date)` | – | Setzt das ausgewählte Datum bzw. Startdatum unter Berücksichtigung der Datumsgrenzen. |
| `getSecondDateValue()` | `Date` | Liefert das Enddatum bei aktivierter Bereichsauswahl, andernfalls `undefined`. |
| `setSecondDateValue(dv: Date)` | – | Setzt das Enddatum; ohne aktivierte Bereichsauswahl ohne Wirkung. |
| `isRangeEnabled()` | `boolean` | Gibt an, ob die Bereichsauswahl aktiviert ist. |
| `getMinimumDateValue()` | `Date` | Liefert das Minimaldatum oder `undefined`. |
| `setMinimumDateValue(dv: Date)` | – | Setzt die untere Datumsgrenze. |
| `clearMinimumDateValue()` | – | Entfernt die untere Datumsgrenze. |
| `getMaximumDateValue()` | `Date` | Liefert das Maximaldatum oder `undefined`. |
| `setMaximumDateValue(dv: Date)` | – | Setzt die obere Datumsgrenze. |
| `clearMaximumDateValue()` | – | Entfernt die obere Datumsgrenze. |
| `setState(state: string, stateText: string)` | – | Setzt den ValueState (`None`, `Success`, `Warning`, `Error`, `Information`) und einen Meldungstext. Für keinen Meldungstext einen leeren String verwenden. |
| `getState()` | `string` | Liefert den gesetzten ValueState. |
| `clearState()` | – | Setzt ValueState auf `None` und leert den Meldungstext. |

## Events

| Event | Beschreibung |
|---|---|
| `onChange` | Wird bei einer gültigen, vom UI5-Change-Handler gemeldeten Benutzeränderung ausgelöst. Die Datumsauswahl wird zuvor synchronisiert und kann über `getDateValue()` und `getSecondDateValue()` abgefragt werden. Programmatische Änderungen lösen das Event nicht explizit aus. |

## Versionshistorie

| Version | Änderungen |
|---|---|
| 26.12.0 | Widget-ID und Dateinamen vereinheitlicht, Builder und Styling getrennt, UI5-Lifecycle überarbeitet, Datumsgrenzen korrigiert, Datumswerte beim Moduswechsel erhalten, eigenes Datepicker-Stylesheet entfernt, individuelle Farben ergänzt, Panel-Abstände und kompakte Farbauswahl umgesetzt, SRI-Integritätswerte gesetzt. |
| 26.11.1 | Vorheriger bereitgestellter Stand mit kombiniertem Panel und `light.css`. |