# UI5 Messagestrip

## 1. Beschreibung

Das Widget verwendet `sap.m.MessageStrip` für semantische Meldungen (Information, Success, Warning und Error). Es übernimmt die Farben des aktiven SAP-Themes und besitzt eine eigene skalierbare Widget-Fläche.

**Builder:** Meldungstyp, Meldungstext, die Auswahl „Icon“ mit „Standard-Icon“ (Standardwert), „Eigenes Icon“ und „Kein Icon“, Schließen-Button und Sichtbarkeit der Meldung. Das Feld „Icon-URI“ wird ausschließlich bei „Eigenes Icon“ angezeigt. Solange die URI leer ist, erscheint das Standard-Icon. Bei „Kein Icon“ ist die Icon-Anzeige vollständig deaktiviert. Ein Moduswechsel behält die eingegebene eigene URI für die erneute Auswahl von „Eigenes Icon“ bei.

**Styling:** Eigener Rahmen und Innen-/Außenabstände. Die semantischen Meldungsfarben werden nicht überschrieben. Nach dem Schließen kann die Meldung mit `showMessage()` wieder angezeigt werden. Die Sichtbarkeit des SAC-Containers bleibt unabhängig.

Der Styling-Reset setzt ausschließlich Styling-Eigenschaften zurück. Farben können einzeln auf den Theme-Standard zurückgesetzt werden. Rahmenbreite, Eckenradius und Farbe werden nur bei aktivem Rahmenstil angezeigt. Das Widget passt seine Breite und Höhe an den SAC-Container an; das Control füllt die nach Rahmen und Abständen verbleibende Fläche. Innen- und Außenabstand standardmäßig 0 px je Seite. Initiale SAC-Containergröße: 500 × 32 px (Breite × Höhe).

## 2. Methoden

| Methode | Rückgabe | Beschreibung |
|---|---|---|
| `getText()` | `string` | Liefert: Meldungstext. |
| `setText(text: string)` | `void` | Setzt: Meldungstext. |
| `getType()` | `string` | Liefert: Meldungstyp: Information, Success, Warning oder Error. |
| `setType(type: string)` | `void` | Setzt: Meldungstyp: Information, Success, Warning oder Error. |
| `getIconMode()` | `string` | Liefert: Icon-Modus: standard (Standard-Icon), custom (Eigenes Icon) oder none (Kein Icon). |
| `setIconMode(iconMode: string)` | `void` | Setzt: Icon-Modus: standard (Standard-Icon), custom (Eigenes Icon) oder none (Kein Icon). |
| `getShowCloseButton()` | `boolean` | Liefert: Anzeige des Schließen-Buttons. |
| `setShowCloseButton(showCloseButton: boolean)` | `void` | Setzt: Anzeige des Schließen-Buttons. |
| `getCustomIcon()` | `string` | Liefert die aktive eigene SAP-Icon-URI; in den Modi standard und none leer. |
| `setCustomIcon(customIcon: string)` | `void` | Setzt die eigene SAP-Icon-URI und aktiviert den Modus Eigenes Icon; leer stellt den Standard-Modus wieder her. |
| `isMessageVisible()` | `boolean` | Gibt an, ob die Meldung sichtbar ist. |
| `showMessage()` | `void` | Zeigt die Meldung erneut an. |
| `hideMessage()` | `void` | Blendet die Meldung aus; löst onClose nicht aus. |

### Beispiel

```javascript
UI5Messagestrip_1.setText("Daten wurden erfolgreich geladen.");
UI5Messagestrip_1.setType("Success");
UI5Messagestrip_1.setIconMode("standard");
UI5Messagestrip_1.showMessage();
```

## 3. Events

| Event | Beschreibung |
|---|---|
| `onClose` | Wird nach dem Schließen durch den Anwender ausgelöst. |

Programmatische Setter lösen das Anwender-Event nicht aus. Die Werte werden vor dem Anwender-Event aktualisiert und können in SAC mit den Gettern abgefragt werden.

## 4. Versionshistorie

| Release-Version | Datum | Entwicklungsstand | Änderungen |
|---|---|---|---|
| – | 22.12.2026 | 0.1.0 | Erster Entwicklungsstand nach den aktuellen Projektstandards. Noch kein produktiver Release. |
| – | 22.12.2026 | 0.2.0 | Containergröße und bedingte Icon-Auswahl. |
| – | 22.12.2026 | 0.3.0 | Icon-Auswahl Standard-Icon, Eigenes Icon und Kein Icon; neue initiale Größe 500 × 32 px; Innenabstand 0 px. |
| – | 22.12.2026 | 0.4.0 | Einheitliche Benennung als UI5 Messagestrip einschließlich ID, Tags, Hauptdateien und Instanzpräfix. |
| 1.0.0 | 22.12.2026 | 0.4.0 | Erster produktiver Release für SAC-internes Hosting. |
