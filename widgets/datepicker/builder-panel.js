(function () {
    "use strict";
    const ELEMENT_TAG = "wzeller-ui5-datepicker-builder";
    const DEFAULTS = {
        format: "dd.MM.yyyy",
        enablerange: false,
        minDateValue: undefined,
        maxDateValue: undefined
    };
    const DATE_FORMATS = [
        { key: "dd.MM.yyyy", text: "DD.MM.YYYY" },
        { key: "yyyy-MM-dd", text: "YYYY-MM-DD" },
        { key: "MM/dd/yyyy", text: "MM/DD/YYYY" },
        { key: "MMM, yyyy", text: "MMM, YYYY" },
        { key: "yyyy", text: "YYYY" }
    ];
    function toBoolean(value) {
        return value === true || value === "true";
    }
    function normalizeDate(value) {
        if (value === undefined || value === null || value === "") {
            return undefined;
        }
        let date;
        if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
            const parts = value.split("-").map(Number);
            date = new Date(0);
            date.setFullYear(parts[0], parts[1] - 1, parts[2]);
            date.setHours(0, 0, 0, 0);
            if (date.getFullYear() !== parts[0] ||
                date.getMonth() !== parts[1] - 1 ||
                date.getDate() !== parts[2]) {
                throw new Error("Invalid date: " + value);
            }
        } else {
            date = new Date(value);
        }
        if (Number.isNaN(date.getTime())) {
            throw new Error("Invalid date: " + value);
        }
        date.setHours(0, 0, 0, 0);
        return date;
    }
    function cloneDate(value) {
        return value ? new Date(value.getTime()) : undefined;
    }
    function datesEqual(first, second) {
        if (!first && !second) return true;
        if (!first || !second) return false;
        return first.getTime() === second.getTime();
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
                console.debug("[UI5 Datepicker Builder] Theme source unavailable:", error);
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
                "sap/m/VBox",
                "sap/m/Title",
                "sap/m/Label",
                "sap/m/Select",
                "sap/m/CheckBox",
                "sap/m/DatePicker",
                "sap/ui/core/Item"
            ], (VBox, Title, Label, Select, CheckBox, DatePicker, Item) => {
                resolve({
                    VBox, Title, Label, Select,
                    CheckBox, DatePicker, Item
                });
            }, reject);
        }));
    }
    class Ui5DatepickerBuilder extends HTMLElement {
        constructor() {
            super();
            this._props = { ...DEFAULTS };
            this._modules = null;
            this._loading = false;
            this._disposed = false;
            this._layout = null;
            this._formatSelect = null;
            this._rangeCheckbox = null;
            this._minDatePicker = null;
            this._maxDatePicker = null;
            this._mount = document.createElement("div");
            this._mount.classList.add(
                "sapUiSmallMarginBeginEnd",
                "sapUiSmallMarginTopBottom"
            );
        }
        // SAC Lifecycle
        connectedCallback() {
            this._disposed = false;
            if (!this.contains(this._mount)) {
                this.appendChild(this._mount);
            }
            this._render();
        }
        disconnectedCallback() {
            this._disposed = true;
            this._destroyControls();
        }
        onCustomWidgetDestroy() {
            this._disposed = true;
            this._destroyControls();
        }
        onCustomWidgetBeforeUpdate(changedProperties) {
            this._updateProperties(changedProperties);
        }
        onCustomWidgetAfterUpdate(changedProperties) {
            this._updateProperties(changedProperties);
            this._render();
        }
        _updateProperties(changedProperties) {
            const changes = changedProperties || {};
            const nextProps = { ...this._props };
            Object.keys(changes).forEach((property) => {
                if (!Object.prototype.hasOwnProperty.call(DEFAULTS, property)) return;
                try {
                    if (property === "minDateValue" ||
                        property === "maxDateValue") {
                        nextProps[property] = normalizeDate(changes[property]);
                    } else if (property === "enablerange") {
                        nextProps[property] = toBoolean(changes[property]);
                    } else {
                        nextProps[property] = String(
                            changes[property] || DEFAULTS[property]
                        );
                    }
                } catch (error) {
                    console.error("[UI5 Datepicker Builder] Invalid property:", property, error);
                }
            });
            if (nextProps.minDateValue && nextProps.maxDateValue &&
                nextProps.minDateValue > nextProps.maxDateValue) {
                console.error("[UI5 Datepicker Builder] Minimum date exceeds maximum date.");
                nextProps.minDateValue = this._props.minDateValue;
                nextProps.maxDateValue = this._props.maxDateValue;
            }
            this._props = nextProps;
        }
        // Properties
        get format() {
            return this._props.format;
        }
        set format(value) {
            this._updateProperties({ format: value });
            this._render();
        }
        get enablerange() {
            return this._props.enablerange;
        }
        set enablerange(value) {
            this._updateProperties({ enablerange: value });
            this._render();
        }
        get minDateValue() {
            return cloneDate(this._props.minDateValue);
        }
        set minDateValue(value) {
            this._updateProperties({ minDateValue: value });
            this._render();
        }
        get maxDateValue() {
            return cloneDate(this._props.maxDateValue);
        }
        set maxDateValue(value) {
            this._updateProperties({ maxDateValue: value });
            this._render();
        }
        // Rendering
        _render() {
            if (this._disposed || !this.isConnected) return;
            if (this._layout) {
                try {
                    this._applyProperties();
                } catch (error) {
                    console.error("[UI5 Datepicker Builder] Rendering failed:", error);
                }
                return;
            }
            if (this._loading) return;
            if (this._modules) {
                try {
                    this._createControls();
                } catch (error) {
                    console.error("[UI5 Datepicker Builder] Control creation failed:", error);
                    this._destroyControls();
                }
                return;
            }
            this._loading = true;
            loadControls()
                .then((modules) => {
                    this._modules = modules;
                    if (this._disposed || !this.isConnected) return;
                    this._createControls();
                })
                .catch((error) => {
                    console.error("[UI5 Datepicker Builder] Initialization failed:", error);
                    this._destroyControls();
                    if (this.isConnected && !this._disposed) {
                        this._mount.textContent = "Builder-Panel konnte nicht geladen werden.";
                    }
                })
                .finally(() => {
                    this._loading = false;
                });
        }
        _createControls() {
            const { VBox, Title, Label, Select, CheckBox, DatePicker, Item } =
                this._modules;
            this._mount.replaceChildren();
            this._layout = new VBox({
                width: "100%"
            });
            const title = new Title({
                text: "Datepicker",
                level: "H3"
            });
            title.addStyleClass("sapUiTinyMarginBottom");
            this._layout.addItem(title);
            this._formatSelect = new Select({
                width: "100%",
                change: (event) => {
                    const item = event.getParameter("selectedItem");
                    if (!item) return;
                    this._commitProperties({
                        format: item.getKey()
                    });
                }
            });
            DATE_FORMATS.forEach((format) => {
                this._formatSelect.addItem(new Item({
                    key: format.key,
                    text: format.text
                }));
            });
            this._rangeCheckbox = new CheckBox({
                text: "Zeitraum-Auswahl aktivieren",
                select: (event) => {
                    this._commitProperties({
                        enablerange: event.getParameter("selected")
                    });
                }
            });
            this._minDatePicker = new DatePicker({
                width: "100%",
                displayFormat: "dd.MM.yyyy",
                change: (event) => {
                    this._onDateChange(event, "minDateValue");
                }
            });
            this._maxDatePicker = new DatePicker({
                width: "100%",
                displayFormat: "dd.MM.yyyy",
                change: (event) => {
                    this._onDateChange(event, "maxDateValue");
                }
            });
            const formatLabel = new Label({
                text: "Datumsformat",
                labelFor: this._formatSelect.getId()
            });
            formatLabel.addStyleClass("sapUiTinyMarginTop");
            const minLabel = new Label({
                text: "Minimaldatum",
                labelFor: this._minDatePicker.getId()
            });
            minLabel.addStyleClass("sapUiSmallMarginTop");
            const maxLabel = new Label({
                text: "Maximaldatum",
                labelFor: this._maxDatePicker.getId()
            });
            maxLabel.addStyleClass("sapUiSmallMarginTop");
            this._rangeCheckbox.addStyleClass("sapUiSmallMarginTop");
            this._layout.addItem(formatLabel);
            this._layout.addItem(this._formatSelect);
            this._layout.addItem(this._rangeCheckbox);
            this._layout.addItem(minLabel);
            this._layout.addItem(this._minDatePicker);
            this._layout.addItem(maxLabel);
            this._layout.addItem(this._maxDatePicker);
            this._applyProperties();
            this._layout.placeAt(this._mount);
        }
        _applyProperties() {
            if (!this._layout) return;
            const format = this._props.format;
            const availableFormat = this._formatSelect.getItems().some(
                (item) => item.getKey() === format
            );
            if (!availableFormat) {
                this._formatSelect.addItem(new this._modules.Item({
                    key: format,
                    text: format
                }));
            }
            this._formatSelect.setSelectedKey(format);
            this._rangeCheckbox.setSelected(this._props.enablerange);
            const minimum = this._props.minDateValue;
            const maximum = this._props.maxDateValue;
            if (!datesEqual(this._minDatePicker.getMaxDate(), maximum)) {
                this._minDatePicker.setMaxDate(cloneDate(maximum) || null);
            }
            if (!datesEqual(this._maxDatePicker.getMinDate(), minimum)) {
                this._maxDatePicker.setMinDate(cloneDate(minimum) || null);
            }
            if (!datesEqual(this._minDatePicker.getDateValue(), minimum)) {
                this._minDatePicker.setDateValue(cloneDate(minimum) || null);
            }
            if (!datesEqual(this._maxDatePicker.getDateValue(), maximum)) {
                this._maxDatePicker.setDateValue(cloneDate(maximum) || null);
            }
            this._minDatePicker.setValueState("None");
            this._maxDatePicker.setValueState("None");
        }
        _destroyControls() {
            const controls = [
                this._formatSelect,
                this._rangeCheckbox,
                this._minDatePicker,
                this._maxDatePicker
            ];
            controls.forEach((control) => {
                if (control && !control.getParent()) {
                    control.destroy();
                }
            });
            if (this._layout) {
                this._layout.destroy();
            }
            this._layout = null;
            this._formatSelect = null;
            this._rangeCheckbox = null;
            this._minDatePicker = null;
            this._maxDatePicker = null;
        }
        // User interaction
        _onDateChange(event, property) {
            const control = event.getSource();
            if (event.getParameter("valid") === false) {
                control.setValueState("Error");
                control.setValueStateText("Bitte ein gültiges Datum eingeben.");
                return;
            }
            try {
                const date = normalizeDate(control.getDateValue());
                const minimum = property === "minDateValue"
                    ? date : this._props.minDateValue;
                const maximum = property === "maxDateValue"
                    ? date : this._props.maxDateValue;
                if (minimum && maximum && minimum > maximum) {
                    control.setValueState("Error");
                    control.setValueStateText(
                        "Das Minimaldatum darf nicht nach dem Maximaldatum liegen."
                    );
                    return;
                }
                control.setValueState("None");
                this._commitProperties({
                    [property]: cloneDate(date)
                });
            } catch (error) {
                console.error("[UI5 Datepicker Builder] Date change failed:", error);
                control.setValueState("Error");
                control.setValueStateText("Ungültiges Datum.");
            }
        }
        // SAC Property Synchronization
        _commitProperties(properties) {
            this._updateProperties(properties);
            this._applyProperties();
            this.dispatchEvent(new CustomEvent("propertiesChanged", {
                detail: { properties }
            }));
        }
    }
    try {
        if (!customElements.get(ELEMENT_TAG)) {
            customElements.define(ELEMENT_TAG, Ui5DatepickerBuilder);
        }
    } catch (error) {
        console.error("[UI5 Datepicker Builder] Registration failed:", error);
        throw error;
    }
})();
