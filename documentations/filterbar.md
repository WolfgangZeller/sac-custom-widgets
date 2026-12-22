# UI5 Filterbar

## 1. Beschreibung

Die UI5 Filterbar ist ein konfigurierbares Custom Widget für SAP Analytics Cloud (SAC). Mehrere SAPUI5-Filterelemente werden in einer gemeinsamen, flexiblen Leiste angeordnet. Im Builder-Panel werden die Elemente definiert und sortiert; im Styling-Panel werden Layout und Darstellung eingestellt.

Die Filterbar speichert die Filterwerte und stellt sie über Script-Methoden und Events zur Verfügung. Sie bindet keine Datenquelle automatisch an. Welche Tabelle, welches Diagramm oder welche Modell-Dimension anhand eines Filterwerts gefiltert wird, bestimmt das SAC-Skript.

### 1.1 Filterelemente

| Feldtyp im Builder | Technischer Typ (Scripting) | Control | Wert |
|---|---|---|---|
| Input | `Input` | `sap.m.Input` | Freier Text |
| Select | `Select` | `sap.m.Select` | Ein Optionsschlüssel |
| MultiComboBox | `MultiComboBox` | `sap.m.MultiComboBox` | Optionsschlüssel als String-Array |
| DatePicker | `DatePicker` | `sap.m.DatePicker` oder `sap.m.DateRangeSelection` | Einzelwert oder Zeitraum |
| Schalter | `Switch` | `sap.m.Switch` | Ein- oder ausgeschaltet |

Auch die Zeitraum-Auswahl hat als technischen Feldtyp `DatePicker`. Für Schalter bleibt die technische Typkennung `Switch` aus Kompatibilitätsgründen bestehen.

### 1.2 Builder-Panel

Filterelemente hinzufügen, auswählen, löschen und per Drag-and-drop oder Pfeiltasten sortieren.

- **Feld-ID:** Eindeutige technische ID, z. B. `year`. Sie muss mit einem Buchstaben beginnen; danach sind Buchstaben, Ziffern, Unterstriche und Bindestriche zulässig. Verwende in Skripten die Feld-ID, nicht die angezeigte Beschriftung.
- **Beschriftung:** Angezeigter Text des Filterelements.
- **Feldtyp:** Passendes natives UI5-Control.
- **Breite:** 80–800 px. Beim Schalter reserviert die Feldbreite Platz im Layout; die Breite des Schalters selbst wird durch das SAP-Theme bestimmt.
- **Optionen (Select/MultiComboBox):** Eine Option pro Zeile, im Format `Schlüssel=Text`. Schlüssel müssen eindeutig, nicht leer und ohne Komma sein.
- **Standardwert:** Ausgangswert des Filterelements. Bei Select und MultiComboBox werden Schlüssel eingegeben; bei einem Schalter wird der Zustand in einem Dropdown ausgewählt.

#### DatePicker

| Einstellung | Bedeutung |
|---|---|
| Datumsauswahl | Einzelwert oder Zeitraum |
| Datumsformat (Anzeige) | Datum, Kalendermonat/Jahr oder Jahr |
| Frühestes auswählbares Datum | Optionale Untergrenze (`minDate`) |
| Spätestes auswählbares Datum | Optionale Obergrenze (`maxDate`) |

Die Grenzen sind einschließlich der gewählten Tage gültig. Leere Grenzen sind unbeschränkt. Bei einem Monats- oder Jahresfilter umfasst eine Grenze den gesamten betreffenden Monat bzw. das gesamte Jahr. Ein frühestes Datum nach dem spätesten Datum wird nicht akzeptiert. Ein außerhalb neu gesetzter Grenzen liegender Standardwert wird entfernt.

Datumsgrenzen werden als konkrete Tage im Builder gewählt. Bei der Auswahl eines Datums verwendet das Widget die nativen SAPUI5-Grenzen, ohne eigene Kalender-Oberfläche. Fiskalperioden, Quartale und wiederkehrende Wochentagsregeln sind nicht enthalten.

