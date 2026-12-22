(function () {
    "use strict";
    const TAG="wzeller-ui5-dropdown-0";
    const DEFAULTS={"items":"[{\"key\":\"value-1\",\"text\":\"Wert 1\",\"group\":\"Gruppe 1\"},{\"key\":\"value-2\",\"text\":\"Wert 2\",\"group\":\"Gruppe 1\"},{\"key\":\"value-3\",\"text\":\"Wert 3\",\"group\":\"Gruppe 2\"}]","selectedKey":"value-1","allowEmptySelection":false,"enabled":true};
    const STYLE={"useTextColor":false,"textColor":"#1D2D3E","useBackgroundColor":false,"backgroundColor":"#FFFFFF","borderStyle":"none","borderWidth":1,"borderRadius":0,"useBorderColor":false,"borderColor":"#556B81","paddingLeft":8,"paddingTop":8,"paddingRight":8,"paddingBottom":8,"marginLeft":0,"marginTop":0,"marginRight":0,"marginBottom":0};
    // All modules use the SAC runtime and its active theme; no second UI5 bootstrap.
    const owns = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
    const bool = value => value === true || value === "true";
    const string = value => String(value ?? "");
    const hex = value => /^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(string(value).trim());
    function report(error) { console.error("[" + TAG + "]", error); }
    function guard(fn) {
        try { return fn(); } catch (error) { report(error); }
    }
    function load(names) {
        return new Promise((resolve, reject) => {
            const start = Date.now();
            function attempt() {
                if (window.sap?.ui && typeof sap.ui.require === "function") {
                    const timer = setTimeout(() => reject(new Error("SAPUI5 module timeout: " + names.join(", "))), 15000);
                    try {
                        sap.ui.require(names, (...mods) => { clearTimeout(timer); resolve(mods); },
                            error => { clearTimeout(timer); reject(error); });
                    } catch (error) { clearTimeout(timer); reject(error); }
                } else if (Date.now() - start < 10000) {
                    setTimeout(attempt, 100);
                } else reject(new Error("SAPUI5 runtime unavailable"));
            }
            attempt();
        });
    }
    function emit(element, properties) {
        if (Object.keys(properties).length) element.dispatchEvent(new CustomEvent("propertiesChanged", {
            detail: { properties }
        }));
    }
    const changed = (previous, next) => Object.fromEntries(
        Object.entries(next).filter(([key, value]) => previous[key] !== value)
    );
    function allowed(patch, defaults) {
        return Object.fromEntries(Object.entries(patch || {}).filter(([key]) => owns(defaults, key)));
    }
    function normalizeStyle(patch, defaults) {
        const result = {};
        for (const [key, value] of Object.entries(allowed(patch, defaults))) {
            const fallback = defaults[key];
            if (typeof fallback === "boolean") result[key] = bool(value);
            else if (typeof fallback === "number") {
                const min = key === "tabTextSize" ? 10 : key === "tabIconSize" ? 12 : 0;
                const max = key === "borderRadius" ? 20 : key === "tabTextSize" ? 24 : key === "tabIconSize" ? 48 : 100;
                const n = value === "" || value == null ? NaN : Number(value);
                if (!Number.isInteger(n) || n < min || n > max) throw new Error("Invalid " + key + ": " + value);
                result[key] = n;
            } else if (key === "borderStyle") {
                if (!["none", "solid", "dashed", "dotted"].includes(value)) throw new Error("Invalid border style: " + value);
                result[key] = value;
            } else if (/Color$/.test(key)) {
                if (!hex(value)) throw new Error("Invalid color: " + value);
                result[key] = string(value).trim().toUpperCase();
            }
        }
        return result;
    }
    function register(ctor) {
        if (!customElements.get(TAG)) customElements.define(TAG, ctor);
    }
    class Main extends HTMLElement {
        constructor() {
            super();
            this._props = {...DEFAULTS, ...STYLE};
            this._size = {width:null, height:null};
            this._outer = document.createElement("div");
            this._surface = document.createElement("div");
            this._mount = document.createElement("div");
            this._surface.appendChild(this._mount);
            this._outer.appendChild(this._surface);
            Object.assign(this._outer.style, {width:"100%", height:"100%", minWidth:"0", minHeight:"0", boxSizing:"border-box"});
            Object.assign(this._surface.style, {width:"100%", height:"100%", minWidth:"0", minHeight:"0", boxSizing:"border-box", overflow:"auto"});
            Object.assign(this._mount.style, {width:"100%", height:"100%", minWidth:"0", minHeight:"0", boxSizing:"border-box"});
            this._epoch = 0;
            this._control = null;
            this._ui = null;
            this._active = false;
        }
        connectedCallback() {
            this._active = true;
            const epoch = ++this._epoch;
            Object.assign(this.style, {display:"block", width:"100%", height:"100%", minWidth:"0", minHeight:"0", boxSizing:"border-box"});
            if (!this.contains(this._outer)) this.appendChild(this._outer);
            this._applySize();
            this._applyFrame();
            if (typeof ResizeObserver === "function" && !this._resizeObserver) {
                this._resizeObserver = new ResizeObserver(() => guard(() => this._fitControl()));
                this._resizeObserver.observe(this._mount);
            }
            load([...MODULES, "sap/ui/core/theming/Parameters"]).then(ui => {
                if (!this._active || epoch !== this._epoch || !this.isConnected) return;
                this._ui = ui;
                const core = sap.ui.getCore?.();
                if (typeof core?.attachThemeChanged === "function") {
                    const callback = () => this._applyFrame();
                    core.attachThemeChanged(callback);
                    this._detachTheme = () => core.detachThemeChanged(callback);
                }
                this._mount.replaceChildren();
                this._draw();
            }).catch(error => {
                report(error);
                if (epoch === this._epoch && this._active) {
                    this._disposeControl();
                    this._mount.textContent = "Widget konnte nicht geladen werden.";
                    this._mount.setAttribute("role", "alert");
                }
            });
        }
        disconnectedCallback() { this._disconnect(); }
        onCustomWidgetDestroy() { this._disconnect(); }
        _disconnect() {
            this._active = false;
            ++this._epoch;
            if (this._resizeObserver) { this._resizeObserver.disconnect(); this._resizeObserver = null; }
            if (this._detachTheme) { guard(this._detachTheme); this._detachTheme = null; }
            this._disposeControl();
            this._ui = null;
            this._mount.replaceChildren();
        }
        _disposeControl() {
            if (this._control) guard(() => this._control.destroy());
            this._control = null;
        }
        onCustomWidgetAfterUpdate(patch) {
            // SAP Developer Guide 14.1: never dispatch propertiesChanged from lifecycle hooks.
            // Builder and script methods publish dependent properties in their own atomic patch.
            guard(() => {
                const props = patch || {};
                if (owns(props, "width") || owns(props, "height")) this._updateSize(props.width, props.height);
                this._accept(props, false);
            });
        }
        onCustomWidgetResize(width, height) { guard(() => this._updateSize(width, height)); }
        _updateSize(width, height) {
            for (const [key,value] of [["width",width],["height",height]]) {
                if (typeof value === "number" && Number.isFinite(value) && value >= 0) this._size[key] = value;
            }
            this._applySize();
            this._fitControl();
        }
        _applySize() {
            for (const key of ["width", "height"]) {
                this.style[key] = this._size[key] === null ? "100%" : this._size[key] + "px";
            }
        }
        _fitControl() {
            const dom = this._control?.getDomRef();
            if (!dom) return;
            Object.assign(dom.style, {
                width:"100%", height:"100%", minWidth:"0", minHeight:"0",
                boxSizing:"border-box", margin:"0"
            });
            // For controls with fixed theme line heights, use the actual control content height.
            if (dom.clientHeight > 0) dom.style.setProperty("--wzeller-fill-height", dom.clientHeight + "px");
            else dom.style.removeProperty("--wzeller-fill-height");
        }
        _accept(patch, notify) {
            const next = {...this._props, ...normalizeStyle(patch, STYLE)};
            this._normalize(next, allowed(patch, DEFAULTS));
            const delta = changed(this._props, next);
            this._props = next;
            if (Object.keys(delta).length) this._draw();
            if (notify) emit(this, delta);
            return delta;
        }
        _set(patch) { return guard(() => this._accept(patch, true)); }
        _draw() {
            this._applyFrame();
            if (!this._active || !this._ui) return;
            try {
                this._renderControl();
                this._fitControl();
                this._mount.removeAttribute("role");
            } catch (error) {
                report(error);
                this._disposeControl();
                this._mount.textContent = "Widget konnte nicht dargestellt werden.";
                this._mount.setAttribute("role", "alert");
            }
        }
        _applyFrame() {
            const p = this._props;
            const sides = ["Top","Right","Bottom","Left"];
            for (const side of sides) {
                this._outer.style["padding"+side] = p["margin"+side] + "px";
                this._surface.style["padding"+side] = p["padding"+side] + "px";
            }
            const frame = p.borderStyle !== "none";
            const theme = this._ui?.[this._ui.length - 1];
            let themeColor = "var(--sapGroup_ContentBorderColor, currentColor)";
            if (theme && typeof theme.get === "function") {
                const candidate = theme.get("sapGroup_ContentBorderColor");
                if (candidate) themeColor = candidate;
            }
            Object.assign(this._surface.style, {
                borderStyle:frame ? p.borderStyle : "none",
                borderWidth:frame ? p.borderWidth+"px" : "0px",
                borderRadius:frame ? p.borderRadius+"px" : "0px",
                borderColor:p.useBorderColor ? p.borderColor : themeColor
            });
            this._fitControl();
        }
        _place(control) {
            this._mount.replaceChildren();
            this._control = control;
            control.addEventDelegate({onAfterRendering:() => guard(() => this._fitControl())});
            control.placeAt(this._mount);
        }
        _event(name) { this.dispatchEvent(new Event(name)); }
    }
    function decodeItems(value) {
        const input = typeof value === "string" ? JSON.parse(value) : value;
        if (!Array.isArray(input)) throw new Error("Einträge müssen eine Liste sein.");
        const keys = new Set();
        return input.map(entry=>{
            if (!entry || typeof entry !== "object" || typeof entry.key !== "string") throw new Error("Ungültiger Dropdown-Eintrag.");
            const key = entry.key.trim();
            if (!key || keys.has(key)) throw new Error("Jeder Eintrag benötigt einen eindeutigen, nicht leeren Key: " + key);
            keys.add(key);
            return {key,text:string(entry.text ?? key) || key,group:string(entry.group).trim()};
        });
    }
    function dropdownProps(previous,patch) {
        const p = {...previous};
        if (owns(patch,"items")) p.items = JSON.stringify(decodeItems(patch.items));
        if (owns(patch,"allowEmptySelection")) p.allowEmptySelection = bool(patch.allowEmptySelection);
        if (owns(patch,"enabled")) p.enabled = bool(patch.enabled);
        if (owns(patch,"selectedKey")) p.selectedKey = string(patch.selectedKey);
        const items = decodeItems(p.items);
        if (!items.some(i=>i.key===p.selectedKey)) p.selectedKey = p.allowEmptySelection ? "" : items[0]?.key || "";
        return p;
    }
    const MODULES = ["sap/m/Select","sap/ui/core/Item","sap/ui/core/SeparatorItem"];
    // SAPUI5 has no per-instance arbitrary color API for the closed Select.
    // Scope only this necessary exception to the control root, never the popup.
    const COLORS = `
      /* The native Select has fixed theme line heights; center label and arrow in the available height. */
      .wzeller-dropdown-0 > .sapMSltLabel,
      .wzeller-dropdown-0 > .sapMSltArrow { line-height:var(--wzeller-fill-height, normal) !important; }
      .wzeller-dropdown-0.wzeller-custom-text .sapMSltLabel,
      .wzeller-dropdown-0.wzeller-custom-text .sapMSltArrow { color:var(--wzeller-dropdown-text) !important; }
      .wzeller-dropdown-0.wzeller-custom-bg { background-color:var(--wzeller-dropdown-bg) !important; background-image:none !important; }
      .wzeller-dropdown-0.wzeller-custom-bg .sapMSltLabel,
      .wzeller-dropdown-0.wzeller-custom-bg .sapMSltArrow { background-color:transparent !important; background-image:none !important; }
    `;
    class DropdownWidget extends Main {
        _normalize(next,patch) { Object.assign(next,dropdownProps(next,patch)); }
        _renderControl() {
            const p=this._props;
            const [Select,Item,SeparatorItem]=this._ui;
            if (!this._colors) {
                this._colors=document.createElement("style"); this._colors.textContent=COLORS;
                this._surface.appendChild(this._colors);
            }
            if (!this._control) {
                this._renderedItems=null;
                const c=new Select({width:"100%",forceSelection:!p.allowEmptySelection,change:e=>guard(()=>{
                    const key=e.getSource().getSelectedKey();
                    if (key===this._props.selectedKey) return;
                    if (key && !decodeItems(this._props.items).some(i=>i.key===key)) throw new Error("Ungültige Auswahl: "+key);
                    this._set({selectedKey:key});
                    this._event("onChange");
                })});
                c.addStyleClass("wzeller-dropdown-0");
                c.addEventDelegate({onAfterRendering:()=>guard(()=>this._applyColors())});
                this._place(c);
            }
            const c=this._control;
            c.setForceSelection(!p.allowEmptySelection);
            c.setEnabled(p.enabled);
            const signature=p.items+"|"+p.allowEmptySelection;
            if (signature!==this._renderedItems) {
                c.destroyItems();
                if (p.allowEmptySelection) c.addItem(new Item({key:"",text:"—"}));
                const groups=new Map();
                for (const i of decodeItems(p.items)) {
                    if (!groups.has(i.group)) groups.set(i.group,[]);
                    groups.get(i.group).push(i);
                }
                for (const [group,items] of groups) {
                    if (group) c.addItem(new SeparatorItem({text:group}));
                    for (const i of items) c.addItem(new Item({key:i.key,text:i.text}));
                }
                this._renderedItems=signature;
            }
            if (!p.selectedKey && !p.allowEmptySelection) c.setSelectedItem(null);
            else if (c.getSelectedKey()!==p.selectedKey) c.setSelectedKey(p.selectedKey);
            this._applyColors();
        }
        _applyColors() {
            const dom=this._control?.getDomRef();
            if (!dom) return;
            for (const [flag,value,cls,variable] of [
                ["useTextColor","textColor","wzeller-custom-text","--wzeller-dropdown-text"],
                ["useBackgroundColor","backgroundColor","wzeller-custom-bg","--wzeller-dropdown-bg"]
            ]) {
                dom.classList.toggle(cls,this._props[flag]);
                if(this._props[flag]) dom.style.setProperty(variable,this._props[value]);
                else dom.style.removeProperty(variable);
            }
        }
        getSelectedKey() { return this._props.selectedKey; }
        setSelectedKey(key) {
            guard(()=>{
                if (typeof key!=="string" || (key ? !this.getItems().some(i=>i.key===key) : !this._props.allowEmptySelection && this.getItems().length)) throw new Error("Unbekannter oder nicht erlaubter Auswahl-Key: "+key);
                this._set({selectedKey:key});
            });
        }
        getSelectedText() { return this.getItems().find(i=>i.key===this._props.selectedKey)?.text || ""; }
        getItems() { return decodeItems(this._props.items); }
        setItems(items) { guard(()=>this._set({items:JSON.stringify(decodeItems(items))})); }
        addItem(key,text,group) {
            guard(()=>this.setItems([...this.getItems(),{key,text,group}]));
        }
        removeItem(key) {
            guard(()=>{
                const items=this.getItems();
                if (!items.some(i=>i.key===key)) throw new Error("Unbekannter Key: "+key);
                this.setItems(items.filter(i=>i.key!==key));
            });
        }
        removeAllItems() { this.setItems([]); }
        setEnabled(enabled) { this._set({enabled}); }
        getEnabled() { return this._props.enabled; }
    }
    register(DropdownWidget);

})();
