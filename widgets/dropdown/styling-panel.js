(function () {
    "use strict";
    const ELEMENT_TAG = "wzeller-ui5-dropdown-styling";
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
            errorId: "text-color-error",
            ariaLabel: "Hex-Farbcode für die Textfarbe des Dropdowns"
        },
        {
            label: "Hintergrund",
            enabledProperty: "useBackgroundColor",
            colorProperty: "backgroundColor",
            checkboxId: "use-background-color",
            textId: "background-color",
            pickerId: "background-color-picker",
            errorId: "background-color-error",
            ariaLabel: "Hex-Farbcode für den Hintergrund des Dropdowns"
        }
    ];
    const template = document.createElement("template");
    template.innerHTML = `
        <style>
            :host {
                display: block;
                box-sizing: border-box;
                color: #1d2d3e;
                font-family: Arial, sans-serif;
                font-size: 13px;
                padding: 8px 12px;
                container-type: inline-size;
            }
            * {
                box-sizing: border-box;
            }
            .color-panel {
                width: 100%;
            }
            h2 {
                border-bottom: 1px solid #d5dadd;
                font-size: 14px;
                font-weight: 600;
                margin: 0 0 7px;
                padding: 0 0 7px;
            }
            .color-option {
                align-items: center;
                display: grid;
                gap: 8px;
                grid-template-columns: minmax(0, 1fr) minmax(126px, 42%);
                min-height: 40px;
            }
            .option-title {
                align-items: center;
                display: flex;
                gap: 7px;
                line-height: 1.25;
                margin: 0;
            }
            .option-title input {
                flex: 0 0 auto;
                margin: 0;
            }
            .color-control {
                align-items: center;
                background: #fff;
                border: 1px solid #89919a;
                border-radius: 4px;
                display: flex;
                height: 34px;
                min-width: 0;
                padding: 3px 6px;
            }
            .color-control:focus-within {
                outline: 2px solid #0070f2;
                outline-offset: 1px;
            }
            .color-control.disabled {
                background: #f5f6f7;
            }
            .color-picker {
                background: transparent;
                border: 0;
                cursor: pointer;
                flex: 0 0 28px;
                height: 26px;
                margin: 0 7px 0 0;
                padding: 0;
                width: 28px;
            }
            .color-picker::-webkit-color-swatch-wrapper {
                padding: 0;
            }
            .color-picker::-webkit-color-swatch {
                border: 1px solid #89919a;
                border-radius: 4px;
            }
            .color-picker::-moz-color-swatch {
                border: 1px solid #89919a;
                border-radius: 4px;
            }
            .color-picker:disabled {
                cursor: default;
                opacity: .55;
            }
            .color-input {
                background: transparent;
                border: 0;
                color: #1d2d3e;
                font: inherit;
                min-width: 0;
                outline: 0;
                padding: 3px 0;
                width: 100%;
            }
            .color-input:disabled {
                color: #5b738b;
            }
            .error {
                color: #aa0808;
                font-size: 11px;
                grid-column: 1 / -1;
                line-height: 1.2;
                margin: -2px 0 3px 22px;
            }
            .error:empty {
                display: none;
            }
            @container (max-width: 360px) {
                .color-option {
                    gap: 5px;
                    grid-template-columns: minmax(0, 1fr) minmax(112px, 44%);
                }
                .option-title {
                    gap: 5px;
                }
            }
        </style>
        <section class="color-panel" aria-labelledby="color-panel-title">
            <h2 id="color-panel-title">Farben</h2>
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
                            aria-label="Farbvorschau und Farbauswahl: ${option.label}">
                        <input
                            id="${option.textId}"
                            class="color-input"
                            type="text"
                            inputmode="text"
                            maxlength="7"
                            placeholder="#RRGGBB"
                            aria-label="${option.ariaLabel}">
                    </div>
                    <p id="${option.errorId}" class="error" aria-live="polite"></p>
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
    class Ui5DropdownStyling extends HTMLElement {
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
                if (Object.prototype.hasOwnProperty.call(DEFAULTS, property)) {
                    this._values[property] = property.indexOf("use") === 0
                        ? toBoolean(changes[property])
                        : String(changes[property] == null ? "" : changes[property]);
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
            this._values.textColor = String(value == null ? "" : value);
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
            this._values.backgroundColor = String(value == null ? "" : value);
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
            const error = this._shadowRoot.getElementById(option.errorId);
            const color = input.value.trim().toUpperCase();
            const valid = isValidHexColor(color);
            input.setCustomValidity(valid
                ? ""
                : "Bitte einen Hex-Farbcode im Format #RRGGBB eingeben.");
            error.textContent = valid ? "" : "HEX: #RRGGBB";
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
            const error = this._shadowRoot.getElementById(option.errorId);
            const color = picker.value.toUpperCase();
            if (!isValidHexColor(color)) return;
            this._values[option.colorProperty] = color;
            input.value = color;
            input.setCustomValidity("");
            error.textContent = "";
            this._emitChanges({
                [option.colorProperty]: color
            });
        }
        // Rendering
        _render() {
            COLOR_OPTIONS.forEach((option) => {
                const checkbox = this._shadowRoot.getElementById(option.checkboxId);
                const textInput = this._shadowRoot.getElementById(option.textId);
                const picker = this._shadowRoot.getElementById(option.pickerId);
                const error = this._shadowRoot.getElementById(option.errorId);
                const colorControl = textInput.closest(".color-control");
                const enabled = toBoolean(this._values[option.enabledProperty]);
                const color = this._values[option.colorProperty];
                const valid = isValidHexColor(color);
                checkbox.checked = enabled;
                colorControl.classList.toggle("disabled", !enabled);
                textInput.disabled = !enabled;
                textInput.value = color;
                textInput.setCustomValidity(!enabled || valid
                    ? ""
                    : "Bitte einen Hex-Farbcode im Format #RRGGBB eingeben.");
                picker.value = valid ? color : DEFAULTS[option.colorProperty];
                picker.disabled = !enabled;
                error.textContent = !enabled || valid ? "" : "HEX: #RRGGBB";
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
            customElements.define(ELEMENT_TAG, Ui5DropdownStyling);
            console.info("[UI5 Dropdown Styling] Registered:", ELEMENT_TAG);
        }
    } catch (error) {
        console.error("[UI5 Dropdown Styling] Registration failed:", error);
        throw error;
    }
})();
