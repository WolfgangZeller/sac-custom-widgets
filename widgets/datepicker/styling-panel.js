(function () {
    "use strict";
    const ELEMENT_TAG = "wzeller-ui5-datepicker-styling";
    const DEFAULTS = {
        useTextColor: false,
        textColor: "#1D2D3E",
        useBackgroundColor: false,
        backgroundColor: "#FFFFFF"
    };
    const COLOR_OPTIONS = [
        {
            label: "Textfarbe",
            enabledProperty: "useTextColor",
            colorProperty: "textColor",
            checkboxId: "use-text-color",
            textId: "text-color",
            pickerId: "text-color-picker",
            errorId: "text-color-error"
        },
        {
            label: "Hintergrund",
            enabledProperty: "useBackgroundColor",
            colorProperty: "backgroundColor",
            checkboxId: "use-background-color",
            textId: "background-color",
            pickerId: "background-color-picker",
            errorId: "background-color-error"
        }
    ];
    const template = document.createElement("template");
    template.innerHTML = `
        <style>
            :host {
                display: block;
                box-sizing: border-box;
                font-family: var(--sapFontFamily, Arial, sans-serif);
                font-size: var(--sapFontSize, 13px);
                color: var(--sapTextColor, #1d2d3e);
                padding: 8px 16px;
            }
            * {
                box-sizing: border-box;
            }
            h3 {
                font-size: 14px;
                font-weight: 600;
                margin: 0 0 8px;
                padding-bottom: 7px;
                border-bottom: 1px solid var(--sapGroup_ContentBorderColor, #d5dadd);
            }
            .color-option {
                display: grid;
                grid-template-columns: minmax(0, 1fr) 126px;
                align-items: center;
                gap: 6px 8px;
                min-height: 36px;
            }
            .option-title {
                display: flex;
                align-items: center;
                gap: 7px;
                min-width: 0;
                margin: 0;
            }
            .option-title input {
                flex: 0 0 auto;
                margin: 0;
            }
            .color-control {
                display: flex;
                align-items: center;
                min-width: 0;
                height: 30px;
                padding: 3px 6px;
                border: 1px solid var(--sapField_BorderColor, #89919a);
                border-radius: 4px;
                background: var(--sapField_Background, #ffffff);
            }
            .color-control:focus-within {
                outline: 2px solid var(--sapContent_FocusColor, #0070f2);
                outline-offset: 1px;
            }
            .color-control.disabled {
                opacity: .6;
            }
            .color-picker {
                flex: 0 0 24px;
                width: 24px;
                height: 22px;
                margin: 0 6px 0 0;
                padding: 0;
                border: 0;
                background: transparent;
                cursor: pointer;
            }
            .color-picker::-webkit-color-swatch-wrapper {
                padding: 0;
            }
            .color-picker::-webkit-color-swatch {
                border: 1px solid var(--sapField_BorderColor, #89919a);
                border-radius: 3px;
            }
            .color-picker::-moz-color-swatch {
                border: 1px solid var(--sapField_BorderColor, #89919a);
                border-radius: 3px;
            }
            .color-picker:disabled {
                cursor: default;
            }
            .color-input {
                width: 100%;
                min-width: 0;
                padding: 0;
                border: 0;
                outline: 0;
                font: inherit;
                color: var(--sapField_TextColor, #1d2d3e);
                background: transparent;
            }
            .error {
                grid-column: 1 / -1;
                margin: 0 0 3px;
                font-size: 11px;
                color: var(--sapNegativeTextColor, #aa0808);
            }
        </style>
        <section aria-labelledby="color-panel-title">
            <h3 id="color-panel-title">Farben</h3>
            ${COLOR_OPTIONS.map((option) => `
                <div class="color-option">
                    <label class="option-title" for="${option.checkboxId}">
                        <input id="${option.checkboxId}" type="checkbox">
                        <span>${option.label}</span>
                    </label>
                    <div class="color-control">
                        <input
                            id="${option.pickerId}"
                            class="color-picker"
                            type="color"
                            aria-label="Farbauswahl: ${option.label}">
                        <input
                            id="${option.textId}"
                            class="color-input"
                            type="text"
                            maxlength="7"
                            placeholder="#RRGGBB"
                            aria-label="HEX-Farbcode: ${option.label}">
                    </div>
                    <p
                        id="${option.errorId}"
                        class="error"
                        aria-live="polite"
                        hidden></p>
                </div>
            `).join("")}
        </section>
    `;
    function toBoolean(value) {
        return value === true || value === "true";
    }
    function isValidHexColor(value) {
        return /^#[0-9a-fA-F]{6}$/.test(String(value || ""));
    }
    class Ui5DatepickerStyling extends HTMLElement {
        constructor() {
            super();
            this._values = { ...DEFAULTS };
            this._shadowRoot = this.attachShadow({ mode: "open" });
            this._shadowRoot.appendChild(template.content.cloneNode(true));
            COLOR_OPTIONS.forEach((option) => {
                this._shadowRoot.getElementById(option.checkboxId)
                    .addEventListener("change", () => {
                        this._onCheckboxChange(option);
                    });
                this._shadowRoot.getElementById(option.textId)
                    .addEventListener("input", () => {
                        this._onTextColorInput(option);
                    });
                this._shadowRoot.getElementById(option.pickerId)
                    .addEventListener("input", () => {
                        this._onPickerInput(option);
                    });
            });
            this._render();
        }
        // SAC Lifecycle
        onCustomWidgetBeforeUpdate(changedProperties) {
            this._updateValues(changedProperties);
        }
        onCustomWidgetAfterUpdate(changedProperties) {
            this._updateValues(changedProperties);
            this._render();
        }
        _updateValues(changedProperties) {
            const changes = changedProperties || {};
            Object.keys(changes).forEach((property) => {
                if (!Object.prototype.hasOwnProperty.call(DEFAULTS, property)) return;
                if (typeof DEFAULTS[property] === "boolean") {
                    this._values[property] = toBoolean(changes[property]);
                } else {
                    this._values[property] = String(
                        changes[property] == null
                            ? DEFAULTS[property]
                            : changes[property]
                    );
                }
            });
        }
        // Properties
        get useTextColor() {
            return this._values.useTextColor;
        }
        set useTextColor(value) {
            this._values.useTextColor = toBoolean(value);
            this._render();
        }
        get textColor() {
            return this._values.textColor;
        }
        set textColor(value) {
            this._values.textColor = String(
                value == null ? DEFAULTS.textColor : value
            );
            this._render();
        }
        get useBackgroundColor() {
            return this._values.useBackgroundColor;
        }
        set useBackgroundColor(value) {
            this._values.useBackgroundColor = toBoolean(value);
            this._render();
        }
        get backgroundColor() {
            return this._values.backgroundColor;
        }
        set backgroundColor(value) {
            this._values.backgroundColor = String(
                value == null ? DEFAULTS.backgroundColor : value
            );
            this._render();
        }
        // User interaction
        _onCheckboxChange(option) {
            const checkbox = this._shadowRoot.getElementById(option.checkboxId);
            this._values[option.enabledProperty] = checkbox.checked;
            this._render();
            this._emitChanges({
                [option.enabledProperty]: checkbox.checked,
                [option.colorProperty]: this._values[option.colorProperty]
            });
        }
        _onTextColorInput(option) {
            const input = this._shadowRoot.getElementById(option.textId);
            const picker = this._shadowRoot.getElementById(option.pickerId);
            const color = input.value.trim().toUpperCase();
            const valid = isValidHexColor(color);
            this._showValidation(option, valid);
            if (!valid) return;
            input.value = color;
            picker.value = color;
            this._values[option.colorProperty] = color;
            this._emitChanges({
                [option.colorProperty]: color
            });
        }
        _onPickerInput(option) {
            const picker = this._shadowRoot.getElementById(option.pickerId);
            const input = this._shadowRoot.getElementById(option.textId);
            const color = picker.value.toUpperCase();
            if (!isValidHexColor(color)) return;
            this._values[option.colorProperty] = color;
            input.value = color;
            this._showValidation(option, true);
            this._emitChanges({
                [option.colorProperty]: color
            });
        }
        _showValidation(option, valid) {
            const input = this._shadowRoot.getElementById(option.textId);
            const error = this._shadowRoot.getElementById(option.errorId);
            const message = valid
                ? ""
                : "Bitte einen HEX-Farbcode im Format #RRGGBB eingeben.";
            input.setCustomValidity(message);
            input.setAttribute("aria-invalid", String(!valid));
            error.textContent = message;
            error.hidden = valid;
        }
        // Rendering
        _render() {
            COLOR_OPTIONS.forEach((option) => {
                const checkbox = this._shadowRoot.getElementById(option.checkboxId);
                const textInput = this._shadowRoot.getElementById(option.textId);
                const picker = this._shadowRoot.getElementById(option.pickerId);
                const colorControl = textInput.closest(".color-control");
                const enabled = toBoolean(this._values[option.enabledProperty]);
                const color = this._values[option.colorProperty];
                const valid = isValidHexColor(color);
                checkbox.checked = enabled;
                colorControl.classList.toggle("disabled", !enabled);
                textInput.disabled = !enabled;
                textInput.value = color;
                picker.disabled = !enabled;
                picker.value = valid
                    ? color
                    : DEFAULTS[option.colorProperty];
                this._showValidation(option, !enabled || valid);
            });
        }
        // SAC Property Synchronization
        _emitChanges(properties) {
            this._values = { ...this._values, ...properties };
            this.dispatchEvent(new CustomEvent("propertiesChanged", {
                detail: { properties }
            }));
        }
    }
    try {
        if (!customElements.get(ELEMENT_TAG)) {
            customElements.define(ELEMENT_TAG, Ui5DatepickerStyling);
        }
    } catch (error) {
        console.error("[UI5 Datepicker Styling] Registration failed:", error);
        throw error;
    }
})();
