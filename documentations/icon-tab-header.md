# UI5 Icon Tab Header

## 1. Beschreibung

Das Widget verwendet `sap.m.IconTabHeader` mit `sap.m.IconTabFilter` als eigenständige Tab-Leiste ohne Content-Bereich.

**Builder:** Haupt- und Unter-Tabs (eine Unterebene) mit Beschriftung, eindeutigem Key und optionaler SAP-Icon-URI; Hinzufügen, Entfernen, Verschieben innerhalb der jeweiligen Ebene und Vorauswahl. Ein leerer oder doppelter Key wird nicht gespeichert. Nach Entfernen des aktiven Tabs wird der erste verbleibende Tab gewählt. Eltern-Tabs sind neben Unter-Tabs auswählbar. Unter-Tabs werden über die native `items`-Aggregation von `IconTabFilter` dargestellt; sofern angeboten, wird der native Interaktionsmodus `Select` verwendet.

**Styling:** Individuelle Schriftgröße (10–24 px), Icongröße (12–48 px), Text-/Iconfarbe, separat die Farbe des aktiven Tabs einschließlich Markierung, Hintergrundfarbe, Widget-Rahmen sowie Innen- und Außenabstände. Die Größenfelder sind nur bei aktivierter individueller Größenoption sichtbar.

`getActiveTab()` liefert ein `Object<string>` mit `key`, `label`, `icon` und `parentKey`; bei einem Eltern-Tab ist `parentKey` leer. Ohne aktiven Tab sind alle Werte leer.

Der Styling-Reset setzt ausschließlich Styling-Eigenschaften zurück. Farben können einzeln auf den Theme-Standard zurückgesetzt werden. Rahmenbreite, Eckenradius und Farbe werden nur bei aktivem Rahmenstil angezeigt. Das Widget passt seine Breite und Höhe an den SAC-Container an; das Control füllt die nach Rahmen und Abständen verbleibende Fläche. Innen- und Außenabstand standardmäßig 0 px je Seite. Initiale SAC-Containergröße: 600 × 48 px (Breite × Höhe).

## 2. Methoden

| Methode | Rückgabe | Beschreibung |
|---|---|---|
| `setSelectedKey(key: string)` | `boolean` | Aktiviert einen vorhandenen Tab oder Unter-Tab. Gibt true bei Erfolg zurück. |
| `getSelectedKey()` | `string` | Liefert den aktiven Key; leer ohne Auswahl. |
| `getSelectedText()` | `string` | Liefert die Beschriftung des aktiven Tabs oder Unter-Tabs. |
| `getActiveTab()` | `Object<string>` | Liefert key, label, icon und parentKey als unabhängiges Objekt; leer ohne Auswahl. |

### Beispiel

```javascript
UI5IconTabHeader_1.setSelectedKey("tab1");
var key = UI5IconTabHeader_1.getSelectedKey();
var activeTab = UI5IconTabHeader_1.getActiveTab();
```

## 3. Events

| Event | Beschreibung |
|---|---|
| `onSelect` | Wird bei einer veränderten Benutzerauswahl eines Tabs oder Unter-Tabs ausgelöst. |

Programmatische Setter lösen das Anwender-Event nicht aus. Die Werte werden vor dem Anwender-Event aktualisiert und können in SAC mit den Gettern abgefragt werden.

## 4. Versionshistorie

| Release-Version | Datum | Entwicklungsstand | Änderungen |
|---|---|---|---|
| – | 22.12.2026 | 0.1.0 | Erster Entwicklungsstand nach den aktuellen Projektstandards. Noch kein produktiver Release. |
| – | 22.12.2026 | 0.2.0 | Containergröße und native Unter-Tabs ohne zwingende interactionMode-API. |
| – | 22.12.2026 | 0.3.0 | Neue initiale Größe 600 × 48 px; Innenabstand 0 px. |
| 1.0.0 | 22.12.2026 | 0.3.0 | Erster produktiver Release für SAC-internes Hosting. |
