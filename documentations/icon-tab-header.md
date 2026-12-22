# UI5 Icon Tab Header

## Beschreibung

Das Custom Widget stellt den SAPUI5-Control `sap.m.IconTabHeader` für SAP Analytics Cloud als eigenständige Tab-Leiste (Standalone Bar) bereit. Anders als `sap.m.IconTabBar` und dem SAC-Standard-Widget `Register` enthält es keinen Content-Bereich für die ausgewählten Tabs. Es füllt die verfügbare Breite seines Widget-Containers. Die Höhe bleibt die natürliche, vom UI5-Control und Theme bestimmte Höhe. Tabs und optionale Unter-Tabs werden im Builder-Panel konfiguriert; Beschriftung, eindeutiger Key und optionales SAPUI5-Icon werden je Tab gepflegt.

Das Styling-Panel bietet drei optionale Farben: eine für alle Tab-Beschriftungen und Icons, eine für den aktiven Tab einschließlich Markierung und eine für den Hintergrund des gesamten Headers. Bei nicht aktivierten Optionen bleibt das SAPUI5-Theme maßgeblich.

![](../img/sac-icon-tab-header.PNG)

## Methoden

| Methode               | Beschreibung                                                                                                                                                                  |
|-----------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `setSelectedKey(key)` | Aktiviert den Tab oder Unter-Tab mit diesem Key. Gibt `true` zurück, wenn ein entsprechender Tab existiert, sonst `false`.                                                    |
| `getSelectedKey()`    | Gibt den Key des aktuell aktiven Tabs oder Unter-Tabs zurück.                                                                                                                 |
| `getSelectedText()`   | Gibt die Beschriftung des aktuell aktiven Tabs oder Unter-Tabs zurück.                                                                                                        |
| `getActiveTab()`      | Gibt ein Objekt mit `key`, `label`, `icon` und `parentKey` des aktiven Tabs zurück. Bei einem Eltern-Tab ist `parentKey` leer. Wenn kein Tab aktiv ist, sind alle Werte leer. |

## Events

| Event      | Beschreibung                                                                                                                                                                         |
|------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `onSelect` | Wird bei Auswahl eines Tabs oder Unter-Tabs ausgelöst. Das SAC-Event enthält keine Parameter. Den Key und die Beschriftung über `getSelectedKey()` und `getSelectedText()` auslesen. |

## Versionshistorie

| Version   | Änderung                                                                                                         |
|-----------|------------------------------------------------------------------------------------------------------------------|
| `26.12.0` | Completion-Version: drei optionale Farbeinstellungen, kompaktes Styling-Panel, Containerbreite und SAC-Methoden. |
| `26.12.1` | Methode `getActiveTab()` ergänzt.                                                                                |