#### Schalter

| Schalterbeschriftung | Anzeige | Technische Einstellung |
|---|---|---|
| SAP-Standard | Lokalisierte Texte (z. B. An/Aus) bzw. Theme-Darstellung | `type: "Default"`, leere individuelle Texte |
| Benutzerdefiniert | Individuelle Texte für beide Zustände | `customTextOn`, `customTextOff` |
| Ohne Text | Nur Schalter, ohne sichtbaren Zustandstext | Je ein Leerzeichen als individueller Text |
| Symbole | Die nativen Annehmen-/Ablehnen-Symbole | `type: "AcceptReject"` |

Die Texteingaben sind nur bei „Benutzerdefiniert“ sichtbar. Beim Umschalten zwischen den Varianten bleiben die zuvor eingegebenen individuellen Texte gespeichert. Im Standardwert-Dropdown stehen abhängig von der Variante die benutzerdefinierten Texte oder „Ein“ und „Aus“. Längere Texte können aufgrund der durch das Theme vorgegebenen Schaltergröße abgeschnitten werden.

Die Werte bleiben unabhängig von der Darstellung `true` und `false`. Bestehende gespeicherte individuelle Texte aus früheren Versionen werden ohne zusätzliche Konfiguration als benutzerdefinierte Beschriftung übernommen.

### 1.3 Styling-Panel

| Bereich | Einstellungen |
|---|---|
| Layout | Automatischer Zeilenumbruch, Feldbeschriftung oben, links oder nicht anzeigen, Sichtbarkeit von Suchen und Zurücksetzen, horizontaler und vertikaler Feldabstand |
| Text | Individuelle Farbe der Feldbeschriftungen oder Theme-Standard |
| Hintergrund | Individuelle Hintergrundfarbe oder Theme-Standard |
| Rahmen | Rahmenstil (Kein, Durchgezogen, Gestrichelt, Gepunktet), Rahmenbreite, Eckenradius (0–20 px mit Slider und Eingabe), Rahmenfarbe oder Theme-Standard |
| Rand | Innen- und Außenabstand je Seite |

Standardmäßig sind Zeilenumbruch, Feldbeschriftungen oberhalb und der Suchen-Button aktiv; der Zurücksetzen-Button ist ausgeblendet. Der horizontale und vertikale Feldabstand sowie der Innenabstand betragen je 8 px, der Außenabstand 0 px. Die Aktionsbuttons stehen rechts neben den Filterfeldern. Bei deaktiviertem Zeilenumbruch kann der Feldbereich horizontal scrollen.

Der Styling-Reset setzt die Styling-Einstellungen zurück, ohne Filterdefinitionen oder gültige Filterwerte zu löschen. Die Bereiche sind durch feste Überschriften getrennt, sodass die Controls die volle verfügbare Breite nutzen. Der eigene Rahmen um die Widget-Fläche ist unabhängig vom Rahmen des SAC-Containers. Standardmäßig ist kein Rahmen aktiv. Erst bei einem sichtbaren Rahmenstil werden Rahmenbreite (0–100 px), Eckenradius und Rahmenfarbe angezeigt. Bei „Kein“ werden Rahmen und Rundung deaktiviert; die Werte bleiben für eine spätere Aktivierung gespeichert. Die Rahmenfarbe folgt standardmäßig dem SAP-Theme.

### 1.4 Technische Wertformate

| Feldtyp / Format | Beispielwert |
|---|---|
| Input | `"Umsatz"` |
| Select | `"2026"` |
| MultiComboBox | `["EU", "AS"]` |
| Datum (Anzeige `dd.MM.yyyy`) | `"2026-05-31"` |
| Kalendermonat/Jahr (Anzeige `MMM, yyyy`) | `"2026-05"` |
| Jahr (Anzeige `yyyy`) | `"2026"` |
| Zeitraum, Datum | `"2026-01-01/2026-05-31"` |
| Zeitraum, Monat/Jahr | `"2026-01/2026-05"` |
| Zeitraum, Jahr | `"2025/2026"` |
| Schalter | `true` oder `false` |

