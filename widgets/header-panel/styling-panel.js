(() => {
"use strict";
const TAG="wzeller-ui5-header-panel-styling-0";
if(customElements.get(TAG))return;
/*
 * SAC Custom Widgets – wiederverwendbare SAPUI5-Styling-Panel-Vorlage.
 * Stand: 26.12.0. In styling-panel.js innerhalb der Widget-IIFE einbetten.
 * Konfiguration und Anschluss an SAC: 04-PANEL_TEMPLATE.md.
 */
const FONT_TOKENS={title:["sapFontHeader3Size","1.5rem"],subtitle:["sapFontSize","0.875rem"]};
function themeFont(kind,element,parameters){
  const [name,fallback]=FONT_TOKENS[kind];
  const view=element?.ownerDocument?.defaultView;
  const css=view&&element?view.getComputedStyle(element).getPropertyValue("--"+name).trim():"";
  let parameter="";
  try{parameter=typeof parameters?.get==="function"?parameters.get(name):"";}catch(error){console.error("[UI5 Header Panel] Theme font parameter",error);}
  const valid=value=>typeof value==="string"&&/^(?:\d+(?:\.\d+)?|\.\d+)(?:px|rem|em)$/.test(value.trim())&&parseFloat(value)>0;
  return valid(css)?css:valid(parameter)?parameter.trim():fallback;
}
function themeFontPixels(kind,element,parameters){
  const length=themeFont(kind,element,parameters), doc=element?.ownerDocument, view=doc?.defaultView;
  const factor=length.endsWith("rem")?parseFloat(view?.getComputedStyle(doc.documentElement).fontSize)||16:length.endsWith("em")?parseFloat(view?.getComputedStyle(element).fontSize)||16:1;
  return Math.max(1,Math.round(parseFloat(length)*factor));
}
function themeListener(callback){
  const core=globalThis.sap?.ui?.getCore?.();
  if(typeof core?.attachThemeChanged==="function"&&typeof core?.detachThemeChanged==="function"){
    core.attachThemeChanged(callback);return ()=>core.detachThemeChanged(callback);
  }
  return ()=>{};
}
const PanelTemplate = (() => {
    "use strict";
    const modules = [
        "sap/m/VBox", "sap/m/HBox", "sap/m/Panel", "sap/m/Label",
        "sap/m/CheckBox", "sap/m/Input", "sap/m/Select", "sap/ui/core/Item",
        "sap/m/Button", "sap/m/FlexItemData",
        "sap/ui/unified/ColorPickerPopover", "sap/m/Slider"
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
    function normalize(key, value, defaults, layout = []) {
        const fallback = defaults[key];
        const descriptor = layout.find(item => item.key === key);
        if (descriptor?.type === "select") {
            return descriptor.items.some(([id]) => id === value) ? value : fallback;
        }
        if (typeof fallback === "boolean") return asBoolean(value);
        if (typeof fallback === "number") {
            const max = descriptor?.type === "number" ? (descriptor.max ?? 100) : 100;
            const n = Number(value);
            return Number.isInteger(n) && n >= 0 && n <= max ? n : fallback;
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
    function build({ui, defaults, initial, layout = [], frame = [], sections = ["text", "background", "spacing"], onChange, onError, getThemeFont}) {
        const [VBox,HBox,Panel,Label,CheckBox,Input,Select,Item,Button,FlexItemData,ColorPickerPopover,Slider] = ui;
        const allDescriptors = [...layout,...frame];
        const values = {...defaults};
        for (const key of Object.keys(defaults)) if (Object.prototype.hasOwnProperty.call(initial, key)) values[key] = normalize(key, initial[key], defaults, allDescriptors);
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
            const control = editors[key] = new Select({width:"100%",selectedKey:values[key],items:items.map(([id,label])=>new Item({key:id,text:label})),change:e=>guard(()=>change({[key]:normalize(key,e.getSource().getSelectedKey(),defaults,allDescriptors)}))});
            syncers.push(()=>control.setSelectedKey(values[key]));
            return field(text,control);
        }
        function numberInput(key, max=100, unit="px", font=null, extra={}) {
            const displayed=()=>String(font&&values[key]===0?getThemeFont(font):values[key]);
            const control = editors[key] = new Input({type:"Number",width:"100%",value:displayed(),description:unit,fieldWidth:"75%",...extra,change:e=>guard(()=>{
                const raw=String(e.getParameter("value")).trim(), n=Number(raw);
                if(font&&!raw){change({[key]:0});return;}
                if (!raw || !Number.isInteger(n) || n<(font?1:0) || n>max) {
                    control.setValueState("Error");control.setValueStateText("Ganze Zahl zwischen "+(font?1:0)+" und "+max+" eingeben.");
                    return;
                }
                change({[key]:n});
            })});
            syncers.push(()=>{control.setValue(displayed());control.setValueState("None");});
            return control;
        }
        function numberField(key,text,max,unit,font) { return field(text,numberInput(key,max,unit,font)); }
        function sliderField(key,text,max){
            const input=numberInput(key,max,"px",null,{width:"5.5rem",layoutData:new FlexItemData({shrinkFactor:0})});
            input.addStyleClass("sapUiTinyMarginBegin");
            const label=new Label({text,labelFor:input,wrapping:true});
            const slider=editors[key+"Slider"]=new Slider({
                min:0,max,step:1,value:values[key],width:"100%",
                layoutData:new FlexItemData({growFactor:1,shrinkFactor:1,baseSize:"0%",minWidth:"0px"}),
                liveChange:e=>guard(()=>{
                    input.setValue(String(normalize(key,e.getParameter("value"),defaults,allDescriptors)));
                    input.setValueState("None");
                }),
                change:e=>guard(()=>{
                    change({[key]:normalize(key,e.getParameter("value"),defaults,allDescriptors)});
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
            });
            const line=new HBox({width:"100%",alignItems:"Center",items:[input,clear]});
            const group=new VBox({width:"100%",items:[new Label({text,labelFor:input,wrapping:true}),line]});
            group.addStyleClass("sapUiTinyMarginTop");
            return group;
        }
        function conditional(control, visible) {
            syncers.push(()=>control.setVisible(visible()));
            return control;
        }
        function descriptor(item){
            let control;
            if(item.type==="boolean")control=checkbox(item.key,item.label);
            else if(item.type==="select")control=select(item.key,item.label,item.items);
            else if(item.type==="number")control=item.slider?sliderField(item.key,item.label,item.max):numberField(item.key,item.label,item.max,item.unit,item.themeFont);
            else if(item.type==="color")control=colorField(item.flag,item.key,item.label);
            else throw new Error("Unknown descriptor: "+item.type);
            if(item.when||item.unless)conditional(control,()=>item.when?values[item.when[0]]===item.when[1]:values[item.unless[0]]!==item.unless[1]);
            return control;
        }
        const descriptors = name => layout.filter(item=>(item.section||"layout")===name).map(descriptor);
        section("Layout",descriptors("layout"));
        if(sections.includes("text"))section("Text",[...descriptors("text"),colorField("useTextColor","textColor","Textfarbe")]);
        if(sections.includes("background")){
            const type=descriptor(layout.find(item=>item.key==="backgroundType"));
            const fill=conditional(colorField("useBackgroundColor","backgroundColor","Hintergrundfarbe / Startfarbe"),()=>values.backgroundType!=="theme");
            const end=conditional(colorField("useGradientEndColor","gradientEndColor","Verlaufsendfarbe"),()=>values.backgroundType==="gradient");
            const others=layout.filter(item=>item.section==="background"&&item.key!=="backgroundType").map(descriptor);
            section("Hintergrund",[type,fill,end,...others]);
        }
        if(sections.includes("spacing")){
            const group=(prefix,title)=>new VBox({items:[
                new Label({text:title,design:"Bold"}),
                pair(numberField(prefix+"Left","Links"),numberField(prefix+"Top","Oben")),
                pair(numberField(prefix+"Right","Rechts"),numberField(prefix+"Bottom","Unten"))
            ]});
            const inner=group("padding","Innenabstand"), outer=group("margin","Außenabstand");
            outer.addStyleClass("sapUiSmallMarginTop");
            const content=descriptors("spacing");
            if(frame.length){
                content.push(new VBox({width:"100%",items:[
                    new Label({text:"Rahmen",design:"Bold"}),
                    ...frame.map(descriptor)
                ]}));
                inner.addStyleClass("sapUiSmallMarginTop");
            }
            section("Rand",[...content,inner,outer]);
        }
        sync();
        return {
            root, editors,
            update(patch){
                for(const key of Object.keys(defaults)) if(Object.prototype.hasOwnProperty.call(patch,key)) values[key]=normalize(key,patch[key],defaults,allDescriptors);
                sync();
            },
            close(){popovers.forEach(p=>p.close());}
        };
    }
    return {modules,standardDefaults,normalize,build};
})();

const DEFAULTS={"horizontalAlign":"Begin","verticalAlign":"Center","textGap":0,"titleSize":0,"subtitleSize":0,"useTextColor":false,"textColor":"#1D2D3E","backgroundType":"theme","useBackgroundColor":false,"backgroundColor":"#FFFFFF","useGradientEndColor":false,"gradientEndColor":"#003E85","gradientAngle":135,"backgroundPattern":"none","patternOpacity":100,"paddingLeft":8,"paddingTop":8,"paddingRight":8,"paddingBottom":8,"marginLeft":0,"marginTop":0,"marginRight":0,"marginBottom":0,"borderStyle":"none","borderWidth":1,"borderRadius":0,"useBorderColor":false,"borderColor":"#556B81"};
const LAYOUT=[{"key":"horizontalAlign","type":"select","label":"Horizontale Ausrichtung","items":[["Begin","Links"],["Center","Mitte"],["End","Rechts"]]},{"key":"verticalAlign","type":"select","label":"Vertikale Ausrichtung","items":[["Start","Oben"],["Center","Mitte"],["End","Unten"]]},{"key":"textGap","type":"number","label":"Textabstand"},{"key":"titleSize","type":"number","label":"Titelgröße","max":100,"section":"text","themeFont":"title"},{"key":"subtitleSize","type":"number","label":"Untertitelgröße","max":100,"section":"text","themeFont":"subtitle"},{"key":"backgroundType","type":"select","label":"Hintergrundtyp","items":[["theme","Theme-Standard"],["solid","Einfarbig"],["gradient","Farbverlauf"]],"section":"background"},{"key":"gradientAngle","type":"number","label":"Verlaufswinkel","max":360,"unit":"°","section":"background","when":["backgroundType","gradient"]},{"key":"backgroundPattern","type":"select","label":"Hintergrundmuster","items":[["none","Kein Muster"],["auroraRibbons","Aurora Ribbons"],["orbitalPaths","Orbital Paths"],["constellation","Constellation"],["isometricCubes","Isometric Cubes"],["herringbone","Herringbone"],["leafVeins","Leaf Veins"],["digitalMosaic","Digital Mosaic"],["flowField","Flow Field"],["radarGrid","Radar Grid"],["mountainLayers","Mountain Layers"]],"section":"background"},{"key":"patternOpacity","type":"number","label":"Musterdeckkraft","max":100,"unit":"%","section":"background","unless":["backgroundPattern","none"]}];
const FRAME = [
        {key:"borderStyle",label:"Rahmenstil",type:"select",items:[["none","Kein"],["solid","Durchgezogen"],["dashed","Gestrichelt"],["dotted","Gepunktet"]]},
        {key:"borderWidth",label:"Rahmenbreite",type:"number",max:100},
        {key:"borderRadius",label:"Eckenradius",type:"number",max:20,slider:true},
        {key:"borderColor",flag:"useBorderColor",label:"Rahmenfarbe",type:"color"}
    ];
const ALL_DESCRIPTORS=[...LAYOUT,...FRAME];
function load(names) {
  return new Promise((resolve,reject)=>{
    const start=Date.now();
    function attempt(){
      if(typeof globalThis.sap?.ui?.require!=="function"){
        if(Date.now()-start<10000){setTimeout(attempt,100);return;}
        reject(new Error("SAPUI5 runtime unavailable"));return;
      }
      const timer=setTimeout(()=>reject(new Error("SAPUI5 module load timed out")),15000);
      try{sap.ui.require(names,(...mods)=>{clearTimeout(timer);resolve(mods);},error=>{clearTimeout(timer);reject(error);});}
      catch(error){clearTimeout(timer);reject(error);}
    }
    attempt();
  });
}
class Styling extends HTMLElement{
  constructor(){super();this._values={...DEFAULTS};this._epoch=0;this._mount=document.createElement("div");}
  connectedCallback(){
    if(this._mount.parentNode!==this)this.appendChild(this._mount);
    const epoch=++this._epoch;
    this._start(epoch).catch(error=>{console.error("[UI5 Header Panel Styling]",error);if(epoch===this._epoch&&this.isConnected){this._panel?.close();this._panel?.root.destroy();this._panel=null;this._mount.textContent=error.message;}});
  }
  disconnectedCallback(){++this._epoch;this._detachTheme?.();this._detachTheme=null;this._panel?.close();this._panel?.root.destroy();this._panel=null;this._mount.replaceChildren();}
  onCustomWidgetAfterUpdate(changed){
    const patch={};
    for(const key of Object.keys(DEFAULTS))if(Object.hasOwn(changed,key)){
      patch[key]=this._values[key]=PanelTemplate.normalize(key,changed[key],DEFAULTS,ALL_DESCRIPTORS);
    }
    this._panel?.update(patch);
  }
  onCustomWidgetDestroy(){this.disconnectedCallback();}
  async _start(epoch){
    const modules=await load([...PanelTemplate.modules,"sap/ui/core/theming/Parameters"]);
    const ui=modules.slice(0,-1), parameters=modules.at(-1);
    if(epoch!==this._epoch||!this.isConnected)return;
    this._mount.replaceChildren();
    this._panel=PanelTemplate.build({ui,defaults:DEFAULTS,initial:this._values,layout:LAYOUT,frame:FRAME,getThemeFont:kind=>themeFontPixels(kind,this._mount,parameters),onChange:patch=>{
      Object.assign(this._values,patch);
      this.dispatchEvent(new CustomEvent("propertiesChanged",{detail:{properties:patch}}));
    },onError:error=>console.error("[UI5 Header Panel Styling]",error)});
    this._detachTheme=themeListener(()=>this._panel?.update({}));
    this._panel.root.addEventDelegate({onAfterRendering:()=>this._panel?.update({})});
    this._panel.root.placeAt(this._mount);
  }
}
for(const key of Object.keys(DEFAULTS))Object.defineProperty(Styling.prototype,key,{get(){return this._values[key];},set(value){this._values[key]=PanelTemplate.normalize(key,value,DEFAULTS,ALL_DESCRIPTORS);this._panel?.update({[key]:this._values[key]});}});
customElements.define(TAG,Styling);
})();
