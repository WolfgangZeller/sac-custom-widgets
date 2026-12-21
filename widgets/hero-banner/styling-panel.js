(() => {
  const defaults = {backgroundType:"sapGradient",backgroundColor:"#0070F2",gradientEndColor:"#003E85",gradientAngle:135,textColor:"#FFFFFF",useDefaultStyling:true,backgroundPattern:"none",borderRadius:12};
  const tag = 'wzeller-ui5-hero-banner-styling';
  if (customElements.get(tag)) return;
  class Panel extends HTMLElement {
    constructor() {
      super();
      this._values = {...defaults};
      this._fields = {};
      this._popovers = [];
      this._mount = document.createElement('div');
      this.appendChild(this._mount);
      this.style.display = 'block';
    }
    connectedCallback() { this._start(); }
    disconnectedCallback() {
      this._generation = (this._generation || 0) + 1;
      this._loading = false;
      this._popovers.forEach(p => p.destroy()); this._popovers = [];
      if (this._box) this._box.destroy();
      this._box = null; this._fields = {}; this._gradientRows = null;
    }
    _emit(key, value) {
      this._publish(["backgroundPattern","borderRadius"].includes(key) ? {[key]:value} : {[key]:value,useDefaultStyling:false});
    }
    _publish(properties) {
      Object.assign(this._values, properties);
      this._sync();
      this.dispatchEvent(new CustomEvent('propertiesChanged', {detail:{properties:{...properties}}, bubbles:true, composed:true}));
    }
    _reset() {
      for (const picker of this._popovers) picker.close();
      for (const field of Object.values(this._fields)) if (field.isA('sap.m.Input')) field.setValueState('None');
      this._publish({...defaults,useDefaultStyling:true});
    }
    _sync() {
      for (const [key, field] of Object.entries(this._fields)) {
        const value = this._values[key];
        if (field.isA('sap.m.Select')) field.setSelectedKey(key === 'backgroundPattern' && !field.getItems().some(item => item.getKey() === value) ? 'none' : value); else if (field.isA('sap.m.Input')) { field.setValue(this._values.useDefaultStyling ? '' : value); field.setPlaceholder(this._values.useDefaultStyling ? 'Theme Default' : ''); } else field.setValue(value);
      }
      if (this._gradientRows) this._gradientRows.forEach(row => row.setVisible(this._values.backgroundType === 'customGradient'));
    }
    _start() {
      if (!this.isConnected || this._box || this._loading) return;
      this._loading = true;
      const generation = this._generation = (this._generation || 0) + 1;
      Promise.resolve().then(async () => {
        if (!globalThis.sap?.ui?.require) throw new Error('SAPUI5 unavailable');
        if (sap.ui.getCore?.().loadLibrary) await sap.ui.getCore().loadLibrary('sap.ui.unified',{async:true});
        const modules = await new Promise((resolve,reject) => sap.ui.require(["sap/m/VBox","sap/m/Label","sap/m/Input","sap/m/Select","sap/ui/core/Item","sap/m/Slider","sap/ui/unified/ColorPickerPopover","sap/m/Button","sap/m/Panel"], (...args) => resolve(args), reject));
        if (generation !== this._generation || !this.isConnected) return;
        this._mount.textContent = '';
        const [VBox, Label, Input, Select, Item, Slider, ColorPickerPopover, Button, UIPanel] = modules;
        this._box = new VBox({width:'100%'});
        this._box.addItem(new Button({text:'Reset to Default',icon:'sap-icon://reset',type:'Default',width:'100%',press:()=>this._reset()}));
        const section = title => {
          const content = new VBox({width:'100%'});
          const panel = new UIPanel({headerText:title,expandable:true,expanded:true,width:'100%',backgroundDesign:'Transparent',content:[content]});
          this._box.addItem(panel);
          return content;
        };
        const textSection = section('Text');
        const backgroundSection = section('Background');
        const borderSection = section('Border');
        const row = (key,label,control) => {
          this._fields[key]=control;
          const group=new VBox({width:'100%',items:[new Label({text:label,labelFor:control}),control]}).addStyleClass('sapUiTinyMarginTop');
          const target = key === 'textColor' ? textSection : key === 'borderRadius' ? borderSection : backgroundSection;
          target.addItem(group); return group;
        };
        row('backgroundType','Background Type',new Select({width:'100%',items:[new Item({key:'solid',text:'Solid Color'}),new Item({key:'sapGradient',text:'SAP Gradient'}),new Item({key:'customGradient',text:'Custom Gradient'})],change:e=>this._emit('backgroundType',e.getSource().getSelectedKey())}));
        const color = (key,label) => {
          const valid = value => /^#[0-9a-f]{6}$/i.test(value);
          const input = new Input({width:'100%',showValueHelp:true,valueHelpIconSrc:'sap-icon://palette',change:e=>{
            const value=e.getParameter('value');
            if (valid(value)) {input.setValueState('None');this._emit(key,value.toUpperCase());} else {input.setValueState('Error');input.setValueStateText('Enter a HEX color, e.g. #0070F2');}
          }});
          const picker = new ColorPickerPopover({colorString:this._values[key],change:e=>{
            const value=e.getParameter('hex') || e.getParameter('colorString');
            if (typeof value === 'string') {const hex=value.startsWith('#')?value:'#'+value;if(valid(hex)){input.setValueState('None');this._emit(key,hex.toUpperCase());}}
          }});
          this._popovers.push(picker);
          input.attachValueHelpRequest(()=>{try{picker.setColorString(this._values[key]);picker.openBy(input);}catch(error){console.error('[Hero Banner] Color picker',error);}});
          return row(key,label,input);
        };
        color('backgroundColor','Background Color');
        const end=color('gradientEndColor','Gradient End Color');
        const angle=row('gradientAngle','Gradient Angle',new Slider({min:0,max:360,step:1,width:'100%',showAdvancedTooltip:true,change:e=>this._emit('gradientAngle',e.getParameter('value'))}));
        this._gradientRows=[end,angle];
        row('backgroundPattern','Background Pattern',new Select({width:'100%',items:[
          new Item({key:'none',text:'None'}),
          new Item({key:'auroraRibbons',text:'Aurora Ribbons'}),
          new Item({key:'orbitalPaths',text:'Orbital Paths'}),
          new Item({key:'constellation',text:'Constellation'}),
          new Item({key:'isometricCubes',text:'Isometric Cubes'}),
          new Item({key:'herringbone',text:'Herringbone'}),
          new Item({key:'leafVeins',text:'Leaf Veins'}),
          new Item({key:'digitalMosaic',text:'Digital Mosaic'}),
          new Item({key:'flowField',text:'Flow Field'}),
          new Item({key:'radarGrid',text:'Radar Grid'}),
          new Item({key:'mountainLayers',text:'Mountain Layers'})
        ],change:e=>this._emit('backgroundPattern',e.getSource().getSelectedKey())}));
        color('textColor','Text Color');
        row('borderRadius','Border Radius (px)',new Slider({min:0,max:32,step:1,width:'100%',showAdvancedTooltip:true,change:e=>this._emit('borderRadius',e.getParameter('value'))}));
        this._sync(); this._box.placeAt(this._mount);
      }).catch(error => { if (generation === this._generation) {console.error('[Hero Banner styling panel]', error); this._mount.textContent = error.message;} }).finally(() => {if (generation === this._generation) this._loading = false;});
    }
  }
  for (const key of Object.keys(defaults)) Object.defineProperty(Panel.prototype,key,{get(){return this._values[key];},set(value){this._values[key]=value;this._sync();}});
  customElements.define(tag,Panel);
})();
