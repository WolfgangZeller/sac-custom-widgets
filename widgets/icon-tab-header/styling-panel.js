(function () {
    "use strict";
    const TAG="wzeller-ui5-icon-tab-header-styling-0";
    const DEFAULTS={"useTabTextSize":false,"tabTextSize":14,"useTabIconSize":false,"tabIconSize":24,"useTextColor":false,"textColor":"#1D2D3E","useBackgroundColor":false,"backgroundColor":"#FFFFFF","useActiveTabColor":false,"activeTabColor":"#0070F2","borderStyle":"none","borderWidth":1,"borderRadius":0,"useBorderColor":false,"borderColor":"#556B81","paddingLeft":8,"paddingTop":8,"paddingRight":8,"paddingBottom":8,"marginLeft":0,"marginTop":0,"marginRight":0,"marginBottom":0};
    const LAYOUT=[{"key":"useTabTextSize","label":"Individuelle Schriftgröße","type":"boolean"},{"key":"tabTextSize","label":"Schriftgröße","type":"number","min":10,"max":24,"visibleIf":"useTabTextSize"},{"key":"useTabIconSize","label":"Individuelle Icongröße","type":"boolean"},{"key":"tabIconSize","label":"Icongröße","type":"number","min":12,"max":48,"visibleIf":"useTabIconSize"}];
    const SECTIONS=["text","background","spacing"];
    const TEXT_DESCRIPTORS=[{"key":"textColor","flag":"useTextColor","label":"Text- und Iconfarbe","type":"color"},{"key":"activeTabColor","flag":"useActiveTabColor","label":"Farbe des aktiven Tabs","type":"color"}];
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
/*
 * SAC Custom Widgets – wiederverwendbare SAPUI5-Styling-Panel-Vorlage.
 * Stand: 22.12.2026. In styling-panel.js innerhalb der Widget-IIFE einbetten.
 * Konfiguration und Anschluss an SAC: 04-PANEL_TEMPLATE.md.
 */
const PanelTemplate = (() => {
    "use strict";
    const modules = [
        "sap/m/VBox", "sap/m/HBox", "sap/m/Title", "sap/m/Label",
        "sap/m/CheckBox", "sap/m/Input", "sap/m/Select", "sap/ui/core/Item",
        "sap/m/Button", "sap/m/FlexItemData",
        "sap/ui/unified/ColorPickerPopover", "sap/m/Slider"
    ];
    const standardDefaults = Object.freeze({
        useTextColor: false, textColor: "#1D2D3E",
        useBackgroundColor: false, backgroundColor: "#FFFFFF",
        paddingLeft: 8, paddingTop: 8, paddingRight: 8, paddingBottom: 8,
        marginLeft: 0, marginTop: 0, marginRight: 0, marginBottom: 0,
        borderStyle: "none", borderWidth: 1, borderRadius: 0,
        useBorderColor: false, borderColor: "#556B81"
    });
    const standardFrame = Object.freeze([
        {key:"borderStyle",label:"Rahmenstil",type:"select",items:[["none","Kein"],["solid","Durchgezogen"],["dashed","Gestrichelt"],["dotted","Gepunktet"]]},
        {key:"borderWidth",label:"Rahmenbreite",type:"number",max:100},
        {key:"borderRadius",label:"Eckenradius",type:"number",max:20,slider:true},
        {key:"borderColor",flag:"useBorderColor",label:"Rahmenfarbe",type:"color"}
    ]);
    const colorPattern = /^#[0-9a-f]{6}([0-9a-f]{2})?$/i;
    const validColor = value => colorPattern.test(String(value ?? "").trim());
    const normalizedColor = value => validColor(value) ? String(value).trim().toUpperCase() : "";
    const asBoolean = value => value === true || value === "true";
    function normalize(key, value, defaults, layout = []) {
        const fallback = defaults[key];
        const descriptor = layout.find(item => item.key === key);
        if (descriptor?.type === "select") {
            return descriptor.items.some(([id]) => id === value) ? value : fallback;
        }
        if (typeof fallback === "boolean") return asBoolean(value);
        if (typeof fallback === "number") {
            const max = descriptor?.type === "number" ? (descriptor.max ?? 100) : 100;
            const min = descriptor?.type === "number" ? (descriptor.min ?? 0) : 0;
            const n = value === "" || value == null ? NaN : Number(value);
            return Number.isInteger(n) && n >= min && n <= max ? n : fallback;
        }
        if (/Color$/.test(key)) return normalizedColor(value) || fallback;
        return typeof value === "string" ? value : fallback;
    }
    function pickerColor(event) {
        const raw = String(event.getParameter("hex") ?? "");
        const hex = normalizedColor(raw.startsWith("#") ? raw : "#" + raw);
        if (hex) return hex;
        const source = event.getSource();
        const rgb = String(event.getParameter("rgb") ||
            (typeof source.getColorString === "function" ? source.getColorString() : ""));
        const match = rgb.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)$/i);
        if (!match || !match.slice(1, 4).every(v => Number(v) <= 255)) return normalizedColor(rgb);
        const channels = match.slice(1, 4).map(Number);
        if (match[4] !== undefined && Number(match[4]) >= 0 && Number(match[4]) < 1) {
            channels.push(Math.round(Number(match[4]) * 255));
        }
        return "#" + channels.map(v => v.toString(16).padStart(2, "0")).join("").toUpperCase();
    }
    function build({ui, defaults, initial, layout = [], frame = [], sections = ["text", "background", "spacing"], textDescriptors = [{key:"textColor",flag:"useTextColor",label:"Textfarbe",type:"color"}], onChange, onError}) {
        const [VBox,HBox,Title,Label,CheckBox,Input,Select,Item,Button,FlexItemData,ColorPickerPopover,Slider] = ui;
        const descriptors = [...layout, ...textDescriptors, ...frame];
        const values = {...defaults};
        for (const key of Object.keys(defaults)) if (Object.prototype.hasOwnProperty.call(initial, key)) values[key] = normalize(key, initial[key], defaults, descriptors);
        const syncers = [];
        const editors = {};
        const popovers = [];
        // SAC already provides lateral padding around its custom-widget section.
        const root = new VBox({width:"100%"});
        root.addStyleClass("sapUiTinyMarginTop");
        const guard = action => {
            try { action(); } catch (error) { onError(error); }
        };
        function sync() { for (const update of syncers) update(); }
        function change(patch) {
            Object.assign(values, patch);
            sync();
            onChange({...patch});
        }
        const reset = new Button({text:"Auf Standard zurücksetzen",icon:"sap-icon://reset",width:"100%",press:()=>guard(()=>{
            popovers.forEach(p => p.close());
            change({...defaults});
        })});
        reset.addStyleClass("sapUiTinyMarginBottom");
        root.addItem(reset);
        function field(text, control) {
            const box = new VBox({width:"100%",items:[new Label({text,labelFor:control,wrapping:true}),control]});
            box.addStyleClass("sapUiTinyMarginTop");
            return box;
        }
        function section(title, content) {
            if (!content.length) return;
            const heading = new Title({text:title,level:"H3",titleStyle:"H5",width:"100%"});
            const group = new VBox({width:"100%",items:[heading,...content]});
            group.addStyleClass("sapUiSmallMarginTop");
            root.addItem(group);
        }
        function pair(a, b) {
            a.setWidth("48%"); b.setWidth("48%");
            return new HBox({width:"100%",justifyContent:"SpaceBetween",alignItems:"Start",items:[a,b]});
        }
        function checkbox(key, text) {
            const control = editors[key] = new CheckBox({text,selected:values[key],width:"100%",select:e=>guard(()=>change({[key]:e.getParameter("selected")}))});
            syncers.push(()=>control.setSelected(values[key]));
            return control;
        }
        function select(key, text, items) {
            const control = editors[key] = new Select({width:"100%",selectedKey:values[key],items:items.map(([id,label])=>new Item({key:id,text:label})),change:e=>guard(()=>change({[key]:normalize(key,e.getSource().getSelectedKey(),defaults,descriptors)}))});
            syncers.push(()=>control.setSelectedKey(values[key]));
            return field(text,control);
        }
        function numberInput(key, max=100, extra={}, min=0) {
            const control = editors[key] = new Input({type:"Number",width:"100%",value:String(values[key]),description:"px",fieldWidth:"75%",...extra,change:e=>guard(()=>{
                const raw=String(e.getParameter("value")).trim(), n=Number(raw);
                if (!raw || !Number.isInteger(n) || n<min || n>max) {
                    control.setValueState("Error");control.setValueStateText("Ganze Zahl zwischen "+min+" und "+max+" eingeben.");
                    return;
                }
                change({[key]:n});
            })});
            syncers.push(()=>{control.setValue(String(values[key]));control.setValueState("None");});
            return control;
        }
        function numberField(key,text,max,min=0) { return field(text,numberInput(key,max,{},min)); }
        function sliderField(key,text,max){
            const input=numberInput(key,max,{width:"5.5rem",layoutData:new FlexItemData({shrinkFactor:0})});
            input.addStyleClass("sapUiTinyMarginBegin");
            const label=new Label({text,labelFor:input,wrapping:true});
            const slider=editors[key+"Slider"]=new Slider({
                min:0,max,step:1,value:values[key],width:"100%",
                layoutData:new FlexItemData({growFactor:1,shrinkFactor:1,baseSize:"0%",minWidth:"0px"}),
                liveChange:e=>guard(()=>{
                    input.setValue(String(normalize(key,e.getParameter("value"),defaults,descriptors)));
                    input.setValueState("None");
                }),
                change:e=>guard(()=>{
                    change({[key]:normalize(key,e.getParameter("value"),defaults,descriptors)});
                })
            });
            if(typeof slider.addAriaLabelledBy==="function")slider.addAriaLabelledBy(label);
            syncers.push(()=>slider.setValue(values[key]));
            const line=new HBox({width:"100%",alignItems:"Center",items:[slider,input]});
            const group=new VBox({width:"100%",items:[label,line]});
            group.addStyleClass("sapUiTinyMarginTop");
            return group;
        }
        function colorField(flag,key,text) {
            const input = editors[key] = new Input({width:"100%",placeholder:"Theme-Standard",showValueHelp:true,
                layoutData:new FlexItemData({growFactor:1,shrinkFactor:1,baseSize:"0%",minWidth:"0px"}),
                change:e=>guard(()=>{
                    const raw=String(e.getParameter("value")??"").trim();
                    if (!raw || raw.toLowerCase()==="theme-standard") { change({[flag]:false}); return; }
                    const color=normalizedColor(raw);
                    if(!color){input.setValueState("Error");input.setValueStateText("HEX-Farbcode eingeben (z. B. #FFFFFF).");return;}
                    change({[flag]:true,[key]:color});
                }),
                valueHelpRequest:()=>guard(()=>{picker.setColorString(values[key]);picker.openBy(input);})
            });
            if(typeof input.setValueHelpIconSrc==="function")input.setValueHelpIconSrc("sap-icon://palette");
            const picker = new ColorPickerPopover({displayMode:"Large",colorString:values[key],change:e=>guard(()=>{
                const color=pickerColor(e);
                if(!color)throw new Error("ColorPicker returned an invalid color");
                change({[flag]:true,[key]:color});
            })});
            popovers.push(picker); input.addDependent(picker);
            const clear = new Button({icon:"sap-icon://reset",type:"Transparent",tooltip:"Theme-Standard wiederherstellen",press:()=>guard(()=>{picker.close();change({[flag]:false});})});
            syncers.push(()=>{
                input.setValue(values[flag]?values[key]:"");input.setValueState("None");clear.setEnabled(values[flag]);
                if(key==="borderColor"&&values.borderStyle==="none")picker.close();
            });
            const line=new HBox({width:"100%",alignItems:"Center",items:[input,clear]});
            const group=new VBox({width:"100%",items:[new Label({text,labelFor:input,wrapping:true}),line]});
            group.addStyleClass("sapUiTinyMarginTop");
            return group;
        }
        function descriptorControl(item){
            if(item.type==="boolean")return checkbox(item.key,item.label);
            if(item.type==="select")return select(item.key,item.label,item.items);
            if(item.type==="number")return item.slider?sliderField(item.key,item.label,item.max):numberField(item.key,item.label,item.max,item.min);
            if(item.type==="color")return colorField(item.flag,item.key,item.label);
            throw new Error("Unknown styling control type: "+item.type);
        }
        const layoutContent = layout.map(item=>{const control=descriptorControl(item); if(item.visibleIf)syncers.push(()=>control.setVisible(Boolean(values[item.visibleIf])));return control;});
        section("Layout",layoutContent);
        if(sections.includes("text"))section("Text",textDescriptors.map(descriptorControl));
        if(sections.includes("background"))section("Hintergrund",[colorField("useBackgroundColor","backgroundColor","Hintergrundfarbe")]);
        if(frame.length){
            section("Rahmen",frame.map(item=>{
                const control=descriptorControl(item);
                if(item.key!=="borderStyle")syncers.push(()=>control.setVisible(values.borderStyle!=="none"));
                return control;
            }));
        }
        if(sections.includes("spacing")){
            const group=(prefix,title)=>new VBox({width:"100%",items:[
                new Label({text:title,design:"Bold"}),
                pair(numberField(prefix+"Left","Links"),numberField(prefix+"Top","Oben")),
                pair(numberField(prefix+"Right","Rechts"),numberField(prefix+"Bottom","Unten"))
            ]});
            const inner=group("padding","Innenabstand"), outer=group("margin","Außenabstand");
            inner.addStyleClass("sapUiTinyMarginTop");
            outer.addStyleClass("sapUiSmallMarginTop");
            section("Rand",[inner,outer]);
        }
        sync();
        return {
            root, editors,
            update(patch){
                for(const key of Object.keys(defaults)) if(Object.prototype.hasOwnProperty.call(patch,key)) values[key]=normalize(key,patch[key],defaults,descriptors);
                sync();
            },
            close(){popovers.forEach(p=>p.close());}
        };
    }
    return {modules,standardDefaults,standardFrame,normalize,build};
})();

    const MODULES=PanelTemplate.modules;
    class Styling extends Panel{
        _build(){
            const configuration={ui:this._ui,defaults:DEFAULTS,initial:this._props,
                layout:LAYOUT,frame:PanelTemplate.standardFrame,sections:SECTIONS,textDescriptors:TEXT_DESCRIPTORS,
                onChange:patch=>guard(()=>{
                    // The template emits all registered defaults on reset and pairs color/flag changes.
                    this._props=this._normalize(this._props,patch);
                    emit(this,Object.fromEntries(Object.keys(patch).filter(k=>owns(DEFAULTS,k)).map(k=>[k,this._props[k]])));
                }),
                onError:report};
            this._panel=PanelTemplate.build(configuration);
            return this._panel.root;
        }
        _normalize(previous,patch){
            const next={...previous};
            const descriptors=[...LAYOUT,...TEXT_DESCRIPTORS,...PanelTemplate.standardFrame];
            for(const [key,value] of Object.entries(allowed(patch,DEFAULTS)))next[key]=PanelTemplate.normalize(key,value,DEFAULTS,descriptors);
            return next;
        }
        _sync(delta){this._panel?.update(delta);}
        _destroy(){
            if(this._panel){guard(()=>this._panel.close());this._panel=null;}
            super._destroy();
        }
    }
    panelProperties(Styling);

})();
