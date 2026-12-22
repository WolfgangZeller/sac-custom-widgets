(function () {
    "use strict";
    const TAG="wzeller-ui5-datepicker-builder-0";
    const DEFAULTS={"dateMode":"single","displayFormat":"dd.MM.yyyy","valueFormat":"yyyy-MM-dd","minDate":"","maxDate":"","defaultValue":"","dateValue":"","secondDateValue":"","enabled":true};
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
    const FORMATS={"dd.MM.yyyy":["yyyy-MM-dd","dd.MM.yyyy"],"MMM, yyyy":["yyyy-MM","MM.yyyy","MMM, yyyy"],"yyyy":["yyyy"]};
    const FORMAT_LABELS={"dd.MM.yyyy":"Datum (dd.MM.yyyy)","MMM, yyyy":"Kalendermonat/Jahr (MMM, yyyy)","yyyy":"Jahr (yyyy)"};
    const STATES=["None","Success","Warning","Error","Information"];
    const precision=p=>FORMATS[p.displayFormat][0].length;
    function parseDay(value){
        if(typeof value!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(value))throw new Error("ISO-Datum yyyy-MM-dd erwartet: "+value);
        const [year,month,day]=value.split("-").map(Number);
        const date=new Date(0);date.setFullYear(year,month-1,day);date.setHours(0,0,0,0);
        if(year<1||date.getFullYear()!==year||date.getMonth()!==month-1||date.getDate()!==day)throw new Error("Ungültiges Datum: "+value);
        return date;
    }
    function dayString(date){
        if(!date||!Number.isFinite(date.getTime()))throw new Error("Ungültiges Datum");
        return String(date.getFullYear()).padStart(4,"0")+"-"+String(date.getMonth()+1).padStart(2,"0")+"-"+String(date.getDate()).padStart(2,"0");
    }
    function full(p,value){
        if(!value)return "";
        const len=precision(p);
        if(typeof value!=="string"||value.length!==len)throw new Error("Ungültige Datumspräzision: "+value);
        const date=value+(len===4?"-01-01":len===7?"-01":"");
        parseDay(date);return date;
    }
    function canonicalEndpoint(p,value){
        if(value==="")return "";
        parseDay(value);return full(p,value.slice(0,precision(p)));
    }
    function inBounds(p,value){
        if(!value)return true;
        const len=precision(p),v=value.slice(0,len);
        return (!p.minDate||v>=p.minDate.slice(0,len))&&(!p.maxDate||v<=p.maxDate.slice(0,len));
    }
    function endpointsValid(p,a,b,complete=false){
        return inBounds(p,a)&&inBounds(p,b)&&(!a||!b||a<=b)&&
            (p.dateMode==="range"?(!complete||Boolean(a)===Boolean(b)):!b);
    }
    function splitDefault(p,value) {
        if(typeof value!=="string")throw new Error("Standardwert muss ein String sein.");
        if(!value)return ["",""];
        const parts=value.split("/");
        if(parts.length!==(p.dateMode==="range"?2:1)||parts.some(v=>!v))throw new Error("Unvollständiger Standardwert");
        const a=full(p,parts[0]),b=parts[1]?full(p,parts[1]):"";
        if(!endpointsValid(p,a,b,true))throw new Error("Standardwert außerhalb der Grenzen oder umgekehrter Zeitraum");
        return [a,b];
    }
    function joinDefault(p,a,b) {
        if(!a)return "";
        const v=a.slice(0,precision(p));
        return p.dateMode==="range"?(b?v+"/"+b.slice(0,precision(p)):""):v;
    }
    function dateProps(previous,patch){
        const p={...previous};
        if(owns(patch,"dateMode")){
            if(!["single","range"].includes(patch.dateMode))throw new Error("Ungültiger Auswahlmodus");
            p.dateMode=patch.dateMode;
        }
        if(owns(patch,"displayFormat")){
            if(!owns(FORMATS,patch.displayFormat))throw new Error("Ungültiges Anzeigeformat: "+patch.displayFormat);
            p.displayFormat=patch.displayFormat;
        }
        const precisionChanged=p.displayFormat!==previous.displayFormat,modeChanged=p.dateMode!==previous.dateMode;
        if(precisionChanged){
            p.valueFormat=FORMATS[p.displayFormat][0];p.defaultValue="";p.dateValue="";p.secondDateValue="";
        }else if(modeChanged){
            const [a,b]=splitDefault(previous,previous.defaultValue);
            p.defaultValue=joinDefault(p,a,p.dateMode==="range"?(b||a):"");
            if(p.dateMode==="range")p.secondDateValue=p.dateValue;
            else p.secondDateValue="";
        }
        if(owns(patch,"valueFormat")){
            if(!FORMATS[p.displayFormat].includes(patch.valueFormat))throw new Error("Ungültiges Wertformat: "+patch.valueFormat);
            p.valueFormat=patch.valueFormat;
        }
        for(const key of ["minDate","maxDate"])if(owns(patch,key)){
            if(patch[key]!=="")parseDay(patch[key]);
            p[key]=patch[key];
        }
        if(p.minDate&&p.maxDate&&p.minDate>p.maxDate)throw new Error("Frühestes Datum liegt nach spätestem Datum.");
        const boundsChanged=p.minDate!==previous.minDate||p.maxDate!==previous.maxDate;
        if(boundsChanged){
            // Preserve only still-valid values, including tentative endpoints.
            if(!endpointsValid(p,p.dateValue,p.secondDateValue)){p.dateValue="";p.secondDateValue="";}
            if(p.defaultValue){
                const parts=p.defaultValue.split("/");
                const a=full(p,parts[0]),b=parts[1]?full(p,parts[1]):"";
                if(!endpointsValid(p,a,b,true))p.defaultValue="";
            }
        }
        if(owns(patch,"defaultValue")){
            const [a,b]=splitDefault(p,patch.defaultValue);
            if(p.defaultValue!==patch.defaultValue){
                p.defaultValue=patch.defaultValue;p.dateValue=a;p.secondDateValue=b;
            }
        }
        for(const key of ["dateValue","secondDateValue"])if(owns(patch,key))p[key]=canonicalEndpoint(p,patch[key]);
        if(p.dateMode==="single"&&p.secondDateValue)throw new Error("Enddatum nur bei Zeitraum-Auswahl zulässig.");
        if(!endpointsValid(p,p.dateValue,p.secondDateValue))throw new Error("Datum außerhalb der Grenzen oder umgekehrter Zeitraum.");
        if(owns(patch,"enabled"))p.enabled=bool(patch.enabled);
        if(owns(patch,"valueState")){
            if(!STATES.includes(patch.valueState))throw new Error("Ungültiger ValueState: "+patch.valueState);
            p.valueState=patch.valueState;
        }
        if(owns(patch,"valueStateText"))p.valueStateText=string(patch.valueStateText);
        return p;
    }
    function boundDate(p,value,upper){
        if(!value)return null;
        const d=parseDay(value);
        if(precision(p)===7){
            if(upper)d.setMonth(d.getMonth()+1,0);else d.setDate(1);
        }else if(precision(p)===4)d.setMonth(upper?11:0,upper?31:1);
        return d;
    }
    function toDate(value){return value?parseDay(value):null;}
    function setDates(control,range,a,b){
        if(range){
            control.setSecondDateValue(null);control.setDateValue(null);
            if(a)control.setDateValue(toDate(a));if(b)control.setSecondDateValue(toDate(b));
        }else control.setDateValue(toDate(a));
    }
    function pickDates(control,p){
        if(!control.getValue())return ["",""];
        const a=control.getDateValue(),b=p.dateMode==="range"?control.getSecondDateValue():null;
        return [a?canonicalEndpoint(p,dayString(a)):"",b?canonicalEndpoint(p,dayString(b)):""];
    }
    const MODULES=["sap/m/VBox","sap/m/Label","sap/m/Select","sap/ui/core/Item","sap/m/CheckBox","sap/m/DatePicker","sap/m/DateRangeSelection"];
    class DatepickerBuilder extends Panel{
        _normalize(previous,patch){return dateProps(previous,patch);}
        _build(){
            const [VBox,Label,Select,Item,CheckBox,DatePicker,DateRangeSelection]=this._ui;
            const ui={VBox,Label,Select,Item,CheckBox},p=this._props;
            const mode=dropdown(ui,[["single","Einzelwert"],["range","Zeitraum"]],p.dateMode,dateMode=>this._commit({dateMode}));
            const display=dropdown(ui,Object.entries(FORMAT_LABELS),p.displayFormat,displayFormat=>this._commit({displayFormat}));
            const format=dropdown(ui,FORMATS[p.displayFormat].map(f=>[f,f]),p.valueFormat,valueFormat=>this._commit({valueFormat}));
            const bound=(key,label)=>{
                const c=new DatePicker({width:"100%",displayFormat:"dd.MM.yyyy",valueFormat:"yyyy-MM-dd",value:p[key],change:e=>{
                    const source=e.getSource();
                    try{
                        const value=source.getValue();
                        if(value&&e.getParameter("valid")!==true)throw new Error("Bitte ein gültiges Datum eingeben.");
                        dateProps(this._props,{[key]:value});
                        source.setValueState("None");this._commit({[key]:value});
                    }catch(error){invalid(source,error.message);}
                }});
                return field(ui,label,c);
            };
            const range=p.dateMode==="range";
            const settings={width:"100%",displayFormat:p.displayFormat,change:e=>{
                const source=e.getSource();
                try{
                    if(source.getValue()&&e.getParameter("valid")!==true)throw new Error("Bitte einen gültigen Standardwert eingeben.");
                    const [a,b]=pickDates(source,this._props);
                    if(!endpointsValid(this._props,a,b,true))throw new Error("Ungültiger Standardwert oder Zeitraum");
                    const defaultValue=joinDefault(this._props,a,b);
                    dateProps(this._props,{defaultValue});
                    source.setValueState("None");this._commit({defaultValue});
                }catch(error){invalid(source,error.message);}
            }};
            if(!range)settings.valueFormat=FORMATS[p.displayFormat][0];
            if(p.minDate)settings.minDate=boundDate(p,p.minDate,false);
            if(p.maxDate)settings.maxDate=boundDate(p,p.maxDate,true);
            const standard=new (range?DateRangeSelection:DatePicker)(settings);
            if(range)standard.setDelimiter("–");
            setDates(standard,range,...splitDefault(p,p.defaultValue));
            return box(ui,[field(ui,"Datumsauswahl",mode),field(ui,"Datumsformat (Anzeige)",display),
                field(ui,"Datumsformat (Wert)",format),bound("minDate","Frühestes auswählbares Datum"),
                bound("maxDate","Spätestes auswählbares Datum"),field(ui,"Standardwert",standard),
                check(ui,"Aktiviert",p.enabled,enabled=>this._commit({enabled}))]);
        }
    }
    panelProperties(DatepickerBuilder);

})();