Die Datumswerte in der Tabelle sind die standardmäßigen Werte von `getDatepickerValue()`. `getDatepickerDateValue()`, `getDatepickerSecondDateValue()`, `getDatepickerMinDate()` und `getDatepickerMaxDate()` verwenden grundsätzlich vollständige ISO-Tageswerte im Format `yyyy-MM-dd`. Bei einem Monats- bzw. Jahresfilter repräsentieren die Endpunktmethoden den ersten Tag des Monats bzw. Jahres.

Die Filterbar verwendet intern native SAPUI5-Controls und SAPUI5-DateFormat. Die SAC-Skriptschnittstelle überträgt Datumsobjekte als Strings und Optionsobjekte als Schlüssel-Text-Datensätze; sie gibt keine lebenden UI5-Control-Instanzen zurück.

## 2. Methoden

Die Schnittstelle enthält 52 abgestimmte Methoden, die sich an der jeweiligen SAPUI5-Control-API orientieren, sowie `getChangedFieldId()` für die Ereignisverarbeitung (insgesamt 53).

Die Methoden werden direkt über die Widget-Instanz aufgerufen, beispielsweise `Filterbar_1.getSelectSelectedKey("year")`. Der Parameter `fieldId` ist die im Builder definierte technische Feld-ID. Alle Setter wirken zur Laufzeit und lösen kein `onFilterChange` aus. Sie verändern nicht die persistenten Builder-Einstellungen der Story.

**Wichtig:** Die vorherige v13-Schnittstelle mit typisierten Feldobjekten (`getDatePicker()`, `getInput()` usw.) und die älteren Kompatibilitätsmethoden sind entfernt. Vorhandene Skripte müssen auf die nachfolgenden Methoden umgestellt werden.

### 2.1 Input — sap.m.Input

| Methode (Parameter: Typ) | Rückgabe | Beschreibung |
|---|---|---|
| `getInputValue(fieldId: string)` | string | Aktueller Eingabetext. |
| `setInputValue(fieldId: string, value: string)` | void | Text setzen; leerer String löscht den Text. |

```javascript
Filterbar_1.setInputValue("search", "Umsatz");
var text = Filterbar_1.getInputValue("search");
```

### 2.2 Select — sap.m.Select

| Methode (Parameter: Typ) | Rückgabe | Beschreibung |
|---|---|---|
| `getSelectSelectedKey(fieldId: string)` | string | Ausgewählter Optionsschlüssel; leer ohne Auswahl. |
| `setSelectSelectedKey(fieldId: string, key: string)` | void | Option über Schlüssel auswählen; leerer String löscht Auswahl. |
| `getSelectSelectedItem(fieldId: string)` | FilterItem | Ausgewähltes Element als Schlüssel-Text-Datensatz. |
| `getSelectItems(fieldId: string)` | FilterItem[] | Alle konfigurierten bzw. zur Laufzeit hinzugefügten Optionen. |
| `addSelectItem(fieldId: string, key: string, text: string)` | void | Option am Ende hinzufügen. |
| `removeSelectItem(fieldId: string, key: string)` | void | Option anhand ihres Schlüssels entfernen. Eine betroffene Auswahl wird gelöscht. |
| `removeAllSelectItems(fieldId: string)` | void | Alle Optionen entfernen und Auswahl löschen. |

`FilterItem` ist ein in der Widget-JSON definierter SAC Custom Type mit den Eigenschaften `key: string` und `text: string`. Ohne Auswahl sind beide leer. Die künstliche leere Auswahl („—“) ist nicht in `getSelectItems()` enthalten.

