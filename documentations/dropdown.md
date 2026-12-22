# UI5 Dropdown

## 1. Beschreibung

Das Widget verwendet `sap.m.Select` mit Einzelauswahl und optionalen Gruppenüberschriften. Es enthält kein separates Label.

**Builder:** Unter „Allgemeine Einstellungen“ befinden sich Vorauswahl, Erlaubnis einer leeren Auswahl und Aktivierungsstatus. Unter „Dropdown-Einträge“ können beliebig viele Einträge mit Key, Anzeigetext und optionaler Gruppe hinzugefügt, verschoben und entfernt werden. Keys müssen eindeutig und nicht leer sein; gleiche Anzeigetexte sind erlaubt. Ein leerer Text verwendet den Key. Einträge werden in Reihenfolge der ersten Gruppennennung gruppiert. Ohne erlaubte Leerauswahl wird beim Entfernen des ausgewählten Eintrags der erste verbleibende Eintrag gewählt; sonst wird die Auswahl geleert. Bei leerer Liste ist die Auswahl immer leer.

**Styling:** Text- und Hintergrundfarbe des geschlossenen Dropdowns, eigener Rahmen, Innen- und Außenabstände. Die aufgeklappte Liste übernimmt das Theme. Für Gruppen ist eine SAPUI5-Laufzeit mit nativer Unterstützung von SeparatorItem im Select erforderlich.

Der benutzerdefinierte SAC-Typ `DropdownItem` enthält `key: string`, `text: string` und optional `group: string`. Die zurückgegebenen Datensätze sind unabhängig von der UI5-Control-Instanz.

Der Styling-Reset setzt ausschließlich Styling-Eigenschaften zurück. Farben können einzeln auf den Theme-Standard zurückgesetzt werden. Rahmenbreite, Eckenradius und Farbe werden nur bei aktivem Rahmenstil angezeigt. Das Widget passt seine Breite und Höhe an den SAC-Container an; das Control füllt die nach Rahmen und Abständen verbleibende Fläche. Innen- und Außenabstand standardmäßig 0 px je Seite. Initiale SAC-Containergröße: 192 × 32 px (Breite × Höhe).

## 2. Methoden

| Methode | Rückgabe | Beschreibung |
|---|---|---|
| `getSelectedKey()` | `string` | Liefert den ausgewählten Key; leer ohne Auswahl. |
| `setSelectedKey(key: string)` | `void` | Wählt einen vorhandenen Key; leer löscht die Auswahl, falls erlaubt. Unbekannte Keys werden abgelehnt. |
| `getSelectedText()` | `string` | Liefert den ausgewählten Text; leer ohne Auswahl. |
| `getItems()` | `DropdownItem[]` | Liefert die Einträge als unabhängige Key-/Text-/Gruppen-Datensätze. |
| `setItems(items: DropdownItem[])` | `void` | Ersetzt die gesamte Liste. Keys müssen eindeutig und nicht leer sein. |
| `addItem(key: string, text: string, group: string)` | `void` | Fügt einen Eintrag hinzu. Gleiche Anzeigetexte sind erlaubt. |
| `removeItem(key: string)` | `void` | Entfernt einen vorhandenen Eintrag. |
| `removeAllItems()` | `void` | Entfernt alle Einträge und setzt die Auswahl zurück. |
| `getEnabled()` | `boolean` | Gibt den Aktivierungsstatus zurück. |
| `setEnabled(enabled: boolean)` | `void` | Aktiviert oder deaktiviert das Dropdown. |

### Beispiel

```javascript
UI5Dropdown_1.addItem("de", "Deutschland", "Europa");
UI5Dropdown_1.setSelectedKey("de");
var key = UI5Dropdown_1.getSelectedKey();
var text = UI5Dropdown_1.getSelectedText();
```

## 3. Events

| Event | Beschreibung |
|---|---|
| `onChange` | Wird bei einer veränderten Benutzerauswahl ausgelöst. Key und Text über die Getter auslesen. |

Programmatische Setter lösen das Anwender-Event nicht aus. Die Werte werden vor dem Anwender-Event aktualisiert und können in SAC mit den Gettern abgefragt werden.

## 4. Versionshistorie

| Release-Version | Datum | Entwicklungsstand | Änderungen |
|---|---|---|---|
| – | 22.12.2026 | 0.1.0 | Erster Entwicklungsstand nach den aktuellen Projektstandards. Noch kein produktiver Release. |
| – | 22.12.2026 | 0.2.0 | Containergröße und gruppierte Builder-Einstellungen. |
| – | 22.12.2026 | 0.3.0 | Neue initiale Größe 192 × 32 px; Innenabstand 0 px. |
| – | 22.12.2026 | 0.4.0 | Einheitliches Instanzpräfix UI5Dropdown. |
| 1.0.0 | 22.12.2026 | 0.4.0 | Erster produktiver Release für SAC-internes Hosting. |
