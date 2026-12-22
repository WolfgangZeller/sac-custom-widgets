# Dropdown

## Beschreibung

Eigenständiges Dropdown für SAP Analytics Cloud auf Basis des SAPUI5-Controls `sap.m.Select`. Es ermöglicht die Einzelauswahl aus einer Liste mit optionalen Gruppenüberschriften. Das Widget nutzt 100 % der verfügbaren Containerbreite; die Höhe des Controls ergibt sich aus dem SAPUI5-Theme. Ein separates Label ist nicht vorhanden.

![](../img/sac-custom-widget-dropdown.PNG)

### Builder

Im Builder-Panel lassen sich Einträge hinzufügen, entfernen und verschieben sowie ID (`key`), Text (`text`) und optionale Gruppe (`group`) bearbeiten. IDs werden eindeutig gehalten. Der Builder begrenzt das manuelle Hinzufügen auf zwölf Einträge und das Entfernen auf mindestens zwei Einträge. Die Skripting-Methoden unterliegen diesen beiden Grenzen nicht. Einträge derselben Gruppe werden in der Auswahlliste zusammengefasst.

### Styling

Text- und Hintergrundfarbe des geschlossenen Dropdowns können unabhängig voneinander aktiviert und über einen Color Picker oder einen HEX-Code (`#RRGGBB`) konfiguriert werden. Ohne aktivierte Farboption gelten die Theme-Farben. Die aufgeklappte Liste behält das Standarddesign.

### Installation

- SAC: `ui5-dropdown.json` hochladen.
- Webserver bzw. Widget-Ressourcen: `ui5-dropdown.js`, `builder-panel.js`, `styling-panel.js` unverändert bereitstellen. Die relativen Pfade der JSON beibehalten.
- Die Widget-ID unterscheidet sich von der ursprünglichen ID `ui5.dropdown`; bestehende Instanzen müssen gegebenenfalls ersetzt werden.
- Die Integrity-Werte wurden aus den exakten JavaScript-Dateibytes berechnet. Dateien nach dem Download nicht bearbeiten oder per Copy-and-paste übertragen.

## Methoden

| Methode                                             | Rückgabe | Beschreibung                                                                                                                                                                                |
|-----------------------------------------------------|----------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `getSelectedKey()`                                  | `string` | Key des ausgewählten Eintrags; ohne Auswahl liefert die JavaScript-Implementierung `undefined`.                                                                                             |
| `setSelectedKey(key: string)`                       | –        | Wählt einen vorhandenen Eintrag anhand seines Keys aus. Unbekannte Keys werden ignoriert.                                                                                                   |
| `getSelectedText()`                                 | `string` | Text des ausgewählten Eintrags; ohne Auswahl liefert die JavaScript-Implementierung `undefined`.                                                                                            |
| `addItem(key: string, text: string, group: string)` | –        | Fügt einen Eintrag hinzu. Leere Keys und bereits vorhandene Keys oder Texte werden ignoriert. Bei fehlendem Text wird der Key verwendet; eine leere Gruppe bedeutet keine Gruppenzuordnung. |
| `removeItem(key: string)`                           | –        | Entfernt einen Eintrag anhand seines Keys. Unbekannte Keys werden ignoriert.                                                                                                                |
| `removeAllItems()`                                  | –        | Entfernt sämtliche Einträge und setzt die Auswahl zurück.                                                                                                                                   |

### Beispiele (SAC-Scripting)

```javascript
Dropdown_1.addItem("de", "Deutschland", "Europa");
Dropdown_1.setSelectedKey("de");
var key = Dropdown_1.getSelectedKey();
var text = Dropdown_1.getSelectedText();
Dropdown_1.removeItem("de");
Dropdown_1.removeAllItems();
```

`Dropdown_1` steht stellvertretend für den tatsächlichen Instanznamen. Wird der ausgewählte Eintrag entfernt, wird der erste verbleibende Eintrag ausgewählt, sofern vorhanden.

## Events

| Event      | Beschreibung                                                                                                                                                                                                                                                                                       |
|------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `onSelect` | Wird bei einer durch den UI5-Change-Handler gemeldeten Benutzerauswahl ausgelöst. Die JavaScript-Event-Details enthalten `key` und `text`. In SAC können diese Werte über die Getter ausgelesen werden. Programmatische Änderungen durch `setSelectedKey()` lösen dieses Event nicht explizit aus. |

```javascript
var key = Dropdown_1.getSelectedKey();
var text = Dropdown_1.getSelectedText();
```

## Versionshistorie

| Version | Änderungen                                                                                                                                                                                                                                                      |
|---------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| 26.12.1 | Widget-ID vereinheitlicht, Hauptdatei umbenannt, Builder und Styling getrennt, Label und Label-Methoden entfernt, volle Breite und natürliche Control-Höhe, individuelle Farben, UI5-Lifecycle nach Vorbild des Icon Tab Headers, SRI-Integritätswerte gesetzt. |
| 26.12.0 | Vorheriger bereitgestellter Stand mit kombiniertem Panel und Label.                                                                                                                                                                                             |