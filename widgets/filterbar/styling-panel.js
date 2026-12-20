(function () {
    "use strict";
    function load(names) {
        return new Promise((resolve,reject) => {
            const start = Date.now();
            let timer;
            const attempt = () => {
                if (window.sap && sap.ui && typeof sap.ui.require === "function") {
                    timer = setTimeout(() => reject(new Error("SAPUI5 module load timed out")),15000);
                    try { sap.ui.require(names, (...mods) => {clearTimeout(timer); resolve(mods);}, err => {clearTimeout(timer); reject(err);}); }
                    catch(e) {clearTimeout(timer); reject(e);}
                } else if (Date.now()-start < 10000) setTimeout(attempt,100);
                else reject(new Error("SAPUI5 runtime unavailable"));
            };
            attempt();
        });
    }
    class UI5Host extends HTMLElement {
        constructor() {
            super();
            const shadow = this.attachShadow({mode:"open"});
            const style = document.createElement("style");
            style.textContent = ":host{display:block;width:100%;height:100%;min-width:0} ::slotted(div){width:100%;box-sizing:border-box}";
            shadow.append(style, document.createElement("slot"));
            this._mount = document.createElement("div");
            this._mount.style.overflow = "auto";
            this._epoch = 0;
        }
        connectedCallback() {
            if (this._mount.parentNode !== this) this.appendChild(this._mount);
            this._mount.style.height = this._isMain ? "100%" : "auto";
            this._mount.textContent = "";
            const epoch = ++this._epoch;
            this._start(epoch).catch(e => {if (epoch === this._epoch && this.isConnected) this._error(e); else console.error("[Filterbar]",e);});
        }
        disconnectedCallback() {
            ++this._epoch;
            if (this._root) { this._root.destroy(); this._root = null; }
            this._mount.textContent = "";
        }
        _error(e) {
            console.error("[Filterbar] " + this.localName,e);
            if (!this._root || !this._mount.firstChild) this._mount.textContent = "Filterbar: " + (e && e.message ? e.message : String(e));
        }
        _publish(properties) {
            this.dispatchEvent(new CustomEvent("propertiesChanged",{detail:{properties}}));
        }
    }
    /*
     * SAC Custom Widgets – wiederverwendbare SAPUI5-Styling-Panel-Vorlage.
     * Stand: 26.12.0. In styling-panel.js innerhalb der Widget-IIFE einbetten.
     * Konfiguration und Anschluss an SAC: 04-PANEL_TEMPLATE.md.
     */
    const PanelTemplate = (() => {
        "use strict";
        const modules = [
            "sap/m/VBox", "sap/m/HBox", "sap/m/Panel", "sap/m/Label",
            "sap/m/CheckBox", "sap/m/Input", "sap/m/Select", "sap/ui/core/Item",
            "sap/m/Button", "sap/m/FlexItemData",
            "sap/ui/unified/ColorPickerPopover"
        ];
        const standardDefaults = Object.freeze({
            useTextColor: false, textColor: "#1D2D3E",
            useBackgroundColor: false, backgroundColor: "#FFFFFF",
            paddingLeft: 8, paddingTop: 8, paddingRight: 8, paddingBottom: 8,
            marginLeft: 0, marginTop: 0, marginRight: 0, marginBottom: 0
        });
        const colorPattern = /^#[0-9a-f]{6}([0-9a-f]{2})?$/i;
        const validColor = value => colorPattern.test(String(value ?? "").trim());
        const normalizedColor = value => validColor(value) ? String(value).trim().toUpperCase() : "";
        const asBoolean = value => value === true || value === "true";
        const choices = {
            labelPosition: ["top", "left"]
        };
        function normalize(key, value, defaults) {
            const fallback = defaults[key];
            if (typeof fallback === "boolean") return asBoolean(value);
            if (typeof fallback === "number") {
                const max = 100;
                const n = Number(value);
                return Number.isInteger(n) && n >= 0 && n <= max ? n : fallback;
            }
            if (/Color$/.test(key)) return normalizedColor(value) || fallback;
            if (choices[key]) return choices[key].includes(value) ? value : fallback;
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
        function build({ui, defaults, initial, layout = [], sections = ["text", "background", "spacing"], onChange, onError}) {
            const [VBox,HBox,Panel,Label,CheckBox,Input,Select,Item,Button,FlexItemData,ColorPickerPopover] = ui;
            const values = {...defaults};
            for (const key of Object.keys(defaults)) if (Object.prototype.hasOwnProperty.call(initial, key)) values[key] = normalize(key, initial[key], defaults);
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
                const body = new VBox({width:"auto",items:content});
                body.addStyleClass("sapUiTinyMarginBeginEnd");
                body.addStyleClass("sapUiTinyMarginBottom");
                const panel = new Panel({headerText:title,expandable:true,expanded:true,width:"100%",content:[body]});
                panel.addStyleClass("sapUiNoContentPadding");
                root.addItem(panel);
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
                const control = editors[key] = new Select({width:"100%",selectedKey:values[key],items:items.map(([id,label])=>new Item({key:id,text:label})),change:e=>guard(()=>change({[key]:e.getSource().getSelectedKey()}))});
                syncers.push(()=>control.setSelectedKey(values[key]));
                return field(text,control);
            }
            function numberInput(key, max=100) {
                const control = editors[key] = new Input({type:"Number",width:"100%",value:String(values[key]),description:"px",fieldWidth:"75%",change:e=>guard(()=>{
                    const raw=String(e.getParameter("value")).trim(), n=Number(raw);
                    if (!raw || !Number.isInteger(n) || n<0 || n>max) {
                        control.setValueState("Error");control.setValueStateText("Ganze Zahl zwischen 0 und "+max+" eingeben.");
                        return;
                    }
                    change({[key]:n});
                })});
                syncers.push(()=>{control.setValue(String(values[key]));control.setValueState("None");});
                return control;
            }
            function numberField(key,text,max) { return field(text,numberInput(key,max)); }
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
                });
                const line=new HBox({width:"100%",alignItems:"Center",items:[input,clear]});
                const group=new VBox({width:"100%",items:[new Label({text,labelFor:input,wrapping:true}),line]});
                group.addStyleClass("sapUiTinyMarginTop");
                return group;
            }
            const layoutContent = layout.map(item=>{
                if(item.type==="boolean")return checkbox(item.key,item.label);
                if(item.type==="select")return select(item.key,item.label,item.items);
                if(item.type==="number")return numberField(item.key,item.label,item.max);
                throw new Error("Unknown layout control type: "+item.type);
            });
            section("Layout",layoutContent);
            if(sections.includes("text"))section("Text",[colorField("useTextColor","textColor","Textfarbe der Beschriftungen")]);
            if(sections.includes("background"))section("Hintergrund",[colorField("useBackgroundColor","backgroundColor","Hintergrundfarbe")]);
            if(sections.includes("spacing")){
                const group=(prefix,title)=>new VBox({items:[
                    new Label({text:title,design:"Bold"}),
                    pair(numberField(prefix+"Left","Links"),numberField(prefix+"Top","Oben")),
                    pair(numberField(prefix+"Right","Rechts"),numberField(prefix+"Bottom","Unten"))
                ]});
                const inner=group("padding","Innenabstand"), outer=group("margin","Außenabstand");
                outer.addStyleClass("sapUiSmallMarginTop");
                section("Rand",[inner,outer]);
            }
            sync();
            return {
                root, editors,
                update(patch){
                    for(const key of Object.keys(defaults)) if(Object.prototype.hasOwnProperty.call(patch,key)) values[key]=normalize(key,patch[key],defaults);
                    sync();
                },
                close(){popovers.forEach(p=>p.close());}
            };
        }
        return {modules,standardDefaults,normalize,build};
    })();


    const defaults = {...PanelTemplate.standardDefaults, ...{"wrap":true,"showLabels":true,"labelPosition":"top","showSearchButton":true,"showResetButton":false,"fieldGapHorizontal":8,"fieldGapVertical":8}};
    const layout = [
        {key:"wrap",label:"Automatischer Zeilenumbruch",type:"boolean"},
        {key:"showLabels",label:"Feldbeschriftungen anzeigen",type:"boolean"},
        {key:"labelPosition",label:"Position der Feldbeschriftungen",type:"select",items:[["top","Oberhalb"],["left","Links daneben"]]},
        {key:"showSearchButton",label:"Button Suchen anzeigen",type:"boolean"},
        {key:"showResetButton",label:"Button Zurücksetzen anzeigen",type:"boolean"},
        {key:"fieldGapHorizontal",label:"Horizontaler Feldabstand",type:"number",max:100},
        {key:"fieldGapVertical",label:"Vertikaler Feldabstand",type:"number",max:100}
    ];
    class FilterbarStyling extends UI5Host {
        constructor(){super();this._settings={...defaults};this._panel=null;}
        _set(key,value){
            this._settings[key]=PanelTemplate.normalize(key,value,defaults);
            if(this._panel)this._panel.update({[key]:this._settings[key]});
        }
        onCustomWidgetAfterUpdate(changed){
            const patch={};
            for(const key of Object.keys(defaults))if(Object.prototype.hasOwnProperty.call(changed,key)){
                patch[key]=this._settings[key]=PanelTemplate.normalize(key,changed[key],defaults);
            }
            if(this._panel)this._panel.update(patch);
        }
        async _start(epoch){
            const ui=await load(PanelTemplate.modules);
            if(!this.isConnected||epoch!==this._epoch)return;
            this._panel=PanelTemplate.build({ui,defaults,initial:this._settings,layout,
                onChange:patch=>{Object.assign(this._settings,patch);this._publish(patch);},
                onError:e=>this._error(e)});
            this._root=this._panel.root;
            this._root.placeAt(this._mount);
        }
        disconnectedCallback(){
            if(this._panel)this._panel.close();
            super.disconnectedCallback();this._panel=null;
        }
    }
    for(const key of Object.keys(defaults)){
        Object.defineProperty(FilterbarStyling.prototype,key,{
            enumerable:true,configurable:true,
            get(){return this._settings[key];},
            set(value){this._set(key,value);}
        });
    }
    if (!customElements.get("wzeller-filterbar-styling")) customElements.define("wzeller-filterbar-styling",FilterbarStyling);
})();
