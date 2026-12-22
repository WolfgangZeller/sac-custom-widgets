# Message Strip

![](../img/sac-messagestrip.PNG)

## Beschreibung

Das MessageStrip Widget ist ein benutzerdefiniertes Widget für SAP Analytics Cloud auf Basis der SAPUI5-Komponente `sap.m.MessageStrip`.

Es stellt eine einfache Script-API bereit, um Informations-, Erfolgs-, Warn- oder Fehlermeldungen in SAC-Stories anzuzeigen. Alle Widget-Einstellungen können programmatisch über eine einzelne Methode `setProperties()` gesteuert werden. Es werden keine Events benötigt.

### Funktionen

- Nativer SAPUI5 MessageStrip
- Unterstützt alle Standard-Meldungstypen:
  - `Information`
  - `Success`
  - `Warning`
  - `Error`
- Optionale Anzeige eines Icons
- Optionaler Schließen-Button
- Optionales benutzerdefiniertes SAP-Icon
- Script-gesteuerte Konfiguration
- Schlanke Implementierung ohne externe Bibliotheken

---

## Methoden

### `setProperties(type, text, showIcon, showCloseButton, customIcon)`

Setzt alle Eigenschaften des MessageStrips.

| Parameter         | Typ       | Beschreibung                                                      |
|-------------------|-----------|-------------------------------------------------------------------|
| `type`            | `string`  | Meldungstyp (`Information`, `Success`, `Warning`, `Error`)        |
| `text`            | `string`  | Anzuzeigender Meldungstext                                        |
| `showIcon`        | `boolean` | Zeigt das Standard-Meldungs-Icon an                               |
| `showCloseButton` | `boolean` | Zeigt einen Schließen-Button an                                   |
| `customIcon`      | `string`  | Abweichendes SAPUI5-Icon (z. B. `sap-icon://message-information`) |

---

### `getType()`

Gibt den aktuell konfigurierten Meldungstyp zurück.

---

## Beispiel

```javascript
MessageStrip_1.setProperties(
    "Warning",
    "Der ausgewählte Zeitraum umfasst mehr als 24 Monate.",
    true,
    true,
    "sap-icon://alert"
);
```

```javascript
if (MessageStrip_1.getType() === "Warning") {

    Application.showMessage(
        ApplicationMessageType.Warning,
        "Bitte überprüfen Sie Ihre Auswahl."
    );

}
```