```javascript
Filterbar_1.addSelectItem("year", "2028", "2028");
Filterbar_1.setSelectSelectedKey("year", "2028");
var year = Filterbar_1.getSelectSelectedKey("year");
var selectedItem = Filterbar_1.getSelectSelectedItem("year");
console.log(selectedItem.text);
```

### 2.3 MultiComboBox — sap.m.MultiComboBox

| Methode (Parameter: Typ) | Rückgabe | Beschreibung |
|---|---|---|
| `getMultiComboBoxSelectedKeys(fieldId: string)` | string[] | Ausgewählte Optionsschlüssel. |
| `setMultiComboBoxSelectedKeys(fieldId: string, keys: string[])` | void | Gesamte Auswahl ersetzen. Ein leeres Array hebt die Auswahl auf. |
| `getMultiComboBoxSelectedItems(fieldId: string)` | FilterItem[] | Ausgewählte Elemente als Schlüssel-Text-Datensätze. |
| `addMultiComboBoxSelectedKeys(fieldId: string, keys: string[])` | void | Weitere vorhandene Schlüssel auswählen. |
| `removeMultiComboBoxSelectedKeys(fieldId: string, keys: string[])` | void | Übergebene Schlüssel abwählen. |
| `getMultiComboBoxItems(fieldId: string)` | FilterItem[] | Alle verfügbaren Optionen. |
| `addMultiComboBoxItem(fieldId: string, key: string, text: string)` | void | Option am Ende hinzufügen. |
| `removeMultiComboBoxItem(fieldId: string, key: string)` | void | Option entfernen; sie wird auch aus der Auswahl entfernt. |
| `removeAllMultiComboBoxItems(fieldId: string)` | void | Alle Optionen und die Auswahl entfernen. |

```javascript
Filterbar_1.setMultiComboBoxSelectedKeys("region", ["EU", "AS"]);
Filterbar_1.addMultiComboBoxItem("region", "AF", "Afrika");
Filterbar_1.addMultiComboBoxSelectedKeys("region", ["AF"]);
Filterbar_1.removeMultiComboBoxSelectedKeys("region", ["AS"]);
var regions = Filterbar_1.getMultiComboBoxSelectedKeys("region");
```

Für Select und MultiComboBox gilt: Neue Schlüssel müssen eindeutig, nicht leer, ohne Komma sowie ohne führende oder nachgestellte Leerzeichen sein. Doppelte und unbekannte Schlüssel in der Mehrfachauswahl werden verworfen. Ein nicht vorhandener Schlüssel beim Select führt zu einer leeren Auswahl. Zur Rückgabe der Items werden neue Datenobjekte erzeugt; deren Veränderung verändert die Filterbar nicht. Änderungen der Optionen bleiben laufzeitbezogen.

### 2.4 DatePicker / DateRangeSelection

| Methode (Parameter: Typ) | Rückgabe | Beschreibung |
|---|---|---|
| `getDatepickerValue(fieldId: string)` | string | Einzelwert oder vollständiger Zeitraum im aktuellen Wertformat. |
| `setDatepickerValue(fieldId: string, value: string)` | void | Einzelwert bzw. vollständigen Zeitraum setzen. Leerer String löscht die Auswahl. |
| `getDatepickerDateValue(fieldId: string)` | string | Einzelwert oder Beginn eines Zeitraums als ISO-Datum. |
| `setDatepickerDateValue(fieldId: string, dateValue: string)` | void | Einzelwert oder Beginn eines Zeitraums als ISO-Datum setzen. |
| `getDatepickerSecondDateValue(fieldId: string)` | string | Ende eines Zeitraums als ISO-Datum; bei Einzelwert leer. |
| `setDatepickerSecondDateValue(fieldId: string, dateValue: string)` | void | Ende eines als Zeitraum konfigurierten Feldes setzen. |
| `getDatepickerDisplayFormat(fieldId: string)` | string | UI5-Anzeigeformat. |
| `setDatepickerDisplayFormat(fieldId: string, displayFormat: string)` | void | Anzeigeformat und damit Auswahlpräzision setzen. |
| `getDatepickerValueFormat(fieldId: string)` | string | Technisches Wertformat je Endpunkt. |
| `setDatepickerValueFormat(fieldId: string, valueFormat: string)` | void | Technisches Wertformat innerhalb der aktuellen Präzision ändern. |
| `getDatepickerMinDate(fieldId: string)` | string | Konfigurierte Untergrenze als ISO-Datum; leer ohne Grenze. |
| `setDatepickerMinDate(fieldId: string, minDate: string)` | void | Untergrenze setzen; leerer String entfernt sie. |
| `getDatepickerMaxDate(fieldId: string)` | string | Konfigurierte Obergrenze als ISO-Datum; leer ohne Grenze. |
| `setDatepickerMaxDate(fieldId: string, maxDate: string)` | void | Obergrenze setzen; leerer String entfernt sie. |

