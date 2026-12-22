# UI5 Datepicker

## 1. Beschreibung

Das Widget verwendet `sap.m.DatePicker` für Einzelwerte und `sap.m.DateRangeSelection` für Zeiträume. Die Datumslogik entspricht der Auswahlpräzision der Filterbar.

**Builder:** Einzelwert oder Zeitraum, Anzeige- und Wertformat, frühestes und spätestes auswählbares Datum, optionaler Standardwert, Aktivierung des Feldes. Grenzen sind einschließlich und beziehen sich bei Monats-/Jahresauswahl auf den ganzen Grenzmonat bzw. das gesamte Grenzjahr.

| Präzision | Anzeigeformat | Standard-Wertformat | Alternative Wertformate |
|---|---|---|---|
| Datum | `dd.MM.yyyy` | `yyyy-MM-dd` | `dd.MM.yyyy` |
| Monat/Jahr | `MMM, yyyy` | `yyyy-MM` | `MM.yyyy`, `MMM, yyyy` |
| Jahr | `yyyy` | `yyyy` | – |

Ein Wechsel des Anzeigeformats (Präzision) löscht Standardwert und Auswahl und setzt das passende Standard-Wertformat. Ein Wechsel nur des Wertformats erhält die Auswahl. Beim Wechsel von Einzelwert zu Zeitraum wird ein vorhandenes Datum als Start und Ende verwendet; beim Wechsel zurück bleibt das Startdatum erhalten. Neu gesetzte Grenzen löschen nicht mehr gültige Standardwerte/Datumswerte. Ein vertauschter Zeitraum oder ungültiger Wert wird abgelehnt. Leere Grenzen sind unbeschränkt. Ein Standardwert wird in derselben kanonischen Präzision wie in der Filterbar gespeichert (Zeitraum: Start/Ende); seine Änderung setzt die aktuelle Auswahl entsprechend.

Endpunktmethoden verwenden ISO-Tage `yyyy-MM-dd`; bei Monats-/Jahrespräzision den ersten Tag des Monats/Jahres. `getValue()` liefert bei einem Zeitraum zwei Werte mit `/` als Trennzeichen. Der sichtbare Zeitraum nutzt den nativen UI5-Kalender und den Trenner „–“. Das Wertformat wird bei Zeitraum-Auswahl separat über SAPUI5 DateFormat ausgegeben. Textuelle Monate sind localeabhängig. Bei unvollständigem Zeitraum bleibt `getValue()` leer, einzelne gültige Endpunkte können abgefragt werden. Ungültige Benutzereingaben behalten den letzten gültigen Wert bei und zeigen einen Fehler im Feld. Der Validierungsfehler hat Vorrang vor einem per Skript gesetzten ValueState.

**Styling:** Text- und Hintergrundfarbe des geschlossenen Datumsfelds, Widget-Rahmen, Innen- und Außenabstände. Kalender-Popup und Theme bleiben unverändert.

Der Styling-Reset setzt ausschließlich Styling-Eigenschaften zurück. Farben können einzeln auf den Theme-Standard zurückgesetzt werden. Rahmenbreite, Eckenradius und Farbe werden nur bei aktivem Rahmenstil angezeigt. Das Widget passt seine Breite und Höhe an den SAC-Container an; das Control füllt die nach Rahmen und Abständen verbleibende Fläche. Innen- und Außenabstand standardmäßig 0 px je Seite. Initiale SAC-Containergröße: 192 × 32 px (Breite × Höhe).

## 2. Methoden

