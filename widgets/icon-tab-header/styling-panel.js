(function () {
  "use strict";

  const ELEMENT_TAG = "wzeller-ui5-icon-tab-header-styling";
  const DEFAULTS = {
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
  const UI5_MODULES = [
    "sap/m/VBox", "sap/m/HBox", "sap/m/Title", "sap/m/CheckBox", "sap/m/Input",
    "sap/m/Text", "sap/m/StepInput", "sap/ui/unified/ColorPickerPopover"
  ];
  const TEXT_ICON_COLOR_OPTIONS = [
    { label: "Alle Tabs", colorProperty: "tabColor", ariaLabel: "Hex-Farbcode für alle Tab-Beschriftungen und Icons" },
    { label: "Aktiver Tab", colorProperty: "activeTabColor", ariaLabel: "Hex-Farbcode für Beschriftung, Icon und Markierung des aktiven Tabs" }
  ];
  const BACKGROUND_COLOR_OPTION = {
    label: "Hintergrund",
    enabledProperty: "useHeaderBackgroundColor",
    colorProperty: "headerBackgroundColor",
    ariaLabel: "Hex-Farbcode für den Hintergrund des Icon Tab Headers"
  };
  const SIZE_OPTIONS = [
    { label: "Schriftgröße der Tabs", enabledProperty: "useTabTextSize", sizeProperty: "tabTextSize", defaultValue: 14, min: 10, max: 24, ariaLabel: "Schriftgröße in Pixeln für alle Tab-Beschriftungen" },
    { label: "Icongröße der Tabs", enabledProperty: "useTabIconSize", sizeProperty: "tabIconSize", defaultValue: 24, min: 12, max: 48, ariaLabel: "Icongröße in Pixeln für alle Tabs" }
  ];

  function toBoolean(value) {
    return value === true || value === "true";
  }

  function isValidHexColor(value) {
    return /^#[0-9a-fA-F]{6}$/.test(String(value || ""));
  }

  function toHexColor(value) {
    const color = String(value || "").trim();
    if (isValidHexColor(color)) {
      return color.toUpperCase();
    }
    const rgb = color.match(/^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})(?:\s*,\s*[\d.]+)?\s*\)$/i);
    if (!rgb) {
      return "";
    }
    return "#" + rgb.slice(1, 4).map(function (channel) {
      return Math.max(0, Math.min(255, Number(channel))).toString(16).padStart(2, "0");
    }).join("").toUpperCase();
  }

  function loadUi5() {
    function waitForUi5() {
      return new Promise(function (resolve, reject) {
        if (!window.sap || !window.sap.ui || !window.sap.ui.require) {
          reject(new Error("SAPUI5 module loader is unavailable."));
          return;
        }
        const requireModules = function () {
          window.sap.ui.require(UI5_MODULES, function () {
            resolve(Array.prototype.slice.call(arguments));
          }, reject);
        };
        try {
          const libraryLoad = window.sap.ui.getCore().loadLibrary("sap.ui.unified");
          Promise.resolve(libraryLoad).then(requireModules, reject);
        } catch (error) {
          reject(error);
        }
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
      script.setAttribute("data-sap-ui-libs", "sap.m,sap.ui.unified");
      script.setAttribute("data-sap-ui-async", "true");
      script.setAttribute("data-sap-ui-compatVersion", "edge");
      script.setAttribute("data-sap-ui-theme", "sap_horizon");
      script.addEventListener("load", function () {
        const core = window.sap.ui.getCore();
        if (core.isInitialized()) { resolve(); } else { core.attachInit(resolve); }
      }, { once: true });
      script.addEventListener("error", function (error) { reject(error); }, { once: true });
      document.head.appendChild(script);
    });
    return window.__wzellerUi5LoadPromise.then(waitForUi5);
  }

  class Ui5IconTabHeaderStyling extends HTMLElement {
    constructor() {
      super();
      this._values = Object.assign({}, DEFAULTS);
      this._ui5 = null;
      this._rootControl = null;
      this._controlMap = {};
      this._colorPickerPopovers = [];
      this._container = document.createElement("div");
      this._container.className = "wzeller-ith-styling";
      this._container.style.width = "100%";
      this._container.style.boxSizing = "border-box";
      this._container.style.padding = "8px 12px";
      this.style.display = "block";
      this.appendChild(this._container);
      this._ready = loadUi5().then((modules) => {
        this._ui5 = {
          VBox: modules[0], HBox: modules[1], Title: modules[2], CheckBox: modules[3],
          Input: modules[4], Text: modules[5], StepInput: modules[6],
          ColorPickerPopover: modules[7]
        };
        this._render();
      }).catch((error) => {
        console.error("[UI5 Icon Tab Header Styling] SAPUI5 controls could not be loaded.", error);
      });
    }

    onCustomWidgetAfterUpdate(changedProperties) {
      Object.keys(changedProperties || {}).forEach((property) => {
        if (Object.prototype.hasOwnProperty.call(this._values, property)) {
          if (property.indexOf("use") === 0) {
            this._values[property] = toBoolean(changedProperties[property]);
          } else if (property === "tabTextSize" || property === "tabIconSize") {
            const numericValue = Number(changedProperties[property]);
            this._values[property] = Number.isFinite(numericValue) ? numericValue : DEFAULTS[property];
          } else {
            this._values[property] = String(changedProperties[property] == null ? "" : changedProperties[property]);
          }
        }
      });
      this._render();
    }

    get useTextIconColor() { return this._values.useTextIconColor; }
    set useTextIconColor(value) { this._values.useTextIconColor = toBoolean(value); this._render(); }
    get tabColor() { return this._values.tabColor; }
    set tabColor(value) { this._values.tabColor = String(value == null ? "" : value); this._render(); }
    get activeTabColor() { return this._values.activeTabColor; }
    set activeTabColor(value) { this._values.activeTabColor = String(value == null ? "" : value); this._render(); }
    get useHeaderBackgroundColor() { return this._values.useHeaderBackgroundColor; }
    set useHeaderBackgroundColor(value) { this._values.useHeaderBackgroundColor = toBoolean(value); this._render(); }
    get headerBackgroundColor() { return this._values.headerBackgroundColor; }
    set headerBackgroundColor(value) { this._values.headerBackgroundColor = String(value == null ? "" : value); this._render(); }
    get useTabTextSize() { return this._values.useTabTextSize; }
    set useTabTextSize(value) { this._values.useTabTextSize = toBoolean(value); this._render(); }
    get tabTextSize() { return this._values.tabTextSize; }
    set tabTextSize(value) { this._values.tabTextSize = Number(value); this._render(); }
    get useTabIconSize() { return this._values.useTabIconSize; }
    set useTabIconSize(value) { this._values.useTabIconSize = toBoolean(value); this._render(); }
    get tabIconSize() { return this._values.tabIconSize; }
    set tabIconSize(value) { this._values.tabIconSize = Number(value); this._render(); }

    _render() {
      if (!this._ui5) { return; }
      this._colorPickerPopovers.forEach(function (popover) { popover.destroy(); });
      this._colorPickerPopovers = [];
      if (this._rootControl) {
        this._rootControl.destroy();
        this._rootControl = null;
      }
      this._controlMap = {};
      this._container.replaceChildren();
      const ui5 = this._ui5;
      const content = [new ui5.Title({ text: "Farben", level: "H5" })];
      content.push(this._createTextIconColorSection());
      content.push(this._createColorRow(BACKGROUND_COLOR_OPTION));
      content.push(new ui5.Title({ text: "Größen", level: "H5" }));
      SIZE_OPTIONS.forEach((option) => content.push(this._createSizeRow(option)));
      this._rootControl = new ui5.VBox({ width: "100%", items: content });
      this._rootControl.placeAt(this._container);
      window.sap.ui.getCore().applyChanges();
    }

    _createColorRow(option) {
      const ui5 = this._ui5;
      const checkbox = new ui5.CheckBox({
        text: option.label,
        selected: this._values[option.enabledProperty],
        width: "100%",
        select: (event) => this._onCheckboxChange(option, event.getSource().getSelected())
      });
      const field = this._createColorField(option, this._values[option.enabledProperty], false);
      const row = new ui5.VBox({ width: "100%", items: [checkbox, field] });
      row.addStyleClass("sapUiTinyMarginTop sapUiSmallMarginBottom");
      this._controlMap[option.colorProperty].checkbox = checkbox;
      return row;
    }

    _createTextIconColorSection() {
      const ui5 = this._ui5;
      const enabled = this._values.useTextIconColor;
      const checkbox = new ui5.CheckBox({
        text: "Text- und Iconfarbe",
        selected: enabled,
        width: "100%",
        select: (event) => this._onTextIconColorCheckboxChange(event.getSource().getSelected())
      });
      const fields = TEXT_ICON_COLOR_OPTIONS.map((option) => this._createColorField(option, enabled, true));
      const section = new ui5.VBox({ width: "100%", items: [checkbox].concat(fields) });
      section.addStyleClass("sapUiTinyMarginTop sapUiSmallMarginBottom");
      this._controlMap.useTextIconColor = { checkbox: checkbox };
      return section;
    }

    _createColorField(option, enabled, showLabel) {
      const ui5 = this._ui5;
      const input = new ui5.Input({
        value: this._values[option.colorProperty],
        placeholder: "#RRGGBB",
        width: "100%",
        maxLength: 7,
        showValueHelp: true,
        enabled: enabled,
        change: (event) => this._onColorChange(option, event.getSource()),
        valueHelpRequest: (event) => {
          const colorPicker = this._controlMap[option.colorProperty].colorPicker;
          this._syncColorPicker(option.colorProperty, this._values[option.colorProperty]);
          colorPicker.openBy(event.getSource());
        }
      });
      input.setTooltip(option.ariaLabel);
      const colorPicker = new ui5.ColorPickerPopover({
        colorString: this._values[option.colorProperty],
        displayMode: "Large",
        change: (event) => this._onColorPickerChange(option, event, colorPicker)
      });
      this._colorPickerPopovers.push(colorPicker);
      const fieldItems = [];
      if (showLabel) {
        const label = new ui5.Text({ text: option.label, wrapping: false });
        label.addStyleClass("sapUiTinyMarginTop");
        fieldItems.push(label);
      }
      const error = new ui5.Text({ text: "HEX: #RRGGBB", visible: false, wrapping: true });
      error.addStyleClass("sapUiTinyMarginTop");
      const field = new ui5.VBox({
        width: "100%",
        items: fieldItems.concat([input, error])
      });
      this._controlMap[option.colorProperty] = { input: input, error: error, colorPicker: colorPicker };
      return field;
    }

    _createSizeRow(option) {
      const ui5 = this._ui5;
      const enabled = this._values[option.enabledProperty];
      const checkbox = new ui5.CheckBox({
        text: option.label,
        selected: enabled,
        width: "100%",
        select: (event) => this._onSizeCheckboxChange(option, event.getSource().getSelected())
      });
      const input = new ui5.StepInput({
        value: Number(this._values[option.sizeProperty]) || option.defaultValue,
        min: option.min,
        max: option.max,
        step: 1,
        width: "9rem",
        enabled: enabled,
        change: (event) => this._onSizeChange(option, event.getSource())
      });
      input.setTooltip(option.ariaLabel);
      const unit = new ui5.Text({ text: "px" });
      unit.addStyleClass("sapUiTinyMarginBegin");
      const inputRow = new ui5.HBox({ width: "100%", alignItems: "Center", items: [input, unit] });
      const row = new ui5.HBox({
        width: "100%",
        items: [new ui5.VBox({ width: "100%", items: [checkbox, inputRow] })]
      });
      row.addStyleClass("sapUiTinyMarginTop sapUiSmallMarginBottom");
      this._controlMap[option.sizeProperty] = { checkbox: checkbox, input: input };
      return row;
    }

    _onCheckboxChange(option, selected) {
      this._values[option.enabledProperty] = selected;
      const controls = this._controlMap[option.colorProperty];
      controls.input.setEnabled(selected);
      this._emitChanges({ [option.enabledProperty]: selected });
    }

    _onTextIconColorCheckboxChange(selected) {
      this._values.useTextIconColor = selected;
      TEXT_ICON_COLOR_OPTIONS.forEach((option) => {
        this._controlMap[option.colorProperty].input.setEnabled(selected);
      });
      this._emitChanges({ useTextIconColor: selected });
    }

    _onColorChange(option, input) {
      const color = String(input.getValue() || "").trim().toUpperCase();
      const valid = isValidHexColor(color);
      input.setValue(color);
      input.setValueState(valid ? "None" : "Error");
      input.setValueStateText(valid ? "" : "Bitte einen Hex-Farbcode im Format #RRGGBB eingeben.");
      const error = this._controlMap[option.colorProperty].error;
      error.setVisible(!valid);
      if (!valid) { return; }
      this._values[option.colorProperty] = color;
      this._syncColorPicker(option.colorProperty, color);
      this._emitChanges({ [option.colorProperty]: color });
    }

    _onColorPickerChange(option, event, colorPicker) {
      const parameters = event && typeof event.getParameters === "function" ? event.getParameters() : {};
      let selectedColor = parameters.colorString || parameters.hex || "";
      if (!selectedColor && Number.isFinite(Number(parameters.r)) && Number.isFinite(Number(parameters.g)) && Number.isFinite(Number(parameters.b))) {
        selectedColor = "rgb(" + Number(parameters.r) + "," + Number(parameters.g) + "," + Number(parameters.b) + ")";
      }
      if (!selectedColor && colorPicker && typeof colorPicker.getColorString === "function") {
        selectedColor = colorPicker.getColorString();
      }
      const color = toHexColor(selectedColor);
      if (!color) {
        console.error("[UI5 Icon Tab Header Styling] Der SAPUI5-Farbwähler hat keinen unterstützten Farbwert geliefert.", parameters);
        return;
      }
      const controls = this._controlMap[option.colorProperty];
      controls.input.setValue(color);
      controls.input.setValueState("None");
      controls.input.setValueStateText("");
      controls.error.setVisible(false);
      this._values[option.colorProperty] = color;
      this._syncColorPicker(option.colorProperty, color);
      this._emitChanges({ [option.colorProperty]: color });
    }

    _syncColorPicker(colorProperty, color) {
      const controls = this._controlMap[colorProperty];
      const hexColor = toHexColor(color);
      if (!controls || !hexColor) { return; }
      controls.colorPicker.setColorString(hexColor);
    }

    _onSizeCheckboxChange(option, selected) {
      this._values[option.enabledProperty] = selected;
      this._controlMap[option.sizeProperty].input.setEnabled(selected);
      this._emitChanges({ [option.enabledProperty]: selected });
    }

    _onSizeChange(option, input) {
      const value = Number(input.getValue());
      const valid = Number.isInteger(value) && value >= option.min && value <= option.max;
      input.setValueState(valid ? "None" : "Error");
      input.setValueStateText(valid ? "" : "Bitte einen ganzzahligen Wert zwischen " + option.min + " und " + option.max + " px eingeben.");
      if (!valid) { return; }
      this._values[option.sizeProperty] = value;
      this._emitChanges({ [option.sizeProperty]: value });
    }

    _emitChanges(properties) {
      this._values = Object.assign({}, this._values, properties);
      this.dispatchEvent(new CustomEvent("propertiesChanged", { detail: { properties: properties } }));
    }
  }

  if (!customElements.get(ELEMENT_TAG)) {
    customElements.define(ELEMENT_TAG, Ui5IconTabHeaderStyling);
  }
})();
