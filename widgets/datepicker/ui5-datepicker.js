(function () {
    "use strict";
    const TAG="wzeller-ui5-datepicker-0";
    const DEFAULTS={"dateMode":"single","displayFormat":"dd.MM.yyyy","valueFormat":"yyyy-MM-dd","minDate":"","maxDate":"","defaultValue":"","dateValue":"","secondDateValue":"","enabled":true,"valueState":"None","valueStateText":""};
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
    const MODULES=["sap/m/DatePicker","sap/m/DateRangeSelection","sap/ui/core/format/DateFormat"];
    // The closed input's arbitrary text/background colors require narrow, instance-scoped
    // CSS rules. Native calendar popup stays entirely theme-controlled.
    const COLORS=`
      .wzeller-date-0 .sapMInputBaseContentWrapper {height:100% !important;}
      .wzeller-date-0 .sapMInputBaseIconContainer .sapUiIcon.sapMInputBaseIcon {
          display:inline-flex; align-items:center; justify-content:center; line-height:normal !important;
      }
      .wzeller-date-0.wzeller-custom-text input,
      .wzeller-date-0.wzeller-custom-text .sapMInputBaseIcon {color:var(--wzeller-date-text) !important;}
      .wzeller-date-0.wzeller-custom-bg .sapMInputBaseContentWrapper {background-color:var(--wzeller-date-bg) !important; background-image:none !important;}
      .wzeller-date-0.wzeller-custom-bg input {background-color:transparent !important;}
    `;
    class DatepickerWidget extends Main {
        _normalize(next,patch){
            const previous=this._props,p=dateProps(next,patch);
            if(["dateValue","secondDateValue","dateMode","displayFormat","minDate","maxDate","defaultValue"].some(k=>previous[k]!==p[k]))this._inputInvalid=false;
            Object.assign(next,p);
        }
        _renderControl(){
            const p=this._props,range=p.dateMode==="range",[DatePicker,DateRangeSelection]=this._ui;
            const config=JSON.stringify([p.dateMode,p.displayFormat,p.valueFormat,p.minDate,p.maxDate]);
            if(!this._colors){
                this._colors=document.createElement("style");this._colors.textContent=COLORS;this._surface.appendChild(this._colors);
            }
            if(!this._control||this._controlConfig!==config){
                this._disposeControl();this._renderedValue=null;
                const settings={width:"100%",displayFormat:p.displayFormat,change:e=>guard(()=>this._onChange(e)),enabled:p.enabled};
                if(!range)settings.valueFormat=p.valueFormat;
                if(p.minDate)settings.minDate=boundDate(p,p.minDate,false);
                if(p.maxDate)settings.maxDate=boundDate(p,p.maxDate,true);
                const c=new (range?DateRangeSelection:DatePicker)(settings);
                if(range)c.setDelimiter("–");
                c.addStyleClass("wzeller-date-0");
                c.addEventDelegate({onAfterRendering:()=>guard(()=>this._applyColors())});
                this._place(c);
                this._controlConfig=config;
            }
            const c=this._control;
            c.setEnabled(p.enabled);
            const value=JSON.stringify([p.dateValue,p.secondDateValue]);
            if(value!==this._renderedValue){
                setDates(c,range,p.dateValue,p.secondDateValue);
                this._renderedValue=value;
            }
            this._applyState();this._applyColors();
        }
        _applyColors(){
            const dom=this._control?.getDomRef();if(!dom)return;
            for(const [flag,key,cls,variable] of [
                ["useTextColor","textColor","wzeller-custom-text","--wzeller-date-text"],
                ["useBackgroundColor","backgroundColor","wzeller-custom-bg","--wzeller-date-bg"]
            ]){
                dom.classList.toggle(cls,this._props[flag]);
                if(this._props[flag])dom.style.setProperty(variable,this._props[key]);else dom.style.removeProperty(variable);
            }
        }
        _applyState(){
            if(!this._control)return;
            const p=this._props,partial=p.dateMode==="range"&&Boolean(p.dateValue)!==Boolean(p.secondDateValue);
            this._control.setValueState(this._inputInvalid||partial?"Error":p.valueState);
            this._control.setValueStateText(this._inputInvalid?"Ungültiges Datum bzw. ungültiger Datumsbereich":partial?"Unvollständiger Datumsbereich":p.valueStateText);
        }
        _onChange(event){
            const c=event.getSource(),p=this._props;
            try{
                if(c.getValue()&&event.getParameter("valid")!==true)throw new Error("Ungültige Datumseingabe.");
                const [a,b]=pickDates(c,p);
                if(!endpointsValid(p,a,b,true))throw new Error("Ungültiger oder unvollständiger Datumsbereich.");
                this._inputInvalid=false;
                const delta=this._accept({dateValue:a,secondDateValue:b},true);
                this._applyState();
                if(owns(delta,"dateValue")||owns(delta,"secondDateValue"))this._event("onChange");
            }catch(error){report(error);this._inputInvalid=true;this._applyState();}
        }
        _format(value){
            if(!value)return "";
            const p=this._props,canonical=FORMATS[p.displayFormat][0];
            if(p.valueFormat===canonical)return value.slice(0,precision(p));
            const DateFormat=this._ui?.[2];
            if(!DateFormat)throw new Error("SAPUI5 DateFormat noch nicht geladen.");
            return DateFormat.getDateInstance({pattern:p.valueFormat,strictParsing:true,calendarType:"Gregorian"}).format(parseDay(value));
        }
        _parse(value){
            const p=this._props,canonical=FORMATS[p.displayFormat][0];
            if(p.valueFormat===canonical)return full(p,value);
            const DateFormat=this._ui?.[2];
            if(!DateFormat)throw new Error("SAPUI5 DateFormat noch nicht geladen.");
            const formatter=DateFormat.getDateInstance({pattern:p.valueFormat,strictParsing:true,calendarType:"Gregorian"});
            const date=formatter.parse(value);
            if(!date||formatter.format(date)!==value)throw new Error("Ungültiges Wertformat: "+value);
            return canonicalEndpoint(p,dayString(date));
        }
        _setDates(patch) {
            guard(()=>{
                // Validate first; even re-applying the same valid value clears an invalid input draft.
                dateProps(this._props,patch);
                this._inputInvalid=false;this._renderedValue=null;
                this._accept(patch,true);
                this._draw();
            });
        }
        getValue(){
            const p=this._props;
            if(p.dateMode==="range"&&(!p.dateValue||!p.secondDateValue))return "";
            try{return p.dateMode==="range"?this._format(p.dateValue)+"/"+this._format(p.secondDateValue):this._format(p.dateValue);}
            catch(error){report(error);return "";}
        }
        setValue(value){
            guard(()=>{
                if(typeof value!=="string")throw new Error("Datumswert muss ein String sein.");
                if(!value){this.clear();return;}
                const parts=value.split("/");
                if(parts.length!==(this._props.dateMode==="range"?2:1)||parts.some(v=>!v))throw new Error("Ungültiger Datumswert oder Zeitraum");
                this._setDates({dateValue:this._parse(parts[0]),secondDateValue:parts[1]?this._parse(parts[1]):""});
            });
        }
        getDateValue(){return this._props.dateValue;}
        setDateValue(dateValue){this._setDates({dateValue});}
        getSecondDateValue(){return this._props.dateMode==="range"?this._props.secondDateValue:"";}
        setSecondDateValue(secondDateValue){
            if(this._props.dateMode!=="range"){report(new Error("Enddatum nur bei Zeitraum-Auswahl zulässig."));return;}
            this._setDates({secondDateValue});
        }
        getDisplayFormat(){return this._props.displayFormat;}
        setDisplayFormat(displayFormat){this._set({displayFormat});}
        getValueFormat(){return this._props.valueFormat;}
        setValueFormat(valueFormat){this._set({valueFormat});}
        getMinDate(){return this._props.minDate;}
        setMinDate(minDate){this._set({minDate});}
        getMaxDate(){return this._props.maxDate;}
        setMaxDate(maxDate){this._set({maxDate});}
        isRangeEnabled(){return this._props.dateMode==="range";}
        getEnabled(){return this._props.enabled;}
        setEnabled(enabled){this._set({enabled});}
        clear(){this._setDates({dateValue:"",secondDateValue:""});}
        getValueState(){return this._props.valueState;}
        setValueState(valueState){this._set({valueState});}
        getValueStateText(){return this._props.valueStateText;}
        setValueStateText(valueStateText){this._set({valueStateText});}
        clearState(){this._set({valueState:"None",valueStateText:""});}
    }
    register(DatepickerWidget);

})();
