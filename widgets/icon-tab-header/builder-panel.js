(function () {
  "use strict";

  const ELEMENT_TAG = "wzeller-ui5-icon-tab-header-builder";
  const DEFAULT_TABS = [
    { label: "Tab 1", key: "tab1", icon: "", items: [] },
    { label: "Tab 2", key: "tab2", icon: "", items: [] }
  ];
  const UI5_MODULES = [
    "sap/m/VBox", "sap/m/HBox", "sap/m/Text", "sap/m/Label", "sap/m/Input",
    "sap/m/Select", "sap/m/Button", "sap/m/Panel", "sap/m/Title", "sap/m/Toolbar",
    "sap/m/ToolbarSpacer", "sap/ui/core/Item"
  ];

  function parseTabs(value) {
    let parsed = value;
    if (typeof value === "string") {
      try {
        parsed = JSON.parse(value);
      } catch (error) {
        return cloneDefaultTabs();
      }
    }
    if (!Array.isArray(parsed)) {
      return cloneDefaultTabs();
    }
    return parsed.filter(function (item) { return item && typeof item === "object"; }).map(function (item) {
      return {
        label: String(item.label || ""),
        key: String(item.key || ""),
        icon: String(item.icon || ""),
        items: Array.isArray(item.items) ? item.items.filter(function (child) { return child && typeof child === "object"; }).map(function (child) {
          return { label: String(child.label || ""), key: String(child.key || ""), icon: String(child.icon || ""), items: [] };
        }) : []
      };
    });
  }

  function cloneDefaultTabs() {
    return DEFAULT_TABS.map(function (tab) { return Object.assign({}, tab, { items: [] }); });
  }

  function flattenTabs(tabs) {
    const result = [];
    tabs.forEach(function (tab) {
      result.push({ tab: tab, path: [tab.label] });
      (tab.items || []).forEach(function (child) {
        result.push({ tab: child, path: [tab.label, child.label] });
      });
    });
    return result;
  }

  function tabAtPath(tabs, parentIndex, childIndex) {
    if (parentIndex < 0 || !tabs[parentIndex]) {
      return null;
    }
    return childIndex < 0 ? tabs[parentIndex] : tabs[parentIndex].items[childIndex] || null;
  }

  function allKeys(tabs) {
    return flattenTabs(tabs).map(function (entry) { return entry.tab.key; });
  }

  function loadUi5() {
    function waitForUi5() {
      return new Promise(function (resolve, reject) {
        if (!window.sap || !window.sap.ui || !window.sap.ui.require) {
          reject(new Error("SAPUI5 module loader is unavailable."));
          return;
        }
        window.sap.ui.require(UI5_MODULES, function () {
          resolve(Array.prototype.slice.call(arguments));
        }, reject);
      });
    }

    if (window.sap && window.sap.ui && window.sap.ui.require) {
      return waitForUi5();
    }
    if (window.__wzellerUi5LoadPromise) {
      return window.__wzellerUi5LoadPromise.then(waitForUi5);
    }

    window.__wzellerUi5LoadPromise = new Promise(function (resolve, reject) {
      const script = document.createElement("script");
      script.id = "wzeller-sap-ui-bootstrap";
      script.src = "https://ui5.sap.com/resources/sap-ui-core.js";
      script.setAttribute("data-sap-ui-libs", "sap.m");
      script.setAttribute("data-sap-ui-async", "true");
      script.setAttribute("data-sap-ui-compatVersion", "edge");
      script.setAttribute("data-sap-ui-theme", "sap_horizon");
      script.addEventListener("load", function () {
        const core = window.sap.ui.getCore();
        if (core.isInitialized()) {
          resolve();
        } else {
          core.attachInit(resolve);
        }
      }, { once: true });
      script.addEventListener("error", function (error) { reject(error); }, { once: true });
      document.head.appendChild(script);
    });
    return window.__wzellerUi5LoadPromise.then(waitForUi5);
  }

  class Ui5IconTabHeaderBuilder extends HTMLElement {
    constructor() {
      super();
      this._values = { tabs: JSON.stringify(DEFAULT_TABS), selectedKey: "tab1" };
      this._tabs = cloneDefaultTabs();
      this._ui5 = null;
      this._rootControl = null;
      this._selectedKeyControl = null;
      this._container = document.createElement("div");
      this._container.className = "wzeller-ith-builder";
      this.style.display = "block";
      this._container.style.width = "100%";
      this._container.style.boxSizing = "border-box";
      this._container.style.padding = "8px 12px";
      this.appendChild(this._container);
      this._ready = loadUi5().then((modules) => {
        this._ui5 = this._mapUi5Modules(modules);
        this._render();
      }).catch((error) => {
        console.error("[UI5 Icon Tab Header Builder] SAPUI5 controls could not be loaded.", error);
      });
    }

    onCustomWidgetAfterUpdate(changedProperties) {
      const changes = changedProperties || {};
      const tabsChanged = Object.prototype.hasOwnProperty.call(changes, "tabs");
      if (tabsChanged) {
        this._tabs = parseTabs(changes.tabs);
        this._values.tabs = typeof changes.tabs === "string" ? changes.tabs : JSON.stringify(this._tabs);
      }
      if (Object.prototype.hasOwnProperty.call(changes, "selectedKey")) {
        this._values.selectedKey = String(changes.selectedKey || "");
      }
      if (this._ui5) {
        if (tabsChanged) {
          this._render();
        } else {
          this._refreshSelectedKeyItems();
        }
      }
    }

    set tabs(value) {
      this._values.tabs = value;
      this._tabs = parseTabs(value);
      this._render();
    }
    get tabs() { return this._values.tabs; }
    set selectedKey(value) {
      this._values.selectedKey = String(value || "");
      this._refreshSelectedKeyItems();
    }
    get selectedKey() { return this._values.selectedKey; }

    _mapUi5Modules(modules) {
      return {
        VBox: modules[0], HBox: modules[1], Text: modules[2], Label: modules[3], Input: modules[4],
        Select: modules[5], Button: modules[6], Panel: modules[7], Title: modules[8], Toolbar: modules[9],
        ToolbarSpacer: modules[10], Item: modules[11]
      };
    }

    _render() {
      if (!this._ui5) { return; }
      if (this._rootControl) {
        this._rootControl.destroy();
        this._rootControl = null;
      }
      this._selectedKeyControl = null;
      this._container.replaceChildren();

      const ui5 = this._ui5;
      const title = new ui5.Title({ text: "UI5 Icon Tab Header", level: "H4" });
      const selectedLabel = new ui5.Label({ text: "Aktiver Tab beim Start" });
      const entries = flattenTabs(this._tabs);
      const availableKeys = new Set(entries.map(function (entry) { return entry.tab.key; }));
      if (!availableKeys.has(this._values.selectedKey)) {
        this._values.selectedKey = entries.length ? entries[0].tab.key : "";
      }
      this._selectedKeyControl = new ui5.Select({
        width: "100%",
        enabled: entries.length > 0,
        selectedKey: this._values.selectedKey,
        items: this._makeSelectedItems(entries),
        change: (event) => {
          this._values.selectedKey = event.getSource().getSelectedKey();
          this._emitChanges({ selectedKey: this._values.selectedKey });
        }
      });
      selectedLabel.setLabelFor(this._selectedKeyControl);

      const addButton = new ui5.Button({
        text: "Tab hinzufügen", icon: "sap-icon://add", type: "Emphasized",
        press: () => this._addTab()
      });
      const tabsToolbar = new ui5.Toolbar({
        content: [new ui5.Title({ text: "Tabs", level: "H5" }), new ui5.ToolbarSpacer(), addButton]
      });
      const hint = new ui5.Text({
        text: "Unter-Tabs sind optional. Eltern-Tabs und Unter-Tabs können aktiv ausgewählt werden. Jeder Key muss eindeutig sein. Icons verwenden SAPUI5 Icon-URIs, zum Beispiel sap-icon://home.",
        wrapping: true
      });
      hint.addStyleClass("sapUiTinyMarginTop sapUiSmallMarginBottom");

      const content = [title, selectedLabel, this._selectedKeyControl, tabsToolbar, hint];
      if (!this._tabs.length) {
        content.push(new ui5.Text({ text: "Noch keine Tabs vorhanden.", wrapping: true }));
      } else {
        this._tabs.forEach((tab, parentIndex) => content.push(this._createTabPanel(tab, parentIndex)));
      }
      this._rootControl = new ui5.VBox({ width: "100%", items: content });
      this._rootControl.placeAt(this._container);
      window.sap.ui.getCore().applyChanges();
    }

    _makeSelectedItems(entries) {
      const ui5 = this._ui5;
      if (!entries.length) {
        return [new ui5.Item({ key: "", text: "Keine Tabs vorhanden", enabled: false })];
      }
      return entries.map(function (entry) {
        return new ui5.Item({ key: entry.tab.key, text: entry.path.join(" › ") + " (" + entry.tab.key + ")" });
      });
    }

    _refreshSelectedKeyItems() {
      if (!this._selectedKeyControl || !this._ui5) { return; }
      const entries = flattenTabs(this._tabs);
      const keys = new Set(entries.map(function (entry) { return entry.tab.key; }));
      if (!keys.has(this._values.selectedKey)) {
        this._values.selectedKey = entries.length ? entries[0].tab.key : "";
      }
      this._selectedKeyControl.destroyItems();
      this._makeSelectedItems(entries).forEach((item) => this._selectedKeyControl.addItem(item));
      this._selectedKeyControl.setEnabled(entries.length > 0);
      this._selectedKeyControl.setSelectedKey(this._values.selectedKey);
    }

    _createTabPanel(tab, parentIndex) {
      const ui5 = this._ui5;
      const actions = new ui5.Toolbar({
        content: [
          new ui5.Title({ text: "Eltern-Tab " + (parentIndex + 1), level: "H6" }),
          new ui5.ToolbarSpacer(),
          this._actionButton("Nach oben", "sap-icon://navigation-up-arrow", "up", parentIndex, -1, parentIndex === 0),
          this._actionButton("Nach unten", "sap-icon://navigation-down-arrow", "down", parentIndex, -1, parentIndex === this._tabs.length - 1),
          this._actionButton("Entfernen", "sap-icon://delete", "remove", parentIndex, -1, false, "Reject")
        ]
      });
      const fields = this._createFields(tab, parentIndex, -1);
      const addChild = new ui5.Button({
        text: "Unter-Tab hinzufügen", icon: "sap-icon://add", type: "Transparent",
        press: () => this._addChild(parentIndex)
      });
      const panelItems = [fields, addChild];
      if (tab.items.length) {
        tab.items.forEach((child, childIndex) => panelItems.push(this._createChildPanel(child, parentIndex, childIndex)));
      }
      return new ui5.Panel({
        width: "100%", expandable: false, headerToolbar: actions,
        content: [new ui5.VBox({ width: "100%", items: panelItems })]
      }).addStyleClass("sapUiTinyMarginTop");
    }

    _createChildPanel(tab, parentIndex, childIndex) {
      const ui5 = this._ui5;
      const actions = new ui5.Toolbar({
        content: [
          new ui5.Title({ text: "Unter-Tab " + (parentIndex + 1) + "." + (childIndex + 1), level: "H6" }),
          new ui5.ToolbarSpacer(),
          this._actionButton("Nach oben", "sap-icon://navigation-up-arrow", "up", parentIndex, childIndex, childIndex === 0),
          this._actionButton("Nach unten", "sap-icon://navigation-down-arrow", "down", parentIndex, childIndex, childIndex === tab.items.length - 1),
          this._actionButton("Entfernen", "sap-icon://delete", "remove", parentIndex, childIndex, false, "Reject")
        ]
      });
      return new ui5.Panel({
        width: "90%", expandable: false, headerToolbar: actions,
        content: [this._createFields(tab, parentIndex, childIndex)]
      }).addStyleClass("sapUiTinyMarginTop sapUiSmallMarginBegin");
    }

    _createFields(tab, parentIndex, childIndex) {
      const ui5 = this._ui5;
      const fieldNames = [
        ["Beschriftung", "label"], ["Key", "key"], ["Icon (optional)", "icon"]
      ];
      const fields = fieldNames.map(([labelText, fieldName]) => {
        const input = new ui5.Input({
          value: tab[fieldName] || "", width: "100%",
          placeholder: fieldName === "icon" ? "sap-icon://home" : "",
          change: (event) => this._onFieldChange(event, parentIndex, childIndex, fieldName)
        });
        if (fieldName === "key" || fieldName === "label") {
          input.setRequired(true);
        }
        const label = new ui5.Label({ text: labelText, labelFor: input });
        return new ui5.VBox({ width: "49%", items: [label, input] });
      });
      return new ui5.HBox({ width: "100%", wrap: "Wrap", items: fields }).addStyleClass("sapUiTinyMarginBottom");
    }

    _actionButton(text, icon, action, parentIndex, childIndex, disabled, type) {
      return new this._ui5.Button({
        icon: icon, type: type || "Transparent", enabled: !disabled,
        tooltip: text,
        press: () => this._onTabAction(action, parentIndex, childIndex)
      });
    }

    _onFieldChange(event, parentIndex, childIndex, fieldName) {
      const input = event.getSource();
      const value = input.getValue().trim();
      const tab = tabAtPath(this._tabs, parentIndex, childIndex);
      if (!tab) { return; }
      const oldKey = tab.key;
      tab[fieldName] = value;
      if (fieldName === "key") {
        const duplicate = allKeys(this._tabs).filter(function (key) { return key === value; }).length > 1;
        input.setValueState(duplicate ? "Error" : "None");
        input.setValueStateText(duplicate ? "Jeder Tab benötigt einen eindeutigen Key." : "");
        if (this._values.selectedKey === oldKey) {
          this._values.selectedKey = value;
        }
      }
      this._values.tabs = JSON.stringify(this._tabs);
      this._refreshSelectedKeyItems();
      this._emitChanges({ tabs: this._values.tabs, selectedKey: this._values.selectedKey });
    }

    _addTab() {
      const number = this._tabs.length + 1;
      const tab = this._createUniqueTab("Tab " + number, "tab" + number);
      this._tabs.push(tab);
      if (!this._values.selectedKey) { this._values.selectedKey = tab.key; }
      this._commitTabs();
    }

    _addChild(parentIndex) {
      const parent = this._tabs[parentIndex];
      if (!parent) { return; }
      const child = this._createUniqueTab("Unter-Tab " + (parent.items.length + 1), parent.key + "_sub" + (parent.items.length + 1));
      parent.items.push(child);
      this._commitTabs();
    }

    _createUniqueTab(label, suggestedKey) {
      const keys = new Set(allKeys(this._tabs));
      let key = suggestedKey;
      let suffix = 2;
      while (keys.has(key)) {
        key = suggestedKey + "_" + suffix;
        suffix += 1;
      }
      return { label: label, key: key, icon: "", items: [] };
    }

    _onTabAction(action, parentIndex, childIndex) {
      if (action === "add-child") { this._addChild(parentIndex); return; }
      const siblings = childIndex < 0 ? this._tabs : (this._tabs[parentIndex] && this._tabs[parentIndex].items);
      if (!siblings || !siblings[childIndex < 0 ? parentIndex : childIndex]) { return; }
      const index = childIndex < 0 ? parentIndex : childIndex;
      if (action === "remove") {
        const removedKeys = childIndex < 0
          ? flattenTabs([siblings[index]]).map(function (entry) { return entry.tab.key; })
          : [siblings[index].key];
        siblings.splice(index, 1);
        if (removedKeys.indexOf(this._values.selectedKey) !== -1) {
          const remaining = flattenTabs(this._tabs);
          this._values.selectedKey = remaining.length ? remaining[0].tab.key : "";
        }
      } else if (action === "up" && index > 0) {
        [siblings[index - 1], siblings[index]] = [siblings[index], siblings[index - 1]];
      } else if (action === "down" && index < siblings.length - 1) {
        [siblings[index + 1], siblings[index]] = [siblings[index], siblings[index + 1]];
      } else {
        return;
      }
      this._commitTabs();
    }

    _commitTabs() {
      this._values.tabs = JSON.stringify(this._tabs);
      this._render();
      this._emitChanges({ tabs: this._values.tabs, selectedKey: this._values.selectedKey });
    }

    _emitChanges(properties) {
      this._values = Object.assign({}, this._values, properties);
      this.dispatchEvent(new CustomEvent("propertiesChanged", { detail: { properties: properties } }));
    }
  }

  if (!customElements.get(ELEMENT_TAG)) {
    customElements.define(ELEMENT_TAG, Ui5IconTabHeaderBuilder);
  }
})();
