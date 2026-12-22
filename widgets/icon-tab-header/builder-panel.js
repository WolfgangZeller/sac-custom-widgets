(function () {
    "use strict";
    const TAG="wzeller-ui5-icon-tab-header-builder-0";
    const DEFAULTS={"tabs":"[{\"label\":\"Tab 1\",\"key\":\"tab1\",\"icon\":\"\",\"items\":[]},{\"label\":\"Tab 2\",\"key\":\"tab2\",\"icon\":\"\",\"items\":[]}]","selectedKey":"tab1"};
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
    const MODULES=["sap/m/VBox","sap/m/HBox","sap/m/Label","sap/m/Select","sap/ui/core/Item","sap/m/Button","sap/m/Input","sap/m/List","sap/m/StandardListItem"];
    class IconTabHeaderBuilder extends Panel {
        _normalize(previous,patch){return tabProps(previous,patch);}
        _build(){
            const [VBox,HBox,Label,Select,Item,Button,Input,List,StandardListItem]=this._ui;
            const ui={VBox,HBox,Label,Select,Item,Button,Input};
            const tabs=decodeTabs(this._props.tabs),entries=flatten(tabs);
            if(!entries.some(i=>i.tab.key===this._editing))this._editing=entries[0]?.tab.key||"";
            const selected=entries.find(i=>i.tab.key===this._editing);
            const preset=dropdown(ui,entries.map(i=>[i.tab.key,i.path]),this._props.selectedKey,selectedKey=>this._commit({selectedKey}),{enabled:entries.length>0,forceSelection:entries.length>0});
            const add=(parentKey="")=>{
                const next=decodeTabs(this._props.tabs),keys=new Set(flatten(next).map(i=>i.tab.key));
                const parent=next.find(t=>t.key===parentKey);
                const siblings=parent?parent.items:next;
                const base=parent?parent.key+"-sub":"tab";
                let n=1;while(keys.has(base+n))n++;
                const key=base+n;
                siblings.push({label:(parent?"Unter-Tab ":"Tab ")+n,key,icon:"",items:[]});
                this._editing=key;this._commit({tabs:JSON.stringify(next)});
            };
            const addMain=button(ui,"Tab hinzufügen","sap-icon://add",()=>add(),{width:"100%"});
            addMain.addStyleClass("sapUiSmallMarginTop");
            const list=new List({width:"100%",mode:"SingleSelectMaster",includeItemInSelection:true,noDataText:"Keine Tabs",selectionChange:e=>guard(()=>{
                const item=e.getParameter("listItem");if(item){this._editing=item.data("key");this._render();}
            })});
            for(const entry of entries){
                const row=new StandardListItem({title:entry.path,description:entry.tab.key,selected:entry.tab.key===this._editing});
                row.data("key",entry.tab.key);list.addItem(row);
            }
            const parts=[field(ui,"Aktiver Tab beim Start",preset),addMain,list];
            if(selected){
                const edit=(fieldName,value,c)=>{
                    try{
                        const next=decodeTabs(this._props.tabs),entry=flatten(next).find(i=>i.tab.key===this._editing);
                        const old=entry.tab.key;entry.tab[fieldName]=value.trim();
                        const valid=decodeTabs(next),newKey=entry.tab.key;
                        this._editing=newKey;
                        c.setValueState("None");
                        this._commit({tabs:JSON.stringify(valid),selectedKey:this._props.selectedKey===old?newKey:this._props.selectedKey});
                    }catch(error){invalid(c,error.message);}
                };
                const siblings=selected.parentKey?tabs.find(t=>t.key===selected.parentKey).items:tabs;
                const idx=siblings.findIndex(t=>t.key===this._editing);
                const changeList=action=>{
                    const next=decodeTabs(this._props.tabs),entry=flatten(next).find(i=>i.tab.key===this._editing);
                    if(!entry)return;
                    const list=entry.parentKey?next.find(t=>t.key===entry.parentKey).items:next;
                    const i=list.findIndex(t=>t.key===this._editing);
                    if(action==="remove"){list.splice(i,1);this._editing="";}
                    else if(i+action>=0&&i+action<list.length)[list[i],list[i+action]]=[list[i+action],list[i]];
                    this._commit({tabs:JSON.stringify(next)});
                };
                parts.push(field(ui,"Beschriftung",input(ui,selected.tab.label,(v,c)=>edit("label",v,c),{required:true})),
                    field(ui,"Key",input(ui,selected.tab.key,(v,c)=>edit("key",v,c),{required:true})),
                    field(ui,"Icon (optional)",input(ui,selected.tab.icon,(v,c)=>edit("icon",v,c),{placeholder:"sap-icon://..."})),
                    new HBox({width:"100%",items:[
                        button(ui,"","sap-icon://navigation-up-arrow",()=>changeList(-1),{enabled:idx>0,tooltip:"Nach oben"}),
                        button(ui,"","sap-icon://navigation-down-arrow",()=>changeList(1),{enabled:idx<siblings.length-1,tooltip:"Nach unten"}),
                        button(ui,"","sap-icon://delete",()=>changeList("remove"),{tooltip:"Entfernen",type:"Reject"})
                    ]}));
                if(!selected.parentKey)parts.push(button(ui,"Unter-Tab hinzufügen","sap-icon://add",()=>add(selected.tab.key),{width:"100%"}));
            }
            return box(ui,parts);
        }
    }
    panelProperties(IconTabHeaderBuilder);

})();
