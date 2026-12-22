(function () {
    "use strict";
    const TAG="wzeller-ui5-icon-tab-header-0";
    const DEFAULTS={"tabs":"[{\"label\":\"Tab 1\",\"key\":\"tab1\",\"icon\":\"\",\"items\":[]},{\"label\":\"Tab 2\",\"key\":\"tab2\",\"icon\":\"\",\"items\":[]}]","selectedKey":"tab1"};
    const STYLE={"useTabTextSize":false,"tabTextSize":14,"useTabIconSize":false,"tabIconSize":24,"useTextColor":false,"textColor":"#1D2D3E","useBackgroundColor":false,"backgroundColor":"#FFFFFF","useActiveTabColor":false,"activeTabColor":"#0070F2","borderStyle":"none","borderWidth":1,"borderRadius":0,"useBorderColor":false,"borderColor":"#556B81","paddingLeft":0,"paddingTop":0,"paddingRight":0,"paddingBottom":0,"marginLeft":0,"marginTop":0,"marginRight":0,"marginBottom":0};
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
    function decodeTabs(value) {
        const input=typeof value==="string"?JSON.parse(value):value;
        if(!Array.isArray(input)) throw new Error("Tabs müssen eine Liste sein.");
        const keys=new Set();
        function parse(entries,allowChildren){
            return entries.map(item=>{
                if(!item||typeof item!=="object"||typeof item.key!=="string"||typeof item.label!=="string") throw new Error("Ungültige Tab-Definition.");
                const key=item.key.trim(),label=item.label.trim(),icon=string(item.icon).trim();
                if(!key||!label||keys.has(key))throw new Error("Tabs benötigen eine Beschriftung und einen eindeutigen, nicht leeren Key: "+key);
                if(icon&&!/^sap-icon:\/\/[\w-]+(?:\/[\w-]+)?$/.test(icon))throw new Error("Ungültige SAP-Icon-URI: "+icon);
                keys.add(key);
                const children=item.items??[];
                if(!Array.isArray(children)||(!allowChildren&&children.length))throw new Error("Nur eine Unter-Tab-Ebene ist zulässig.");
                return {label,key,icon,items:parse(children,false)};
            });
        }
        return parse(input,true);
    }
    function flatten(tabs) {
        return tabs.flatMap(parent=>[{tab:parent,parentKey:"",path:parent.label},...parent.items.map(tab=>({tab,parentKey:parent.key,path:parent.label+" › "+tab.label}))]);
    }
    function tabProps(previous,patch){
        const p={...previous};
        if(owns(patch,"tabs"))p.tabs=JSON.stringify(decodeTabs(patch.tabs));
        if(owns(patch,"selectedKey"))p.selectedKey=string(patch.selectedKey);
        const entries=flatten(decodeTabs(p.tabs));
        if(!entries.some(i=>i.tab.key===p.selectedKey))p.selectedKey=entries[0]?.tab.key||"";
        return p;
    }
    const MODULES=["sap/m/IconTabHeader","sap/m/IconTabFilter"];
    // Individual colors and sizes are not exposed as arbitrary-value properties of IconTabHeader.
    // These rules are scoped to this major version's controls and their per-instance CSS variables.
    const COLORS=`
      .wzeller-ith-0.wzeller-custom-text .sapMITBFilter .sapMITBText,
      .wzeller-ith-0.wzeller-custom-text .sapMITBFilter .sapMITBFilterIcon,
      .wzeller-ith-0.wzeller-custom-text .sapMITBFilter .sapUiIcon {color:var(--wzeller-ith-text) !important;}
      .wzeller-ith-0.wzeller-custom-active .sapMITBSelected .sapMITBText,
      .wzeller-ith-0.wzeller-custom-active .sapMITBSelected .sapMITBFilterIcon,
      .wzeller-ith-0.wzeller-custom-active .sapMITBSelected .sapUiIcon {color:var(--wzeller-ith-active) !important;}
      .wzeller-ith-0.wzeller-custom-active .sapMITBSelected .sapMITBContentArrow {border-bottom-color:var(--wzeller-ith-active) !important;}
      .wzeller-ith-0.wzeller-custom-active .sapMITBSelected .sapMITBContentArrow::after {background-color:var(--wzeller-ith-active) !important;}
      .wzeller-ith-0.wzeller-custom-bg,
      .wzeller-ith-0.wzeller-custom-bg .sapMITHWrapper,
      .wzeller-ith-0.wzeller-custom-bg .sapMITBHeadContainer,
      .wzeller-ith-0.wzeller-custom-bg .sapMITBHead {background-color:var(--wzeller-ith-bg) !important;}
      .wzeller-ith-0.wzeller-custom-text-size .sapMITBFilter .sapMITBText {font-size:var(--wzeller-ith-text-size) !important;}
      .wzeller-ith-0.wzeller-custom-icon-size .sapMITBFilter .sapMITBFilterIcon,
      .wzeller-ith-0.wzeller-custom-icon-size .sapMITBFilter .sapUiIcon {font-size:var(--wzeller-ith-icon-size) !important;}
    `;
    class IconTabHeaderWidget extends Main {
        _normalize(next,patch) { Object.assign(next,tabProps(next,patch)); }
        _renderControl() {
            const p=this._props,[IconTabHeader,IconTabFilter]=this._ui;
            this._surface.style.backgroundColor=p.useBackgroundColor?p.backgroundColor:"";
            if(!this._colors){
                this._colors=document.createElement("style");this._colors.textContent=COLORS;this._surface.appendChild(this._colors);
            }
            if(!this._control){
                this._renderedTabs=null;
                const c=new IconTabHeader({mode:"Inline",select:e=>guard(()=>{
                    if(this._updating)return;
                    const key=e.getParameter("key");
                    if(!key||key===this._props.selectedKey||!flatten(decodeTabs(this._props.tabs)).some(i=>i.tab.key===key))return;
                    this._set({selectedKey:key});this._event("onSelect");
                })});
                c.addStyleClass("wzeller-ith-0");
                c.addEventDelegate({onAfterRendering:()=>guard(()=>this._applyColors())});
                this._place(c);
            }
            const c=this._control;
            this._updating=true;
            try {
                if(this._renderedTabs!==p.tabs){
                    c.destroyItems();
                    const make=tab=>{
                        const filter=new IconTabFilter({key:tab.key,text:tab.label,icon:tab.icon});
                        try{
                            if(tab.items.length){
                                // The standalone header supports nested filters natively.
                                // Explicit Select mode is available in newer UI5 versions.
                                if(typeof filter.setInteractionMode==="function")filter.setInteractionMode("Select");
                                for(const child of tab.items)filter.addItem(make(child));
                            }
                            return filter;
                        }catch(error){filter.destroy();throw error;}
                    };
                    for(const tab of decodeTabs(p.tabs))c.addItem(make(tab));
                    this._renderedTabs=p.tabs;
                }
                if(c.getSelectedKey()!==p.selectedKey)c.setSelectedKey(p.selectedKey);
            }finally{this._updating=false;}
            this._applyColors();
        }
        _applyColors(){
            const dom=this._control?.getDomRef();if(!dom)return;
            dom.style.width="100%";dom.style.boxSizing="border-box";
            for(const [flag,key,cls,variable,suffix] of [
                ["useTextColor","textColor","wzeller-custom-text","--wzeller-ith-text",""],
                ["useActiveTabColor","activeTabColor","wzeller-custom-active","--wzeller-ith-active",""],
                ["useBackgroundColor","backgroundColor","wzeller-custom-bg","--wzeller-ith-bg",""],
                ["useTabTextSize","tabTextSize","wzeller-custom-text-size","--wzeller-ith-text-size","px"],
                ["useTabIconSize","tabIconSize","wzeller-custom-icon-size","--wzeller-ith-icon-size","px"]
            ]){
                dom.classList.toggle(cls,this._props[flag]);
                if(this._props[flag])dom.style.setProperty(variable,this._props[key]+suffix);
                else dom.style.removeProperty(variable);
            }
        }
        setSelectedKey(key){
            if(typeof key!=="string"||!flatten(decodeTabs(this._props.tabs)).some(i=>i.tab.key===key)){
                report(new Error("Unbekannter Tab-Key: "+key));return false;
            }
            this._set({selectedKey:key});return true;
        }
        getSelectedKey(){return this._props.selectedKey;}
        getSelectedText(){return this.getActiveTab().label;}
        getActiveTab(){
            const entry=flatten(decodeTabs(this._props.tabs)).find(i=>i.tab.key===this._props.selectedKey);
            return entry?{key:entry.tab.key,label:entry.tab.label,icon:entry.tab.icon,parentKey:entry.parentKey}:{key:"",label:"",icon:"",parentKey:""};
        }
    }
    register(IconTabHeaderWidget);

})();