#### Unterstützte Formate

| Anzeigeformat | Standard-Wertformat | Weitere zulässige Wertformate |
|---|---|---|
| `dd.MM.yyyy` | `yyyy-MM-dd` | `dd.MM.yyyy` |
| `MMM, yyyy` | `yyyy-MM` | `MM.yyyy`, `MMM, yyyy` |
| `yyyy` | `yyyy` | – |

Ein Wechsel der Auswahlpräzision über `setDatepickerDisplayFormat()` löscht den bisherigen Wert und setzt das passende Standard-Wertformat. So wird nicht ohne Benutzerentscheidung ein fehlender Tag oder Monat ergänzt. Beim Ändern nur des Wertformats bleibt der ausgewählte Zeitraum bzw. Einzelwert erhalten. Textuelle Monatswerte sind von der aktiven Locale abhängig; für die Datenverarbeitung empfehlen sich numerische ISO-Wertformate.

Der SAPUI5-DateRangeSelection unterstützt die Control-Eigenschaft `valueFormat` nicht in gleicher Weise wie der DatePicker. Deshalb formatiert die Filterbar für Zeitraum-Rückgaben die beiden Endpunkte über den nativen SAPUI5-DateFormat und trennt sie in der Script-API durch `/`. Die sichtbare Kalenderdarstellung bleibt die des nativen Controls.

#### Einzelwert

```javascript
Filterbar_1.setDatepickerValue("date", "2026-05-31");
var value = Filterbar_1.getDatepickerValue("date");

Filterbar_1.setDatepickerDateValue("date", "2026-06-01");
var dateValue = Filterbar_1.getDatepickerDateValue("date");

Filterbar_1.setDatepickerMinDate("date", "2026-01-01");
Filterbar_1.setDatepickerMaxDate("date", "2026-12-31");
```

#### Zeitraum

Im folgenden Beispiel ist `period` im Builder als Zeitraum mit Tagesformat definiert.

```javascript
// Gesamten Zeitraum setzen
Filterbar_1.setDatepickerValue("period", "2026-01-01/2026-12-31");

// Alternativ Endpunkte separat setzen
Filterbar_1.setDatepickerValue("period", "");
Filterbar_1.setDatepickerDateValue("period", "2026-02-01");
Filterbar_1.setDatepickerSecondDateValue("period", "2026-05-31");

var start = Filterbar_1.getDatepickerDateValue("period");
var end = Filterbar_1.getDatepickerSecondDateValue("period");
```

Bis beide Endpunkte gültig gesetzt sind, ist der Zeitraum unvollständig. `getDatepickerValue()` liefert dann einen leeren String; die Endpunkt-Getter liefern bereits gesetzte Endpunkte. Ein sichtbarer und aktivierter unvollständiger Zeitraum verhindert die Suche. Beim Setzen eines neuen vollständigen Zeitraums über beide Endpunktmethoden kann es sinnvoll sein, zuerst mit `setDatepickerValue("period", "")` die bisherige Auswahl zu löschen.