| Methode | Rückgabe | Beschreibung |
|---|---|---|
| `getValue()` | `string` | Liefert den Einzelwert oder vollständigen Zeitraum im konfigurierten Wertformat; leer ohne vollständigen Wert. |
| `setValue(value: string)` | `void` | Setzt Einzelwert oder vollständigen Zeitraum (Start/Ende); leer löscht die Auswahl. |
| `getDateValue()` | `string` | Liefert: Einzelwert oder Startdatum als ISO-Datum yyyy-MM-dd; leer ohne Wert. |
| `setDateValue(dateValue: string)` | `void` | Setzt: Einzelwert oder Startdatum als ISO-Datum yyyy-MM-dd; leer ohne Wert. |
| `getSecondDateValue()` | `string` | Liefert: Enddatum als ISO-Datum yyyy-MM-dd; leer ohne Wert. |
| `setSecondDateValue(secondDateValue: string)` | `void` | Setzt: Enddatum als ISO-Datum yyyy-MM-dd; leer ohne Wert. |
| `getDisplayFormat()` | `string` | Liefert: Auswahlpräzision und Anzeigeformat: dd.MM.yyyy, MMM, yyyy oder yyyy. |
| `setDisplayFormat(displayFormat: string)` | `void` | Setzt: Auswahlpräzision und Anzeigeformat: dd.MM.yyyy, MMM, yyyy oder yyyy. |
| `getValueFormat()` | `string` | Liefert: Technisches Wertformat pro Endpunkt. |
| `setValueFormat(valueFormat: string)` | `void` | Setzt: Technisches Wertformat pro Endpunkt. |
| `getMinDate()` | `string` | Liefert: Frühestes auswählbares ISO-Datum yyyy-MM-dd; leer ohne Grenze. |
| `setMinDate(minDate: string)` | `void` | Setzt: Frühestes auswählbares ISO-Datum yyyy-MM-dd; leer ohne Grenze. |
| `getMaxDate()` | `string` | Liefert: Spätestes auswählbares ISO-Datum yyyy-MM-dd; leer ohne Grenze. |
| `setMaxDate(maxDate: string)` | `void` | Setzt: Spätestes auswählbares ISO-Datum yyyy-MM-dd; leer ohne Grenze. |
| `getEnabled()` | `boolean` | Liefert: Aktiviert das Datumsfeld. |
| `setEnabled(enabled: boolean)` | `void` | Setzt: Aktiviert das Datumsfeld. |
| `getValueState()` | `string` | Liefert: Manueller ValueState: None, Error, Warning, Success, Information. |
| `setValueState(valueState: string)` | `void` | Setzt: Manueller ValueState: None, Error, Warning, Success, Information. |
| `getValueStateText()` | `string` | Liefert: Text des manuellen ValueState. |
| `setValueStateText(valueStateText: string)` | `void` | Setzt: Text des manuellen ValueState. |
| `isRangeEnabled()` | `boolean` | Gibt an, ob die Zeitraum-Auswahl aktiv ist. |
| `clear()` | `void` | Entfernt die Datumsauswahl. |
| `clearState()` | `void` | Setzt den manuellen ValueState und Meldungstext zurück. |

### Beispiel

```javascript
UI5Datepicker_1.setMinDate("2026-01-01");
UI5Datepicker_1.setMaxDate("2026-12-31");
UI5Datepicker_1.setDateValue("2026-01-01");
// Bei konfigurierter Zeitraum-Auswahl:
UI5Datepicker_1.setSecondDateValue("2026-12-31");
var zeitraum = UI5Datepicker_1.getValue();
```

## 3. Events

| Event | Beschreibung |
|---|---|
| `onChange` | Wird bei einer geänderten gültigen Datumsauswahl durch den Anwender ausgelöst. |

Programmatische Setter lösen das Anwender-Event nicht aus. Die Werte werden vor dem Anwender-Event aktualisiert und können in SAC mit den Gettern abgefragt werden.

## 4. Versionshistorie

| Release-Version | Datum | Entwicklungsstand | Änderungen |
|---|---|---|---|
| – | 22.12.2026 | 0.1.0 | Erster Entwicklungsstand nach den aktuellen Projektstandards. Noch kein produktiver Release. |
| – | 22.12.2026 | 0.2.0 | Containergröße für Einzelwert und Zeitraum. |
| – | 22.12.2026 | 0.3.0 | Neue initiale Größe 192 × 32 px; Innenabstand 0 px. |
| – | 22.12.2026 | 0.4.0 | Einheitliches Instanzpräfix UI5Datepicker. |
| 1.0.0 | 22.12.2026 | 0.4.0 | Erster produktiver Release für SAC-internes Hosting. |
