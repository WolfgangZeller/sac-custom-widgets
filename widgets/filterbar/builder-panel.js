(function () {
    "use strict";
    const DEFAULT_CONFIG = "[{\"id\":\"year\",\"label\":\"Geschäftsjahr\",\"type\":\"Select\",\"width\":140,\"options\":[{\"key\":\"2025\",\"text\":\"2025\"},{\"key\":\"2026\",\"text\":\"2026\"},{\"key\":\"2027\",\"text\":\"2027\"}],\"defaultValue\":\"2026\"},{\"id\":\"search\",\"label\":\"Suchbegriff\",\"type\":\"Input\",\"width\":200,\"options\":[],\"defaultValue\":\"\"},{\"id\":\"region\",\"label\":\"Region\",\"type\":\"MultiComboBox\",\"width\":200,\"options\":[{\"key\":\"EU\",\"text\":\"Europa\"},{\"key\":\"AS\",\"text\":\"Asien\"},{\"key\":\"AM\",\"text\":\"Amerika\"}],\"defaultValue\":\"EU\"},{\"id\":\"date\",\"label\":\"Stichtag\",\"type\":\"DatePicker\",\"width\":160,\"options\":[],\"defaultValue\":\"\"}]";
    const TYPES = ["Input", "Select", "MultiComboBox", "DatePicker", "Switch"];
    const SWITCH_TEXT_MODES = ["standard", "custom", "none", "icons"];
    const typeLabel = type => type==="Switch"?"Schalter":type;
    const DATE_FORMATS = ["dd.MM.yyyy", "MMM, yyyy", "yyyy"];
    function validEndpoint(format, value) {
        if(format==="dd.MM.yyyy") {
            if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
            const [y,m,d]=value.split("-").map(Number), date=new Date(0);
            date.setFullYear(y,m-1,d);date.setHours(0,0,0,0);
            return y>0&&date.getFullYear()===y&&date.getMonth()===m-1&&date.getDate()===d;
        }
        if(!/^[0-9]{4}/.test(value)||Number(value.slice(0,4))<1)return false;
        return ( {"MMM, yyyy":/^\d{4}-(0[1-9]|1[0-2])$/, "yyyy":/^\d{4}$/}[format] || /a^/ ).test(value);
    }
    function validDateValue(f,value) {
        if(value==="")return true;
        const parts=value.split("/");
        if(parts.length!==(f.dateMode==="range"?2:1)||!parts.every(v=>validEndpoint(f.dateFormat,v))||(parts.length===2&&parts[0]>parts[1]))return false;
        // Bound comparisons use the selectable precision (day, month or year).
        const length=parts[0].length;
        return parts.every(v=>(!f.minDate||v>=f.minDate.slice(0,length))&&(!f.maxDate||v<=f.maxDate.slice(0,length)));
    }
    function switchValue(value){return String(value).toLowerCase()==="true"?"true":"false";}

    function decode(text) {
        const source = JSON.parse(text);
        if (!Array.isArray(source)) throw new Error("Filter configuration must be an array");
        const ids = new Set();
        return source.map(f => {
            if (!f || typeof f.id !== "string" || !/^[A-Za-z][A-Za-z0-9_-]*$/.test(f.id) || ids.has(f.id)) throw new Error("Invalid or duplicate field ID");
            ids.add(f.id);
            if (!TYPES.includes(f.type)) throw new Error("Unsupported field type: " + f.type);
            const keys = new Set();
            const options = (Array.isArray(f.options) ? f.options : []).map(o => {
                if (!o || typeof o.key !== "string" || !o.key || o.key.includes(",") || keys.has(o.key)) throw new Error("Invalid or duplicate option key in " + f.id);
                keys.add(o.key);
                return {key:o.key, text:String(o.text ?? o.key)};
            });
            const field = {id:f.id, label:String(f.label ?? f.id), type:f.type, width:Math.max(80,Math.min(800,Math.round(Number(f.width)||160))), options, defaultValue:f.type==="Switch"?switchValue(f.defaultValue):String(f.defaultValue ?? ""),
                dateMode:f.dateMode==="range"?"range":"single",
                dateFormat:f.dateFormat==="MM.yyyy"?"MMM, yyyy":DATE_FORMATS.includes(f.dateFormat)?f.dateFormat:"dd.MM.yyyy",
                visible:f.visible!==false,enabled:f.enabled!==false};
            if(field.type==="DatePicker"){
                field.minDate=String(f.minDate??"").trim();
                field.maxDate=String(f.maxDate??"").trim();
                for(const key of ["minDate","maxDate"]){
                    if(field[key]&&!validEndpoint("dd.MM.yyyy",field[key]))throw new Error("Invalid "+key+" in "+f.id);
                }
                if(field.minDate&&field.maxDate&&field.minDate>field.maxDate)throw new Error("Minimum date is after maximum date in "+f.id);
                if(!validDateValue(field,field.defaultValue))field.defaultValue="";
            }
            if(field.type==="Switch"){
                field.customTextOn=String(f.customTextOn??"").trim();
                field.customTextOff=String(f.customTextOff??"").trim();
                // Existing custom texts from earlier widget versions imply custom mode.
                field.switchTextMode=SWITCH_TEXT_MODES.includes(f.switchTextMode)?f.switchTextMode:(field.customTextOn||field.customTextOff?"custom":"standard");
            }
            return field;
        });
    }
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
    class FilterbarBuilder extends UI5Host {
        constructor() {
            super(); this._config = DEFAULT_CONFIG; this._fields = decode(DEFAULT_CONFIG); this._selected = this._fields[0]?.id || "";
        }
        get filterConfig() {return this._config;}
        set filterConfig(value) {
            if (value === this._config) return;
            try {this._fields = decode(value); this._config = value; this._refresh();} catch(e) {this._error(e);}
        }
        onCustomWidgetAfterUpdate(changed) {if (Object.prototype.hasOwnProperty.call(changed,"filterConfig")) this.filterConfig = changed.filterConfig;}
        async _start(epoch) {
            const ui = await load(["sap/m/VBox","sap/m/HBox","sap/m/Label","sap/m/Input","sap/m/Select","sap/m/Button","sap/m/List","sap/m/CustomListItem","sap/m/Text","sap/m/TextArea","sap/ui/core/Item","sap/m/FlexItemData","sap/m/MessageStrip","sap/m/DatePicker"]);
            if (!this.isConnected || epoch !== this._epoch) return;
            this._ui = ui;
            const [VBox,HBox,Label,Input,Select,Button,List,CustomListItem,Text,TextArea,Item,FlexItemData,MessageStrip] = ui;
            this._list = new List({mode:"SingleSelectMaster",includeItemInSelection:true,selectionChange:e=>{this._selected = e.getParameter("listItem").data("fieldId");this._editor();}});
            this._detail = new VBox({width:"100%"});
            this._notice = new MessageStrip({type:"Warning",showIcon:true,visible:false});
            this._root = new VBox({width:"auto",items:[new Button({text:"Filterelement hinzufügen",icon:"sap-icon://add",width:"100%",press:()=>this._add()}),this._notice,this._list,this._detail]});
            this._root.addStyleClass("sapUiSmallMargin");
            this._refresh(); this._root.placeAt(this._mount);
            try {
                const [DragDropInfo] = await load(["sap/ui/core/dnd/DragDropInfo"]);
                if (epoch !== this._epoch || !this.isConnected) return;
                if (typeof this._list.addDragDropConfig !== "function") throw new Error("DragDropInfo aggregation unavailable");
                this._list.addDragDropConfig(new DragDropInfo({sourceAggregation:"items",targetAggregation:"items",dropPosition:"Between",drop:e=>{
                    const a=e.getParameter("draggedControl"), b=e.getParameter("droppedControl");
                    if (!a || !b || a===b) return;
                    const from=this._fields.findIndex(f=>f.id===a.data("fieldId"));
                    let to=this._fields.findIndex(f=>f.id===b.data("fieldId"));
                    if (from<0 || to<0) return;
                    if(e.getParameter("dropPosition")==="After") to++;
                    if(from<to) to--;
                    this._move(from,to);
                }}));
            } catch(e) {console.error("[Filterbar builder] Drag & drop unavailable; use arrow buttons",e);}
        }
        _warn(message) {if(this._notice){this._notice.setText(message);this._notice.setVisible(Boolean(message));}}
        _commit(refresh=true) {
            try {this._config=JSON.stringify(decode(JSON.stringify(this._fields))); this._warn(""); if(refresh) this._refresh(); this._publish({filterConfig:this._config});}
            catch(e){this._error(e);this._warn(e.message);this._fields=decode(this._config);this._refresh();}
        }
        _add() {
            let n=1; while(this._fields.some(f=>f.id==="filter"+n)) n++;
            this._selected="filter"+n; this._fields.push(decode(JSON.stringify([{id:this._selected,label:"Filter "+n,type:"Input",width:160,options:[],defaultValue:""}]))[0]);this._commit();
        }
        _move(from,to) {
            if(from<0 || to<0 || to>=this._fields.length || from===to) return;
            const [f]=this._fields.splice(from,1); this._fields.splice(to,0,f);this._selected=f.id;this._commit();
        }
        _refresh() {
            if(!this._root) return;
            const [,HBox,, , ,Button,,CustomListItem,Text,,,FlexItemData] = this._ui;
            this._list.destroyItems();
            if(!this._fields.some(f=>f.id===this._selected)) this._selected=this._fields[0]?.id||"";
            this._fields.forEach((f,i)=>{
                const title = new Text({text:(f.label||f.id)+" · "+typeLabel(f.type),wrapping:true,layoutData:new FlexItemData({growFactor:1,baseSize:"0%"})});
                const buttons=[new Button({icon:"sap-icon://navigation-up-arrow",type:"Transparent",tooltip:"Nach oben",enabled:i>0,press:()=>this._move(i,i-1)}),new Button({icon:"sap-icon://navigation-down-arrow",type:"Transparent",tooltip:"Nach unten",enabled:i<this._fields.length-1,press:()=>this._move(i,i+1)}),new Button({icon:"sap-icon://delete",type:"Transparent",tooltip:"Entfernen",press:()=>{this._fields.splice(i,1);this._commit();}})];
                const item = new CustomListItem({content:[new HBox({width:"100%",alignItems:"Center",items:[title,...buttons]})]});item.data("fieldId",f.id);this._list.addItem(item);
                if(f.id===this._selected) this._list.setSelectedItem(item,true);
            });this._editor();
        }
        _editor() {
            if(!this._detail) return;
            const [VBox,,Label,Input,Select,,,,Text,TextArea,Item,,,DatePicker] = this._ui;
            this._detail.destroyItems();
            const f=this._fields.find(x=>x.id===this._selected);if(!f)return;
            const change=(key,value,rebuild=false)=>{const current=this._fields.find(x=>x.id===this._selected);if(!current)return;current[key]=value;this._commit(rebuild);if(!rebuild && key==="label"){const item=this._list.getSelectedItem();if(item)item.getContent()[0].getItems()[0].setText((value||current.id)+" · "+typeLabel(current.type));}};
            const add=(text,ctrl)=>{const box=new VBox({width:"100%",items:[new Label({text,labelFor:ctrl,wrapping:true}),ctrl]});box.addStyleClass("sapUiTinyMarginTop");this._detail.addItem(box);return ctrl;};
            add("Feld-ID",new Input({width:"100%",value:f.id,change:e=>{
                const input=e.getSource(), id=input.getValue().trim();
                if(!/^[A-Za-z][A-Za-z0-9_-]*$/.test(id)||this._fields.some(x=>x.id===id&&x.id!==this._selected)){
                    this._warn("Feld-ID muss eindeutig sein und mit einem Buchstaben beginnen.");input.setValue(this._selected);return;
                }
                const current=this._fields.find(x=>x.id===this._selected);current.id=id;this._selected=id;this._commit();
            }}));
            add("Beschriftung",new Input({width:"100%",value:f.label,change:e=>change("label",e.getSource().getValue())}));
            add("Feldtyp",new Select({width:"100%",items:TYPES.map(t=>new Item({key:t,text:typeLabel(t)})),selectedKey:f.type,change:e=>{const current=this._fields.find(x=>x.id===this._selected);current.type=e.getSource().getSelectedKey();current.defaultValue=current.type==="Switch"?"false":"";if(current.type==="Switch"){current.customTextOn??="";current.customTextOff??="";current.switchTextMode??=(current.customTextOn||current.customTextOff?"custom":"standard");}else if(current.type==="DatePicker"){current.minDate??="";current.maxDate??="";}if(["Select","MultiComboBox"].includes(current.type)&&!current.options.length)current.options=[{key:"1",text:"Option 1"},{key:"2",text:"Option 2"}];this._commit();}}));
            let defaultInput;
            if(f.type==="DatePicker") {
                add("Datumsauswahl",new Select({width:"100%",items:[new Item({key:"single",text:"Einzelwert"}),new Item({key:"range",text:"Zeitraum"})],selectedKey:f.dateMode,change:e=>{
                    const current=this._fields.find(x=>x.id===this._selected);current.dateMode=e.getSource().getSelectedKey();
                    const [start,end]=current.defaultValue.split("/");
                    current.defaultValue=current.dateMode==="range"?(start?start+"/"+(end||start):""):start;
                    if(current.dateMode==="range"&&current.width<260)current.width=260;
                    this._commit();
                }}));
                add("Datumsformat (Anzeige)",new Select({width:"100%",items:DATE_FORMATS.map(key=>new Item({key,text:({"dd.MM.yyyy":"Datum (dd.MM.yyyy)","MMM, yyyy":"Kalendermonat/Jahr (MMM, yyyy)","yyyy":"Jahr (yyyy)"})[key]})),selectedKey:f.dateFormat,change:e=>{const current=this._fields.find(x=>x.id===this._selected);current.dateFormat=e.getSource().getSelectedKey();if(!validDateValue(current,current.defaultValue))current.defaultValue="";this._commit();}}));
                const addBound=(key,title)=>add(title,new DatePicker({
                    width:"100%",displayFormat:"dd.MM.yyyy",valueFormat:"yyyy-MM-dd",value:f[key]??"",
                    change:e=>{
                        const source=e.getSource(),current=this._fields.find(x=>x.id===f.id);
                        if(!current)return;
                        const value=source.getValue();
                        const other=key==="minDate"?current.maxDate:current.minDate;
                        const invalid=value&&(!e.getParameter("valid")||!validEndpoint("dd.MM.yyyy",value));
                        const reversed=value&&other&&(key==="minDate"?value>other:value<other);
                        if(invalid||reversed){
                            const message=invalid?"Bitte ein gültiges Datum eingeben.":"Das früheste Datum darf nicht nach dem spätesten Datum liegen.";
                            source.setValue(current[key]??"");source.setValueState("Error");source.setValueStateText(message);this._warn(message);return;
                        }
                        current[key]=value;
                        source.setValueState("None");
                        const cleared=!validDateValue(current,current.defaultValue);
                        if(cleared){current.defaultValue="";if(defaultInput)defaultInput.setValue("");}
                        this._commit(false);
                        if(cleared)this._warn("Der bisherige Standardwert liegt außerhalb des erlaubten Zeitraums und wurde entfernt.");
                    }
                }));
                addBound("minDate","Frühestes auswählbares Datum");
                addBound("maxDate","Spätestes auswählbares Datum");
            }
            add(f.type==="Switch"?"Feldbreite (px)":"Breite (px)",new Input({width:"100%",type:"Number",value:String(f.width),change:e=>{const v=Math.round(Number(e.getSource().getValue()));if(!Number.isFinite(v)||v<80||v>800){this._warn("Breite zwischen 80 und 800 px eingeben.");e.getSource().setValue(String(f.width));return;}change("width",v);}}));
            if(["Select","MultiComboBox"].includes(f.type)) {
                add("Optionen (Schlüssel=Text, je Zeile)",new TextArea({width:"100%",rows:4,value:f.options.map(o=>o.key+"="+o.text).join("\n"),change:e=>{
                    const options=e.getSource().getValue().split(/\r?\n/).map(s=>s.trim()).filter(Boolean).map(s=>{const i=s.indexOf("=");return {key:(i<0?s:s.slice(0,i)).trim(),text:i<0?s:s.slice(i+1).trim()};});
                    if(options.some(o=>!o.key||o.key.includes(","))||new Set(options.map(o=>o.key)).size!==options.length){this._warn("Schlüssel müssen eindeutig, nicht leer und ohne Komma sein.");e.getSource().setValue(f.options.map(o=>o.key+"="+o.text).join("\n"));return;}
                    change("options",options);
                }}));
            }
            if(f.type==="Switch"){
                const mode=f.switchTextMode??"standard";
                const captions={standard:"SAP-Standard",custom:"Benutzerdefiniert",none:"Ohne Text",icons:"Symbole"};
                add("Schalterbeschriftung",new Select({width:"100%",items:SWITCH_TEXT_MODES.map(key=>new Item({key,text:captions[key]})),selectedKey:mode,
                    change:e=>change("switchTextMode",e.getSource().getSelectedKey(),true)}));
                const onItem=new Item({key:"true",text:mode==="custom"?(f.customTextOn||"Ein"):"Ein"}),
                    offItem=new Item({key:"false",text:mode==="custom"?(f.customTextOff||"Aus"):"Aus"});
                if(mode==="custom"){
                    const textInput=(key,title,item,fallback)=>add(title,new Input({width:"100%",placeholder:"SAP-Standard",value:f[key]??"",change:e=>{
                        const source=e.getSource(),value=source.getValue().trim();
                        source.setValue(value);change(key,value);item.setText(value||fallback);
                    }}));
                    textInput("customTextOn","Text im eingeschalteten Zustand",onItem,"Ein");
                    textInput("customTextOff","Text im ausgeschalteten Zustand",offItem,"Aus");
                }
                add("Standardwert",new Select({width:"100%",items:[offItem,onItem],selectedKey:f.defaultValue,change:e=>change("defaultValue",e.getSource().getSelectedKey())}));
            }else{
                const pattern=({"dd.MM.yyyy":"yyyy-MM-dd","MMM, yyyy":"yyyy-MM","yyyy":"yyyy"})[f.dateFormat];
                const hint=f.type==="DatePicker"?" ("+(f.dateMode==="range"?pattern+"/"+pattern:pattern)+")":f.type==="MultiComboBox"?" (Schlüssel, kommagetrennt)":f.type==="Select"?" (Schlüssel)":"";
                defaultInput=add("Standardwert"+hint,new Input({width:"100%",value:f.defaultValue,change:e=>{
                    const value=e.getSource().getValue();if(f.type==="DatePicker"&&!validDateValue(f,value)){this._warn("Ungültiger Standardwert oder außerhalb der Datumsgrenzen. Erwartet: "+hint.trim());e.getSource().setValue(f.defaultValue);return;}change("defaultValue",value);
                }}));
            }
        }
    }
    if (!customElements.get("wzeller-filterbar-builder-0")) customElements.define("wzeller-filterbar-builder-0",FilterbarBuilder);
})();
