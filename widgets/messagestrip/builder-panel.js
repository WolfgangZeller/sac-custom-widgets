(function () {
    "use strict";
    const TAG="wzeller-messagestrip-builder-0";
    const DEFAULTS={"type":"Information","text":"","showIcon":true,"iconMode":"standard","showCloseButton":false,"customIcon":"","messageVisible":true};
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
    class Panel extends HTMLElement {
        constructor() {
            super();
            this._props = {...DEFAULTS};
            this._pending = {};
            this._mount = document.createElement("div");
            this._epoch = 0;
            this._root = null;
            this._ui = null;
            this._active = false;
        }
        connectedCallback() {
            this._active = true;
            const epoch = ++this._epoch;
            Object.assign(this.style, {display:"block", width:"100%", boxSizing:"border-box"});
            if (!this.contains(this._mount)) this.appendChild(this._mount);
            load(MODULES).then(ui => {
                if (!this._active || !this.isConnected || epoch !== this._epoch) return;
                this._ui = ui;
                this._flush();
                this._render();
            }).catch(error => {
                report(error);
                if (this._active && epoch === this._epoch) {
                    this._destroy();
                    this._mount.textContent = "Panel konnte nicht geladen werden.";
                    this._mount.setAttribute("role","alert");
                }
            });
        }
        disconnectedCallback() { this._disconnect(); }
        onCustomWidgetDestroy() { this._disconnect(); }
        _disconnect() {
            ++this._epoch; this._active = false;
            this._destroy(); this._ui = null;
            this._mount.replaceChildren();
        }
        _destroy() {
            if (this._root) guard(() => this._root.destroy());
            this._root = null;
        }
        onCustomWidgetAfterUpdate(patch) {
            Object.assign(this._pending, allowed(patch, DEFAULTS));
            this._flush();
        }
        _queue(key, value) {
            this._pending[key] = value;
            if (this._scheduled) return;
            this._scheduled = true;
            queueMicrotask(() => { this._scheduled = false; this._flush(); });
        }
        _flush() {
            const patch = this._pending; this._pending = {};
            if (!Object.keys(patch).length) return;
            guard(() => this._accept(patch, false));
        }
        _accept(patch, notify) {
            const next = this._normalize(this._props, patch);
            const delta = changed(this._props, next);
            this._props = next;
            if (Object.keys(delta).length && this._root) this._sync(delta);
            if (notify) emit(this, delta);
        }
        _commit(patch) { guard(() => this._accept(patch, true)); }
        _render() {
            if (!this._active || !this._ui) return;
            this._destroy();
            this._mount.replaceChildren();
            this._root = this._build();
            this._root.placeAt(this._mount);
            this._mount.removeAttribute("role");
        }
        _sync() { this._render(); }
        _normalize(previous, patch) { return {...previous, ...allowed(patch, DEFAULTS)}; }
    }
    function panelProperties(ctor) {
        for (const key of Object.keys(DEFAULTS)) {
            Object.defineProperty(ctor.prototype, key, {
                get() { return owns(this._pending,key) ? this._pending[key] : this._props[key]; },
                set(value) { this._queue(key, value); }
            });
        }
        register(ctor);
    }
    // Builder layout helpers: native UI5, full panel width, no fixed content columns.
    function box(ui, items) {
        const control = new ui.VBox({width:"auto", items});
        control.addStyleClass("sapUiSmallMargin");
        return control;
    }
    function field(ui, label, control) {
        const group = new ui.VBox({width:"100%", items:[new ui.Label({text:label,labelFor:control,wrapping:true}),control]});
        group.addStyleClass("sapUiTinyMarginTop");
        return group;
    }
    function dropdown(ui, items, selectedKey, change, extra={}) {
        return new ui.Select({width:"100%",items:items.map(([key,text])=>new ui.Item({key,text})),selectedKey,
            change:e=>guard(()=>change(e.getSource().getSelectedKey())),...extra});
    }
    function input(ui, value, change, extra={}) {
        return new ui.Input({width:"100%",value,change:e=>guard(()=>change(e.getSource().getValue(),e.getSource())),...extra});
    }
    function button(ui, text, icon, press, extra={}) {
        return new ui.Button({text,icon,tooltip:text,press:()=>guard(press),...extra});
    }
    function check(ui, text, selected, change) {
        const c = new ui.CheckBox({text,width:"100%",selected,select:e=>guard(()=>change(e.getParameter("selected")))});
        c.addStyleClass("sapUiTinyMarginTop"); return c;
    }
    function invalid(control, message) {
        control.setValueState("Error"); control.setValueStateText(message);
        report(new Error(message));
    }
    const TYPES = ["Information","Success","Warning","Error"];
    function messageProps(previous, patch) {
        const next = {...previous};
        for (const [k,v] of Object.entries(allowed(patch, DEFAULTS))) {
            if (k === "type") {
                if (!TYPES.includes(v)) throw new Error("Unbekannter Meldungstyp: " + v);
                next[k] = v;
            } else if (k === "iconMode") {
                if (!["standard","custom"].includes(v)) throw new Error("Unbekannter Icon-Modus: " + v);
                next[k] = v;
            } else if (k === "customIcon") {
                const icon = string(v).trim();
                if (icon && !/^sap-icon:\/\/[\w-]+(?:\/[\w-]+)?$/.test(icon)) throw new Error("Ungültige SAP-Icon-URI: " + icon);
                next[k] = icon;
            } else next[k] = typeof DEFAULTS[k] === "boolean" ? bool(v) : string(v);
        }
        return next;
    }
    const MODULES = ["sap/m/VBox","sap/m/Label","sap/m/Select","sap/ui/core/Item","sap/m/TextArea","sap/m/CheckBox","sap/m/Input"];
    class MessageStripBuilder extends Panel {
        _normalize(previous, patch) { return messageProps(previous, patch); }
        _build() {
            const [VBox,Label,Select,Item,TextArea,CheckBox,Input] = this._ui;
            const ui = {VBox,Label,Select,Item,TextArea,CheckBox,Input};
            const p = this._props;
            this._type = dropdown(ui, TYPES.map(t=>[t,({Information:"Information",Success:"Erfolg",Warning:"Warnung",Error:"Fehler"})[t]]),p.type,type=>this._commit({type}));
            this._text = new TextArea({width:"100%",rows:3,value:p.text,change:e=>this._commit({text:e.getSource().getValue()})});
            this._showIcon = check(ui,"Icon anzeigen",p.showIcon,showIcon=>this._commit({showIcon}));
            this._iconMode = dropdown(ui,[["standard","Standard-Meldungstypicon"],["custom","Eigenes Icon"]],p.iconMode,iconMode=>this._commit({iconMode}));
            this._iconModeGroup = field(ui,"Icon",this._iconMode);
            this._icon = input(ui,p.customIcon,(customIcon,c)=>{
                try { messageProps(this._props,{customIcon}); c.setValueState("None"); this._commit({customIcon}); }
                catch(error) { invalid(c,error.message); }
            },{placeholder:"sap-icon://..."});
            this._iconGroup = field(ui,"Icon-URI",this._icon);
            this._iconModeGroup.setVisible(p.showIcon);
            this._iconGroup.setVisible(p.showIcon && p.iconMode==="custom");
            this._close = check(ui,"Schließen-Button anzeigen",p.showCloseButton,showCloseButton=>this._commit({showCloseButton}));
            this._visible = check(ui,"Meldung anzeigen",p.messageVisible,messageVisible=>this._commit({messageVisible}));
            return box(ui,[field(ui,"Meldungstyp",this._type),field(ui,"Meldungstext",this._text),this._showIcon,this._iconModeGroup,this._iconGroup,this._close,this._visible]);
        }
        _sync() {
            const p=this._props;
            this._type.setSelectedKey(p.type); this._text.setValue(p.text);
            this._showIcon.setSelected(p.showIcon); this._iconMode.setSelectedKey(p.iconMode); this._icon.setValue(p.customIcon);
            this._icon.setValueState("None"); this._iconModeGroup.setVisible(p.showIcon);
            this._iconGroup.setVisible(p.showIcon && p.iconMode==="custom");
            this._close.setSelected(p.showCloseButton); this._visible.setSelected(p.messageVisible);
        }
    }
    panelProperties(MessageStripBuilder);

})();
