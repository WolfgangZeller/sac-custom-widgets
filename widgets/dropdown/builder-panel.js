(function () {
    "use strict";
    const ELEMENT_TAG = "wzeller-ui5-dropdown-builder";
    const DEFAULT_ITEMS = [
        { key: "value-1", text: "Wert 1", group: "Gruppe 1" },
        { key: "value-2", text: "Wert 2", group: "Gruppe 1" },
        { key: "value-3", text: "Wert 3", group: "Gruppe 2" }
    ];
    const MIN_ITEMS = 2;
    const MAX_ITEMS = 12;
    const template = document.createElement("template");
    template.innerHTML = `
        <style>
            :host {
                display: block;
                box-sizing: border-box;
                color: #1d2d3e;
                font-family: Arial, sans-serif;
                font-size: 13px;
                padding: 16px;
                container-type: inline-size;
            }
            * {
                box-sizing: border-box;
            }
            h2 {
                font-size: 16px;
                font-weight: 600;
                margin: 0 0 16px;
            }
            h3 {
                font-size: 14px;
                font-weight: 600;
                margin: 0;
            }
            label {
                display: block;
                font-weight: 600;
                margin: 0 0 5px;
            }
            input,
            button {
                border: 1px solid #89919a;
                border-radius: 4px;
                font: inherit;
                min-height: 30px;
                padding: 5px 8px;
            }
            input {
                background: #fff;
                color: #1d2d3e;
                width: 100%;
            }
            input:focus,
            button:focus-visible {
                outline: 2px solid #0070f2;
                outline-offset: 1px;
            }
            button {
                background: #f5f6f7;
                color: #1d2d3e;
                cursor: pointer;
            }
            button:hover:not(:disabled) {
                background: #e8ebed;
            }
            button:disabled {
                cursor: default;
                opacity: .5;
            }
            .items-head {
                align-items: center;
                display: flex;
                justify-content: space-between;
                flex-wrap: wrap;
                gap: 8px;
            }
            .item-list {
                display: grid;
                gap: 8px;
                margin-top: 12px;
            }
            .item-card {
                border: 1px solid #d5dadd;
                border-radius: 6px;
                padding: 9px 10px;
            }
            .item-title {
                align-items: center;
                display: flex;
                justify-content: space-between;
                flex-wrap: wrap;
                gap: 6px;
                margin-bottom: 7px;
            }
            .item-title strong {
                font-size: 13px;
            }
            .field-grid {
                display: grid;
                gap: 8px;
                grid-template-columns: minmax(0, 1fr);
            }
            .field {
                margin-bottom: 0;
                min-width: 0;
            }
            .field label {
                font-size: 12px;
                margin-bottom: 3px;
            }
            .field input {
                min-height: 30px;
                padding: 4px 7px;
            }
            @container (min-width: 550px) {
                .field-grid {
                    grid-template-columns: repeat(3, minmax(0, 1fr));
                }
            }
            .actions {
                display: flex;
                flex-wrap: wrap;
                gap: 6px;
            }
            .actions button {
                min-width: 34px;
                padding-left: 8px;
                padding-right: 8px;
            }
            .remove {
                color: #aa0808;
            }
            .hint {
                color: #5b738b;
                font-size: 12px;
                line-height: 1.4;
                margin: 6px 0 0;
            }
            .empty {
                color: #5b738b;
                font-style: italic;
                padding: 12px 0;
            }
        </style>
        <h2>UI5 Dropdown</h2>
        <div class="items-head">
            <h3>Dropdown-Einträge</h3>
            <button id="add-item" type="button">+ Eintrag hinzufügen</button>
        </div>
        <p class="hint">
            Jeder Eintrag benötigt eine eindeutige ID.
            Die Zuordnung zu einer Gruppe ist optional.
        </p>
        <p class="hint" id="guideline-note"></p>
        <div class="item-list" id="item-list"></div>
    `;
    function parseItems(value) {
        let entries;
        try {
            entries = Array.isArray(value) ? value : JSON.parse(String(value));
        } catch (error) {
            console.error("[UI5 Dropdown Builder] Invalid items JSON:", error);
            return null;
        }
        if (!Array.isArray(entries)) {
            console.error("[UI5 Dropdown Builder] Expected an array:", entries);
            return null;
        }
        const keys = new Set();
        return entries.map((item, index) => {
            const baseKey = item && item.key != null && String(item.key).trim()
                ? String(item.key).trim()
                : "item-" + (index + 1);
            let key = baseKey;
            let suffix = 2;
            while (keys.has(key)) {
                key = baseKey + "-" + suffix++;
            }
            keys.add(key);
            return {
                key: key,
                text: item && item.text != null ? String(item.text) : "",
                group: item && item.group != null ? String(item.group).trim() : ""
            };
        });
    }
    class Ui5DropdownBuilder extends HTMLElement {
        constructor() {
            super();
            this._items = DEFAULT_ITEMS.map((item) => ({ ...item }));
            this._keyCounter = 0;
            this._shadowRoot = this.attachShadow({ mode: "open" });
            this._shadowRoot.appendChild(template.content.cloneNode(true));
            this._itemsContainer = this._shadowRoot.getElementById("item-list");
            this._addButton = this._shadowRoot.getElementById("add-item");
            this._guidelineNote = this._shadowRoot.getElementById("guideline-note");
            this._addButton.addEventListener("click", () => this._addItem());
            this._itemsContainer.addEventListener("change", (event) => {
                this._onItemChange(event);
            });
            this._itemsContainer.addEventListener("click", (event) => {
                this._onItemAction(event);
            });
            this._renderItems();
        }
        // SAC Lifecycle
        onCustomWidgetBeforeUpdate(changedProperties) {
            const changes = changedProperties || {};
            if (Object.prototype.hasOwnProperty.call(changes, "items")) {
                this.items = changes.items;
            }
        }
        onCustomWidgetAfterUpdate(changedProperties) {
            const changes = changedProperties || {};
            if (Object.prototype.hasOwnProperty.call(changes, "items")) {
                this.items = changes.items;
            }
        }
        // Properties
        get items() {
            return JSON.stringify(this._items);
        }
        set items(value) {
            const items = parseItems(value);
            if (!items) return;
            if (JSON.stringify(items) === JSON.stringify(this._items)) return;
            this._items = items;
            this._renderItems();
        }
        // Data handling
        _newKey() {
            const existingKeys = new Set(this._items.map((item) => item.key));
            let key;
            do {
                this._keyCounter += 1;
                key = "option-" + Date.now() + "-" + this._keyCounter;
            } while (existingKeys.has(key));
            return key;
        }
        _uniqueKey(value, itemIndex) {
            const baseKey = String(value).trim() || "item-" + (itemIndex + 1);
            const otherKeys = new Set(
                this._items
                    .filter((item, index) => index !== itemIndex)
                    .map((item) => item.key)
            );
            let key = baseKey;
            let suffix = 2;
            while (otherKeys.has(key)) {
                key = baseKey + "-" + suffix++;
            }
            return key;
        }
        // Rendering
        _renderItems() {
            this._itemsContainer.replaceChildren();
            if (!this._items.length) {
                const empty = document.createElement("div");
                empty.className = "empty";
                empty.textContent = "Noch keine Einträge vorhanden.";
                this._itemsContainer.appendChild(empty);
            }
            this._items.forEach((item, index) => {
                const card = document.createElement("div");
                card.className = "item-card";
                card.dataset.index = String(index);
                card.appendChild(this._createHeading(index));
                const fields = document.createElement("div");
                fields.className = "field-grid";
                fields.appendChild(this._createField("ID", "key", item.key, index));
                fields.appendChild(this._createField("Text", "text", item.text, index));
                fields.appendChild(this._createField("Gruppe (optional)", "group", item.group, index));
                card.appendChild(fields);
                this._itemsContainer.appendChild(card);
            });
            this._addButton.disabled = this._items.length >= MAX_ITEMS;
            this._renderGuideline();
        }
        _createHeading(index) {
            const heading = document.createElement("div");
            heading.className = "item-title";
            const title = document.createElement("strong");
            title.textContent = "Eintrag " + (index + 1);
            heading.appendChild(title);
            const actions = document.createElement("div");
            actions.className = "actions";
            actions.appendChild(this._createActionButton({
                index: index,
                action: "up",
                text: "↑",
                label: "Eintrag " + (index + 1) + " nach oben verschieben",
                disabled: index === 0
            }));
            actions.appendChild(this._createActionButton({
                index: index,
                action: "down",
                text: "↓",
                label: "Eintrag " + (index + 1) + " nach unten verschieben",
                disabled: index === this._items.length - 1
            }));
            actions.appendChild(this._createActionButton({
                index: index,
                action: "remove",
                text: "Entfernen",
                label: "Eintrag " + (index + 1) + " entfernen",
                className: "remove",
                disabled: this._items.length <= MIN_ITEMS
            }));
            heading.appendChild(actions);
            return heading;
        }
        _createActionButton(config) {
            const button = document.createElement("button");
            button.type = "button";
            button.dataset.index = String(config.index);
            button.dataset.action = config.action;
            button.textContent = config.text;
            button.title = config.label;
            button.setAttribute("aria-label", config.label);
            button.disabled = Boolean(config.disabled);
            if (config.className) {
                button.className = config.className;
            }
            return button;
        }
        _createField(labelText, fieldName, value, index) {
            const wrapper = document.createElement("div");
            wrapper.className = "field";
            const inputId = "item-" + index + "-" + fieldName;
            const label = document.createElement("label");
            label.htmlFor = inputId;
            label.textContent = labelText;
            const input = document.createElement("input");
            input.id = inputId;
            input.type = "text";
            input.value = value || "";
            input.dataset.index = String(index);
            input.dataset.field = fieldName;
            input.required = fieldName === "key";
            wrapper.appendChild(label);
            wrapper.appendChild(input);
            return wrapper;
        }
        // UX Guidelines
        _renderGuideline() {
            if (this._items.length < MIN_ITEMS || this._items.length > MAX_ITEMS) {
                this._guidelineNote.textContent =
                    "Fiori empfiehlt 2 bis 12 kurze Optionen.";
            } else if (this._items.length > 8 && !this._isAlphabetical()) {
                this._guidelineNote.textContent =
                    "Bei mehr als 8 Optionen empfiehlt Fiori eine alphabetische Sortierung.";
            } else {
                this._guidelineNote.textContent =
                    "Fiori empfiehlt kurze Optionstexte und ab 9 Optionen eine alphabetische Sortierung.";
            }
        }
        _isAlphabetical() {
            const texts = this._items.map((item) => item.text.trim());
            const sorted = [...texts].sort(
                (a, b) => a.localeCompare(b, "de", { sensitivity: "base" })
            );
            return texts.every((text, index) => text === sorted[index]);
        }
        // User interaction
        _addItem() {
            if (this._items.length >= MAX_ITEMS) return;
            this._items.push({
                key: this._newKey(),
                text: "Neue Option",
                group: ""
            });
            this._commitItems();
        }
        _onItemChange(event) {
            const input = event.target;
            if (!input.matches("input[data-field]")) return;
            const index = Number(input.dataset.index);
            const field = input.dataset.field;
            const item = this._items[index];
            if (!item) return;
            if (field === "key") {
                item.key = this._uniqueKey(input.value, index);
                input.value = item.key;
            } else if (field === "text") {
                item.text = input.value;
            } else if (field === "group") {
                item.group = input.value.trim();
                input.value = item.group;
            } else {
                return;
            }
            this._renderGuideline();
            this._emitChanges();
        }
        _onItemAction(event) {
            const button = event.target.closest("button[data-action]");
            if (!button || button.disabled) return;
            const index = Number(button.dataset.index);
            const action = button.dataset.action;
            if (!Number.isInteger(index) || index < 0 || index >= this._items.length) return;
            switch (action) {
                case "up":
                    if (index === 0) return;
                    [this._items[index - 1], this._items[index]] =
                        [this._items[index], this._items[index - 1]];
                    break;
                case "down":
                    if (index >= this._items.length - 1) return;
                    [this._items[index], this._items[index + 1]] =
                        [this._items[index + 1], this._items[index]];
                    break;
                case "remove":
                    if (this._items.length <= MIN_ITEMS) return;
                    this._items.splice(index, 1);
                    break;
                default:
                    return;
            }
            this._commitItems();
        }
        // SAC Property Synchronization
        _commitItems() {
            this._renderItems();
            this._emitChanges();
        }
        _emitChanges() {
            this.dispatchEvent(new CustomEvent("propertiesChanged", {
                detail: {
                    properties: {
                        items: JSON.stringify(this._items)
                    }
                }
            }));
        }
    }
    try {
        if (!customElements.get(ELEMENT_TAG)) {
            customElements.define(ELEMENT_TAG, Ui5DropdownBuilder);
            console.info("[UI5 Dropdown Builder] Registered:", ELEMENT_TAG);
        }
    } catch (error) {
        console.error("[UI5 Dropdown Builder] Registration failed:", error);
        throw error;
    }
})();
