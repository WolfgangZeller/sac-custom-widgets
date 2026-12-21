(() => {
  const defaults = {header:"Welcome",overline:"Overview"};
  const tag = 'wzeller-ui5-hero-banner-builder';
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
      this._box = null; this._fields = {};
    }
    _emit(key, value) {
      this._values[key] = value;
      this._sync();
      this.dispatchEvent(new CustomEvent('propertiesChanged', {detail:{properties:{[key]:value}}, bubbles:true, composed:true}));
    }
    _sync() {
      for (const [key, field] of Object.entries(this._fields)) {
        const value = this._values[key];
        if (field.isA('sap.m.Select')) field.setSelectedKey(value); else field.setValue(value);
      }
      if (this._gradientRows) this._gradientRows.forEach(row => row.setVisible(this._values.backgroundType === 'customGradient'));
    }
    _start() {
      if (!this.isConnected || this._box || this._loading) return;
      this._loading = true;
      const generation = this._generation = (this._generation || 0) + 1;
      Promise.resolve().then(async () => {
        if (!globalThis.sap?.ui?.require) throw new Error('SAPUI5 unavailable');
        
        const modules = await new Promise((resolve,reject) => sap.ui.require(["sap/m/VBox","sap/m/Label","sap/m/Input"], (...args) => resolve(args), reject));
        if (generation !== this._generation || !this.isConnected) return;
        this._mount.textContent = '';
        const [VBox, Label, Input] = modules;
        this._box = new VBox({width:'auto'}).addStyleClass('sapUiSmallMargin');
        for (const [key, label] of [['overline','Overline'],['header','Header']]) {
          const input = new Input({width:'100%', change:e=>this._emit(key,e.getParameter('value'))});
          this._fields[key]=input;
          this._box.addItem(new Label({text:label,labelFor:input}).addStyleClass('sapUiTinyMarginTop'));
          this._box.addItem(input);
        }
        this._sync(); this._box.placeAt(this._mount);
      }).catch(error => { if (generation === this._generation) {console.error('[Hero Banner builder panel]', error); this._mount.textContent = error.message;} }).finally(() => {if (generation === this._generation) this._loading = false;});
    }
  }
  for (const key of Object.keys(defaults)) Object.defineProperty(Panel.prototype,key,{get(){return this._values[key];},set(value){this._values[key]=value;this._sync();}});
  customElements.define(tag,Panel);
})();
