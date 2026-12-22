# MessageStrip

## 1. Beschreibung

Das Widget verwendet `sap.m.MessageStrip` für semantische Meldungen (Information, Success, Warning und Error). Es übernimmt die Farben des aktiven SAP-Themes und besitzt eine eigene skalierbare Widget-Fläche.

**Builder:** Meldungstyp, Meldungstext, Icon-Anzeige, optionales SAP-Icon, Schließen-Button, Sichtbarkeit der Meldung. Das Icon-Feld wird nur bei aktivierter Icon-Anzeige eingeblendet. Ein leeres benutzerdefiniertes Icon stellt das Standard-Icon des Meldungstyps wieder her.

**Styling:** Eigener Rahmen und Innen-/Außenabstände. Die semantischen Meldungsfarben werden nicht überschrieben. Nach dem Schließen kann die Meldung mit `showMessage()` wieder angezeigt werden. Die Sichtbarkeit des SAC-Containers bleibt unabhängig.

Der Styling-Reset setzt ausschließlich Styling-Eigenschaften zurück. Farben können einzeln auf den Theme-Standard zurückgesetzt werden. Rahmenbreite, Eckenradius und Farbe werden nur bei aktivem Rahmenstil angezeigt. Innenabstand standardmäßig 8 px je Seite, Außenabstand 0 px.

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
| `getCustomIcon()` | `string` | Liefert: Optionale SAP-Icon-URI; leer = Standard-Icon. |
| `setCustomIcon(customIcon: string)` | `void` | Setzt: Optionale SAP-Icon-URI; leer = Standard-Icon. |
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
