(function () {
  "use strict";

  const ELEMENT_TAG = "wzeller-ui5-icon-tab-header";
  const DEFAULT_TABS = [
    { label: "Tab 1", key: "tab1", icon: "", items: [] },
    { label: "Tab 2", key: "tab2", icon: "", items: [] }
  ];
  const COLOR_STYLE_ID = "wzeller-ui5-icon-tab-header-color-styles";

  function ensureColorStyles() {
    if (document.getElementById(COLOR_STYLE_ID)) {
      return;
    }

    const style = document.createElement("style");
    style.id = COLOR_STYLE_ID;
    style.textContent = `
      .wzeller-ith-header.wzeller-ith-tab-color-enabled .sapMITBFilter .sapMITBText,
      .wzeller-ith-header.wzeller-ith-tab-color-enabled .sapMITBFilter .sapMITBFilterIcon,
      .wzeller-ith-header.wzeller-ith-tab-color-enabled .sapMITBFilter .sapUiIcon {
        color: var(--wzeller-ith-tab-color) !important;
      }
      .wzeller-ith-header.wzeller-ith-active-color-enabled .sapMITBSelected .sapMITBText,
      .wzeller-ith-header.wzeller-ith-active-color-enabled .sapMITBSelected .sapMITBFilterIcon,
      .wzeller-ith-header.wzeller-ith-active-color-enabled .sapMITBSelected .sapUiIcon {
        color: var(--wzeller-ith-active-color) !important;
      }
      .wzeller-ith-header.wzeller-ith-active-color-enabled .sapMITBSelected .sapMITBContentArrow {
        border-bottom-color: var(--wzeller-ith-active-color) !important;
      }
      .wzeller-ith-header.wzeller-ith-active-color-enabled .sapMITBSelected .sapMITBContentArrow::after {
        background-color: var(--wzeller-ith-active-color) !important;
      }
      .wzeller-ith-header.wzeller-ith-header-background-enabled,
      .wzeller-ith-header.wzeller-ith-header-background-enabled .sapMITHWrapper,
      .wzeller-ith-header.wzeller-ith-header-background-enabled .sapMITBHeadContainer,
      .wzeller-ith-header.wzeller-ith-header-background-enabled .sapMITBHead {
        background-color: var(--wzeller-ith-header-background-color) !important;
      }
      .wzeller-ith-header.wzeller-ith-tab-text-size-enabled .sapMITBFilter .sapMITBText {
        font-size: var(--wzeller-ith-tab-text-size) !important;
      }
      .wzeller-ith-header.wzeller-ith-tab-icon-size-enabled .sapMITBFilter .sapMITBFilterIcon,
      .wzeller-ith-header.wzeller-ith-tab-icon-size-enabled .sapMITBFilter .sapUiIcon {
        font-size: var(--wzeller-ith-tab-icon-size) !important;
      }
    `;
    document.head.appendChild(style);
  }

  function isValidHexColor(value) {
    return /^#[0-9a-fA-F]{6}$/.test(String(value || ""));
  }

  function getExistingTheme() {
    const candidates = [window];
    try {
      if (window.parent && window.parent !== window) {
        candidates.push(window.parent);
      }
    } catch (error) {
      // Access to a cross-origin parent may be restricted by the browser.
    }

    for (const candidate of candidates) {
      try {
        if (candidate.sap && candidate.sap.ui && candidate.sap.ui.getCore) {
          const theme = candidate.sap.ui.getCore().getConfiguration().getTheme();
          if (theme) {
            return theme;
          }
        }
      } catch (error) {
        // Continue with the next accessible theme source.
      }
    }

    const classNames = [];
    if (document.documentElement) {
      classNames.push(document.documentElement.className || "");
    }
    if (document.body) {
      classNames.push(document.body.className || "");
    }

    const match = classNames.join(" ").match(/sapUiTheme-([\w-]+)/);
    return match ? match[1] : "";
  }

  function loadUi5() {
    function waitForCoreInitialization() {
      return new Promise(function (resolve) {
        const core = window.sap.ui.getCore();
        if (core.isInitialized()) {
          resolve();
        } else {
          core.attachInit(resolve);
        }
      });
    }

    if (window.sap && window.sap.ui && window.sap.ui.require) {
      return waitForCoreInitialization();
    }

    if (!window.__wzellerUi5LoadPromise) {
      window.__wzellerUi5LoadPromise = new Promise(function (resolve, reject) {
        const existingScript = document.getElementById("wzeller-sap-ui-bootstrap");
        if (existingScript) {
          if (window.sap && window.sap.ui && window.sap.ui.getCore) {
            waitForCoreInitialization().then(resolve, reject);
          } else {
            existingScript.addEventListener("load", function () {
              waitForCoreInitialization().then(resolve, reject);
            }, { once: true });
            existingScript.addEventListener("error", reject, { once: true });
          }
          return;
        }

        const bootstrap = document.createElement("script");
        const detectedTheme = getExistingTheme();
        bootstrap.id = "wzeller-sap-ui-bootstrap";
        bootstrap.src = "https://ui5.sap.com/resources/sap-ui-core.js";
        bootstrap.setAttribute("data-sap-ui-libs", "sap.m");
        bootstrap.setAttribute("data-sap-ui-async", "true");
        bootstrap.setAttribute("data-sap-ui-compatVersion", "edge");
        bootstrap.setAttribute("data-sap-ui-theme", detectedTheme || "sap_horizon");
        bootstrap.addEventListener("load", function () {
          waitForCoreInitialization().then(resolve, reject);
        }, { once: true });
        bootstrap.addEventListener("error", reject, { once: true });
        document.head.appendChild(bootstrap);
      });
    }

    return window.__wzellerUi5LoadPromise;
  }

  function parseTabs(value) {
    let parsed = value;
    if (typeof value === "string") {
      try {
        parsed = JSON.parse(value);
      } catch (error) {
        return DEFAULT_TABS.map(function (tab) { return Object.assign({}, tab); });
      }
    }

    if (!Array.isArray(parsed)) {
      return DEFAULT_TABS.map(function (tab) { return Object.assign({}, tab); });
    }

    const seenKeys = new Set();
    function normalizeList(list, allowChildren) {
      const result = [];
      list.forEach(function (item) {
        if (!item || typeof item !== "object") {
          return;
        }

        const label = String(item.label || "").trim();
        let key = String(item.key || "").trim();
        const icon = String(item.icon || "").trim();
        if (!label || !key) {
          return;
        }

        if (seenKeys.has(key)) {
          const baseKey = key;
          let suffix = 2;
          while (seenKeys.has(baseKey + "_" + suffix)) {
            suffix += 1;
          }
          key = baseKey + "_" + suffix;
        }
        seenKeys.add(key);

        const tab = { label: label, key: key, icon: icon, items: [] };
        if (allowChildren && Array.isArray(item.items)) {
          tab.items = normalizeList(item.items, false);
        }
        result.push(tab);
      });
      return result;
    }

    return normalizeList(parsed, true);
  }

  function flattenTabs(tabs) {
    const result = [];
    tabs.forEach(function (tab) {
      result.push(tab);
      (tab.items || []).forEach(function (child) { result.push(child); });
    });
    return result;
  }

  class Ui5IconTabHeader extends HTMLElement {
    constructor() {
      super();
      this._props = {
        tabs: JSON.stringify(DEFAULT_TABS),
        selectedKey: "tab1",
        useTextIconColor: false,
        tabColor: "#1D2D3E",
        activeTabColor: "#0070F2",
        useHeaderBackgroundColor: false,
        headerBackgroundColor: "#FFFFFF",
        useTabTextSize: false,
        tabTextSize: 14,
        useTabIconSize: false,
        tabIconSize: 24
      };
      this._selectedKey = "";
      this._control = null;
      this._ui5LoadStarted = false;
      this._renderPending = false;
      this._disposed = false;
      this._legacySelectionTargets = new WeakSet();

      this.style.display = "block";
      this.style.width = "100%";
      this._mount = document.createElement("div");
      this._mount.style.width = "100%";
      this._mount.style.minHeight = "2.5rem";
      this.appendChild(this._mount);
    }

    connectedCallback() {
      this._disposed = false;
      this._render();
    }

    disconnectedCallback() {
      this._disposed = true;
      if (this._control) {
        this._control.destroy();
        this._control = null;
      }
    }

    onCustomWidgetBeforeUpdate(changedProperties) {
      this._props = Object.assign({}, this._props, changedProperties || {});
    }

    onCustomWidgetAfterUpdate() {
      this._render();
    }

    get useTextIconColor() {
      return this._props.useTextIconColor === true || this._props.useTextIconColor === "true";
    }

    get tabColor() {
      return this._props.tabColor;
    }

    set tabColor(value) {
      this._props.tabColor = String(value || "");
      this._applyColorOptions();
    }

    set useTextIconColor(value) {
      this._props.useTextIconColor = value === true || value === "true";
      this._applyColorOptions();
    }

    get activeTabColor() {
      return this._props.activeTabColor;
    }

    set activeTabColor(value) {
      this._props.activeTabColor = String(value || "");
      this._applyColorOptions();
    }

    get useHeaderBackgroundColor() {
      return this._props.useHeaderBackgroundColor === true || this._props.useHeaderBackgroundColor === "true";
    }

    set useHeaderBackgroundColor(value) {
      this._props.useHeaderBackgroundColor = value === true || value === "true";
      this._applyColorOptions();
    }

    get headerBackgroundColor() {
      return this._props.headerBackgroundColor;
    }

    set headerBackgroundColor(value) {
      this._props.headerBackgroundColor = String(value || "");
      this._applyColorOptions();
    }

    get useTabTextSize() {
      return this._props.useTabTextSize === true || this._props.useTabTextSize === "true";
    }

    set useTabTextSize(value) {
      this._props.useTabTextSize = value === true || value === "true";
      this._applySizeOptions();
    }

    get tabTextSize() {
      return Number(this._props.tabTextSize);
    }

    set tabTextSize(value) {
      this._props.tabTextSize = Number(value);
      this._applySizeOptions();
    }

    get useTabIconSize() {
      return this._props.useTabIconSize === true || this._props.useTabIconSize === "true";
    }

    set useTabIconSize(value) {
      this._props.useTabIconSize = value === true || value === "true";
      this._applySizeOptions();
    }

    get tabIconSize() {
      return Number(this._props.tabIconSize);
    }

    set tabIconSize(value) {
      this._props.tabIconSize = Number(value);
      this._applySizeOptions();
    }

    set tabs(value) {
      this._props.tabs = value;
      this._render();
    }

    get tabs() {
      return this._props.tabs;
    }

    set selectedKey(value) {
      this._props.selectedKey = String(value == null ? "" : value);
      this._selectedKey = this._props.selectedKey;
      this._render();
    }

    get selectedKey() {
      return this._props.selectedKey;
    }

    setSelectedKey(key) {
      const normalizedKey = String(key == null ? "" : key);
      const found = flattenTabs(parseTabs(this._props.tabs)).some(function (tab) {
        return tab.key === normalizedKey;
      });
      if (!found) {
        return false;
      }

      this._selectedKey = normalizedKey;
      this._props.selectedKey = normalizedKey;
      if (this._control) {
        this._control.setSelectedKey(normalizedKey);
      }
      this._notifySelectedKeyChanged();
      return true;
    }

    getSelectedKey() {
      if (this._control) {
        const key = this._control.getSelectedKey();
        if (key) {
          this._selectedKey = key;
        }
      }
      return this._selectedKey;
    }

    getSelectedText() {
      const selectedKey = this.getSelectedKey();
      const selectedTab = flattenTabs(parseTabs(this._props.tabs)).find(function (tab) {
        return tab.key === selectedKey;
      });
      return selectedTab ? selectedTab.label : "";
    }

    getActiveTab() {
      const selectedKey = this.getSelectedKey();
      const tabs = parseTabs(this._props.tabs);

      for (const tab of tabs) {
        if (tab.key === selectedKey) {
          return {
            key: tab.key,
            label: tab.label,
            icon: tab.icon || "",
            parentKey: ""
          };
        }

        for (const child of tab.items || []) {
          if (child.key === selectedKey) {
            return {
              key: child.key,
              label: child.label,
              icon: child.icon || "",
              parentKey: tab.key
            };
          }
        }
      }

      return { key: "", label: "", icon: "", parentKey: "" };
    }

    _render() {
      if (!this.isConnected) {
        return;
      }
      if (this._ui5LoadStarted) {
        this._renderPending = true;
        return;
      }

      this._ui5LoadStarted = true;
      loadUi5()
        .then(() => {
          if (this._disposed || !this.isConnected) {
            this._ui5LoadStarted = false;
            return;
          }

          window.sap.ui.require(
            ["sap/m/IconTabHeader", "sap/m/IconTabFilter"],
            (IconTabHeader, IconTabFilter) => {
              if (this._disposed || !this.isConnected) {
                this._ui5LoadStarted = false;
                return;
              }
              try {
                this._createOrUpdateControl(IconTabHeader, IconTabFilter);
              } catch (error) {
                console.error("[UI5 Icon Tab Header] Fehler beim Erzeugen des IconTabHeader:", error);
                this._showLoadError();
              } finally {
                this._ui5LoadStarted = false;
                if (this._renderPending) {
                  this._renderPending = false;
                  this._render();
                }
              }
            },
            (error) => {
              this._ui5LoadStarted = false;
              console.error("[UI5 Icon Tab Header] UI5-Module konnten nicht geladen werden:", error);
              this._showLoadError();
            }
          );
        })
        .catch((error) => {
          this._ui5LoadStarted = false;
          console.error("[UI5 Icon Tab Header] SAPUI5 konnte nicht initialisiert werden:", error);
          this._showLoadError();
        });
    }

    _createOrUpdateControl(IconTabHeader, IconTabFilter) {
      ensureColorStyles();
      const tabs = parseTabs(this._props.tabs);
      const flattened = flattenTabs(tabs);
      const preferredKey = String(this._props.selectedKey || this._selectedKey || "");
      const selectedKey = flattened.some(function (tab) { return tab.key === preferredKey; })
        ? preferredKey
        : (flattened[0] ? flattened[0].key : "");

      if (!this._control) {
        this._control = new IconTabHeader({
          select: (event) => {
            this._selectedKey = event.getParameter("key") || "";
            this._props.selectedKey = this._selectedKey;
            this._notifySelectedKeyChanged();
            this.dispatchEvent(new Event("onSelect"));
          },
          mode: "Inline"
        });
        this._control.addStyleClass("wzeller-ith-header");
        this._control.addEventDelegate({
          onAfterRendering: () => {
            this._fitControlToMount();
            this._applyColorOptions();
            this._applySizeOptions();
          }
        });
        this._control.placeAt(this._mount);
      }

      this._control.destroyItems();
      tabs.forEach(function (tab) {
        this._control.addItem(this._createFilter(IconTabFilter, tab));
      }, this);

      this._mount.style.width = "100%";
      this._mount.style.boxSizing = "border-box";
      this._applyColorOptions();
      this._applySizeOptions();
      this._selectedKey = selectedKey;
      this._props.selectedKey = selectedKey;
      if (selectedKey) {
        this._control.setSelectedKey(selectedKey);
      }
      this._control.invalidate();
    }

    _applyColorOptions() {
      if (!this._control) {
        return;
      }

      const domRef = this._control.getDomRef();
      if (!domRef) {
        return;
      }

      const useTextIconColor = (this._props.useTextIconColor === true || this._props.useTextIconColor === "true");
      const useTabColor = useTextIconColor &&
        isValidHexColor(this._props.tabColor);
      const useActiveTabColor = useTextIconColor &&
        isValidHexColor(this._props.activeTabColor);
      const useHeaderBackgroundColor = (this._props.useHeaderBackgroundColor === true || this._props.useHeaderBackgroundColor === "true") &&
        isValidHexColor(this._props.headerBackgroundColor);

      domRef.classList.toggle("wzeller-ith-tab-color-enabled", useTabColor);
      domRef.classList.toggle("wzeller-ith-active-color-enabled", useActiveTabColor);
      domRef.classList.toggle("wzeller-ith-header-background-enabled", useHeaderBackgroundColor);

      if (useTabColor) {
        domRef.style.setProperty("--wzeller-ith-tab-color", this._props.tabColor);
      } else {
        domRef.style.removeProperty("--wzeller-ith-tab-color");
      }
      if (useActiveTabColor) {
        domRef.style.setProperty("--wzeller-ith-active-color", this._props.activeTabColor);
      } else {
        domRef.style.removeProperty("--wzeller-ith-active-color");
      }
      if (useHeaderBackgroundColor) {
        domRef.style.setProperty("--wzeller-ith-header-background-color", this._props.headerBackgroundColor);
      } else {
        domRef.style.removeProperty("--wzeller-ith-header-background-color");
      }
    }

    _applySizeOptions() {
      if (!this._control) {
        return;
      }

      const domRef = this._control.getDomRef();
      if (!domRef) {
        return;
      }

      const textSize = Number(this._props.tabTextSize);
      const iconSize = Number(this._props.tabIconSize);
      const useTabTextSize = (this._props.useTabTextSize === true || this._props.useTabTextSize === "true") &&
        Number.isInteger(textSize) && textSize >= 10 && textSize <= 24;
      const useTabIconSize = (this._props.useTabIconSize === true || this._props.useTabIconSize === "true") &&
        Number.isInteger(iconSize) && iconSize >= 12 && iconSize <= 48;

      domRef.classList.toggle("wzeller-ith-tab-text-size-enabled", useTabTextSize);
      domRef.classList.toggle("wzeller-ith-tab-icon-size-enabled", useTabIconSize);

      if (useTabTextSize) {
        domRef.style.setProperty("--wzeller-ith-tab-text-size", textSize + "px");
      } else {
        domRef.style.removeProperty("--wzeller-ith-tab-text-size");
      }
      if (useTabIconSize) {
        domRef.style.setProperty("--wzeller-ith-tab-icon-size", iconSize + "px");
      } else {
        domRef.style.removeProperty("--wzeller-ith-tab-icon-size");
      }
    }

    _createFilter(IconTabFilter, tab) {
      const settings = {
        text: tab.label,
        key: tab.key
      };
      if (tab.icon) {
        settings.icon = tab.icon;
      }

      const filter = new IconTabFilter(settings);
      if (typeof filter.setInteractionMode === "function") {
        filter.setInteractionMode("Select");
      }
      filter.addEventDelegate({
        onAfterRendering: () => {
          if (typeof filter.setInteractionMode !== "function" && filter.getItems().length > 0) {
            this._attachLegacyParentSelection(filter);
          }
        }
      });
      (tab.items || []).forEach(function (child) {
        filter.addItem(this._createFilter(IconTabFilter, child));
      }, this);
      return filter;
    }

    _attachLegacyParentSelection(filter) {
      const filterDom = filter.getDomRef();
      if (!filterDom || this._legacySelectionTargets.has(filterDom)) {
        return;
      }

      this._legacySelectionTargets.add(filterDom);
      filterDom.addEventListener("click", (event) => {
        if (event.target.closest(".sapMITBFilterExpandBtn, .sapMITBContentArrow")) {
          return;
        }

        const key = filter.getKey();
        if (!key || this.getSelectedKey() === key) {
          return;
        }

        this._selectedKey = key;
        this._props.selectedKey = key;
        if (this._control) {
          this._control.setSelectedKey(key);
        }
        this._notifySelectedKeyChanged();
        this.dispatchEvent(new Event("onSelect"));
      });
    }

    _notifySelectedKeyChanged() {
      this.dispatchEvent(new CustomEvent("propertiesChanged", {
        detail: {
          properties: {
            selectedKey: this._selectedKey
          }
        }
      }));
    }

    _fitControlToMount() {
      if (!this._control) {
        return;
      }
      const controlDom = this._control.getDomRef();
      if (controlDom) {
        controlDom.style.width = "100%";
        controlDom.style.boxSizing = "border-box";
        this._applyColorOptions();
      }
    }

    _showLoadError() {
      this._mount.textContent = "Der SAPUI5 Icon Tab Header konnte nicht geladen werden.";
      this._mount.setAttribute("role", "alert");
      this._mount.style.fontFamily = "Arial, sans-serif";
      this._mount.style.fontSize = "0.875rem";
    }
  }

  if (!customElements.get(ELEMENT_TAG)) {
    customElements.define(ELEMENT_TAG, Ui5IconTabHeader);
  }
})();
