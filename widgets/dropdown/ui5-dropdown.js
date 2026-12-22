(function () {
    "use strict";
    const ELEMENT_TAG = "wzeller-ui5-dropdown";
    const COLOR_STYLE_ID = "wzeller-ui5-dropdown-color-styles";
    const DEFAULT_ITEMS = [
        { key: "value-1", text: "Wert 1", group: "Gruppe 1" },
        { key: "value-2", text: "Wert 2", group: "Gruppe 1" },
        { key: "value-3", text: "Wert 3", group: "Gruppe 2" }
    ];
    const DEFAULT_PROPS = {
        items: JSON.stringify(DEFAULT_ITEMS),
        selectedKey: "value-1",
        selectedText: "Wert 1",
        useTextColor: false,
        textColor: "#1D2D3E",
        useBackgroundColor: false,
        backgroundColor: "#FFFFFF"
    };
    function ensureColorStyles() {
        if (document.getElementById(COLOR_STYLE_ID)) return;
        const style = document.createElement("style");
        style.id = COLOR_STYLE_ID;
        style.textContent = `
            .wzeller-dropdown.wzeller-dropdown-text-color-enabled,
            .wzeller-dropdown.wzeller-dropdown-text-color-enabled .sapMSltLabel,
            .wzeller-dropdown.wzeller-dropdown-text-color-enabled .sapMSltArrow,
            .wzeller-dropdown.wzeller-dropdown-text-color-enabled .sapMSltArrow::before {
                color: var(--wzeller-dropdown-text-color) !important;
            }
            .wzeller-dropdown.wzeller-dropdown-background-color-enabled {
                background-color: var(--wzeller-dropdown-background-color) !important;
                background-image: none !important;
            }
            .wzeller-dropdown.wzeller-dropdown-background-color-enabled .sapMSltLabel,
            .wzeller-dropdown.wzeller-dropdown-background-color-enabled .sapMSltArrow {
                background-color: transparent !important;
                background-image: none !important;
            }
        `;
        document.head.appendChild(style);
    }
    function isValidHexColor(value) {
        return /^#[0-9a-fA-F]{6}$/.test(String(value || ""));
    }
    function toBoolean(value) {
        return value === true || value === "true";
    }
    function getExistingTheme() {
        const candidates = [window];
        if (window.parent && window.parent !== window) {
            candidates.push(window.parent);
        }
        for (const candidate of candidates) {
            try {
                if (candidate.sap && candidate.sap.ui &&
                    typeof candidate.sap.ui.getCore === "function") {
                    const theme = candidate.sap.ui.getCore()
                        .getConfiguration().getTheme();
                    if (theme) return theme;
                }
            } catch (error) {
                console.debug("[UI5 Dropdown] Theme source unavailable:", error);
            }
        }
        const classNames = [
            document.documentElement ? document.documentElement.className : "",
            document.body ? document.body.className : ""
        ];
        const match = classNames.join(" ").match(/sapUiTheme-([\w-]+)/);
        return match ? match[1] : "";
    }
    function loadUi5() {
        function waitForCoreInitialization() {
            return new Promise((resolve, reject) => {
                try {
                    const core = window.sap.ui.getCore();
                    if (core.isInitialized()) {
                        resolve();
                    } else {
                        core.attachInit(resolve);
                    }
                } catch (error) {
                    reject(error);
                }
            });
        }
        if (window.sap && window.sap.ui &&
            typeof window.sap.ui.require === "function" &&
            typeof window.sap.ui.getCore === "function") {
            return waitForCoreInitialization();
        }
        if (!window.__wzellerUi5LoadPromise) {
            window.__wzellerUi5LoadPromise = new Promise((resolve, reject) => {
                const existingScript = document.getElementById("wzeller-sap-ui-bootstrap");
                const onLoad = () => {
                    waitForCoreInitialization().then(resolve, reject);
                };
                const onError = () => {
                    reject(new Error("SAPUI5 bootstrap could not be loaded."));
                };
                if (existingScript) {
                    existingScript.addEventListener("load", onLoad, { once: true });
                    existingScript.addEventListener("error", onError, { once: true });
                    return;
                }
                const bootstrap = document.createElement("script");
                bootstrap.id = "wzeller-sap-ui-bootstrap";
                bootstrap.src = "https://ui5.sap.com/resources/sap-ui-core.js";
                bootstrap.setAttribute("data-sap-ui-libs", "sap.m");
                bootstrap.setAttribute("data-sap-ui-async", "true");
                bootstrap.setAttribute("data-sap-ui-compatVersion", "edge");
                bootstrap.setAttribute("data-sap-ui-theme", getExistingTheme() || "sap_horizon");
                bootstrap.addEventListener("load", onLoad, { once: true });
                bootstrap.addEventListener("error", onError, { once: true });
                document.head.appendChild(bootstrap);
            }).catch((error) => {
                delete window.__wzellerUi5LoadPromise;
                const bootstrap = document.getElementById("wzeller-sap-ui-bootstrap");
                if (bootstrap) bootstrap.remove();
                throw error;
            });
        }
        return window.__wzellerUi5LoadPromise;
    }
    function loadControls() {
        return loadUi5().then(() => new Promise((resolve, reject) => {
            window.sap.ui.require([
                "sap/m/Select",
                "sap/ui/core/Item",
                "sap/ui/core/SeparatorItem"
            ], (Select, Item, SeparatorItem) => {
                resolve({ Select, Item, SeparatorItem });
            }, reject);
        }));
    }
    function parseItems(value) {
        let entries;
        try {
            entries = Array.isArray(value) ? value : JSON.parse(String(value));
        } catch (error) {
            console.error("[UI5 Dropdown] Invalid items JSON:", error);
            return null;
        }
        if (!Array.isArray(entries)) {
            console.error("[UI5 Dropdown] Expected an array:", entries);
            return null;
        }
        const usedKeys = new Set();
        return entries.map((entry, index) => {
            const baseKey = entry && entry.key != null && String(entry.key).trim()
                ? String(entry.key).trim()
                : "item-" + (index + 1);
            let key = baseKey;
            let suffix = 2;
            while (usedKeys.has(key)) {
                key = baseKey + "-" + suffix++;
            }
            usedKeys.add(key);
            return {
                key: key,
                text: entry && entry.text != null ? String(entry.text) : "",
                group: entry && entry.group != null ? String(entry.group).trim() : ""
            };
        });
    }
    class Ui5Dropdown extends HTMLElement {
        constructor() {
            super();
            this._props = { ...DEFAULT_PROPS };
            this._items = DEFAULT_ITEMS.map((item) => ({ ...item }));
            this._control = null;
            this._modules = null;
            this._ui5LoadStarted = false;
            this._renderPending = false;
            this._disposed = false;
            this._renderedItems = null;
            this._mount = document.createElement("div");
            this._mount.style.width = "100%";
        }
        // SAC Lifecycle
        connectedCallback() {
            this._disposed = false;
            this.style.display = "block";
            this.style.width = "100%";
            if (!this.contains(this._mount)) {
                this.appendChild(this._mount);
            }
            this._render();
        }
        disconnectedCallback() {
            this._destroyControl();
        }
        onCustomWidgetDestroy() {
            this._destroyControl();
        }
        onCustomWidgetBeforeUpdate(changedProperties) {
            const changes = changedProperties || {};
            Object.keys(changes).forEach((property) => {
                if (Object.prototype.hasOwnProperty.call(DEFAULT_PROPS, property)) {
                    this._props[property] = changes[property];
                }
            });
        }
        onCustomWidgetAfterUpdate() {
            this._render();
        }
        _destroyControl() {
            this._disposed = true;
            this._renderPending = false;
            if (this._control) {
                this._control.destroy();
                this._control = null;
            }
            this._renderedItems = null;
        }
        // Properties
        get items() {
            return this._props.items;
        }
        set items(value) {
            const items = parseItems(value);
            if (!items) return;
            this._props.items = JSON.stringify(items);
            this._items = items;
            this._synchronizeSelection();
            this._render();
        }
        get selectedKey() {
            return this._props.selectedKey;
        }
        set selectedKey(value) {
            this._props.selectedKey = String(value == null ? "" : value);
            this._render();
        }
        get selectedText() {
            return this._props.selectedText;
        }
        set selectedText(value) {
            this._props.selectedText = String(value == null ? "" : value);
        }
        get useTextColor() {
            return toBoolean(this._props.useTextColor);
        }
        set useTextColor(value) {
            this._props.useTextColor = toBoolean(value);
            this._applyColorOptions();
        }
        get textColor() {
            return this._props.textColor;
        }
        set textColor(value) {
            this._props.textColor = String(value == null ? "" : value);
            this._applyColorOptions();
        }
        get useBackgroundColor() {
            return toBoolean(this._props.useBackgroundColor);
        }
        set useBackgroundColor(value) {
            this._props.useBackgroundColor = toBoolean(value);
            this._applyColorOptions();
        }
        get backgroundColor() {
            return this._props.backgroundColor;
        }
        set backgroundColor(value) {
            this._props.backgroundColor = String(value == null ? "" : value);
            this._applyColorOptions();
        }
        // Rendering
        _render() {
            if (this._disposed || !this.isConnected) return;
            if (this._ui5LoadStarted) {
                this._renderPending = true;
                return;
            }
            if (this._modules) {
                try {
                    this._createOrUpdateControl();
                } catch (error) {
                    console.error("[UI5 Dropdown] Rendering failed:", error);
                }
                return;
            }
            this._ui5LoadStarted = true;
            loadControls()
                .then((modules) => {
                    this._modules = modules;
                    if (this._disposed || !this.isConnected) return;
                    this._createOrUpdateControl();
                })
                .catch((error) => {
                    console.error("[UI5 Dropdown] UI5 initialization failed:", error);
                    if (this.isConnected && !this._disposed) {
                        this._mount.textContent = "SAPUI5 Dropdown konnte nicht geladen werden.";
                    }
                })
                .finally(() => {
                    this._ui5LoadStarted = false;
                    const pending = this._renderPending;
                    this._renderPending = false;
                    if (pending && this._modules &&
                        !this._disposed && this.isConnected) {
                        this._render();
                    }
                });
        }
        _createOrUpdateControl() {
            const items = parseItems(this._props.items);
            if (items) {
                this._items = items;
                this._props.items = JSON.stringify(items);
            }
            this._synchronizeSelection();
            ensureColorStyles();
            if (!this._control) {
                this._mount.replaceChildren();
                this._control = new this._modules.Select({
                    width: "100%",
                    forceSelection: true,
                    change: this._onChange.bind(this)
                });
                this._control.addStyleClass("wzeller-dropdown");
                this._control.addEventDelegate({
                    onAfterRendering: () => {
                        this._applyColorOptions();
                    }
                });
                this._updateItems();
                this._control.setSelectedKey(this._props.selectedKey);
                this._control.placeAt(this._mount);
            } else {
                this._updateItems();
                if (this._control.getSelectedKey() !== this._props.selectedKey) {
                    this._control.setSelectedKey(this._props.selectedKey);
                }
            }
            this._applyColorOptions();
        }
        _updateItems() {
            const serializedItems = JSON.stringify(this._items);
            if (serializedItems === this._renderedItems) return;
            this._control.destroyItems();
            const groups = new Map();
            this._items.forEach((item) => {
                if (!groups.has(item.group)) {
                    groups.set(item.group, []);
                }
                groups.get(item.group).push(item);
            });
            groups.forEach((items, group) => {
                if (group) {
                    this._control.addItem(new this._modules.SeparatorItem({
                        text: group
                    }));
                }
                items.forEach((item) => {
                    this._control.addItem(new this._modules.Item({
                        key: item.key,
                        text: item.text
                    }));
                });
            });
            this._renderedItems = serializedItems;
        }
        _synchronizeSelection() {
            const selectedItem =
                this._items.find((item) => item.key === this._props.selectedKey) ||
                this._items[0];
            this._props.selectedKey = selectedItem ? selectedItem.key : "";
            this._props.selectedText = selectedItem ? selectedItem.text : "";
        }
        // Styling
        _applyColorOptions() {
            if (!this._control) return;
            const domRef = this._control.getDomRef();
            if (!domRef) return;
            try {
                ensureColorStyles();
                const useTextColor =
                    toBoolean(this._props.useTextColor) &&
                    isValidHexColor(this._props.textColor);
                const useBackgroundColor =
                    toBoolean(this._props.useBackgroundColor) &&
                    isValidHexColor(this._props.backgroundColor);
                domRef.classList.toggle(
                    "wzeller-dropdown-text-color-enabled",
                    useTextColor
                );
                domRef.classList.toggle(
                    "wzeller-dropdown-background-color-enabled",
                    useBackgroundColor
                );
                if (useTextColor) {
                    domRef.style.setProperty(
                        "--wzeller-dropdown-text-color",
                        this._props.textColor
                    );
                } else {
                    domRef.style.removeProperty("--wzeller-dropdown-text-color");
                }
                if (useBackgroundColor) {
                    domRef.style.setProperty(
                        "--wzeller-dropdown-background-color",
                        this._props.backgroundColor
                    );
                } else {
                    domRef.style.removeProperty("--wzeller-dropdown-background-color");
                }
            } catch (error) {
                console.error("[UI5 Dropdown] Applying color options failed:", error);
            }
        }
        // Public methods
        getSelectedKey() {
            return this._props.selectedKey || undefined;
        }
        getSelectedText() {
            return this._props.selectedKey
                ? this._props.selectedText
                : undefined;
        }
        setSelectedKey(value) {
            const key = String(value == null ? "" : value);
            const item = this._items.find((entry) => entry.key === key);
            if (!item) return;
            this._props.selectedKey = item.key;
            this._props.selectedText = item.text;
            if (this._control) {
                this._control.setSelectedKey(item.key);
            }
            this._notifySelection();
        }
        addItem(key, text, group) {
            const itemKey = String(key == null ? "" : key).trim();
            if (!itemKey) return;
            const itemText = text == null ? itemKey : String(text);
            if (this._items.some((item) =>
                item.key === itemKey || item.text === itemText)) return;
            this._items.push({
                key: itemKey,
                text: itemText,
                group: String(group == null ? "" : group).trim()
            });
            this._commitItems();
        }
        removeItem(key) {
            const itemKey = String(key == null ? "" : key);
            const index = this._items.findIndex((item) => item.key === itemKey);
            if (index < 0) return;
            this._items.splice(index, 1);
            this._commitItems();
        }
        removeAllItems() {
            if (!this._items.length) return;
            this._items = [];
            this._commitItems();
        }
        // SAC Events
        _commitItems() {
            this._props.items = JSON.stringify(this._items);
            this._synchronizeSelection();
            this._render();
            this._emitProperties({
                items: this._props.items,
                selectedKey: this._props.selectedKey,
                selectedText: this._props.selectedText
            });
        }
        _onChange(event) {
            const item = event.getParameter("selectedItem");
            if (!item) return;
            const selectedItem = this._items.find((entry) =>
                entry.key === item.getKey());
            if (!selectedItem) return;
            this._props.selectedKey = selectedItem.key;
            this._props.selectedText = selectedItem.text;
            this._notifySelection();
            this.dispatchEvent(new CustomEvent("onSelect", {
                detail: {
                    key: this._props.selectedKey,
                    text: this._props.selectedText
                }
            }));
        }
        _notifySelection() {
            this._emitProperties({
                selectedKey: this._props.selectedKey,
                selectedText: this._props.selectedText
            });
        }
        _emitProperties(properties) {
            this.dispatchEvent(new CustomEvent("propertiesChanged", {
                detail: { properties }
            }));
        }
    }
    try {
        if (!customElements.get(ELEMENT_TAG)) {
            customElements.define(ELEMENT_TAG, Ui5Dropdown);
            console.info("[UI5 Dropdown] Registered:", ELEMENT_TAG);
        }
    } catch (error) {
        console.error("[UI5 Dropdown] Registration failed:", error);
        throw error;
    }
})();
