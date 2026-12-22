# MessageStrip

## 1. Beschreibung

Das Widget verwendet `sap.m.MessageStrip` für semantische Meldungen (Information, Success, Warning und Error). Es übernimmt die Farben des aktiven SAP-Themes und besitzt eine eigene skalierbare Widget-Fläche.

**Builder:** Meldungstyp, Meldungstext, Icon-Anzeige, Auswahl „Standard-Meldungstypicon“ oder „Eigenes Icon“, Schließen-Button, Sichtbarkeit der Meldung. Bei aktivierter Icon-Anzeige erscheint die Auswahl „Icon“. Das Feld „Icon-URI“ wird ausschließlich bei „Eigenes Icon“ angezeigt. Solange die URI leer ist, erscheint das Standard-Icon. Der Wechsel zurück zum Standard-Modus deaktiviert die eigene URI, behält sie aber für einen späteren erneuten Wechsel bei.

**Styling:** Eigener Rahmen und Innen-/Außenabstände. Die semantischen Meldungsfarben werden nicht überschrieben. Nach dem Schließen kann die Meldung mit `showMessage()` wieder angezeigt werden. Die Sichtbarkeit des SAC-Containers bleibt unabhängig.

Der Styling-Reset setzt ausschließlich Styling-Eigenschaften zurück. Farben können einzeln auf den Theme-Standard zurückgesetzt werden. Rahmenbreite, Eckenradius und Farbe werden nur bei aktivem Rahmenstil angezeigt. Das Widget passt seine Breite und Höhe an den SAC-Container an; das Control füllt die nach Rahmen und Abständen verbleibende Fläche. Innenabstand standardmäßig 8 px je Seite, Außenabstand 0 px.

## 2. Methoden

| Methode | Rückgabe | Beschreibung |
|---|---|---|
| `getText()` | `string` | Liefert: Meldungstext. |
| `setText(text: string)` | `void` | Setzt: Meldungstext. |
| `getType()` | `string` | Liefert: Meldungstyp: Information, Success, Warning oder Error. |
| `setType(type: string)` | `void` | Setzt: Meldungstyp: Information, Success, Warning oder Error. |
| `getShowIcon()` | `boolean` | Liefert: Anzeige des Meldungs-Icons. |
| `setShowIcon(showIcon: boolean)` | `void` | Setzt: Anzeige des Meldungs-Icons. |
| `getShowCloseButton()` | `boolean` | Liefert: Anzeige des Schließen-Buttons. |
| `setShowCloseButton(showCloseButton: boolean)` | `void` | Setzt: Anzeige des Schließen-Buttons. |
| `getCustomIcon()` | `string` | Liefert die aktive eigene SAP-Icon-URI; im Standard-Modus leer. |
| `setCustomIcon(customIcon: string)` | `void` | Setzt die eigene SAP-Icon-URI und aktiviert den Modus Eigenes Icon; leer stellt den Standard-Modus wieder her. |
| `isMessageVisible()` | `boolean` | Gibt an, ob die Meldung sichtbar ist. |
| `showMessage()` | `void` | Zeigt die Meldung erneut an. |
| `hideMessage()` | `void` | Blendet die Meldung aus; löst onClose nicht aus. |

### Beispiel

```javascript
MessageStrip_1.setText("Daten wurden erfolgreich geladen.");
MessageStrip_1.setType("Success");
MessageStrip_1.setShowIcon(true);
MessageStrip_1.showMessage();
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