Falsche Formate, überschrittene Grenzen oder eine umgekehrte Reihenfolge werden abgelehnt; der bisherige Zustand bleibt erhalten. Werden Grenzen geändert und liegt eine bereits vorhandene Auswahl außerhalb der neuen Grenzen, wird die Auswahl gelöscht. Ein leerer gültiger Datumsfilter ist erlaubt.

### 2.5 Schalter — sap.m.Switch

| Methode (Parameter: Typ) | Rückgabe | Beschreibung |
|---|---|---|
| `getSwitchState(fieldId: string)` | boolean | Zustand des Schalters. |
| `setSwitchState(fieldId: string, state: boolean)` | void | Schalter ein- bzw. ausschalten. |
| `getSwitchCustomTextOn(fieldId: string)` | string | Gespeicherter eigener Text für den eingeschalteten Zustand. |
| `setSwitchCustomTextOn(fieldId: string, text: string)` | void | Eigenen Text für den eingeschalteten Zustand setzen. |
| `getSwitchCustomTextOff(fieldId: string)` | string | Gespeicherter eigener Text für den ausgeschalteten Zustand. |
| `setSwitchCustomTextOff(fieldId: string, text: string)` | void | Eigenen Text für den ausgeschalteten Zustand setzen. |
| `getSwitchType(fieldId: string)` | string | Nativer Typ: `Default` oder `AcceptReject`. |
| `setSwitchType(fieldId: string, type: string)` | void | Nativen Schaltertyp setzen. |

```javascript
Filterbar_1.setSwitchState("active", true);
Filterbar_1.setSwitchCustomTextOn("active", "Ja");
Filterbar_1.setSwitchCustomTextOff("active", "Nein");
var active = Filterbar_1.getSwitchState("active");
```

Der Typ `AcceptReject` zeigt Symbole. Eigene Texte werden bei diesem Typ gespeichert, aber nicht angezeigt. Der Typ `Default` verwendet die im Builder gewählte Textvariante bzw. die zur Laufzeit gesetzten eigenen Texte. Werden bei einem nicht symbolbasierten Schalter eigene Texte gesetzt, wechselt er in den Modus „Benutzerdefiniert“. Ein einzelnes Leerzeichen als Text blendet den Text des jeweiligen Zustands aus.

### 2.6 Feldtypübergreifende Eigenschaften

| Methode (Parameter: Typ) | Rückgabe | Beschreibung |
|---|---|---|
| `isFilterVisible(fieldId: string)` | boolean | Sichtbarkeit des Feldes. |
| `setFilterVisible(fieldId: string, visible: boolean)` | void | Feld ein- oder ausblenden. |
| `isFilterEnabled(fieldId: string)` | boolean | Gibt zurück, ob das Feld aktiviert ist. |
| `setFilterEnabled(fieldId: string, enabled: boolean)` | void | Bearbeitung ermöglichen oder sperren. |
| `getFilterLabelText(fieldId: string)` | string | Angezeigte Feldbeschriftung. |
| `setFilterLabelText(fieldId: string, text: string)` | void | Feldbeschriftung ändern. |

```javascript
Filterbar_1.setFilterEnabled("region", false);
Filterbar_1.setFilterVisible("search", true);
Filterbar_1.setFilterLabelText("year", "Kalenderjahr");
```

Ein ausgeblendeter oder deaktivierter Filter behält seinen Wert.

### 2.7 Aktionsbuttons

