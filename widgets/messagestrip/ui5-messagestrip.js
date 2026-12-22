(function () {
    "use strict";
    const TAG="wzeller-ui5-messagestrip-0";
    const DEFAULTS={"type":"Information","text":"","iconMode":"standard","showCloseButton":false,"customIcon":"","messageVisible":true};
    const STYLE={"borderStyle":"none","borderWidth":1,"borderRadius":0,"useBorderColor":false,"borderColor":"#556B81","paddingLeft":0,"paddingTop":0,"paddingRight":0,"paddingBottom":0,"marginLeft":0,"marginTop":0,"marginRight":0,"marginBottom":0};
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
    const TYPES = ["Information","Success","Warning","Error"];
    function messageProps(previous, patch) {
        const next = {...previous};
        for (const [k,v] of Object.entries(allowed(patch, DEFAULTS))) {
            if (k === "type") {
                if (!TYPES.includes(v)) throw new Error("Unbekannter Meldungstyp: " + v);
                next[k] = v;
            } else if (k === "iconMode") {
                if (!["standard","custom","none"].includes(v)) throw new Error("Unbekannter Icon-Modus: " + v);
                next[k] = v;
            } else if (k === "customIcon") {
                const icon = string(v).trim();
                if (icon && !/^sap-icon:\/\/[\w-]+(?:\/[\w-]+)?$/.test(icon)) throw new Error("Ungültige SAP-Icon-URI: " + icon);
                next[k] = icon;
            } else next[k] = typeof DEFAULTS[k] === "boolean" ? bool(v) : string(v);
        }
        return next;
    }
    const MODULES = ["sap/m/MessageStrip"];
    class MessageStripWidget extends Main {
        _normalize(next, patch) { Object.assign(next, messageProps(next, patch)); }
        _renderControl() {
            const p = this._props;
            if (!this._control) {
                this._place(new this._ui[0]({close:()=>guard(()=>{
                    if (!this._props.messageVisible) return;
                    this._set({messageVisible:false});
                    this._event("onClose");
                })}));
            }
            const c = this._control;
            c.setType(p.type);
            c.setText(p.text);
            c.setShowIcon(p.iconMode!=="none");
            c.setShowCloseButton(p.showCloseButton);
            c.setCustomIcon(p.iconMode==="custom" ? p.customIcon : ""); // Empty string restores the semantic UI5 icon.
            c.setVisible(p.messageVisible);
            this._surface.style.visibility = p.messageVisible ? "visible" : "hidden";
        }
        getText() { return this._props.text; }
        setText(text) { this._set({text}); }
        getType() { return this._props.type; }
        setType(type) { this._set({type}); }
        getIconMode() { return this._props.iconMode; }
        setIconMode(iconMode) { this._set({iconMode}); }
        getShowCloseButton() { return this._props.showCloseButton; }
        setShowCloseButton(showCloseButton) { this._set({showCloseButton}); }
        getCustomIcon() { return this._props.iconMode==="custom" ? this._props.customIcon : ""; }
        setCustomIcon(customIcon) { this._set({customIcon, iconMode:string(customIcon).trim() ? "custom" : "standard"}); }
        isMessageVisible() { return this._props.messageVisible; }
        showMessage() { this._set({messageVisible:true}); }
        hideMessage() { this._set({messageVisible:false}); }
    }
    register(MessageStripWidget);

})();
