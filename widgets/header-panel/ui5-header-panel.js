(() => {
"use strict";
const TAG="wzeller-ui5-header-panel-0";
if(customElements.get(TAG))return;
const DEFAULTS={"title":"Header","subtitle":"","horizontalAlign":"Begin","verticalAlign":"Center","textGap":0,"subtitleAboveTitle":false,"titleSize":0,"subtitleSize":0,"useTextColor":false,"textColor":"#1D2D3E","backgroundType":"theme","useBackgroundColor":false,"backgroundColor":"#FFFFFF","useGradientEndColor":false,"gradientEndColor":"#003E85","gradientAngle":135,"backgroundPattern":"none","patternOpacity":100,"paddingLeft":8,"paddingTop":8,"paddingRight":8,"paddingBottom":8,"marginLeft":0,"marginTop":0,"marginRight":0,"marginBottom":0};
const DESCRIPTORS=[{"key":"horizontalAlign","type":"select","label":"Horizontale Ausrichtung","items":[["Begin","Links"],["Center","Mitte"],["End","Rechts"]]},{"key":"verticalAlign","type":"select","label":"Vertikale Ausrichtung","items":[["Start","Oben"],["Center","Mitte"],["End","Unten"]]},{"key":"textGap","type":"number","label":"Textabstand"},{"key":"titleSize","type":"number","label":"Titelgröße","max":100,"section":"text","themeFont":"title"},{"key":"subtitleSize","type":"number","label":"Untertitelgröße","max":100,"section":"text","themeFont":"subtitle"},{"key":"backgroundType","type":"select","label":"Hintergrundtyp","items":[["theme","Theme-Standard"],["solid","Einfarbig"],["gradient","Farbverlauf"]],"section":"background"},{"key":"gradientAngle","type":"number","label":"Verlaufswinkel","max":360,"unit":"°","section":"background","when":["backgroundType","gradient"]},{"key":"backgroundPattern","type":"select","label":"Hintergrundmuster","items":[["none","Kein Muster"],["auroraRibbons","Aurora Ribbons"],["orbitalPaths","Orbital Paths"],["constellation","Constellation"],["isometricCubes","Isometric Cubes"],["herringbone","Herringbone"],["leafVeins","Leaf Veins"],["digitalMosaic","Digital Mosaic"],["flowField","Flow Field"],["radarGrid","Radar Grid"],["mountainLayers","Mountain Layers"]],"section":"background"},{"key":"patternOpacity","type":"number","label":"Musterdeckkraft","max":100,"unit":"%","section":"background","unless":["backgroundPattern","none"]}];
function normalize(key,value){
  const fallback=DEFAULTS[key], d=DESCRIPTORS.find(x=>x.key===key);
  if(d?.type==="select")return d.items.some(([id])=>id===value)?value:fallback;
  if(typeof fallback==="boolean")return value===true||value==="true";
  if(typeof fallback==="number"){
    const n=Number(value);return Number.isInteger(n)&&n>=0&&n<=(d?.max??100)?n:fallback;
  }
  if(/Color$/.test(key))return /^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(String(value??"").trim())?String(value).trim().toUpperCase():fallback;
  return typeof value==="string"?value:fallback;
}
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
// Existing Hero Banner SVGs (without its separately bundled Web Components runtime).
const svgPatterns = Object.freeze({
    auroraRibbons: Object.freeze({
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="620" height="176" viewBox="0 0 620 176" preserveAspectRatio="xMidYMid meet">
<defs>
<linearGradient id="ribbon" x1="0" x2="1" y1="0" y2="1">
<stop stop-color="#fff" stop-opacity=".02"/>
<stop offset=".65" stop-color="#fff" stop-opacity=".21"/>
<stop offset="1" stop-color="#fff" stop-opacity=".03"/>
</linearGradient>
</defs>
<path d="M-100 176 C100 210 250 -48 620 15 L620 44 C272 -12 200 209 -100 204Z" fill="url(#ribbon)"/>
<path d="M-30 215 C200 150 310 24 650 94 L650 130 C340 48 244 207 -30 244Z" fill="url(#ribbon)"/>
<path d="M210 -40 C420 110 480 -8 660 20 L660 45 C468 24 422 150 184 -40Z" fill="url(#ribbon)"/>
<path d="M-100 176C100 210 250 -48 620 15 M-30 215C200 150 310 24 650 94" stroke="#fff" stroke-opacity="0.23" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`,
      repeat: "no-repeat",
      size: "contain"
    }),
    orbitalPaths: Object.freeze({
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="620" height="176" viewBox="0 0 620 176" preserveAspectRatio="xMidYMid meet">
<ellipse cx="474" cy="90" rx="211" ry="55" transform="rotate(-18 474 90)" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="1.3"/>
<ellipse cx="474" cy="90" rx="211" ry="55" transform="rotate(12 474 90)" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="1.3"/>
<ellipse cx="474" cy="90" rx="211" ry="55" transform="rotate(43 474 90)" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="1.3"/>
<ellipse cx="474" cy="90" rx="211" ry="55" transform="rotate(72 474 90)" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="1.3"/>
<ellipse cx="474" cy="90" rx="211" ry="55" transform="rotate(103 474 90)" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="1.3"/>
<circle cx="474" cy="90" r="4" fill="white" opacity="0.35"/>
<circle cx="326" cy="39" r="2.7" fill="white" opacity="0.35"/>
<circle cx="580" cy="132" r="3.8" fill="white" opacity="0.35"/>
<circle cx="538" cy="12" r="2.5" fill="white" opacity="0.35"/>
<circle cx="405" cy="160" r="2.3" fill="white" opacity="0.35"/>
<circle cx="594" cy="79" r="2.5" fill="white" opacity="0.35"/>
</svg>`,
      repeat: "no-repeat",
      size: "contain"
    }),
    constellation: Object.freeze({
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="620" height="176" viewBox="0 0 620 176" preserveAspectRatio="xMidYMid meet">
<path d="M230 -17L295 -5" stroke="#fff" stroke-opacity="0.08263157894736842" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M230 -17L239 24" stroke="#fff" stroke-opacity="0.08263157894736842" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M295 -5L239 24" stroke="#fff" stroke-opacity="0.09973684210526317" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M295 -5L314 42" stroke="#fff" stroke-opacity="0.09973684210526317" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M295 -5L320 76" stroke="#fff" stroke-opacity="0.09973684210526317" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M394 -19L377 40" stroke="#fff" stroke-opacity="0.12578947368421053" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M482 -21L551 4" stroke="#fff" stroke-opacity="0.14894736842105263" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M482 -21L481 46" stroke="#fff" stroke-opacity="0.14894736842105263" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M482 -21L537 45" stroke="#fff" stroke-opacity="0.14894736842105263" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M551 4L604 1" stroke="#fff" stroke-opacity="0.16710526315789476" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M551 4L481 46" stroke="#fff" stroke-opacity="0.16710526315789476" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M551 4L537 45" stroke="#fff" stroke-opacity="0.16710526315789476" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M551 4L585 41" stroke="#fff" stroke-opacity="0.16710526315789476" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M604 1L659 -17" stroke="#fff" stroke-opacity="0.18" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M604 1L537 45" stroke="#fff" stroke-opacity="0.18" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M604 1L585 41" stroke="#fff" stroke-opacity="0.18" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M604 1L655 41" stroke="#fff" stroke-opacity="0.18" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M604 1L618 71" stroke="#fff" stroke-opacity="0.18" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M659 -17L655 41" stroke="#fff" stroke-opacity="0.18" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M239 24L314 42" stroke="#fff" stroke-opacity="0.085" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M239 24L238 79" stroke="#fff" stroke-opacity="0.085" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M314 42L377 40" stroke="#fff" stroke-opacity="0.10473684210526316" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M314 42L238 79" stroke="#fff" stroke-opacity="0.10473684210526316" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M314 42L320 76" stroke="#fff" stroke-opacity="0.10473684210526316" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M314 42L377 97" stroke="#fff" stroke-opacity="0.10473684210526316" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M314 42L310 122" stroke="#fff" stroke-opacity="0.10473684210526316" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M377 40L320 76" stroke="#fff" stroke-opacity="0.12131578947368421" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M377 40L377 97" stroke="#fff" stroke-opacity="0.12131578947368421" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M377 40L445 88" stroke="#fff" stroke-opacity="0.12131578947368421" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M481 46L537 45" stroke="#fff" stroke-opacity="0.1486842105263158" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M481 46L445 88" stroke="#fff" stroke-opacity="0.1486842105263158" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M481 46L543 93" stroke="#fff" stroke-opacity="0.1486842105263158" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M537 45L585 41" stroke="#fff" stroke-opacity="0.16342105263157897" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M537 45L543 93" stroke="#fff" stroke-opacity="0.16342105263157897" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M537 45L618 71" stroke="#fff" stroke-opacity="0.16342105263157897" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M537 45L519 125" stroke="#fff" stroke-opacity="0.16342105263157897" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M585 41L655 41" stroke="#fff" stroke-opacity="0.17605263157894738" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M585 41L543 93" stroke="#fff" stroke-opacity="0.17605263157894738" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M585 41L618 71" stroke="#fff" stroke-opacity="0.17605263157894738" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M655 41L618 71" stroke="#fff" stroke-opacity="0.18" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M655 41L698 80" stroke="#fff" stroke-opacity="0.18" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M238 79L320 76" stroke="#fff" stroke-opacity="0.08473684210526317" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M238 79L261 127" stroke="#fff" stroke-opacity="0.08473684210526317" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M238 79L310 122" stroke="#fff" stroke-opacity="0.08473684210526317" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M320 76L377 97" stroke="#fff" stroke-opacity="0.10631578947368421" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M320 76L261 127" stroke="#fff" stroke-opacity="0.10631578947368421" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M320 76L310 122" stroke="#fff" stroke-opacity="0.10631578947368421" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M377 97L445 88" stroke="#fff" stroke-opacity="0.12131578947368421" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M377 97L310 122" stroke="#fff" stroke-opacity="0.12131578947368421" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M377 97L391 126" stroke="#fff" stroke-opacity="0.12131578947368421" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M377 97L368 177" stroke="#fff" stroke-opacity="0.12131578947368421" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M445 88L391 126" stroke="#fff" stroke-opacity="0.13921052631578948" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M445 88L479 133" stroke="#fff" stroke-opacity="0.13921052631578948" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M445 88L519 125" stroke="#fff" stroke-opacity="0.13921052631578948" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M543 93L618 71" stroke="#fff" stroke-opacity="0.165" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M543 93L479 133" stroke="#fff" stroke-opacity="0.165" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M543 93L519 125" stroke="#fff" stroke-opacity="0.165" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M543 93L599 138" stroke="#fff" stroke-opacity="0.165" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M618 71L698 80" stroke="#fff" stroke-opacity="0.18" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M618 71L599 138" stroke="#fff" stroke-opacity="0.18" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M698 80L698 122" stroke="#fff" stroke-opacity="0.18" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M261 127L310 122" stroke="#fff" stroke-opacity="0.09078947368421053" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M261 127L249 165" stroke="#fff" stroke-opacity="0.09078947368421053" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M261 127L315 181" stroke="#fff" stroke-opacity="0.09078947368421053" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M310 122L391 126" stroke="#fff" stroke-opacity="0.1036842105263158" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M310 122L249 165" stroke="#fff" stroke-opacity="0.1036842105263158" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M310 122L315 181" stroke="#fff" stroke-opacity="0.1036842105263158" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M310 122L368 177" stroke="#fff" stroke-opacity="0.1036842105263158" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M391 126L368 177" stroke="#fff" stroke-opacity="0.125" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M391 126L454 180" stroke="#fff" stroke-opacity="0.125" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M479 133L519 125" stroke="#fff" stroke-opacity="0.1481578947368421" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M479 133L454 180" stroke="#fff" stroke-opacity="0.1481578947368421" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M479 133L528 180" stroke="#fff" stroke-opacity="0.1481578947368421" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M519 125L599 138" stroke="#fff" stroke-opacity="0.15868421052631582" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M519 125L454 180" stroke="#fff" stroke-opacity="0.15868421052631582" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M519 125L528 180" stroke="#fff" stroke-opacity="0.15868421052631582" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M599 138L528 180" stroke="#fff" stroke-opacity="0.17973684210526317" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M599 138L608 176" stroke="#fff" stroke-opacity="0.17973684210526317" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M698 122L696 169" stroke="#fff" stroke-opacity="0.18" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M249 165L315 181" stroke="#fff" stroke-opacity="0.08763157894736842" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M315 181L368 177" stroke="#fff" stroke-opacity="0.10500000000000001" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M454 180L528 180" stroke="#fff" stroke-opacity="0.14157894736842105" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M528 180L608 176" stroke="#fff" stroke-opacity="0.1610526315789474" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<circle cx="230" cy="-17" r="1.8" fill="white" opacity="0.18394736842105264"/>
<circle cx="295" cy="-5" r="2.4" fill="white" opacity="0.20960526315789474"/>
<circle cx="394" cy="-19" r="1.8" fill="white" opacity="0.24868421052631579"/>
<circle cx="482" cy="-21" r="1.8" fill="white" opacity="0.28342105263157896"/>
<circle cx="551" cy="4" r="2.4" fill="white" opacity="0.31065789473684213"/>
<circle cx="604" cy="1" r="1.3" fill="white" opacity="0.32999999999999996"/>
<circle cx="659" cy="-17" r="1.8" fill="white" opacity="0.32999999999999996"/>
<circle cx="239" cy="24" r="2.4" fill="white" opacity="0.1875"/>
<circle cx="314" cy="42" r="2.4" fill="white" opacity="0.21710526315789472"/>
<circle cx="377" cy="40" r="2.4" fill="white" opacity="0.2419736842105263"/>
<circle cx="481" cy="46" r="2.4" fill="white" opacity="0.2830263157894737"/>
<circle cx="537" cy="45" r="2.4" fill="white" opacity="0.3051315789473684"/>
<circle cx="585" cy="41" r="1.8" fill="white" opacity="0.324078947368421"/>
<circle cx="655" cy="41" r="2.4" fill="white" opacity="0.32999999999999996"/>
<circle cx="238" cy="79" r="2.4" fill="white" opacity="0.18710526315789472"/>
<circle cx="320" cy="76" r="1.8" fill="white" opacity="0.21947368421052632"/>
<circle cx="377" cy="97" r="1.3" fill="white" opacity="0.2419736842105263"/>
<circle cx="445" cy="88" r="1.3" fill="white" opacity="0.2688157894736842"/>
<circle cx="543" cy="93" r="1.8" fill="white" opacity="0.3075"/>
<circle cx="618" cy="71" r="1.8" fill="white" opacity="0.32999999999999996"/>
<circle cx="698" cy="80" r="1.3" fill="white" opacity="0.32999999999999996"/>
<circle cx="261" cy="127" r="1.8" fill="white" opacity="0.1961842105263158"/>
<circle cx="310" cy="122" r="1.8" fill="white" opacity="0.21552631578947368"/>
<circle cx="391" cy="126" r="1.3" fill="white" opacity="0.2475"/>
<circle cx="479" cy="133" r="1.3" fill="white" opacity="0.2822368421052631"/>
<circle cx="519" cy="125" r="2.4" fill="white" opacity="0.2980263157894737"/>
<circle cx="599" cy="138" r="1.3" fill="white" opacity="0.32960526315789473"/>
<circle cx="698" cy="122" r="1.8" fill="white" opacity="0.32999999999999996"/>
<circle cx="249" cy="165" r="1.3" fill="white" opacity="0.19144736842105262"/>
<circle cx="315" cy="181" r="1.3" fill="white" opacity="0.2175"/>
<circle cx="368" cy="177" r="1.8" fill="white" opacity="0.23842105263157892"/>
<circle cx="454" cy="180" r="1.3" fill="white" opacity="0.2723684210526316"/>
<circle cx="528" cy="180" r="1.3" fill="white" opacity="0.30157894736842106"/>
<circle cx="608" cy="176" r="1.3" fill="white" opacity="0.32999999999999996"/>
<circle cx="696" cy="169" r="2.4" fill="white" opacity="0.32999999999999996"/>
</svg>`,
      repeat: "no-repeat",
      size: "contain"
    }),
    isometricCubes: Object.freeze({
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="56" height="56" viewBox="0 0 56 56">
<polygon points="28,0 56,14 28,28 0,14" fill="#fff" opacity="0.065"/>
<polygon points="0,14 28,28 28,56 0,42" fill="#fff" opacity="0.025"/>
<polygon points="28,28 56,14 56,42 28,56" fill="#fff" opacity="0.1"/>
<path d="M28 0L56 14V42L28 56L0 42V14ZM0 14L28 28 56 14M28 28V56" stroke="#fff" stroke-opacity="0.18" stroke-width="1" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`,
      repeat: "repeat",
      size: "56px 56px",
      fade: true
    }),
    herringbone: Object.freeze({
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="72" viewBox="0 0 48 72">
<path d="M0 0L24 12 48 0 M0 12L24 24 48 12 M0 24L24 36 48 24 M0 36L24 48 48 36 M0 48L24 60 48 48 M0 60L24 72 48 60" stroke="#fff" stroke-opacity="0.16" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M24 0V72 M0 0V72 M48 0V72" stroke="#fff" stroke-opacity="0.08" stroke-width="1" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`,
      repeat: "repeat",
      size: "48px 72px",
      fade: true
    }),
    leafVeins: Object.freeze({
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="620" height="176" viewBox="0 0 620 176" preserveAspectRatio="xMidYMid meet">
<path d="M520 205Q484.1 122.5 375.3 52.8" stroke="#fff" stroke-opacity="0.25" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M509.9 184.6Q480.7 201.4 463.5 198.3" stroke="#fff" stroke-opacity="0.19" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M497.5 164.5Q510.5 152.7 511.5 120.9" stroke="#fff" stroke-opacity="0.19" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M482.8 144.9Q455.7 159.8 440.6 154.7" stroke="#fff" stroke-opacity="0.19" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M465.9 125.7Q476.8 115.8 475.7 86.0" stroke="#fff" stroke-opacity="0.19" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M446.7 106.8Q421.6 119.8 408.6 112.7" stroke="#fff" stroke-opacity="0.19" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M425.2 88.4Q434.0 80.5 430.9 52.7" stroke="#fff" stroke-opacity="0.19" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M401.4 70.4Q378.4 81.3 367.5 72.3" stroke="#fff" stroke-opacity="0.19" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M520 205Q526.3 115.2 462.0 3.2" stroke="#fff" stroke-opacity="0.25" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M520.5 182.2Q490.7 187.6 472.9 173.0" stroke="#fff" stroke-opacity="0.19" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M518.7 158.7Q541.0 152.6 551.3 126.5" stroke="#fff" stroke-opacity="0.19" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M514.8 134.5Q487.8 139.1 472.8 123.7" stroke="#fff" stroke-opacity="0.19" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M508.6 109.7Q528.2 104.3 535.7 79.0" stroke="#fff" stroke-opacity="0.19" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M500.3 84.1Q476.0 87.9 463.8 71.7" stroke="#fff" stroke-opacity="0.19" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M489.7 57.8Q506.5 53.3 511.3 28.7" stroke="#fff" stroke-opacity="0.19" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M476.9 30.8Q455.5 33.8 446.0 16.8" stroke="#fff" stroke-opacity="0.19" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M520 205Q567.0 128.3 561.7 -0.8" stroke="#fff" stroke-opacity="0.25" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M530.9 185.0Q506.0 179.9 493.0 154.9" stroke="#fff" stroke-opacity="0.19" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M540.2 163.4Q568.2 166.6 584.1 149.8" stroke="#fff" stroke-opacity="0.19" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M547.9 140.1Q525.8 135.6 515.7 111.1" stroke="#fff" stroke-opacity="0.19" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M554.0 115.2Q579.0 117.8 592.1 100.5" stroke="#fff" stroke-opacity="0.19" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M558.3 88.6Q539.0 84.7 531.7 60.8" stroke="#fff" stroke-opacity="0.19" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M561.1 60.5Q583.4 62.5 593.7 44.6" stroke="#fff" stroke-opacity="0.19" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M562.2 30.6Q545.7 27.3 541.2 3.9" stroke="#fff" stroke-opacity="0.19" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M520 205Q595.2 155.6 645.4 36.6" stroke="#fff" stroke-opacity="0.25" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M538.4 191.6Q521.7 179.9 517.0 148.2" stroke="#fff" stroke-opacity="0.19" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M556.1 176.0Q584.8 189.1 601.5 182.3" stroke="#fff" stroke-opacity="0.19" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M572.9 158.2Q558.5 148.2 556.1 118.2" stroke="#fff" stroke-opacity="0.19" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M589.0 138.2Q615.4 149.7 629.8 141.2" stroke="#fff" stroke-opacity="0.19" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M604.3 116.1Q592.1 107.8 592.0 79.5" stroke="#fff" stroke-opacity="0.19" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M618.8 91.7Q642.9 101.5 655.0 91.3" stroke="#fff" stroke-opacity="0.19" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M632.5 65.2Q622.7 58.7 624.9 32.1" stroke="#fff" stroke-opacity="0.19" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`,
      repeat: "no-repeat",
      size: "contain"
    }),
    digitalMosaic: Object.freeze({
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="620" height="176" viewBox="0 0 620 176" preserveAspectRatio="xMidYMid meet">
<rect x="255.5" y="3.5" width="13" height="13" rx="1.5" fill="#fff" opacity="0.130"/>
<rect x="302.5" y="6.5" width="7" height="7" rx="1.5" fill="#fff" opacity="0.152"/>
<rect x="340.5" y="0.5" width="19" height="19" rx="1.5" fill="#fff" opacity="0.059"/>
<rect x="368.5" y="6.5" width="7" height="7" rx="1.5" fill="#fff" opacity="0.157"/>
<rect x="412.5" y="6.5" width="7" height="7" rx="1.5" fill="#fff" opacity="0.112"/>
<rect x="516.5" y="0.5" width="19" height="19" rx="1.5" fill="#fff" opacity="0.054"/>
<rect x="582.5" y="0.5" width="19" height="19" rx="1.5" fill="#fff" opacity="0.080"/>
<rect x="610.5" y="6.5" width="7" height="7" rx="1.5" fill="#fff" opacity="0.113"/>
<rect x="274.5" y="22.5" width="19" height="19" rx="1.5" fill="#fff" opacity="0.126"/>
<rect x="324.5" y="28.5" width="7" height="7" rx="1.5" fill="#fff" opacity="0.176"/>
<rect x="346.5" y="28.5" width="7" height="7" rx="1.5" fill="#fff" opacity="0.179"/>
<rect x="412.5" y="28.5" width="7" height="7" rx="1.5" fill="#fff" opacity="0.082"/>
<rect x="431.5" y="25.5" width="13" height="13" rx="1.5" fill="#fff" opacity="0.128"/>
<rect x="456.5" y="28.5" width="7" height="7" rx="1.5" fill="#fff" opacity="0.144"/>
<rect x="519.5" y="25.5" width="13" height="13" rx="1.5" fill="#fff" opacity="0.159"/>
<rect x="544.5" y="28.5" width="7" height="7" rx="1.5" fill="#fff" opacity="0.072"/>
<rect x="563.5" y="25.5" width="13" height="13" rx="1.5" fill="#fff" opacity="0.052"/>
<rect x="585.5" y="25.5" width="13" height="13" rx="1.5" fill="#fff" opacity="0.108"/>
<rect x="610.5" y="28.5" width="7" height="7" rx="1.5" fill="#fff" opacity="0.060"/>
<rect x="296.5" y="44.5" width="19" height="19" rx="1.5" fill="#fff" opacity="0.088"/>
<rect x="324.5" y="50.5" width="7" height="7" rx="1.5" fill="#fff" opacity="0.126"/>
<rect x="343.5" y="47.5" width="13" height="13" rx="1.5" fill="#fff" opacity="0.140"/>
<rect x="368.5" y="50.5" width="7" height="7" rx="1.5" fill="#fff" opacity="0.074"/>
<rect x="406.5" y="44.5" width="19" height="19" rx="1.5" fill="#fff" opacity="0.076"/>
<rect x="453.5" y="47.5" width="13" height="13" rx="1.5" fill="#fff" opacity="0.080"/>
<rect x="544.5" y="50.5" width="7" height="7" rx="1.5" fill="#fff" opacity="0.069"/>
<rect x="607.5" y="47.5" width="13" height="13" rx="1.5" fill="#fff" opacity="0.083"/>
<rect x="406.5" y="66.5" width="19" height="19" rx="1.5" fill="#fff" opacity="0.071"/>
<rect x="434.5" y="72.5" width="7" height="7" rx="1.5" fill="#fff" opacity="0.097"/>
<rect x="478.5" y="72.5" width="7" height="7" rx="1.5" fill="#fff" opacity="0.057"/>
<rect x="522.5" y="72.5" width="7" height="7" rx="1.5" fill="#fff" opacity="0.115"/>
<rect x="560.5" y="66.5" width="19" height="19" rx="1.5" fill="#fff" opacity="0.094"/>
<rect x="607.5" y="69.5" width="13" height="13" rx="1.5" fill="#fff" opacity="0.149"/>
<rect x="230.5" y="88.5" width="19" height="19" rx="1.5" fill="#fff" opacity="0.138"/>
<rect x="302.5" y="94.5" width="7" height="7" rx="1.5" fill="#fff" opacity="0.169"/>
<rect x="321.5" y="91.5" width="13" height="13" rx="1.5" fill="#fff" opacity="0.172"/>
<rect x="428.5" y="88.5" width="19" height="19" rx="1.5" fill="#fff" opacity="0.172"/>
<rect x="519.5" y="91.5" width="13" height="13" rx="1.5" fill="#fff" opacity="0.137"/>
<rect x="544.5" y="94.5" width="7" height="7" rx="1.5" fill="#fff" opacity="0.053"/>
<rect x="588.5" y="94.5" width="7" height="7" rx="1.5" fill="#fff" opacity="0.171"/>
<rect x="607.5" y="91.5" width="13" height="13" rx="1.5" fill="#fff" opacity="0.156"/>
<rect x="255.5" y="113.5" width="13" height="13" rx="1.5" fill="#fff" opacity="0.101"/>
<rect x="318.5" y="110.5" width="19" height="19" rx="1.5" fill="#fff" opacity="0.076"/>
<rect x="409.5" y="113.5" width="13" height="13" rx="1.5" fill="#fff" opacity="0.114"/>
<rect x="434.5" y="116.5" width="7" height="7" rx="1.5" fill="#fff" opacity="0.156"/>
<rect x="475.5" y="113.5" width="13" height="13" rx="1.5" fill="#fff" opacity="0.052"/>
<rect x="541.5" y="113.5" width="13" height="13" rx="1.5" fill="#fff" opacity="0.089"/>
<rect x="563.5" y="113.5" width="13" height="13" rx="1.5" fill="#fff" opacity="0.054"/>
<rect x="585.5" y="113.5" width="13" height="13" rx="1.5" fill="#fff" opacity="0.063"/>
<rect x="607.5" y="113.5" width="13" height="13" rx="1.5" fill="#fff" opacity="0.104"/>
<rect x="340.5" y="132.5" width="19" height="19" rx="1.5" fill="#fff" opacity="0.046"/>
<rect x="368.5" y="138.5" width="7" height="7" rx="1.5" fill="#fff" opacity="0.159"/>
<rect x="406.5" y="132.5" width="19" height="19" rx="1.5" fill="#fff" opacity="0.109"/>
<rect x="478.5" y="138.5" width="7" height="7" rx="1.5" fill="#fff" opacity="0.124"/>
<rect x="500.5" y="138.5" width="7" height="7" rx="1.5" fill="#fff" opacity="0.124"/>
<rect x="519.5" y="135.5" width="13" height="13" rx="1.5" fill="#fff" opacity="0.145"/>
<rect x="538.5" y="132.5" width="19" height="19" rx="1.5" fill="#fff" opacity="0.069"/>
<rect x="563.5" y="135.5" width="13" height="13" rx="1.5" fill="#fff" opacity="0.120"/>
<rect x="610.5" y="138.5" width="7" height="7" rx="1.5" fill="#fff" opacity="0.151"/>
<rect x="340.5" y="154.5" width="19" height="19" rx="1.5" fill="#fff" opacity="0.078"/>
<rect x="428.5" y="154.5" width="19" height="19" rx="1.5" fill="#fff" opacity="0.076"/>
<rect x="456.5" y="160.5" width="7" height="7" rx="1.5" fill="#fff" opacity="0.175"/>
<rect x="472.5" y="154.5" width="19" height="19" rx="1.5" fill="#fff" opacity="0.127"/>
<rect x="500.5" y="160.5" width="7" height="7" rx="1.5" fill="#fff" opacity="0.062"/>
<rect x="566.5" y="160.5" width="7" height="7" rx="1.5" fill="#fff" opacity="0.059"/>
<rect x="582.5" y="154.5" width="19" height="19" rx="1.5" fill="#fff" opacity="0.080"/>
<rect x="607.5" y="157.5" width="13" height="13" rx="1.5" fill="#fff" opacity="0.179"/>
</svg>`,
      repeat: "no-repeat",
      size: "contain"
    }),
    flowField: Object.freeze({
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="620" height="176" viewBox="0 0 620 176" preserveAspectRatio="xMidYMid meet">
<defs>
<linearGradient id="flow-field-fade" gradientUnits="userSpaceOnUse" x1="0" x2="620" y1="0" y2="0">
<stop offset="0" stop-color="white" stop-opacity="0"/>
<stop offset=".43" stop-color="white" stop-opacity="0"/>
<stop offset=".62" stop-color="white" stop-opacity=".8"/>
<stop offset=".81" stop-color="white" stop-opacity="1"/>
<stop offset="1" stop-color="white" stop-opacity="1"/>
</linearGradient>
<mask id="flow-field-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="620" height="176">
<rect width="620" height="176" fill="url(#flow-field-fade)"/>
</mask>
</defs>
<g mask="url(#flow-field-mask)">
<path d="M2.2 -13.9L13.8 -6.1" stroke="#fff" stroke-opacity="0.11075" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M22.7 -14.5L33.3 -5.5" stroke="#fff" stroke-opacity="0.112625" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M43.2 -15.1L52.8 -4.9" stroke="#fff" stroke-opacity="0.1145" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M63.6 -15.5L72.4 -4.5" stroke="#fff" stroke-opacity="0.116375" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M84.0 -15.7L92.0 -4.3" stroke="#fff" stroke-opacity="0.11825" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M104.1 -15.8L111.9 -4.2" stroke="#fff" stroke-opacity="0.120125" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M124.1 -15.8L131.9 -4.2" stroke="#fff" stroke-opacity="0.122" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M143.9 -15.6L152.1 -4.4" stroke="#fff" stroke-opacity="0.123875" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M163.4 -15.3L172.6 -4.7" stroke="#fff" stroke-opacity="0.12575" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M182.9 -14.8L193.1 -5.2" stroke="#fff" stroke-opacity="0.127625" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M202.3 -14.0L213.7 -6.0" stroke="#fff" stroke-opacity="0.1295" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M221.7 -13.0L234.3 -7.0" stroke="#fff" stroke-opacity="0.131375" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M241.2 -11.8L254.8 -8.2" stroke="#fff" stroke-opacity="0.13325" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M261.0 -10.3L275.0 -9.7" stroke="#fff" stroke-opacity="0.135125" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M281.1 -8.8L294.9 -11.2" stroke="#fff" stroke-opacity="0.137" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M301.5 -7.4L314.5 -12.6" stroke="#fff" stroke-opacity="0.138875" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M322.2 -6.1L333.8 -13.9" stroke="#fff" stroke-opacity="0.14075" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M343.1 -5.0L352.9 -15.0" stroke="#fff" stroke-opacity="0.142625" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M364.0 -4.2L372.0 -15.8" stroke="#fff" stroke-opacity="0.1445" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M384.9 -3.7L391.1 -16.3" stroke="#fff" stroke-opacity="0.146375" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M405.7 -3.4L410.3 -16.6" stroke="#fff" stroke-opacity="0.14825" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M426.2 -3.2L429.8 -16.8" stroke="#fff" stroke-opacity="0.150125" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M446.4 -3.2L449.6 -16.8" stroke="#fff" stroke-opacity="0.152" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M466.3 -3.2L469.7 -16.8" stroke="#fff" stroke-opacity="0.15387499999999998" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M486.0 -3.3L490.0 -16.7" stroke="#fff" stroke-opacity="0.15575" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M505.4 -3.5L510.6 -16.5" stroke="#fff" stroke-opacity="0.157625" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M524.5 -3.9L531.5 -16.1" stroke="#fff" stroke-opacity="0.1595" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M543.6 -4.6L552.4 -15.4" stroke="#fff" stroke-opacity="0.161375" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M562.6 -5.5L573.4 -14.5" stroke="#fff" stroke-opacity="0.16325" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M581.8 -6.7L594.2 -13.3" stroke="#fff" stroke-opacity="0.165125" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M601.2 -8.2L614.8 -11.8" stroke="#fff" stroke-opacity="0.16699999999999998" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M621.0 -9.8L635.0 -10.2" stroke="#fff" stroke-opacity="0.168875" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M3.2 4.9L12.8 15.1" stroke="#fff" stroke-opacity="0.11075" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M24.0 4.3L32.0 15.7" stroke="#fff" stroke-opacity="0.112625" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M44.6 3.9L51.4 16.1" stroke="#fff" stroke-opacity="0.1145" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M65.2 3.6L70.8 16.4" stroke="#fff" stroke-opacity="0.116375" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M85.5 3.5L90.5 16.5" stroke="#fff" stroke-opacity="0.11825" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M105.6 3.4L110.4 16.6" stroke="#fff" stroke-opacity="0.120125" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M125.4 3.5L130.6 16.5" stroke="#fff" stroke-opacity="0.122" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M144.9 3.7L151.1 16.3" stroke="#fff" stroke-opacity="0.123875" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M164.3 4.1L171.7 15.9" stroke="#fff" stroke-opacity="0.12575" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M183.5 4.7L192.5 15.3" stroke="#fff" stroke-opacity="0.127625" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M202.6 5.5L213.4 14.5" stroke="#fff" stroke-opacity="0.1295" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M221.8 6.7L234.2 13.3" stroke="#fff" stroke-opacity="0.131375" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M241.3 8.1L254.7 11.9" stroke="#fff" stroke-opacity="0.13325" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M261.0 9.7L275.0 10.3" stroke="#fff" stroke-opacity="0.135125" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M281.1 11.4L294.9 8.6" stroke="#fff" stroke-opacity="0.137" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M301.6 12.9L314.4 7.1" stroke="#fff" stroke-opacity="0.138875" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M322.4 14.2L333.6 5.8" stroke="#fff" stroke-opacity="0.14075" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M343.3 15.2L352.7 4.8" stroke="#fff" stroke-opacity="0.142625" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M364.3 15.9L371.7 4.1" stroke="#fff" stroke-opacity="0.1445" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M385.1 16.4L390.9 3.6" stroke="#fff" stroke-opacity="0.146375" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M405.8 16.6L410.2 3.4" stroke="#fff" stroke-opacity="0.14825" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M426.2 16.8L429.8 3.2" stroke="#fff" stroke-opacity="0.150125" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M446.3 16.8L449.7 3.2" stroke="#fff" stroke-opacity="0.152" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M466.1 16.7L469.9 3.3" stroke="#fff" stroke-opacity="0.15387499999999998" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M485.7 16.6L490.3 3.4" stroke="#fff" stroke-opacity="0.15575" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M505.0 16.3L511.0 3.7" stroke="#fff" stroke-opacity="0.157625" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M524.2 15.9L531.8 4.1" stroke="#fff" stroke-opacity="0.1595" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M543.2 15.1L552.8 4.9" stroke="#fff" stroke-opacity="0.161375" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M562.4 14.1L573.6 5.9" stroke="#fff" stroke-opacity="0.16325" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M581.6 12.9L594.4 7.1" stroke="#fff" stroke-opacity="0.165125" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M601.2 11.5L614.8 8.5" stroke="#fff" stroke-opacity="0.16699999999999998" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M621.0 10.1L635.0 9.9" stroke="#fff" stroke-opacity="0.168875" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M4.0 24.3L12.0 35.7" stroke="#fff" stroke-opacity="0.11075" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M24.9 23.7L31.1 36.3" stroke="#fff" stroke-opacity="0.112625" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M45.6 23.4L50.4 36.6" stroke="#fff" stroke-opacity="0.1145" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M66.1 23.3L69.9 36.7" stroke="#fff" stroke-opacity="0.116375" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M86.4 23.2L89.6 36.8" stroke="#fff" stroke-opacity="0.11825" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M106.3 23.2L109.7 36.8" stroke="#fff" stroke-opacity="0.120125" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M126.0 23.3L130.0 36.7" stroke="#fff" stroke-opacity="0.122" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M145.4 23.5L150.6 36.5" stroke="#fff" stroke-opacity="0.123875" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M164.5 23.9L171.5 36.1" stroke="#fff" stroke-opacity="0.12575" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M183.6 24.6L192.4 35.4" stroke="#fff" stroke-opacity="0.127625" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M202.6 25.5L213.4 34.5" stroke="#fff" stroke-opacity="0.1295" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M221.8 26.7L234.2 33.3" stroke="#fff" stroke-opacity="0.131375" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M241.2 28.2L254.8 31.8" stroke="#fff" stroke-opacity="0.13325" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M261.0 29.8L275.0 30.2" stroke="#fff" stroke-opacity="0.135125" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M281.1 31.4L294.9 28.6" stroke="#fff" stroke-opacity="0.137" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M301.6 32.9L314.4 27.1" stroke="#fff" stroke-opacity="0.138875" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M322.3 34.1L333.7 25.9" stroke="#fff" stroke-opacity="0.14075" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M343.2 35.1L352.8 24.9" stroke="#fff" stroke-opacity="0.142625" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M364.0 35.7L372.0 24.3" stroke="#fff" stroke-opacity="0.1445" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M384.7 36.2L391.3 23.8" stroke="#fff" stroke-opacity="0.146375" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M405.1 36.4L410.9 23.6" stroke="#fff" stroke-opacity="0.14825" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M425.4 36.5L430.6 23.5" stroke="#fff" stroke-opacity="0.150125" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M445.4 36.5L450.6 23.5" stroke="#fff" stroke-opacity="0.152" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M465.1 36.4L470.9 23.6" stroke="#fff" stroke-opacity="0.15387499999999998" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M484.6 36.1L491.4 23.9" stroke="#fff" stroke-opacity="0.15575" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M504.0 35.7L512.0 24.3" stroke="#fff" stroke-opacity="0.157625" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M523.3 35.2L532.7 24.8" stroke="#fff" stroke-opacity="0.1595" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M542.5 34.4L553.5 25.6" stroke="#fff" stroke-opacity="0.161375" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M561.9 33.4L574.1 26.6" stroke="#fff" stroke-opacity="0.16325" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M581.4 32.3L594.6 27.7" stroke="#fff" stroke-opacity="0.165125" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M601.1 31.1L614.9 28.9" stroke="#fff" stroke-opacity="0.16699999999999998" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M621.0 29.9L635.0 30.1" stroke="#fff" stroke-opacity="0.168875" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M4.3 44.1L11.7 55.9" stroke="#fff" stroke-opacity="0.11075" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M25.2 43.6L30.8 56.4" stroke="#fff" stroke-opacity="0.112625" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M45.8 43.3L50.2 56.7" stroke="#fff" stroke-opacity="0.1145" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M66.2 43.2L69.8 56.8" stroke="#fff" stroke-opacity="0.116375" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M86.3 43.2L89.7 56.8" stroke="#fff" stroke-opacity="0.11825" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M106.2 43.2L109.8 56.8" stroke="#fff" stroke-opacity="0.120125" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M125.7 43.4L130.3 56.6" stroke="#fff" stroke-opacity="0.122" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M145.1 43.6L150.9 56.4" stroke="#fff" stroke-opacity="0.123875" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M164.2 44.1L171.8 55.9" stroke="#fff" stroke-opacity="0.12575" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M183.3 44.8L192.7 55.2" stroke="#fff" stroke-opacity="0.127625" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M202.4 45.8L213.6 54.2" stroke="#fff" stroke-opacity="0.1295" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M221.7 47.1L234.3 52.9" stroke="#fff" stroke-opacity="0.131375" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M241.2 48.5L254.8 51.5" stroke="#fff" stroke-opacity="0.13325" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M261.0 49.9L275.0 50.1" stroke="#fff" stroke-opacity="0.135125" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M281.1 51.4L294.9 48.6" stroke="#fff" stroke-opacity="0.137" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M301.5 52.6L314.5 47.4" stroke="#fff" stroke-opacity="0.138875" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M322.1 53.7L333.9 46.3" stroke="#fff" stroke-opacity="0.14075" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M342.6 54.5L353.4 45.5" stroke="#fff" stroke-opacity="0.142625" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M363.2 55.1L372.8 44.9" stroke="#fff" stroke-opacity="0.1445" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M383.6 55.4L392.4 44.6" stroke="#fff" stroke-opacity="0.146375" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M403.9 55.6L412.1 44.4" stroke="#fff" stroke-opacity="0.14825" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M423.9 55.7L432.1 44.3" stroke="#fff" stroke-opacity="0.150125" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M443.8 55.6L452.2 44.4" stroke="#fff" stroke-opacity="0.152" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M463.5 55.4L472.5 44.6" stroke="#fff" stroke-opacity="0.15387499999999998" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M483.1 55.0L492.9 45.0" stroke="#fff" stroke-opacity="0.15575" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M502.6 54.5L513.4 45.5" stroke="#fff" stroke-opacity="0.157625" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M522.2 53.9L533.8 46.1" stroke="#fff" stroke-opacity="0.1595" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M541.7 53.1L554.3 46.9" stroke="#fff" stroke-opacity="0.161375" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M561.4 52.3L574.6 47.7" stroke="#fff" stroke-opacity="0.16325" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M581.1 51.4L594.9 48.6" stroke="#fff" stroke-opacity="0.165125" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M601.0 50.6L615.0 49.4" stroke="#fff" stroke-opacity="0.16699999999999998" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M621.0 49.8L635.0 50.2" stroke="#fff" stroke-opacity="0.168875" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M4.0 64.2L12.0 75.8" stroke="#fff" stroke-opacity="0.11075" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M24.7 63.8L31.3 76.2" stroke="#fff" stroke-opacity="0.112625" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M45.2 63.6L50.8 76.4" stroke="#fff" stroke-opacity="0.1145" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M65.5 63.5L70.5 76.5" stroke="#fff" stroke-opacity="0.116375" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M85.5 63.5L90.5 76.5" stroke="#fff" stroke-opacity="0.11825" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M105.2 63.6L110.8 76.4" stroke="#fff" stroke-opacity="0.120125" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M124.7 63.8L131.3 76.2" stroke="#fff" stroke-opacity="0.122" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M144.1 64.2L151.9 75.8" stroke="#fff" stroke-opacity="0.123875" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M163.3 64.8L172.7 75.2" stroke="#fff" stroke-opacity="0.12575" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M182.6 65.6L193.4 74.4" stroke="#fff" stroke-opacity="0.127625" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M201.9 66.5L214.1 73.5" stroke="#fff" stroke-opacity="0.1295" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M221.4 67.7L234.6 72.3" stroke="#fff" stroke-opacity="0.131375" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M241.1 68.9L254.9 71.1" stroke="#fff" stroke-opacity="0.13325" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M261.0 70.1L275.0 69.9" stroke="#fff" stroke-opacity="0.135125" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M281.1 71.2L294.9 68.8" stroke="#fff" stroke-opacity="0.137" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M301.3 72.1L314.7 67.9" stroke="#fff" stroke-opacity="0.138875" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M321.6 72.9L334.4 67.1" stroke="#fff" stroke-opacity="0.14075" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M341.9 73.5L354.1 66.5" stroke="#fff" stroke-opacity="0.142625" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M362.2 73.9L373.8 66.1" stroke="#fff" stroke-opacity="0.1445" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M382.3 74.1L393.7 65.9" stroke="#fff" stroke-opacity="0.146375" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M402.3 74.1L413.7 65.9" stroke="#fff" stroke-opacity="0.14825" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M422.3 74.0L433.7 66.0" stroke="#fff" stroke-opacity="0.150125" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M442.1 73.8L453.9 66.2" stroke="#fff" stroke-opacity="0.152" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M461.9 73.5L474.1 66.5" stroke="#fff" stroke-opacity="0.15387499999999998" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M481.7 73.0L494.3 67.0" stroke="#fff" stroke-opacity="0.15575" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M501.5 72.5L514.5 67.5" stroke="#fff" stroke-opacity="0.157625" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M521.3 71.9L534.7 68.1" stroke="#fff" stroke-opacity="0.1595" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M541.1 71.4L554.9 68.6" stroke="#fff" stroke-opacity="0.161375" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M561.0 70.8L575.0 69.2" stroke="#fff" stroke-opacity="0.16325" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M581.0 70.3L595.0 69.7" stroke="#fff" stroke-opacity="0.165125" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M601.0 70.0L615.0 70.0" stroke="#fff" stroke-opacity="0.16699999999999998" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M621.0 69.7L635.0 70.3" stroke="#fff" stroke-opacity="0.168875" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M3.3 84.9L12.7 95.1" stroke="#fff" stroke-opacity="0.11075" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M23.7 84.5L32.3 95.5" stroke="#fff" stroke-opacity="0.112625" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M44.0 84.3L52.0 95.7" stroke="#fff" stroke-opacity="0.1145" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M64.0 84.2L72.0 95.8" stroke="#fff" stroke-opacity="0.116375" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M83.9 84.3L92.1 95.7" stroke="#fff" stroke-opacity="0.11825" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M103.6 84.5L112.4 95.5" stroke="#fff" stroke-opacity="0.120125" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M123.2 84.9L132.8 95.1" stroke="#fff" stroke-opacity="0.122" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M142.7 85.4L153.3 94.6" stroke="#fff" stroke-opacity="0.123875" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M162.2 86.0L173.8 94.0" stroke="#fff" stroke-opacity="0.12575" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M181.8 86.8L194.2 93.2" stroke="#fff" stroke-opacity="0.127625" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M201.4 87.6L214.6 92.4" stroke="#fff" stroke-opacity="0.1295" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M221.2 88.5L234.8 91.5" stroke="#fff" stroke-opacity="0.131375" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M241.0 89.4L255.0 90.6" stroke="#fff" stroke-opacity="0.13325" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M261.0 90.2L275.0 89.8" stroke="#fff" stroke-opacity="0.135125" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M281.1 90.9L294.9 89.1" stroke="#fff" stroke-opacity="0.137" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M301.1 91.4L314.9 88.6" stroke="#fff" stroke-opacity="0.138875" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M321.2 91.8L334.8 88.2" stroke="#fff" stroke-opacity="0.14075" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M341.3 92.0L354.7 88.0" stroke="#fff" stroke-opacity="0.142625" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M361.3 92.1L374.7 87.9" stroke="#fff" stroke-opacity="0.1445" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M381.3 92.0L394.7 88.0" stroke="#fff" stroke-opacity="0.146375" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M401.2 91.8L414.8 88.2" stroke="#fff" stroke-opacity="0.14825" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M421.2 91.5L434.8 88.5" stroke="#fff" stroke-opacity="0.150125" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M441.1 91.2L454.9 88.8" stroke="#fff" stroke-opacity="0.152" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M461.0 90.8L475.0 89.2" stroke="#fff" stroke-opacity="0.15387499999999998" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M481.0 90.4L495.0 89.6" stroke="#fff" stroke-opacity="0.15575" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M501.0 90.0L515.0 90.0" stroke="#fff" stroke-opacity="0.157625" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M521.0 89.6L535.0 90.4" stroke="#fff" stroke-opacity="0.1595" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M541.0 89.4L555.0 90.6" stroke="#fff" stroke-opacity="0.161375" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M561.0 89.2L575.0 90.8" stroke="#fff" stroke-opacity="0.16325" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M581.0 89.2L595.0 90.8" stroke="#fff" stroke-opacity="0.165125" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M601.0 89.3L615.0 90.7" stroke="#fff" stroke-opacity="0.16699999999999998" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M621.0 89.6L635.0 90.4" stroke="#fff" stroke-opacity="0.168875" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M2.2 106.0L13.8 114.0" stroke="#fff" stroke-opacity="0.11075" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M22.4 105.8L33.6 114.2" stroke="#fff" stroke-opacity="0.112625" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M42.5 105.7L53.5 114.3" stroke="#fff" stroke-opacity="0.1145" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M62.4 105.8L73.6 114.2" stroke="#fff" stroke-opacity="0.116375" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M82.2 106.0L93.8 114.0" stroke="#fff" stroke-opacity="0.11825" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M102.0 106.4L114.0 113.6" stroke="#fff" stroke-opacity="0.120125" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M121.8 106.8L134.2 113.2" stroke="#fff" stroke-opacity="0.122" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M141.5 107.3L154.5 112.7" stroke="#fff" stroke-opacity="0.123875" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M161.3 107.9L174.7 112.1" stroke="#fff" stroke-opacity="0.12575" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M181.2 108.5L194.8 111.5" stroke="#fff" stroke-opacity="0.127625" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M201.1 109.1L214.9 110.9" stroke="#fff" stroke-opacity="0.1295" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M221.0 109.6L235.0 110.4" stroke="#fff" stroke-opacity="0.131375" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M241.0 110.0L255.0 110.0" stroke="#fff" stroke-opacity="0.13325" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M261.0 110.3L275.0 109.7" stroke="#fff" stroke-opacity="0.135125" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M281.0 110.5L295.0 109.5" stroke="#fff" stroke-opacity="0.137" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M301.0 110.5L315.0 109.5" stroke="#fff" stroke-opacity="0.138875" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M321.0 110.4L335.0 109.6" stroke="#fff" stroke-opacity="0.14075" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M341.0 110.2L355.0 109.8" stroke="#fff" stroke-opacity="0.142625" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M361.0 109.9L375.0 110.1" stroke="#fff" stroke-opacity="0.1445" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M381.0 109.5L395.0 110.5" stroke="#fff" stroke-opacity="0.146375" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M401.1 109.1L414.9 110.9" stroke="#fff" stroke-opacity="0.14825" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M421.1 108.7L434.9 111.3" stroke="#fff" stroke-opacity="0.150125" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M441.2 108.3L454.8 111.7" stroke="#fff" stroke-opacity="0.152" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M461.3 107.9L474.7 112.1" stroke="#fff" stroke-opacity="0.15387499999999998" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M481.4 107.6L494.6 112.4" stroke="#fff" stroke-opacity="0.15575" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M501.5 107.4L514.5 112.6" stroke="#fff" stroke-opacity="0.157625" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M521.5 107.4L534.5 112.6" stroke="#fff" stroke-opacity="0.1595" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M541.5 107.5L554.5 112.5" stroke="#fff" stroke-opacity="0.161375" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M561.4 107.8L574.6 112.2" stroke="#fff" stroke-opacity="0.16325" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M581.2 108.2L594.8 111.8" stroke="#fff" stroke-opacity="0.165125" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M601.1 108.8L614.9 111.2" stroke="#fff" stroke-opacity="0.16699999999999998" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M621.0 109.5L635.0 110.5" stroke="#fff" stroke-opacity="0.168875" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M1.4 127.8L14.6 132.2" stroke="#fff" stroke-opacity="0.11075" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M21.4 127.8L34.6 132.2" stroke="#fff" stroke-opacity="0.112625" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M41.3 128.0L54.7 132.0" stroke="#fff" stroke-opacity="0.1145" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M61.2 128.2L74.8 131.8" stroke="#fff" stroke-opacity="0.116375" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M81.1 128.6L94.9 131.4" stroke="#fff" stroke-opacity="0.11825" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M101.1 129.0L114.9 131.0" stroke="#fff" stroke-opacity="0.120125" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M121.0 129.4L135.0 130.6" stroke="#fff" stroke-opacity="0.122" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M141.0 129.8L155.0 130.2" stroke="#fff" stroke-opacity="0.123875" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M161.0 130.2L175.0 129.8" stroke="#fff" stroke-opacity="0.12575" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M181.0 130.5L195.0 129.5" stroke="#fff" stroke-opacity="0.127625" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M201.0 130.6L215.0 129.4" stroke="#fff" stroke-opacity="0.1295" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M221.0 130.7L235.0 129.3" stroke="#fff" stroke-opacity="0.131375" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M241.0 130.6L255.0 129.4" stroke="#fff" stroke-opacity="0.13325" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M261.0 130.4L275.0 129.6" stroke="#fff" stroke-opacity="0.135125" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M281.0 130.1L295.0 129.9" stroke="#fff" stroke-opacity="0.137" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M301.0 129.6L315.0 130.4" stroke="#fff" stroke-opacity="0.138875" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M321.1 129.1L334.9 130.9" stroke="#fff" stroke-opacity="0.14075" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M341.2 128.4L354.8 131.6" stroke="#fff" stroke-opacity="0.142625" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M361.4 127.8L374.6 132.2" stroke="#fff" stroke-opacity="0.1445" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M381.6 127.2L394.4 132.8" stroke="#fff" stroke-opacity="0.146375" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M401.9 126.6L414.1 133.4" stroke="#fff" stroke-opacity="0.14825" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M422.2 126.1L433.8 133.9" stroke="#fff" stroke-opacity="0.150125" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M442.4 125.8L453.6 134.2" stroke="#fff" stroke-opacity="0.152" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M462.6 125.5L473.4 134.5" stroke="#fff" stroke-opacity="0.15387499999999998" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M482.7 125.4L493.3 134.6" stroke="#fff" stroke-opacity="0.15575" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M502.7 125.5L513.3 134.5" stroke="#fff" stroke-opacity="0.157625" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M522.5 125.6L533.5 134.4" stroke="#fff" stroke-opacity="0.1595" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M542.2 126.0L553.8 134.0" stroke="#fff" stroke-opacity="0.161375" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M561.9 126.6L574.1 133.4" stroke="#fff" stroke-opacity="0.16325" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M581.5 127.4L594.5 132.6" stroke="#fff" stroke-opacity="0.165125" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M601.2 128.3L614.8 131.7" stroke="#fff" stroke-opacity="0.16699999999999998" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M621.0 129.5L635.0 130.5" stroke="#fff" stroke-opacity="0.168875" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M1.0 149.9L15.0 150.1" stroke="#fff" stroke-opacity="0.11075" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M21.0 150.3L35.0 149.7" stroke="#fff" stroke-opacity="0.112625" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M41.0 150.7L55.0 149.3" stroke="#fff" stroke-opacity="0.1145" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M61.1 151.1L74.9 148.9" stroke="#fff" stroke-opacity="0.116375" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M81.2 151.5L94.8 148.5" stroke="#fff" stroke-opacity="0.11825" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M101.3 151.9L114.7 148.1" stroke="#fff" stroke-opacity="0.120125" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M121.4 152.2L134.6 147.8" stroke="#fff" stroke-opacity="0.122" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M141.4 152.4L154.6 147.6" stroke="#fff" stroke-opacity="0.123875" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M161.4 152.4L174.6 147.6" stroke="#fff" stroke-opacity="0.12575" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M181.4 152.4L194.6 147.6" stroke="#fff" stroke-opacity="0.127625" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M201.3 152.1L214.7 147.9" stroke="#fff" stroke-opacity="0.1295" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M221.2 151.7L234.8 148.3" stroke="#fff" stroke-opacity="0.131375" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M241.1 151.2L254.9 148.8" stroke="#fff" stroke-opacity="0.13325" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M261.0 150.5L275.0 149.5" stroke="#fff" stroke-opacity="0.135125" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M281.0 149.7L295.0 150.3" stroke="#fff" stroke-opacity="0.137" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M301.1 148.8L314.9 151.2" stroke="#fff" stroke-opacity="0.138875" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M321.4 147.8L334.6 152.2" stroke="#fff" stroke-opacity="0.14075" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M341.7 146.9L354.3 153.1" stroke="#fff" stroke-opacity="0.142625" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M362.2 146.1L373.8 153.9" stroke="#fff" stroke-opacity="0.1445" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M382.8 145.4L393.2 154.6" stroke="#fff" stroke-opacity="0.146375" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M403.3 144.8L412.7 155.2" stroke="#fff" stroke-opacity="0.14825" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M423.8 144.4L432.2 155.6" stroke="#fff" stroke-opacity="0.150125" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M444.1 144.2L451.9 155.8" stroke="#fff" stroke-opacity="0.152" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M464.3 144.1L471.7 155.9" stroke="#fff" stroke-opacity="0.15387499999999998" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M484.3 144.1L491.7 155.9" stroke="#fff" stroke-opacity="0.15575" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M504.1 144.2L511.9 155.8" stroke="#fff" stroke-opacity="0.157625" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M523.6 144.5L532.4 155.5" stroke="#fff" stroke-opacity="0.1595" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M543.1 145.0L552.9 155.0" stroke="#fff" stroke-opacity="0.161375" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M562.4 145.8L573.6 154.2" stroke="#fff" stroke-opacity="0.16325" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M581.8 146.8L594.2 153.2" stroke="#fff" stroke-opacity="0.165125" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M601.3 148.0L614.7 152.0" stroke="#fff" stroke-opacity="0.16699999999999998" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M621.0 149.5L635.0 150.5" stroke="#fff" stroke-opacity="0.168875" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M1.3 172.1L14.7 167.9" stroke="#fff" stroke-opacity="0.11075" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M21.5 172.7L34.5 167.3" stroke="#fff" stroke-opacity="0.112625" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M41.8 173.2L54.2 166.8" stroke="#fff" stroke-opacity="0.1145" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M62.1 173.7L73.9 166.3" stroke="#fff" stroke-opacity="0.116375" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M82.3 174.1L93.7 165.9" stroke="#fff" stroke-opacity="0.11825" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M102.5 174.3L113.5 165.7" stroke="#fff" stroke-opacity="0.120125" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M122.6 174.5L133.4 165.5" stroke="#fff" stroke-opacity="0.122" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M142.6 174.4L153.4 165.6" stroke="#fff" stroke-opacity="0.123875" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M162.4 174.2L173.6 165.8" stroke="#fff" stroke-opacity="0.12575" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M182.2 173.9L193.8 166.1" stroke="#fff" stroke-opacity="0.127625" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M201.8 173.3L214.2 166.7" stroke="#fff" stroke-opacity="0.1295" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M221.5 172.6L234.5 167.4" stroke="#fff" stroke-opacity="0.131375" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M241.2 171.6L254.8 168.4" stroke="#fff" stroke-opacity="0.13325" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M261.0 170.5L275.0 169.5" stroke="#fff" stroke-opacity="0.135125" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M281.0 169.3L295.0 170.7" stroke="#fff" stroke-opacity="0.137" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M301.3 168.0L314.7 172.0" stroke="#fff" stroke-opacity="0.138875" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M321.8 166.8L334.2 173.2" stroke="#fff" stroke-opacity="0.14075" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M342.4 165.8L353.6 174.2" stroke="#fff" stroke-opacity="0.142625" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M363.2 164.9L372.8 175.1" stroke="#fff" stroke-opacity="0.1445" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M384.0 164.3L392.0 175.7" stroke="#fff" stroke-opacity="0.146375" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M404.7 163.8L411.3 176.2" stroke="#fff" stroke-opacity="0.14825" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M425.3 163.6L430.7 176.4" stroke="#fff" stroke-opacity="0.150125" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M445.6 163.4L450.4 176.6" stroke="#fff" stroke-opacity="0.152" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M465.7 163.4L470.3 176.6" stroke="#fff" stroke-opacity="0.15387499999999998" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M485.5 163.5L490.5 176.5" stroke="#fff" stroke-opacity="0.15575" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M505.1 163.6L510.9 176.4" stroke="#fff" stroke-opacity="0.157625" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M524.4 164.0L531.6 176.0" stroke="#fff" stroke-opacity="0.1595" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M543.6 164.5L552.4 175.5" stroke="#fff" stroke-opacity="0.161375" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M562.7 165.4L573.3 174.6" stroke="#fff" stroke-opacity="0.16325" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M581.9 166.5L594.1 173.5" stroke="#fff" stroke-opacity="0.165125" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M601.3 167.9L614.7 172.1" stroke="#fff" stroke-opacity="0.16699999999999998" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M621.0 169.5L635.0 170.5" stroke="#fff" stroke-opacity="0.168875" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
</g>
</svg>`,
      repeat: "no-repeat",
      size: "contain"
    }),
    radarGrid: Object.freeze({
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="620" height="176" viewBox="0 0 620 176" preserveAspectRatio="xMidYMid meet">
<circle cx="518" cy="88" r="28" fill="none" stroke="#fff" stroke-opacity=".17" stroke-width="1"/>
<circle cx="518" cy="88" r="56" fill="none" stroke="#fff" stroke-opacity=".17" stroke-width="1"/>
<circle cx="518" cy="88" r="84" fill="none" stroke="#fff" stroke-opacity=".17" stroke-width="1"/>
<circle cx="518" cy="88" r="112" fill="none" stroke="#fff" stroke-opacity=".17" stroke-width="1"/>
<circle cx="518" cy="88" r="140" fill="none" stroke="#fff" stroke-opacity=".17" stroke-width="1"/>
<circle cx="518" cy="88" r="168" fill="none" stroke="#fff" stroke-opacity=".17" stroke-width="1"/>
<circle cx="518" cy="88" r="196" fill="none" stroke="#fff" stroke-opacity=".17" stroke-width="1"/>
<path d="M518 88L718.00 88.00" stroke="#fff" stroke-opacity="0.11" stroke-width="1" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M518 88L691.21 188.00" stroke="#fff" stroke-opacity="0.11" stroke-width="1" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M518 88L618.00 261.21" stroke="#fff" stroke-opacity="0.11" stroke-width="1" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M518 88L518.00 288.00" stroke="#fff" stroke-opacity="0.11" stroke-width="1" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M518 88L418.00 261.21" stroke="#fff" stroke-opacity="0.11" stroke-width="1" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M518 88L344.79 188.00" stroke="#fff" stroke-opacity="0.11" stroke-width="1" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M518 88L318.00 88.00" stroke="#fff" stroke-opacity="0.11" stroke-width="1" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M518 88L344.79 -12.00" stroke="#fff" stroke-opacity="0.11" stroke-width="1" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M518 88L418.00 -85.21" stroke="#fff" stroke-opacity="0.11" stroke-width="1" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M518 88L518.00 -112.00" stroke="#fff" stroke-opacity="0.11" stroke-width="1" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M518 88L618.00 -85.21" stroke="#fff" stroke-opacity="0.11" stroke-width="1" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M518 88L691.21 -12.00" stroke="#fff" stroke-opacity="0.11" stroke-width="1" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M518 88L695 -12A203 203 0 0 1 715 139Z" fill="#fff" opacity=".055"/>
<circle cx="445" cy="51" r="3" fill="white" opacity="0.36"/>
<circle cx="555" cy="132" r="3" fill="white" opacity="0.36"/>
<circle cx="602" cy="42" r="3" fill="white" opacity="0.36"/>
<circle cx="518" cy="88" r="3" fill="white" opacity="0.36"/>
</svg>`,
      repeat: "no-repeat",
      size: "contain"
    }),
    mountainLayers: Object.freeze({
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="620" height="176" viewBox="0 0 620 176" preserveAspectRatio="xMidYMid meet">
<polygon points="0,176 110,144 214,164 321,59 400,122 488,34 620,124 620,176" fill="#fff" opacity="0.06"/>
<polygon points="0,176 158,159 290,98 376,139 490,82 620,150 620,176" fill="#fff" opacity="0.085"/>
<polygon points="0,176 238,168 356,128 441,151 525,114 620,158 620,176" fill="#fff" opacity="0.12"/>
<path d="M0 176L110 144 214 164 321 59 400 122 488 34 620 124" stroke="#fff" stroke-opacity="0.2" stroke-width="1.1" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M158 159L290 98 376 139 490 82 620 150" stroke="#fff" stroke-opacity="0.18" stroke-width="1" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`,
      repeat: "no-repeat",
      size: "contain"
    })
  });
  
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
// Render the approved 1200 x 120 preview using the original SVG motifs.
const STRETCHED_PATTERNS=new Set(["auroraRibbons","leafVeins","flowField","mountainLayers"]);
const LAYERED_PATTERNS=new Set(["orbitalPaths","constellation","digitalMosaic","radarGrid"]);
const PATTERN_FADE="linear-gradient(to right, transparent 16%, rgba(0,0,0,.18) 35%, rgba(0,0,0,.6) 55%, rgba(0,0,0,.86) 82%, #000 100%)";
const svgImage=svg=>'url("data:image/svg+xml,'+encodeURIComponent(svg)+'")';
const images=new Map(Object.entries(svgPatterns).map(([key,p])=>{
  let svg=p.svg;
  if(STRETCHED_PATTERNS.has(key)){
    svg=svg.replace('preserveAspectRatio="xMidYMid meet"','preserveAspectRatio="none"');
    // Crop the originally empty left part; preserve the leaf motif itself.
    if(key==="leafVeins")svg=svg.replace('viewBox="0 0 620 176"','viewBox="260 0 360 176"');
    // One common fade; remove the previous, delayed internal Flow Field mask.
    if(key==="flowField")svg=svg.replace(/ mask="url\(#flow-field-mask\)"/g,"");
  }
  return [key,svgImage(svg)];
}));
function patternLayers(key,width,height){
  if(!images.has(key))return [];
  const image=images.get(key);
  if(STRETCHED_PATTERNS.has(key))return [{image,size:"86% 100%",position:"right center",repeat:"no-repeat",opacity:1}];
  if(LAYERED_PATTERNS.has(key)){
    // Preserve the motif's aspect ratio. Scale both placements on unusually wide headers.
    const factor=width>0&&height>0?Math.max(1,width/(10*height)):1;
    const size=n=>"auto "+Math.round(n*factor)+"%";
    return [
      {image,size:size(key==="radarGrid"?132:138),position:"31% center",repeat:"no-repeat",opacity:.65},
      {image,size:size(key==="radarGrid"?180:key==="orbitalPaths"?165:145),position:"right center",repeat:"no-repeat",opacity:1}
    ];
  }
  const pattern=svgPatterns[key];
  return [{image,size:pattern.size,position:"right center",repeat:"repeat",opacity:1}];
}
class HeaderPanel extends HTMLElement{
  constructor(){
    super();
    this._values={...DEFAULTS};this._epoch=0;
    const shadow=this.attachShadow({mode:"open"});
    const style=document.createElement("style");
    style.textContent=":host{display:block;width:100%;height:100%;min-width:0} ::slotted(div){width:100%;height:100%;box-sizing:border-box}";
    shadow.append(style,document.createElement("slot"));
    this._mount=document.createElement("div");
    Object.assign(this._mount.style,{overflow:"hidden",boxSizing:"border-box"});
    this._surface=document.createElement("div");
    this._pattern=document.createElement("div");
    this._controlMount=document.createElement("div");
    Object.assign(this._surface.style,{position:"relative",width:"100%",height:"100%",minWidth:"0",boxSizing:"border-box",overflow:"hidden"});
    Object.assign(this._pattern.style,{position:"absolute",inset:"0",pointerEvents:"none",borderRadius:"inherit"});
    this._pattern.setAttribute("aria-hidden","true");
    this._pattern.style.maskImage=PATTERN_FADE;
    this._patternLayers=[document.createElement("div"),document.createElement("div")];
    for(const layer of this._patternLayers){
      Object.assign(layer.style,{position:"absolute",inset:"0",pointerEvents:"none"});
      this._pattern.appendChild(layer);
    }
    Object.assign(this._controlMount.style,{position:"relative",width:"100%",height:"100%",minWidth:"0",zIndex:"1",overflow:"auto"});
    this._surface.append(this._pattern,this._controlMount);
    this._mount.appendChild(this._surface);
  }
  connectedCallback(){
    if(this._mount.parentNode!==this)this.appendChild(this._mount);
    const epoch=++this._epoch;
    this._watchFrame();
    this._start(epoch).catch(error=>{console.error("[UI5 Header Panel] Initialization",error);if(epoch===this._epoch&&this.isConnected){this._root?.destroy();this._root=null;this._controlMount.textContent="Header Panel: "+error.message;}});
  }
  disconnectedCallback(){
    ++this._epoch;
    this._frameObserver?.disconnect();this._resizeObserver?.disconnect();this._frameObserver=null;this._resizeObserver=null;
    if(this._frameRequest!=null){this.ownerDocument?.defaultView?.cancelAnimationFrame(this._frameRequest);this._frameRequest=null;}
    this._detachTheme?.();this._detachTheme=null;
    this._root?.destroy();this._root=null;this._box=null;this._title=null;this._subtitle=null;
    this._controlMount.replaceChildren();
  }
  onCustomWidgetDestroy(){this.disconnectedCallback();}
  onCustomWidgetBeforeUpdate(changed){this._merge(changed);}
  onCustomWidgetAfterUpdate(changed){this._merge(changed);this._apply();}
  onCustomWidgetResize(){this._applyStyles();}
  _watchFrame(){
    try{
      const view=this.ownerDocument?.defaultView;
      if(!view)return;
      const schedule=()=>{
        if(this._frameRequest!=null)return;
        this._frameRequest=view.requestAnimationFrame(()=>{
          this._frameRequest=null;
          if(this.isConnected){this._watchFrame();this._applyFrame();}
        });
      };
      this._frameObserver?.disconnect();
      if(typeof view.MutationObserver==="function"){
        this._frameObserver=new view.MutationObserver(schedule);
        for(const node of frameRadii(this).nodes)this._frameObserver.observe(node,{attributes:true,attributeFilter:["style","class"],childList:true});
      }
      if(!this._resizeObserver&&typeof view.ResizeObserver==="function"){
        this._resizeObserver=new view.ResizeObserver(schedule);this._resizeObserver.observe(this);
      }
      this._applyFrame();
    }catch(error){console.error("[UI5 Header Panel] SAC frame observation",error);}
  }
  _applyFrame(){
    const {radii}=frameRadii(this);
    for(let i=0;i<CORNERS.length;i++)this._mount.style[CORNERS[i]]=radii[i];
    // Clip only the owned surface, preserving the original SAC border itself.
    this._surface.style.borderRadius="inherit";
  }
  _merge(changed){for(const key of Object.keys(DEFAULTS))if(Object.hasOwn(changed,key))this._values[key]=normalize(key,changed[key]);}
  async _start(epoch){
    const [FlexBox,VBox,Title,Text,Parameters]=await load(["sap/m/FlexBox","sap/m/VBox","sap/m/Title","sap/m/Text","sap/ui/core/theming/Parameters"]);
    if(epoch!==this._epoch||!this.isConnected)return;
    this._controlMount.replaceChildren();
    this._parameters=Parameters;
    this._detachTheme=themeListener(()=>this._applyStyles());
    this._title=new Title({width:"100%",level:"H2",titleStyle:"H3"});
    if(typeof this._title.setWrapping==="function")this._title.setWrapping(true);
    this._subtitle=new Text({width:"100%",wrapping:true});
    this._box=new VBox({width:"100%",items:this._values.subtitleAboveTitle?[this._subtitle,this._title]:[this._title,this._subtitle]});
    this._root=new FlexBox({width:"100%",height:"100%",direction:"Column",alignItems:"Stretch",items:[this._box]});
    for(const c of [this._root,this._box,this._title,this._subtitle])c.addEventDelegate({onAfterRendering:()=>this._applyStyles()});
    this._apply();this._root.placeAt(this._controlMount);
  }
  _apply(){
    try{
      const v=this._values;
      if(this._root){
        this._root.setJustifyContent(v.verticalAlign);
        this._title.setText(v.title);this._title.setTextAlign(v.horizontalAlign);
        this._title.setVisible(Boolean(v.title.trim()));
        this._subtitle.setText(v.subtitle);this._subtitle.setTextAlign(v.horizontalAlign);
        this._subtitle.setVisible(Boolean(v.subtitle.trim()));
        const target=v.subtitleAboveTitle?0:1;
        if(this._box.indexOfItem(this._subtitle)!==target){
          this._box.removeItem(this._subtitle);this._box.insertItem(this._subtitle,target);
        }
      }
      this._applyStyles();
    }catch(error){console.error("[UI5 Header Panel] Apply",error);}
  }
  _applyStyles(){
    try{
      const v=this._values,s=this._surface.style,m=this._mount.style,p=this._pattern.style;
      for(const side of ["Top","Right","Bottom","Left"]){
        m["padding"+side]=v["margin"+side]+"px";s["padding"+side]=v["padding"+side]+"px";
      }
      const themeBg="var(--sapGroup_ContentBackground, var(--sapBackgroundColor, transparent))";
      const start=v.useBackgroundColor?v.backgroundColor:themeBg;
      const end=v.useGradientEndColor?v.gradientEndColor:"var(--sapHighlightColor, #0070F2)";
      s.backgroundColor=v.backgroundType==="theme"||(!v.useBackgroundColor&&v.backgroundType==="solid")?"transparent":start;
      s.backgroundImage=v.backgroundType==="gradient"?"linear-gradient("+v.gradientAngle+"deg, "+start+", "+end+")":"none";
      this._applyFrame();
      const layers=patternLayers(v.backgroundPattern,this._surface.clientWidth,this._surface.clientHeight);
      p.display=layers.length?"block":"none";p.opacity=String(v.patternOpacity/100);
      this._patternLayers.forEach((element,i)=>{
        const layer=layers[i],style=element.style;
        style.display=layer?"block":"none";
        style.backgroundImage=layer?.image||"none";
        style.backgroundRepeat=layer?.repeat||"no-repeat";
        style.backgroundSize=layer?.size||"contain";
        style.backgroundPosition=layer?.position||"right center";
        style.opacity=String(layer?.opacity??1);
      });
      const root=this._root?.getDomRef(),box=this._box?.getDomRef(),title=this._title?.getDomRef(),subtitle=this._subtitle?.getDomRef();
      if(root){root.style.minWidth="0";root.style.overflow="auto";}
      if(box){box.style.minWidth="0";box.style.flexShrink="0";box.style.rowGap=v.title.trim()&&v.subtitle.trim()?v.textGap+"px":"0";}
      if(title&&v.title.trim()){title.style.color=v.useTextColor?v.textColor:"";title.style.fontSize=v.titleSize?v.titleSize+"px":themeFont("title",title,this._parameters);title.style.display="block";title.style.lineHeight="1.15";title.style.marginTop="0";title.style.overflowWrap="anywhere";if(typeof this._title.setWrapping!=="function")title.style.whiteSpace="pre-line";}
      if(subtitle&&v.subtitle.trim()){subtitle.style.color=v.useTextColor?v.textColor:"";subtitle.style.fontSize=v.subtitleSize?v.subtitleSize+"px":themeFont("subtitle",subtitle,this._parameters);subtitle.style.display="block";subtitle.style.lineHeight="1.15";subtitle.style.marginTop="0";subtitle.style.overflowWrap="anywhere";}
    }catch(error){console.error("[UI5 Header Panel] Styling",error);}
  }
}
for(const key of Object.keys(DEFAULTS))Object.defineProperty(HeaderPanel.prototype,key,{get(){return this._values[key];},set(value){this._values[key]=normalize(key,value);this._apply();}});
customElements.define(TAG,HeaderPanel);
})();