| Methode (Parameter: Typ) | Rückgabe | Beschreibung |
|---|---|---|
| `isSearchButtonVisible()` | boolean | Sichtbarkeit des Suchen-Buttons. |
| `setSearchButtonVisible(visible: boolean)` | void | Suchen ein- oder ausblenden. |
| `isSearchButtonEnabled()` | boolean | Effektiver Aktivierungsstatus einschließlich der Datumsvalidierung. |
| `setSearchButtonEnabled(enabled: boolean)` | void | Suche aktivieren oder deaktivieren. Ungültige Datumsfelder können weiterhin eine Suche verhindern. |
| `isResetButtonVisible()` | boolean | Sichtbarkeit des Zurücksetzen-Buttons. |
| `setResetButtonVisible(visible: boolean)` | void | Zurücksetzen ein- oder ausblenden. |

```javascript
Filterbar_1.setSearchButtonVisible(true);
Filterbar_1.setSearchButtonEnabled(true);
Filterbar_1.setResetButtonVisible(true);
```

Die Gültigkeitsprüfung bleibt eine interne Widget-Funktion. Eine öffentliche eigene `isValid()`-Methode wird nicht mehr angeboten.

### 2.8 Ereignisbezogene Hilfsmethode

| Methode (Parameter: Typ) | Rückgabe | Beschreibung |
|---|---|---|
| `getChangedFieldId()` | string | ID des zuletzt durch den Benutzer tatsächlich geänderten Filters; anfangs leer. |

Diese zusätzliche, widgetbezogene Methode bleibt notwendig, da SAC-Custom-Widget-Events keine eigenen Event-Parameter enthalten. Sie ist keine native Control-Methode. Fehlerhafte oder unbekannte Feld-IDs und nicht passende Feldtypen werden in der Konsole protokolliert. Getter liefern in diesem Fall leere Strings, leere Arrays, leere Item-Datensätze bzw. `false`; Setter ändern kein anderes Feld.

## 3. Events

| Event | Auslöser |
|---|---|
| `onFilterChange` | Der Benutzer ändert den gültigen Wert eines Feldes. |
| `onSearch` | Der Benutzer drückt Suchen und die Suche ist effektiv aktiviert. |
| `onReset` | Der Benutzer drückt Zurücksetzen. Die Feldwerte wurden bereits auf ihre Builder-Standardwerte zurückgesetzt, sofern diese mit den aktuellen Laufzeiteinstellungen gültig sind. |

Die Events besitzen keine Übergabeparameter. Der Ereignisname lautet `onFilterChange`, nicht `onFilterChanged`. Setter, Item-Änderungen und das Zurücksetzen per Button lösen keine einzelnen `onFilterChange`-Events aus.

### 3.1 onFilterChange – Ermitteln und Verarbeiten des geänderten Filters

Im SAC-Skripteditor der Instanz `Filterbar_1` das Event `onFilterChange` auswählen und den folgenden Script-Inhalt hinterlegen. Es ist kein zusätzlicher Funktionskopf erforderlich.

```javascript
var fieldId = Filterbar_1.getChangedFieldId();
console.log("Geänderter Filter: " + fieldId);
```

**Praxisbeispiel:** Der geänderte Filter wird anhand seiner Feld-ID identifiziert. Die Beispiel-IDs `year`, `region`, `search` und `date` sind bereits in der Standardkonfiguration vorhanden. Für `active` muss zusätzlich ein Schalter angelegt werden. `Table_1` und die Dimensions-IDs `YEAR` sowie `REGION` müssen zur konkreten SAC-Datenquelle passen.

```javascript
var fieldId = Filterbar_1.getChangedFieldId();

if (fieldId === "year") {
    var year = Filterbar_1.getSelectSelectedKey(fieldId);
    if (year === "") {
        Table_1.getDataSource().removeDimensionFilter("YEAR");
    } else {
        Table_1.getDataSource().setDimensionFilter("YEAR", year);
    }
} else if (fieldId === "region") {
    var regions = Filterbar_1.getMultiComboBoxSelectedKeys(fieldId);
    if (regions.length === 0) {
        Table_1.getDataSource().removeDimensionFilter("REGION");
    } else {
        Table_1.getDataSource().setDimensionFilter("REGION", regions);
    }
} else if (fieldId === "search") {
    console.log("Suchbegriff: " + Filterbar_1.getInputValue(fieldId));
} else if (fieldId === "date") {
    var start = Filterbar_1.getDatepickerDateValue(fieldId);
    var end = Filterbar_1.getDatepickerSecondDateValue(fieldId);
    console.log("Von: " + start + " Bis: " + end);
} else if (fieldId === "active") {
    var active = Filterbar_1.getSwitchState(fieldId);
    Filterbar_1.setFilterEnabled("region", active);
}
```

