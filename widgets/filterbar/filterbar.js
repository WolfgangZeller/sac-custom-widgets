(function () {
    "use strict";
    const DEFAULT_CONFIG = "[{\"id\":\"year\",\"label\":\"Geschäftsjahr\",\"type\":\"Select\",\"width\":140,\"options\":[{\"key\":\"2025\",\"text\":\"2025\"},{\"key\":\"2026\",\"text\":\"2026\"},{\"key\":\"2027\",\"text\":\"2027\"}],\"defaultValue\":\"2026\"},{\"id\":\"search\",\"label\":\"Suchbegriff\",\"type\":\"Input\",\"width\":200,\"options\":[],\"defaultValue\":\"\"},{\"id\":\"region\",\"label\":\"Region\",\"type\":\"MultiComboBox\",\"width\":200,\"options\":[{\"key\":\"EU\",\"text\":\"Europa\"},{\"key\":\"AS\",\"text\":\"Asien\"},{\"key\":\"AM\",\"text\":\"Amerika\"}],\"defaultValue\":\"EU\"},{\"id\":\"date\",\"label\":\"Stichtag\",\"type\":\"DatePicker\",\"width\":160,\"options\":[],\"defaultValue\":\"\"}]";
    const STYLE_DEFAULTS = {"wrap":true,"labelPosition":"top","showSearchButton":true,"showResetButton":false,"fieldGapHorizontal":8,"fieldGapVertical":8,"useTextColor":false,"textColor":"#1D2D3E","useBackgroundColor":false,"backgroundColor":"#FFFFFF","paddingLeft":8,"paddingTop":8,"paddingRight":8,"paddingBottom":8,"marginLeft":0,"marginTop":0,"marginRight":0,"marginBottom":0};
    const TYPES = ["Input", "Select", "MultiComboBox", "DatePicker", "Switch"];
    const SWITCH_TEXT_MODES = ["standard", "custom", "none", "icons"];
    const DATE_FORMATS = ["dd.MM.yyyy", "MMM, yyyy", "yyyy"];
    const VALUE_FORMATS = {"dd.MM.yyyy":"yyyy-MM-dd", "MMM, yyyy":"yyyy-MM", "yyyy":"yyyy"};
    // Value formats remain restricted to the three supported date precisions.
    const ALLOWED_VALUE_FORMATS = {"dd.MM.yyyy":["yyyy-MM-dd","dd.MM.yyyy"],"MMM, yyyy":["yyyy-MM","MM.yyyy","MMM, yyyy"],"yyyy":["yyyy"]};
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
                field.valueFormat=ALLOWED_VALUE_FORMATS[field.dateFormat].includes(f.valueFormat)?f.valueFormat:VALUE_FORMATS[field.dateFormat];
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
    // SAC owns the widget frame. Use its geometry and computed radii, never
    // rewrite SAC elements or depend on SAC-specific class names.
    const CORNERS=["borderTopLeftRadius","borderTopRightRadius","borderBottomRightRadius","borderBottomLeftRadius"];
    function composedParent(node){return node.assignedSlot||node.parentElement||node.getRootNode?.().host||null;}
    function sameFrame(a,b){
      if(!a||!b||a.width<=0||a.height<=0||b.width<=0||b.height<=0)return false;
      return ["left","top","right","bottom"].every(k=>Math.abs(a[k]-b[k])<=12);
    }
    function frameCandidates(host){
      const box=host.getBoundingClientRect?.(), result=[], seen=new Set(), candidates=[];
      function add(node){if(node&&node.nodeType===1&&!seen.has(node)){seen.add(node);candidates.push(node);}}
      let node=host;
      for(let i=0;node&&i<16;i++,node=composedParent(node)){
        if(node.nodeType!==1)continue;
        add(node);
        if(sameFrame(box,node.getBoundingClientRect?.()))result.push(node);
        // Some hosts render the frame as an adjacent background layer.
        const parent=node.parentElement;
        if(parent&&sameFrame(box,node.getBoundingClientRect?.())){
          for(const sibling of Array.from(parent.children).slice(0,40)){
            if(sibling!==node&&sameFrame(box,sibling.getBoundingClientRect?.()))add(sibling);
          }
        }
      }
      return {ancestors:result,candidates};
    }
    function frameRadii(host){
      const view=host.ownerDocument?.defaultView;
      if(!view||typeof host.getBoundingClientRect!=="function")return {radii:CORNERS.map(()=>"0px"),nodes:[]};
      const {ancestors,candidates}=frameCandidates(host), box=host.getBoundingClientRect();
      const related=[...ancestors,...candidates.filter(n=>!ancestors.includes(n)&&sameFrame(box,n.getBoundingClientRect?.()))];
      let selected=null;
      for(const node of related){
        const css=view.getComputedStyle(node), values=CORNERS.map(k=>css[k]||"0px");
        if(values.some(value=>value.split(/\s+/).some(part=>parseFloat(part)>0))){selected=values;break;}
      }
      return {radii:selected||CORNERS.map(()=>"0px"),nodes:candidates};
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
    class Filterbar extends UI5Host {
        constructor() {
            super();
            this._isMain=true;
            // Keep the SAC frame itself; clip only the widget's owned content.
            this._mount.style.overflow="hidden";
            this._mount.style.boxSizing="border-box";
            this._props={filterConfig:DEFAULT_CONFIG,...STYLE_DEFAULTS};
            this._surface=document.createElement("div");
            this._surface.className="wzellerFilterbarSurface";
            this._surface.style.width="100%";
            this._surface.style.height="100%";
            this._surface.style.boxSizing="border-box";
            this._surface.style.overflow="auto";
            this._surface.style.borderRadius="inherit";
            this._labels=new Map();
            this._fields=decode(DEFAULT_CONFIG);
            this._values=new Map(this._fields.map(f=>[f.id,this._normalize(f,f.defaultValue)]));
            this._rangeDrafts=new Map();
            this._controls=new Map();this._boxes=new Map();this._invalid=new Set();this._last="";this._searchEnabled=true;
        }
        connectedCallback(){
            super.connectedCallback();
            this._watchFrame();
        }
        _watchFrame(){
            try{
                const view=this.ownerDocument?.defaultView;
                if(!view||!this.isConnected)return;
                const schedule=()=>{
                    if(this._frameRequest!=null)return;
                    this._frameRequest=view.requestAnimationFrame(()=>{
                        this._frameRequest=null;
                        if(this.isConnected)this._watchFrame();
                    });
                };
                this._frameObserver?.disconnect();
                if(typeof view.MutationObserver==="function"){
                    this._frameObserver=new view.MutationObserver(schedule);
                    for(const node of frameRadii(this).nodes)this._frameObserver.observe(node,{attributes:true,attributeFilter:["style","class"],childList:true});
                }
                if(!this._resizeObserver&&typeof view.ResizeObserver==="function"){
                    this._resizeObserver=new view.ResizeObserver(schedule);
                    this._resizeObserver.observe(this);
                }
                this._applyFrame();
            }catch(error){console.error("[Filterbar] SAC frame observation",error);}
        }
        _applyFrame(){
            try{
                const {radii}=frameRadii(this);
                for(let i=0;i<CORNERS.length;i++)this._mount.style[CORNERS[i]]=radii[i];
            }catch(error){console.error("[Filterbar] SAC frame styling",error);}
        }
        onCustomWidgetResize(){this._watchFrame();}
        onCustomWidgetDestroy(){this.disconnectedCallback();}
        async _start(epoch) {
            const modules=await load(["sap/m/FlexBox","sap/m/VBox","sap/m/Label","sap/m/Input","sap/m/Select","sap/m/MultiComboBox","sap/m/DatePicker","sap/ui/core/Item","sap/m/FlexItemData","sap/m/Text","sap/m/HBox","sap/m/Button","sap/m/DateRangeSelection","sap/m/ScrollContainer","sap/m/Switch","sap/ui/core/format/DateFormat","sap/ui/core/Locale"]);
            if(!this.isConnected||epoch!==this._epoch)return;
            this._ui=modules;
            const DateFormat=modules[15], Locale=modules[16];
            this._dateFormatters=new Map(DATE_FORMATS.map(format=>[format,DateFormat.getDateInstance({pattern:VALUE_FORMATS[format],strictParsing:true,calendarType:"Gregorian"},new Locale("en-US"))]));
            this._apiFormatters=new Map(Object.values(ALLOWED_VALUE_FORMATS).flat().map(pattern=>[pattern,DateFormat.getDateInstance({pattern,strictParsing:true,calendarType:"Gregorian"})]));
            const [FlexBox]=modules;
            this._root=new FlexBox({width:"100%",alignItems:"Start",wrap:"NoWrap"});
            this._root.addEventDelegate({onAfterRendering:()=>this._applyGaps()});
            this._mount.appendChild(this._surface);
            // SAC Canvas theming already makes InputBase wrappers transparent.
            // Select has no equivalent public background property. Use a single
            // scoped rule on its control root; let the theme handle all states.
            const selectStyle=document.createElement("style");
            selectStyle.textContent=`
                .canvasTheming .wzellerFilterbarSurface .wzellerFilterbarSelect:where(:not(
                    :hover, :focus-within, :active, .sapMSltPressed,
                    .sapMSltDisabled, .sapMSltReadonly, .sapMSltState
                )) { background: none; }
            `;
            this._mount.appendChild(selectStyle);
            this._render();this._applyAppearance();this._root.placeAt(this._surface);
        }
        disconnectedCallback(){
            this._frameObserver?.disconnect();this._resizeObserver?.disconnect();
            this._frameObserver=null;this._resizeObserver=null;
            if(this._frameRequest!=null){
                this.ownerDocument?.defaultView?.cancelAnimationFrame(this._frameRequest);
                this._frameRequest=null;
            }
            super.disconnectedCallback();
            this._controls.clear();this._boxes.clear();this._labels.clear();this._invalid.clear();
        }
        onCustomWidgetBeforeUpdate(changed){Object.assign(this._props,changed);}
        onCustomWidgetAfterUpdate(changed){
            try{

                if(Object.prototype.hasOwnProperty.call(changed,"filterConfig"))this._applyConfig(this._props.filterConfig);
                else if(["wrap","labelPosition","showSearchButton","showResetButton"].some(k=>Object.prototype.hasOwnProperty.call(changed,k)))this._render();
                if(Object.keys(STYLE_DEFAULTS).some(k=>Object.prototype.hasOwnProperty.call(changed,k)))this._applyAppearance();
            }catch(e){this._error(e);}
        }
        _styleNumber(key,max=100){
            const n=Number(this._props[key]);
            return Number.isInteger(n)&&n>=0&&n<=max?n:STYLE_DEFAULTS[key];
        }
        _styleColor(flag,key){
            if(this._props[flag]!==true&&this._props[flag]!=="true")return "";
            const color=String(this._props[key]??"").trim();
            if(/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(color))return color;
            console.error("[Filterbar] Invalid color for "+key+":",color);
            return "";
        }
        _applyLabelColor(label){
            const dom=label.getDomRef();
            if(dom)dom.style.color=this._styleColor("useTextColor","textColor");
        }
        _applyGaps(){
            const field=this._fieldBox?.getDomRef();
            const root=this._root?.getDomRef();
            const horizontal=this._styleNumber("fieldGapHorizontal")+"px";
            if(field){
                field.style.columnGap=horizontal;
                field.style.rowGap=this._styleNumber("fieldGapVertical")+"px";
            }
            if(root)root.style.columnGap=(this._props.showSearchButton||this._props.showResetButton)?horizontal:"0px";
        }
        _applyAppearance(){
            // The outer mount reserves margin inside the SAC container.
            // The owned surface carries padding and background.
            const mount=this._mount.style,surface=this._surface.style;
            for(const side of ["Top","Right","Bottom","Left"]){
                mount["padding"+side]=this._styleNumber("margin"+side)+"px";
                surface["padding"+side]=this._styleNumber("padding"+side)+"px";
            }
            surface.backgroundColor=this._styleColor("useBackgroundColor","backgroundColor");
            this._applyFrame();
            for(const label of this._labels.values())this._applyLabelColor(label);
            this._applyGaps();
        }
        _applyConfig(raw){
            const fields=decode(raw), old=new Map(this._fields.map(f=>[f.id,f])), values=new Map();
            for(const f of fields){
                const prior=old.get(f.id);
                const keep=prior&&prior.type===f.type&&prior.dateMode===f.dateMode&&prior.dateFormat===f.dateFormat&&prior.defaultValue===f.defaultValue&&this._values.has(f.id);
                values.set(f.id,this._normalize(f,keep?this._values.get(f.id):f.defaultValue));
            }
            this._rangeDrafts.clear();
            this._fields=fields;this._values=values;if(!values.has(this._last))this._last="";this._render();
        }
        _normalize(f,value){
            const text=String(value??"");
            if(f.type==="Select")return f.options.some(o=>o.key===text)?text:"";
            if(f.type==="MultiComboBox")return [...new Set(text.split(",").map(k=>k.trim()).filter(k=>f.options.some(o=>o.key===k)))].join(",");
            if(f.type==="Switch")return switchValue(text);
            if(f.type==="DatePicker"&&!validDateValue(f,text))return "";
            return text;
        }
        _render(){
            if(!this._root)return;
            const [FlexBox,VBox,Label,Input,Select,MultiComboBox,DatePicker,Item,FlexItemData,Text,HBox,Button,DateRangeSelection,ScrollContainer,Switch]=this._ui;
            this._root.destroyItems();this._controls.clear();this._boxes.clear();this._labels.clear();this._invalid.clear();
            const flexData=()=>new FlexItemData({growFactor:1,shrinkFactor:1,baseSize:"0%",minWidth:"0px"});
            const wrap=this._props.wrap;
            const position=["top","left","none"].includes(this._props.labelPosition)?this._props.labelPosition:STYLE_DEFAULTS.labelPosition;
            const fieldBox=new FlexBox({width:wrap?"100%":"auto",alignItems:"End",alignContent:"Start",wrap:wrap?"Wrap":"NoWrap",layoutData:wrap?flexData():undefined});
            this._fieldBox=fieldBox;
            fieldBox.addEventDelegate({onAfterRendering:()=>this._applyGaps()});
            if(wrap)this._root.addItem(fieldBox);
            else this._root.addItem(new ScrollContainer({width:"100%",horizontal:true,vertical:false,content:[fieldBox],layoutData:flexData()}));
            for(const f of this._fields){
                const value=this._values.get(f.id)||"";
                let c;
                const update=v=>{try{this._userChange(f,v);}catch(e){this._error(e);}};
                const settings={width:f.width+"px",enabled:f.enabled};
                const dateChange=e=>{
                    const source=e.getSource();
                    if(!source.getValue()){this._setDateValid(f.id,true);update("");return;}
                    if(!e.getParameter("valid")){this._setDateValid(f.id,false);return;}
                    const formatter=this._dateFormatters.get(f.dateFormat);
                    const start=source.getDateValue()?formatter.format(source.getDateValue()):"";
                    const end=f.dateMode==="range"&&source.getSecondDateValue()?formatter.format(source.getSecondDateValue()):"";
                    const v=f.dateMode==="range"?start+"/"+end:start;
                    if(!v||this._normalize(f,v)!==v){this._setDateValid(f.id,false);return;}
                    this._setDateValid(f.id,true);update(v);
                };
                if(f.type==="Select"){
                    c=new Select({...settings,forceSelection:false,items:[new Item({key:"",text:"—"}),...f.options.map(o=>new Item(o))],selectedKey:value,change:e=>update(e.getSource().getSelectedKey())});
                    c.addStyleClass("wzellerFilterbarSelect");
                }
                else if(f.type==="MultiComboBox")c=new MultiComboBox({...settings,items:f.options.map(o=>new Item(o)),selectedKeys:value?value.split(","):[],selectionChange:e=>update(e.getSource().getSelectedKeys().join(","))});
                else if(f.type==="Switch"){
                    // Native Switch properties only. A single space bypasses the localized On/Off fallback.
                    const mode=f.switchTextMode;
                    c=new Switch({enabled:f.enabled,state:value==="true",type:mode==="icons"?"AcceptReject":"Default",
                        customTextOn:mode==="none"?" ":mode==="custom"?f.customTextOn:"",
                        customTextOff:mode==="none"?" ":mode==="custom"?f.customTextOff:"",
                        change:e=>update(String(e.getParameter("state")))});
                }
                else if(f.type==="DatePicker"){
                    const range=f.dateMode==="range";
                    const Control=range?DateRangeSelection:DatePicker;
                    const dateSettings={...settings,displayFormat:f.dateFormat,change:dateChange};
                    // DateRangeSelection's valueFormat is not supported by UI5.
                    // Its script value is formatted separately via the native DateFormat.
                    if(!range)dateSettings.valueFormat=f.valueFormat;
                    if(f.minDate)dateSettings.minDate=this._dateBound(f,f.minDate,false);
                    if(f.maxDate)dateSettings.maxDate=this._dateBound(f,f.maxDate,true);
                    c=new Control(dateSettings);
                    if(range)c.setDelimiter("–");
                    // Apply date values after construction, as in the reference widget.
                    const [from,to]=this._rangeDrafts.get(f.id)||value.split("/");
                    if(from)c.setDateValue(this._parseDate(f,from));
                    if(range&&from&&to)c.setSecondDateValue(this._parseDate(f,to));
                    if(this._rangeDrafts.has(f.id)){
                        this._invalid.add(f.id);
                        c.setValueState("Error");
                        c.setValueStateText("Unvollständiger Datumsbereich");
                    }
                }
                else c=new Input({...settings,value,change:e=>update(e.getSource().getValue())});
                const label=new Label({text:f.label,labelFor:c,visible:position!=="none"});
                label.addEventDelegate({onAfterRendering:()=>this._applyLabelColor(label)});
                this._labels.set(f.id,label);
                if(position==="none"&&typeof c.setTooltip==="function")c.setTooltip(f.label);
                let box;
                if(position==="left"){
                    label.addStyleClass("sapUiTinyMarginEnd");
                    // Reserve the configured field width without resizing the native Switch.
                    const field=f.type==="Switch"?new VBox({width:f.width+"px",alignItems:"Start",items:[c],layoutData:new FlexItemData({shrinkFactor:0})}):c;
                    box=new HBox({alignItems:"Center",items:[label,field],visible:f.visible,layoutData:new FlexItemData({shrinkFactor:0})});
                }else box=new VBox({width:f.width+"px",...(f.type==="Switch"?{alignItems:"Start"}:{}),items:[label,c],visible:f.visible,layoutData:new FlexItemData({shrinkFactor:0})});

                fieldBox.addItem(box);this._controls.set(f.id,c);this._boxes.set(f.id,box);
            }
            if(!this._fields.length)fieldBox.addItem(new Text({text:"Keine Filterelemente konfiguriert."}));
            const search=this._searchButton=new Button({text:"Suchen",type:"Emphasized",visible:this._props.showSearchButton,enabled:this._searchEnabled,press:()=>this._search()});
            const reset=new Button({text:"Zurücksetzen",type:"Transparent",visible:this._props.showResetButton,press:()=>{this._resetFilters();this.dispatchEvent(new Event("onReset"));}});
            reset.addStyleClass("sapUiTinyMarginBegin");
            // Separate action group remains at the right even when fields wrap or scroll.
            const hasTop=position==="top"&&this._fields.some(f=>f.visible);
            const actions=this._actions=new HBox({alignItems:"Center",visible:this._props.showSearchButton||this._props.showResetButton,items:[search,reset],layoutData:new FlexItemData({shrinkFactor:0})});
            if(hasTop){const spacer=new Label({text:"\u00a0",visible:true});const actionColumn=new VBox({items:[spacer,actions],visible:this._props.showSearchButton||this._props.showResetButton,layoutData:new FlexItemData({shrinkFactor:0})});this._root.addItem(actionColumn);}
            else this._root.addItem(actions);
            this._applyAppearance();
            this._updateSearchEnabled();
        }
        _dateBound(f,value,upper){
            const date=this._parseDate({dateFormat:"dd.MM.yyyy"},value);
            // A month/year filter represents the whole selected period.
            // Expose the corresponding complete boundary periods to the native picker.
            if(f.dateFormat==="MMM, yyyy"){
                if(upper)date.setMonth(date.getMonth()+1,0);else date.setDate(1);
            }else if(f.dateFormat==="yyyy"){
                date.setMonth(upper?11:0,upper?31:1);
            }
            return date;
        }
        _parseDate(f,value){
            if(!value)return null;
            const formatter=this._dateFormatters.get(f.dateFormat);
            const date=formatter.parse(value);
            if(!date||formatter.format(date)!==value)throw new Error("SAPUI5 cannot parse date value: "+value);
            return date;
        }
        _field(id){const f=this._fields.find(x=>x.id===id);if(!f)this._error(new Error("Unknown filter ID: "+id));return f;}
        _typedField(id,type){
            const f=this._field(id);
            if(f&&f.type!==type){
                this._error(new Error("Filter "+id+" has type "+f.type+", expected "+type));
                return undefined;
            }
            return f;
        }
        _setDateValid(id,valid){
            if(valid)this._invalid.delete(id);else this._invalid.add(id);
            const c=this._controls.get(id);
            if(c&&typeof c.setValueState==="function")c.setValueState(valid?"None":"Error");
            if(c&&typeof c.setValueStateText==="function")c.setValueStateText(valid?"":"Ungültiges Datum bzw. ungültiger Datumsbereich");
            this._updateSearchEnabled();
        }
        _updateSearchEnabled(){if(this._searchButton)this._searchButton.setEnabled(this.isSearchButtonEnabled());}
        _userChange(f,value){
            const v=this._normalize(f,value);
            if(f.type==="DatePicker")this._rangeDrafts.delete(f.id);
            this._updateSearchEnabled();
            if(this._values.get(f.id)===v)return;
            this._values.set(f.id,v);this._last=f.id;this.dispatchEvent(new Event("onFilterChange"));
        }
        // Internal canonical values are independent of the public script value format.
        _getValue(fieldId){return this._values.get(fieldId)||"";}
        _setValue(f,value){
            const fieldId=f.id,v=this._normalize(f,value);
            if(f.type==="DatePicker"&&String(value??"")!==""&&!v){
                this._error(new Error("Invalid date value for "+fieldId));return;
            }
            const c=this._controls.get(fieldId);
            let dates;
            if(f.type==="DatePicker"&&c){
                try{dates=v?v.split("/").map(part=>this._parseDate(f,part)):[null,null];}
                catch(e){this._error(e);return;}
            }
            this._values.set(fieldId,v);
            if(f.type==="DatePicker")this._rangeDrafts.delete(fieldId);
            if(c){
                if(f.type==="Select")c.setSelectedKey(v);
                else if(f.type==="MultiComboBox")c.setSelectedKeys(v?v.split(","):[]);
                else if(f.type==="Switch")c.setState(v==="true");
                else if(f.type==="DatePicker"&&f.dateMode==="range"){
                    c.setSecondDateValue(null);c.setDateValue(null);
                    if(v){c.setDateValue(dates[0]);c.setSecondDateValue(dates[1]);}
                }else if(f.type==="DatePicker")c.setDateValue(dates[0]);
                else c.setValue(v);
            }
            if(f.type==="DatePicker")this._setDateValid(fieldId,true);
        }
        _resetFilters(){for(const f of this._fields)this._setValue(f,this._normalize(f,f.defaultValue));}

        // Input (sap.m.Input)
        getInputValue(fieldId){const f=this._typedField(fieldId,"Input");return f?this._getValue(fieldId):"";}
        setInputValue(fieldId,value){const f=this._typedField(fieldId,"Input");if(f)this._setValue(f,value);}

        // Select / MultiComboBox item aggregations.
        // SAC receives detached key/text records, not native UI5 Item instances.
        _copyItems(f){return f?f.options.map(item=>({...item})):[];}
        _selectedItem(f,key){const item=f?.options.find(o=>o.key===key);return item?{...item}:{key:"",text:""};}
        _selectedKeys(f){const value=f?this._getValue(f.id):"";return value?value.split(","):[];}
        _setItems(f,items){
            f.options=items;
            this._values.set(f.id,this._normalize(f,this._getValue(f.id)));
            this._render();
        }
        _addItem(f,key,text){
            if(!f)return;
            if(typeof key!=="string"||!key||key.includes(",")||key!==key.trim()||f.options.some(o=>o.key===key)){
                this._error(new Error("Invalid or duplicate item key for "+f.id+": "+key));return;
            }
            this._setItems(f,[...f.options,{key,text:String(text??"")}]);
        }
        _removeItem(f,key){if(f&&f.options.some(o=>o.key===key))this._setItems(f,f.options.filter(o=>o.key!==key));}
        _validKeys(f,keys){
            if(!Array.isArray(keys)||keys.some(key=>typeof key!=="string"||key.includes(","))){
                this._error(new Error("Expected an array of individual item keys for "+f.id));return false;
            }
            return true;
        }

        // Select (sap.m.Select)
        getSelectSelectedKey(fieldId){const f=this._typedField(fieldId,"Select");return f?this._getValue(fieldId):"";}
        setSelectSelectedKey(fieldId,key){const f=this._typedField(fieldId,"Select");if(f)this._setValue(f,key);}
        getSelectSelectedItem(fieldId){const f=this._typedField(fieldId,"Select");return this._selectedItem(f,f?this._getValue(fieldId):"");}
        getSelectItems(fieldId){return this._copyItems(this._typedField(fieldId,"Select"));}
        addSelectItem(fieldId,key,text){this._addItem(this._typedField(fieldId,"Select"),key,text);}
        removeSelectItem(fieldId,key){this._removeItem(this._typedField(fieldId,"Select"),key);}
        removeAllSelectItems(fieldId){const f=this._typedField(fieldId,"Select");if(f)this._setItems(f,[]);}

        // MultiComboBox (sap.m.MultiComboBox)
        getMultiComboBoxSelectedKeys(fieldId){return this._selectedKeys(this._typedField(fieldId,"MultiComboBox"));}
        setMultiComboBoxSelectedKeys(fieldId,keys){
            const f=this._typedField(fieldId,"MultiComboBox");
            if(f&&this._validKeys(f,keys))this._setValue(f,keys.join(","));
        }
        getMultiComboBoxSelectedItems(fieldId){
            const f=this._typedField(fieldId,"MultiComboBox");
            return this._selectedKeys(f).map(key=>this._selectedItem(f,key));
        }
        addMultiComboBoxSelectedKeys(fieldId,keys){
            const f=this._typedField(fieldId,"MultiComboBox");
            if(f&&this._validKeys(f,keys))this._setValue(f,[...this._selectedKeys(f),...keys].join(","));
        }
        removeMultiComboBoxSelectedKeys(fieldId,keys){
            const f=this._typedField(fieldId,"MultiComboBox");
            if(f&&this._validKeys(f,keys))this._setValue(f,this._selectedKeys(f).filter(key=>!keys.includes(key)).join(","));
        }
        getMultiComboBoxItems(fieldId){return this._copyItems(this._typedField(fieldId,"MultiComboBox"));}
        addMultiComboBoxItem(fieldId,key,text){this._addItem(this._typedField(fieldId,"MultiComboBox"),key,text);}
        removeMultiComboBoxItem(fieldId,key){this._removeItem(this._typedField(fieldId,"MultiComboBox"),key);}
        removeAllMultiComboBoxItems(fieldId){const f=this._typedField(fieldId,"MultiComboBox");if(f)this._setItems(f,[]);}

        // DatePicker / DateRangeSelection.
        // DateValue and bounds cross the SAC boundary as ISO day strings.
        // The Value property uses the configured valueFormat of the chosen precision.
        _dateParts(f){return this._rangeDrafts.get(f.id)||this._getValue(f.id).split("/");}
        _fullDate(f,value){
            if(!value)return "";
            return f.dateFormat==="yyyy"?value+"-01-01":f.dateFormat==="MMM, yyyy"?value+"-01":value;
        }
        _canonicalDay(f,value){
            if(value==="")return "";
            if(typeof value!=="string"||!validEndpoint("dd.MM.yyyy",value))throw new Error("Expected ISO date yyyy-MM-dd for "+f.id);
            return value.slice(0,VALUE_FORMATS[f.dateFormat].length);
        }
        _formatApiValue(f,canonical){
            if(!canonical||f.valueFormat===VALUE_FORMATS[f.dateFormat])return canonical;
            const formatter=this._apiFormatters?.get(f.valueFormat);
            if(!formatter)throw new Error("Date formatter not ready for "+f.id);
            return formatter.format(this._parseDate(f,canonical));
        }
        _parseApiValue(f,value){
            if(f.valueFormat===VALUE_FORMATS[f.dateFormat])return value;
            const formatter=this._apiFormatters?.get(f.valueFormat);
            const canonical=this._dateFormatters?.get(f.dateFormat);
            if(!formatter||!canonical)throw new Error("Date formatter not ready for "+f.id);
            const date=formatter.parse(value);
            if(!date||formatter.format(date)!==value)throw new Error("Invalid date value for "+f.id);
            return canonical.format(date);
        }
        _setDateEndpoint(f,index,dateValue){
            try{
                if(index===1&&f.dateMode!=="range")throw new Error("Not a date range: "+f.id);
                const endpoint=this._canonicalDay(f,dateValue);
                if(!validDateValue({...f,dateMode:"single"},endpoint))throw new Error("Date outside selectable bounds for "+f.id);
                if(f.dateMode!=="range"){this._setValue(f,endpoint);return;}
                const [start="",end=""]=this._dateParts(f);
                const parts=[start,end];parts[index]=endpoint;
                if(parts[0]&&parts[1]){
                    const value=parts.join("/");
                    if(!validDateValue(f,value))throw new Error("Invalid or reversed date range for "+f.id);
                    this._setValue(f,value);
                }else if(!parts[0]&&!parts[1])this._setValue(f,"");
                else{
                    // Retain a single endpoint until its counterpart is set.
                    // An incomplete range cannot be submitted as a complete filter.
                    this._rangeDrafts.set(f.id,parts);
                    this._values.set(f.id,"");
                    this._render();
                    this._setDateValid(f.id,false);
                    const c=this._controls.get(f.id);
                    if(c)c.setValueStateText("Unvollständiger Datumsbereich");
                }
            }catch(e){this._error(e);}
        }
        getDatepickerValue(fieldId){
            const f=this._typedField(fieldId,"DatePicker");
            if(!f)return "";
            try{
                const value=this._getValue(fieldId);
                return value?value.split("/").map(part=>this._formatApiValue(f,part)).join("/"):"";
            }catch(e){this._error(e);return "";}
        }
        setDatepickerValue(fieldId,value){
            const f=this._typedField(fieldId,"DatePicker");
            if(!f)return;
            try{
                if(typeof value!=="string")throw new Error("Expected a date value string for "+fieldId);
                this._setValue(f,value?value.split("/").map(part=>this._parseApiValue(f,part)).join("/"):"");
            }catch(e){this._error(e);}
        }
        getDatepickerDateValue(fieldId){
            const f=this._typedField(fieldId,"DatePicker");return f?this._fullDate(f,this._dateParts(f)[0]):"";
        }
        setDatepickerDateValue(fieldId,dateValue){
            const f=this._typedField(fieldId,"DatePicker");if(f)this._setDateEndpoint(f,0,dateValue);
        }
        getDatepickerSecondDateValue(fieldId){
            const f=this._typedField(fieldId,"DatePicker");return f&&f.dateMode==="range"?this._fullDate(f,this._dateParts(f)[1]):"";
        }
        setDatepickerSecondDateValue(fieldId,dateValue){
            const f=this._typedField(fieldId,"DatePicker");if(f)this._setDateEndpoint(f,1,dateValue);
        }
        getDatepickerDisplayFormat(fieldId){const f=this._typedField(fieldId,"DatePicker");return f?f.dateFormat:"";}
        setDatepickerDisplayFormat(fieldId,displayFormat){
            const f=this._typedField(fieldId,"DatePicker");
            if(!f)return;
            if(!DATE_FORMATS.includes(displayFormat)){this._error(new Error("Unsupported display format for "+fieldId+": "+displayFormat));return;}
            if(f.dateFormat===displayFormat)return;
            // Do not silently invent a day/month when switching precision.
            f.dateFormat=displayFormat;f.valueFormat=VALUE_FORMATS[displayFormat];
            this._setValueWithoutRender(f,"");this._render();
        }
        getDatepickerValueFormat(fieldId){const f=this._typedField(fieldId,"DatePicker");return f?f.valueFormat:"";}
        setDatepickerValueFormat(fieldId,valueFormat){
            const f=this._typedField(fieldId,"DatePicker");if(!f)return;
            if(!ALLOWED_VALUE_FORMATS[f.dateFormat].includes(valueFormat)){
                this._error(new Error("Unsupported value format for "+fieldId+": "+valueFormat));return;
            }
            if(f.valueFormat!==valueFormat){f.valueFormat=valueFormat;this._render();}
        }
        _setValueWithoutRender(f,value){this._values.set(f.id,value);this._rangeDrafts.delete(f.id);this._invalid.delete(f.id);}
        _setDateBound(f,key,value){
            if(!f)return;
            if(typeof value!=="string"||(value&&!validEndpoint("dd.MM.yyyy",value))){
                this._error(new Error("Expected ISO date yyyy-MM-dd or empty bound for "+f.id));return;
            }
            const candidate={...f,[key]:value};
            if(candidate.minDate&&candidate.maxDate&&candidate.minDate>candidate.maxDate){
                this._error(new Error("Minimum date is after maximum date for "+f.id));return;
            }
            f[key]=value;
            const draft=this._rangeDrafts.get(f.id);
            if(!validDateValue(f,this._getValue(f.id))||(draft&&draft.some(v=>!validDateValue({...f,dateMode:"single"},v))))this._setValueWithoutRender(f,"");
            this._render();
        }
        getDatepickerMinDate(fieldId){const f=this._typedField(fieldId,"DatePicker");return f?f.minDate:"";}
        setDatepickerMinDate(fieldId,minDate){this._setDateBound(this._typedField(fieldId,"DatePicker"),"minDate",minDate);}
        getDatepickerMaxDate(fieldId){const f=this._typedField(fieldId,"DatePicker");return f?f.maxDate:"";}
        setDatepickerMaxDate(fieldId,maxDate){this._setDateBound(this._typedField(fieldId,"DatePicker"),"maxDate",maxDate);}

        // Switch (sap.m.Switch)
        getSwitchState(fieldId){const f=this._typedField(fieldId,"Switch");return !!f&&this._getValue(fieldId)==="true";}
        setSwitchState(fieldId,state){const f=this._typedField(fieldId,"Switch");if(f)this._setValue(f,String(state));}
        getSwitchCustomTextOn(fieldId){const f=this._typedField(fieldId,"Switch");return f?f.customTextOn:"";}
        setSwitchCustomTextOn(fieldId,text){this._setSwitchText(this._typedField(fieldId,"Switch"),"customTextOn",text);}
        getSwitchCustomTextOff(fieldId){const f=this._typedField(fieldId,"Switch");return f?f.customTextOff:"";}
        setSwitchCustomTextOff(fieldId,text){this._setSwitchText(this._typedField(fieldId,"Switch"),"customTextOff",text);}
        _setSwitchText(f,key,text){
            if(!f)return;
            f[key]=String(text??"");
            if(f.switchTextMode!=="icons")f.switchTextMode="custom";
            this._render();
        }
        getSwitchType(fieldId){const f=this._typedField(fieldId,"Switch");return f?f.switchTextMode==="icons"?"AcceptReject":"Default":"";}
        setSwitchType(fieldId,type){
            const f=this._typedField(fieldId,"Switch");if(!f)return;
            if(!["Default","AcceptReject"].includes(type)){this._error(new Error("Invalid Switch type for "+fieldId));return;}
            if(type==="AcceptReject")f.switchTextMode="icons";
            else if(f.switchTextMode==="icons")f.switchTextMode=f.customTextOn||f.customTextOff?"custom":"standard";
            this._render();
        }

        // Field-wide control properties and action buttons.
        isFilterVisible(fieldId){const f=this._field(fieldId);return Boolean(f&&f.visible);}
        setFilterVisible(fieldId,visible){const f=this._field(fieldId);if(f){f.visible=Boolean(visible);this._render();}}
        isFilterEnabled(fieldId){const f=this._field(fieldId);return Boolean(f&&f.enabled);}
        setFilterEnabled(fieldId,enabled){const f=this._field(fieldId);if(f){f.enabled=Boolean(enabled);const c=this._controls.get(fieldId);if(c&&typeof c.setEnabled==="function")c.setEnabled(f.enabled);this._updateSearchEnabled();}}
        getFilterLabelText(fieldId){const f=this._field(fieldId);return f?f.label:"";}
        setFilterLabelText(fieldId,text){const f=this._field(fieldId);if(f){f.label=String(text);this._render();}}
        isSearchButtonVisible(){return Boolean(this._props.showSearchButton);}
        setSearchButtonVisible(visible){this._props.showSearchButton=Boolean(visible);this._render();}
        isSearchButtonEnabled(){return this._searchEnabled&&this._isValid();}
        setSearchButtonEnabled(enabled){this._searchEnabled=Boolean(enabled);this._updateSearchEnabled();}
        isResetButtonVisible(){return Boolean(this._props.showResetButton);}
        setResetButtonVisible(visible){this._props.showResetButton=Boolean(visible);this._render();}
        getChangedFieldId(){return this._last;}
        _isValid(){return !this._fields.some(f=>f.visible&&f.enabled&&(this._invalid.has(f.id)||this._rangeDrafts.has(f.id)));}
        _search(){if(this.isSearchButtonEnabled())this.dispatchEvent(new Event("onSearch"));}
    }
    if (!customElements.get("wzeller-filterbar-0")) customElements.define("wzeller-filterbar-0",Filterbar);
})();
