(function () {
    "use strict";
    const ELEMENT_TAG = "wzeller-ui5-datepicker";
    const DEFAULT_PROPS = {
        dateValue: undefined,
        secondDateValue: undefined,
        format: "dd.MM.yyyy",
        enablerange: false,
        minDateValue: undefined,
        maxDateValue: undefined,
        useTextColor: false,
        textColor: "#1D2D3E",
        useBackgroundColor: false,
        backgroundColor: "#FFFFFF"
    };
    const DATE_PROPERTIES = [
        "dateValue",
        "secondDateValue",
        "minDateValue",
        "maxDateValue"
    ];
    const VALUE_STATES = [
        "None", "Success", "Warning", "Error", "Information"
    ];
    function toBoolean(value) {
        return value === true || value === "true";
    }
    function isValidHexColor(value) {
        return /^#[0-9a-fA-F]{6}$/.test(String(value || ""));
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
                console.debug("[UI5 Datepicker] Theme source unavailable:", error);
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
                "sap/m/DatePicker",
                "sap/m/DateRangeSelection"
            ], (DatePicker, DateRangeSelection) => {
                resolve({ DatePicker, DateRangeSelection });
            }, reject);
        }));
    }
    class Ui5Datepicker extends HTMLElement {
        constructor() {
            super();
            this._props = { ...DEFAULT_PROPS };
            this._control = null;
            this._modules = null;
            this._controlMode = null;
            this._ui5LoadStarted = false;
            this._renderPending = false;
            this._disposed = false;
            this._valueState = "None";
            this._valueStateText = "";
            this._originalStyles = new WeakMap();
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
            this._disposed = true;
            this._destroyControl();
        }
        onCustomWidgetDestroy() {
            this._disposed = true;
            this._destroyControl();
        }
        onCustomWidgetBeforeUpdate(changedProperties) {
            this._updateProperties(changedProperties);
        }
        onCustomWidgetAfterUpdate() {
            this._normalizeSelection();
            this._render();
        }
        _updateProperties(changedProperties) {
            const changes = changedProperties || {};
            const nextProps = { ...this._props };
            Object.keys(changes).forEach((property) => {
                if (!Object.prototype.hasOwnProperty.call(DEFAULT_PROPS, property)) return;
                try {
                    if (DATE_PROPERTIES.includes(property)) {
                        nextProps[property] = normalizeDate(changes[property]);
                    } else if (typeof DEFAULT_PROPS[property] === "boolean") {
                        nextProps[property] = toBoolean(changes[property]);
                    } else {
                        nextProps[property] = String(
                            changes[property] == null
                                ? DEFAULT_PROPS[property]
                                : changes[property]
                        );
                    }
                } catch (error) {
                    console.error("[UI5 Datepicker] Invalid property:", property, error);
                }
            });
            if (nextProps.minDateValue && nextProps.maxDateValue &&
                nextProps.minDateValue > nextProps.maxDateValue) {
                console.error("[UI5 Datepicker] Minimum date exceeds maximum date.");
                nextProps.minDateValue = this._props.minDateValue;
                nextProps.maxDateValue = this._props.maxDateValue;
            }
            this._props = nextProps;
        }
        _destroyControl() {
            if (this._control) {
                this._control.destroy();
                this._control = null;
            }
            this._controlMode = null;
            this._originalStyles = new WeakMap();
        }
        // Properties
        get dateValue() {
            return cloneDate(this._props.dateValue);
        }
        set dateValue(value) {
            this._setProperty("dateValue", value);
        }
        get secondDateValue() {
            return cloneDate(this._props.secondDateValue);
        }
        set secondDateValue(value) {
            this._setProperty("secondDateValue", value);
        }
        get format() {
            return this._props.format;
        }
        set format(value) {
            this._setProperty("format", value);
        }
        get enablerange() {
            return this._props.enablerange;
        }
        set enablerange(value) {
            this._setProperty("enablerange", value);
        }
        get minDateValue() {
            return cloneDate(this._props.minDateValue);
        }
        set minDateValue(value) {
            this._setProperty("minDateValue", value);
        }
        get maxDateValue() {
            return cloneDate(this._props.maxDateValue);
        }
        set maxDateValue(value) {
            this._setProperty("maxDateValue", value);
        }
        get useTextColor() {
            return this._props.useTextColor;
        }
        set useTextColor(value) {
            this._setProperty("useTextColor", value);
        }
        get textColor() {
            return this._props.textColor;
        }
        set textColor(value) {
            this._setProperty("textColor", value);
        }
        get useBackgroundColor() {
            return this._props.useBackgroundColor;
        }
        set useBackgroundColor(value) {
            this._setProperty("useBackgroundColor", value);
        }
        get backgroundColor() {
            return this._props.backgroundColor;
        }
        set backgroundColor(value) {
            this._setProperty("backgroundColor", value);
        }
        _setProperty(property, value) {
            this._updateProperties({ [property]: value });
            this._normalizeSelection();
            this._render();
        }
        // Date handling
        _clampDate(value) {
            if (!value) return undefined;
            if (this._props.minDateValue && value < this._props.minDateValue) {
                return cloneDate(this._props.minDateValue);
            }
            if (this._props.maxDateValue && value > this._props.maxDateValue) {
                return cloneDate(this._props.maxDateValue);
            }
            return cloneDate(value);
        }
        _normalizeSelection() {
            this._props.dateValue = this._clampDate(this._props.dateValue);
            this._props.secondDateValue = this._clampDate(this._props.secondDateValue);
            if (this._props.enablerange &&
                this._props.dateValue && this._props.secondDateValue &&
                this._props.secondDateValue < this._props.dateValue) {
                this._props.secondDateValue = cloneDate(this._props.dateValue);
            }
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
                    console.error("[UI5 Datepicker] Rendering failed:", error);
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
                    console.error("[UI5 Datepicker] UI5 initialization failed:", error);
                    if (this.isConnected && !this._disposed) {
                        this._mount.textContent = "SAPUI5 Datepicker konnte nicht geladen werden.";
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
            this._normalizeSelection();
            const rangeEnabled = this._props.enablerange;
            if (!this._control || this._controlMode !== rangeEnabled) {
                this._destroyControl();
                this._mount.replaceChildren();
                const Control = rangeEnabled
                    ? this._modules.DateRangeSelection
                    : this._modules.DatePicker;
                this._control = new Control({
                    width: "100%",
                    displayFormat: this._props.format,
                    change: this._onChange.bind(this)
                });
                this._controlMode = rangeEnabled;
                this._control.addEventDelegate({
                    onAfterRendering: () => {
                        this._applyColorOptions();
                    }
                });
                this._applyControlProperties();
                this._control.placeAt(this._mount);
            } else {
                this._applyControlProperties();
            }
            this._applyColorOptions();
        }
        _applyControlProperties() {
            if (!this._control) return;
            const control = this._control;
            if (control.getDisplayFormat() !== this._props.format) {
                control.setDisplayFormat(this._props.format);
            }
            this._applyDateLimits();
            if (!datesEqual(control.getDateValue(), this._props.dateValue)) {
                control.setDateValue(cloneDate(this._props.dateValue) || null);
            }
            if (this._props.enablerange &&
                typeof control.setSecondDateValue === "function") {
                if (!datesEqual(control.getSecondDateValue(), this._props.secondDateValue)) {
                    control.setSecondDateValue(
                        cloneDate(this._props.secondDateValue) || null
                    );
                }
            }
            if (!this._props.dateValue && !this._props.secondDateValue &&
                control.getValue()) {
                control.setValue("");
            }
            if (control.getValueState() !== this._valueState) {
                control.setValueState(this._valueState);
            }
            if (control.getValueStateText() !== this._valueStateText) {
                control.setValueStateText(this._valueStateText);
            }
        }
        _applyDateLimits() {
            const control = this._control;
            const minimum = this._props.minDateValue;
            const maximum = this._props.maxDateValue;
            if (datesEqual(control.getMinDate(), minimum) &&
                datesEqual(control.getMaxDate(), maximum)) return;
            control.setMinDate(null);
            control.setMaxDate(null);
            if (minimum) {
                control.setMinDate(cloneDate(minimum));
            }
            if (maximum) {
                control.setMaxDate(cloneDate(maximum));
            }
        }
        // Optional colors without custom stylesheet
        _applyColorOptions() {
            if (!this._control) return;
            const root = this._control.getDomRef();
            if (!root) return;
            try {
                const input = root.querySelector("input");
                const wrapper = root.querySelector(".sapMInputBaseContentWrapper");
                const icons = root.querySelectorAll(".sapMInputBaseIcon, .sapMInputBaseIcon .sapUiIcon");
                const useTextColor =
                    this._props.useTextColor &&
                    isValidHexColor(this._props.textColor);
                const useBackgroundColor =
                    this._props.useBackgroundColor &&
                    isValidHexColor(this._props.backgroundColor);
                this._applyInlineStyle(
                    input, "color", useTextColor, this._props.textColor
                );
                icons.forEach((icon) => {
                    this._applyInlineStyle(
                        icon, "color", useTextColor, this._props.textColor
                    );
                });
                this._applyInlineStyle(
                    wrapper, "background-color",
                    useBackgroundColor, this._props.backgroundColor
                );
                this._applyInlineStyle(
                    input, "background-color",
                    useBackgroundColor, "transparent"
                );
                if (useBackgroundColor && !wrapper) {
                    console.warn("[UI5 Datepicker] Content wrapper not found.");
                }
            } catch (error) {
                console.error("[UI5 Datepicker] Applying color options failed:", error);
            }
        }
        _applyInlineStyle(element, property, enabled, value) {
            if (!element) return;
            let originalStyles = this._originalStyles.get(element);
            if (enabled) {
                if (!originalStyles) {
                    originalStyles = new Map();
                    this._originalStyles.set(element, originalStyles);
                }
                if (!originalStyles.has(property)) {
                    originalStyles.set(property, {
                        value: element.style.getPropertyValue(property),
                        priority: element.style.getPropertyPriority(property)
                    });
                }
                element.style.setProperty(property, value, "important");
            } else if (originalStyles && originalStyles.has(property)) {
                const original = originalStyles.get(property);
                if (original.value) {
                    element.style.setProperty(
                        property, original.value, original.priority
                    );
                } else {
                    element.style.removeProperty(property);
                }
                originalStyles.delete(property);
            }
        }
        // Public methods
        clear() {
            this._props.dateValue = undefined;
            this._props.secondDateValue = undefined;
            if (this._control) {
                this._control.setValue("");
            }
            this._render();
            this._notifyDateValues();
        }
        getDateValue() {
            return cloneDate(this._props.dateValue);
        }
        setDateValue(dv) {
            this._setProperty("dateValue", dv);
            this._notifyDateValues();
        }
        getSecondDateValue() {
            return this._props.enablerange
                ? cloneDate(this._props.secondDateValue)
                : undefined;
        }
        setSecondDateValue(dv) {
            if (!this._props.enablerange) return;
            this._setProperty("secondDateValue", dv);
            this._notifyDateValues();
        }
        isRangeEnabled() {
            return this._props.enablerange;
        }
        getMinimumDateValue() {
            return cloneDate(this._props.minDateValue);
        }
        setMinimumDateValue(dv) {
            this._setProperty("minDateValue", dv);
            this._notifyDateLimits();
            this._notifyDateValues();
        }
        clearMinimumDateValue() {
            this.setMinimumDateValue(undefined);
        }
        getMaximumDateValue() {
            return cloneDate(this._props.maxDateValue);
        }
        setMaximumDateValue(dv) {
            this._setProperty("maxDateValue", dv);
            this._notifyDateLimits();
            this._notifyDateValues();
        }
        clearMaximumDateValue() {
            this.setMaximumDateValue(undefined);
        }
        setState(state, stateText) {
            const valueState = state || "None";
            if (!VALUE_STATES.includes(valueState)) {
                console.error("[UI5 Datepicker] Invalid ValueState:", valueState);
                return;
            }
            this._valueState = valueState;
            this._valueStateText = String(stateText || "");
            this._render();
        }
        getState() {
            return this._valueState;
        }
        clearState() {
            this.setState("None", "");
        }
        // SAC Events
        _onChange(event) {
            if (!this._control) return;
            if (event.getParameter("valid") === false) return;
            try {
                this._props.dateValue = normalizeDate(
                    this._control.getDateValue()
                );
                if (this._props.enablerange) {
                    this._props.secondDateValue = normalizeDate(
                        this._control.getSecondDateValue()
                    );
                }
                if (!this._props.dateValue) {
                    this._props.secondDateValue = undefined;
                }
                this._normalizeSelection();
                this._notifyDateValues();
                this.dispatchEvent(new CustomEvent("onChange"));
            } catch (error) {
                console.error("[UI5 Datepicker] Date change failed:", error);
            }
        }
        _notifyDateValues() {
            this._emitProperties({
                dateValue: cloneDate(this._props.dateValue),
                secondDateValue: cloneDate(this._props.secondDateValue)
            });
        }
        _notifyDateLimits() {
            this._emitProperties({
                minDateValue: cloneDate(this._props.minDateValue),
                maxDateValue: cloneDate(this._props.maxDateValue)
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
            customElements.define(ELEMENT_TAG, Ui5Datepicker);
        }
    } catch (error) {
        console.error("[UI5 Datepicker] Registration failed:", error);
        throw error;
    }
})();
