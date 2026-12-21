(() => {
"use strict";
const TAG="wzeller-ui5-header-panel-builder-0";
if(customElements.get(TAG))return;
const DEFAULTS={title:"Header",subtitle:"",subtitleAboveTitle:false};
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
class Builder extends HTMLElement{
  constructor(){super();this._values={...DEFAULTS};this._epoch=0;this._mount=document.createElement("div");this._fields={};}
  connectedCallback(){
    if(this._mount.parentNode!==this)this.appendChild(this._mount);
    const epoch=++this._epoch;
    this._start(epoch).catch(error=>{console.error("[UI5 Header Panel Builder]",error);if(epoch===this._epoch&&this.isConnected){this._root?.destroy();this._root=null;this._mount.textContent=error.message;}});
  }
  disconnectedCallback(){++this._epoch;this._root?.destroy();this._root=null;this._fields={};this._mount.replaceChildren();}
  async _start(epoch){
    const [VBox,Label,Input,CheckBox]=await load(["sap/m/VBox","sap/m/Label","sap/m/Input","sap/m/CheckBox"]);
    if(epoch!==this._epoch||!this.isConnected)return;
    this._mount.replaceChildren();this._root=new VBox({width:"auto"}).addStyleClass("sapUiSmallMargin");
    for(const [key,label] of [["title","Titel"],["subtitle","Untertitel"]]){
      const input=new Input({width:"100%",value:this._values[key],change:e=>{
        this._values[key]=e.getParameter("value");
        this.dispatchEvent(new CustomEvent("propertiesChanged",{detail:{properties:{[key]:this._values[key]}}}));
      }});
      this._fields[key]=input;
      this._root.addItem(new Label({text:label,labelFor:input}).addStyleClass("sapUiTinyMarginTop"));this._root.addItem(input);
    }
    const checkbox=new CheckBox({text:"Untertitel über dem Titel anzeigen",width:"100%",selected:this._values.subtitleAboveTitle,select:e=>{
      this._values.subtitleAboveTitle=e.getParameter("selected")===true;
      this.dispatchEvent(new CustomEvent("propertiesChanged",{detail:{properties:{subtitleAboveTitle:this._values.subtitleAboveTitle}}}));
    }});
    checkbox.addStyleClass("sapUiTinyMarginTop");
    this._fields.subtitleAboveTitle=checkbox;
    this._root.addItem(checkbox);
    this._root.placeAt(this._mount);
  }
}
for(const key of Object.keys(DEFAULTS))Object.defineProperty(Builder.prototype,key,{get(){return this._values[key];},set(value){
  if(key==="subtitleAboveTitle"){
    this._values[key]=value===true||value==="true";
    this._fields[key]?.setSelected(this._values[key]);
  }else{
    this._values[key]=typeof value==="string"?value:DEFAULTS[key];
    this._fields[key]?.setValue(this._values[key]);
  }
}});
customElements.define(TAG,Builder);
})();
