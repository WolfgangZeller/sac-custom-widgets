# UI5 Header Panel

## 1. Beschreibung

Das UI5 Header Panel ist ein Custom Widget zur Gestaltung von Überschriften in SAP Analytics Cloud. Es enthält einen Titel und optional einen Untertitel. Die Darstellung passt sich der verfügbaren Widget-Fläche an.

### 1.1 Builder-Panel

| Einstellung | Beschreibung |
|---|---|
| Titel | Hauptüberschrift (Standard: Header). |
| Untertitel | Optionale zusätzliche Zeile; bei leerem Text nicht angezeigt. |
| Untertitel über dem Titel anzeigen | Ändert die Reihenfolge der beiden Texte. |

### 1.2 Styling-Panel

Die Einstellungen sind durch feste Überschriften getrennt. Es werden nur die jeweils relevanten Optionen angezeigt.

| Bereich | Einstellungen |
|---|---|
| Layout | Horizontale Ausrichtung links/mitte/rechts, vertikale Ausrichtung oben/mitte/unten, Abstand zwischen Titel und Untertitel (0–100 px). |
| Text | Titel- und Untertitelgröße (0–100 px; 0 = Theme-Standard), individuelle Textfarbe oder Theme-Standard. |
| Hintergrund | Theme-Standard, einfarbig oder Farbverlauf; individuelle Hintergrund-/Startfarbe, bei Verlauf Endfarbe und Winkel (0–360°); Hintergrundmuster und Deckkraft (0–100 %). |
| Rahmen | Rahmenstil, Rahmenbreite (0–100 px), Eckenradius (0–20 px, Slider und Eingabefeld), individuelle Rahmenfarbe oder Theme-Standard. |
| Rand | Innen- und Außenabstände je Seite (0–100 px). |

Standardmäßig ist der Text horizontal links und vertikal mittig ausgerichtet. Die Textgrößen und Farben folgen dem Theme. Hintergrundtyp ist Theme-Standard; es ist kein Muster aktiv. Der Innenabstand beträgt je 8 px, der Außenabstand 0 px.

#### Hintergrund

Bei „Einfarbig“ kann die Hintergrundfarbe angepasst werden; bei „Farbverlauf“ zusätzlich die Endfarbe und der Verlaufswinkel (Standard 135°). Das optionale Muster kann unabhängig vom Hintergrundtyp gewählt werden. Zur Auswahl stehen Aurora Ribbons, Orbital Paths, Constellation, Isometric Cubes, Herringbone, Leaf Veins, Digital Mosaic, Flow Field, Radar Grid und Mountain Layers. Bei „Kein Muster“ wird die Musterdeckkraft ausgeblendet.

#### Rahmen

Der Rahmen wirkt auf die eigene Widget-Fläche und nicht nur auf den äußeren SAC-Container. Zur Auswahl stehen Kein, Durchgezogen, Gestrichelt und Gepunktet. Die Breite, Rundung und Farbe erscheinen nur bei aktivem Rahmenstil. Bei „Kein“ sind Rahmen und Rundung deaktiviert, die zuvor gespeicherten Werte bleiben erhalten.

#### Zurücksetzen

„Auf Standard zurücksetzen“ stellt die Styling-Defaults wieder her. Titel, Untertitel und deren Reihenfolge bleiben unverändert.

## 2. Methoden

Die Methoden werden auf der Header-Panel-Instanz im SAC-Skript aufgerufen.

| Methode (Parameter: Typ) | Rückgabe | Beschreibung |
|---|---|---|
| `getTitle()` | string | Aktueller Titel. |
| `setTitle(text: string)` | void | Titel setzen. |
| `getSubtitle()` | string | Aktueller Untertitel. |
| `setSubtitle(text: string)` | void | Untertitel setzen; leerer String blendet den Untertitel aus. |

```javascript
HeaderPanel_1.setTitle("Umsatzübersicht");
HeaderPanel_1.setSubtitle("Dezember 2026");
var title = HeaderPanel_1.getTitle();
```

## 3. Events

Das UI5 Header Panel stellt keine eigenen Script-Events bereit.

## 4. Versionshistorie

| Release-Version | Datum | Entwicklungsstand | Änderungen |
|---|---|---|---|
| 1.0.0 | 22.12.2026 | 0.3.0 | Erste produktive Version nach neuer SemVer-Regel. Titel, Untertitel, Ausrichtung, Theme-Farben, Farbverläufe, zehn Hintergrundmuster, eigener Widget-Rahmen und flaches Styling-Panel mit bedingter Sichtbarkeit der Rahmenoptionen. |
