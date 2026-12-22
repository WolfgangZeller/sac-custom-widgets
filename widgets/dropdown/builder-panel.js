(function () {
    "use strict";
    const TAG="wzeller-ui5-dropdown-builder-0";
    const DEFAULTS={"items":"[{\"key\":\"value-1\",\"text\":\"Wert 1\",\"group\":\"Gruppe 1\"},{\"key\":\"value-2\",\"text\":\"Wert 2\",\"group\":\"Gruppe 1\"},{\"key\":\"value-3\",\"text\":\"Wert 3\",\"group\":\"Gruppe 2\"}]","selectedKey":"value-1","allowEmptySelection":false,"enabled":true};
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
    const MODULES=["sap/m/VBox","sap/m/HBox","sap/m/Label","sap/m/Select","sap/ui/core/Item","sap/m/Button","sap/m/CheckBox","sap/m/Input","sap/m/List","sap/m/StandardListItem","sap/m/Title"];
    class DropdownBuilder extends Panel {
        _normalize(previous,patch) { return dropdownProps(previous,patch); }
        _build() {
            const [VBox,HBox,Label,Select,Item,Button,CheckBox,Input,List,StandardListItem,Title]=this._ui;
            const ui={VBox,HBox,Label,Select,Item,Button,CheckBox,Input};
            const p=this._props, items=decodeItems(p.items);
            if (!items.some(i=>i.key===this._editing)) this._editing=items[0]?.key || "";
            const current=items.find(i=>i.key===this._editing);
            const entries=items.map(i=>[i.key,i.text + (i.group?" ("+i.group+")":"")]);
            if (p.allowEmptySelection || !items.length) entries.unshift(["","Keine Auswahl"]);
            const preset=dropdown(ui,entries,p.selectedKey,selectedKey=>this._commit({selectedKey}),{enabled:items.length>0,forceSelection:!p.allowEmptySelection});
            const empty=check(ui,"Leere Auswahl erlauben",p.allowEmptySelection,allowEmptySelection=>this._commit({allowEmptySelection}));
            const enabled=check(ui,"Aktiviert",p.enabled,enabled=>this._commit({enabled}));
            const add=button(ui,"Eintrag hinzufügen","sap-icon://add",()=>{
                const items=decodeItems(this._props.items), keys=new Set(items.map(i=>i.key));
                let n=1;while(keys.has("value-"+n)) n++;
                this._editing="value-"+n;
                this._commit({items:JSON.stringify([...items,{key:this._editing,text:"Wert "+n,group:""}])});
            },{width:"100%"});
            add.addStyleClass("sapUiTinyMarginTop");
            const list=new List({width:"100%",mode:"SingleSelectMaster",includeItemInSelection:true,noDataText:"Keine Einträge",selectionChange:e=>guard(()=>{
                const item=e.getParameter("listItem");
                if(item){this._editing=item.data("key");this._render();}
            })});
            for(const i of items){
                const row=new StandardListItem({title:i.text,description:i.group || i.key,selected:i.key===this._editing});
                row.data("key",i.key); list.addItem(row);
            }
            const generalTitle=new Title({text:"Allgemeine Einstellungen",level:"H3",titleStyle:"H5",width:"100%"});
            const entriesTitle=new Title({text:"Dropdown-Einträge",level:"H3",titleStyle:"H5",width:"100%"});
            entriesTitle.addStyleClass("sapUiSmallMarginTop");
            const parts=[generalTitle,field(ui,"Vorausgewählter Eintrag",preset),empty,enabled,entriesTitle,add,list];
            if (current) {
                const edit=(key,value,c)=>{
                    try {
                        const next=decodeItems(this._props.items), i=next.findIndex(x=>x.key===this._editing);
                        const old=next[i].key;
                        next[i][key]=key==="key" || key==="group" ? value.trim() : value;
                        const valid=decodeItems(next);
                        const selectedKey=this._props.selectedKey===old ? valid[i].key : this._props.selectedKey;
                        this._editing=valid[i].key;
                        c.setValueState("None");
                        this._commit({items:JSON.stringify(valid),selectedKey});
                    } catch(error) { invalid(c,error.message); }
                };
                const idx=items.findIndex(i=>i.key===current.key);
                const move=direction=>{
                    const next=decodeItems(this._props.items), i=next.findIndex(x=>x.key===this._editing);
                    if (i+direction<0 || i+direction>=next.length) return;
                    [next[i],next[i+direction]]=[next[i+direction],next[i]];
                    this._commit({items:JSON.stringify(next)});
                };
                const row=new HBox({width:"100%",items:[
                    button(ui,"","sap-icon://navigation-up-arrow",()=>move(-1),{enabled:idx>0,tooltip:"Nach oben"}),
                    button(ui,"","sap-icon://navigation-down-arrow",()=>move(1),{enabled:idx<items.length-1,tooltip:"Nach unten"}),
                    button(ui,"","sap-icon://delete",()=>this._commit({items:JSON.stringify(decodeItems(this._props.items).filter(i=>i.key!==this._editing))}),{tooltip:"Entfernen",type:"Reject"})
                ]});
                parts.push(field(ui,"Key",input(ui,current.key,(v,c)=>edit("key",v,c),{required:true})),
                    field(ui,"Text",input(ui,current.text,(v,c)=>edit("text",v,c))),
                    field(ui,"Gruppe (optional)",input(ui,current.group,(v,c)=>edit("group",v,c))),row);
            }
            return box(ui,parts);
        }
    }
    panelProperties(DropdownBuilder);

})();