Bei einer Änderung von `year` wird nur die Jahresdimension der Tabelle aktualisiert. Die Zweige für Suchbegriff und Datum zeigen die Werte; die konkrete Verarbeitung hängt vom Datenmodell ab. Die direkte Übergabe von Regionsschlüsseln als String-Array ersetzt die frühere Aufteilung eines kommagetrennten Strings.

### 3.2 onSearch – Alle Werte nach Betätigung von Suchen verarbeiten

Wer die Datenquelle erst nach Betätigung des Suchen-Buttons aktualisieren möchte, hinterlegt die eigentliche Selektionslogik in `onSearch`.

```javascript
var year = Filterbar_1.getSelectSelectedKey("year");
var regions = Filterbar_1.getMultiComboBoxSelectedKeys("region");

if (year === "") {
    Table_1.getDataSource().removeDimensionFilter("YEAR");
} else {
    Table_1.getDataSource().setDimensionFilter("YEAR", year);
}

if (regions.length === 0) {
    Table_1.getDataSource().removeDimensionFilter("REGION");
} else {
    Table_1.getDataSource().setDimensionFilter("REGION", regions);
}
```

Im Such-Event sollen die relevanten aktuellen Filterwerte verarbeitet werden, nicht nur der zuletzt geänderte Filter.

### 3.3 onReset – Standardwerte verarbeiten

Beim Event `onReset` können die wiederhergestellten Standardwerte über dieselben feldspezifischen Getter gelesen werden. Soll die Datenquelle unmittelbar aktualisiert werden, führe die Filterlogik aus Abschnitt 3.2 auch hier aus, beispielsweise über eine gemeinsame SAC-Script-Object-Funktion. Alternativ wird erst beim nächsten Klick auf Suchen gefiltert.

Es gibt kein automatisches Such-Event beim Zurücksetzen.

**Referenzen:** [SAP Custom Widget Developer Guide](https://help.sap.com/doc/c813a28922b54e50bd2a307b099787dc/release/en-US/CustomWidgetDevGuide_en.pdf), [sap.m.Input](https://ui5.sap.com/#/api/sap.m.Input), [sap.m.Select](https://ui5.sap.com/#/api/sap.m.Select), [sap.m.MultiComboBox](https://ui5.sap.com/#/api/sap.m.MultiComboBox), [sap.m.DatePicker](https://ui5.sap.com/#/api/sap.m.DatePicker), [sap.m.DateRangeSelection](https://ui5.sap.com/#/api/sap.m.DateRangeSelection), [sap.m.Switch](https://ui5.sap.com/#/api/sap.m.Switch), [SAP-Hilfe – Script-Editor](https://help.sap.com/docs/SAP_ANALYTICS_CLOUD/18850a0e13944f53aa8a8b7c094ea29e/2560f7cb6c2745dab84d2e12652a12b4.html).

## 4. Versionshistorie

| Release-Version | Datum | Entwicklungsstand | Änderungen |
|---|---|---|---|
| 1.0.0 | 22.12.2026 | 0.5.0 | Erste produktive Version nach neuer SemVer-Regel. Eigener dauerhaft gespeicherter Widget-Rahmen, Eckenradius 0–20 px, Theme-konforme Select-Hintergrundfarbe, flache Styling-Bereiche mit bedingter Sichtbarkeit der Rahmenoptionen. |
