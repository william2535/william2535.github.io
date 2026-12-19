
const collection=[
 {id:'cargo-afterglow',name:'Afterglow Flight Case',cost:420,ink:'#ffbd69',surface:'#352416',tag:'01 / VERY LATE CALLOUT',pattern:'solid',skins:[
 ['Tungsten Ember','flare','#f1a750','#7e323c','#ffeabd','ember','Heat haze trapped in bronze foil.'],
 ['Copper Circuit','comet','#f29859','#43365e','#fff0bd','trace','An etched circuit catches the edge of the lamp.'],
 ['Sunset Static','orbit','#f5838b','#53447c','#ffdecf','moire','Pink static rolls toward violet.']]},
 {id:'cargo-coldroom',name:'Cold Room Flight Case',cost:460,ink:'#a1e1ff',surface:'#172c4b',tag:'02 / INSPECTION UNDER GLASS',pattern:'solid',skins:[
 ['Ice Tape','orbit','#baeefa','#28549a','#eafaff','bars','Icy blue stripes rise to bright white.'],
 ['Glacier Fault','flare','#93c5ff','#4e527d','#e5f5ff','facet','A fractured-glass finish with blue-grey facets.'],
 ['Tidal Coil','comet','#5ae7d3','#1d5393','#dbfff2','tide','Turquoise wave lines sit under the clear coat.']]},
 {id:'cargo-nightlab',name:'Night Lab Flight Case',cost:495,ink:'#d5aeff',surface:'#321f49',tag:'03 / KEEP AWAY FROM DAYLIGHT',pattern:'solid',skins:[
 ['Ultraviolet Leak','comet','#b194ff','#572f78','#fff1ff','tide','Electric purple fades into the dark lacquer.'],
 ['Cassette Bloom','orbit','#fe96d5','#724095','#ffdef2','bars','Retro stripes and a pocket of pink glow.'],
 ['Blue Shift','flare','#75a4ff','#313b98','#eff1ff','trace','Cobalt markings break into silver at the light.']]},
 {id:'cargo-afterhours',name:'After Hours Flight Case',cost:510,ink:'#cbf99d',surface:'#1e312a',tag:'04 / NO TWO REFLECTIONS ALIKE',pattern:'solid',skins:[
 ['Acid Etch','orbit','#d9f582','#406757','#f0ffd4','facet','A sharp chartreuse colour over softly cut facets.'],
 ['Velvet Chrome','comet','#e7dae3','#704e6b','#fffaff','moire','Soft mauve striations show through the silver.'],
 ['Moon Quartz','flare','#c5e3bc','#446a6a','#f2ffe8','ember','Sea green with speckled translucent shimmer.']]},
];
const CATALOGUE=new Map(collection.map(c=>[c.id,c]));
export const CARGO_ITEMS=Object.freeze(collection.map(c=>Object.freeze({id:c.id,slot:'cargo',name:c.name,cost:c.cost,description:'Permanent display set: '+c.skins.map(s=>s[0]).join(', ')+'. All three included, no chance-based rewards.',ink:c.ink,surface:c.surface,pattern:c.pattern})));
const fmt=n=>Number(n).toLocaleString('en-GB')+' XP';
const EDGES={
 orbit:'M98 150Q119 120 168 106Q258 83 385 98Q367 132 313 154Q204 194 111 178L91 172Z',
 comet:'M99 142Q123 115 175 99Q273 70 383 95Q358 103 342 123Q298 175 210 169Q156 162 111 178L91 171Z',
 flare:'M94 151Q120 120 183 117Q259 116 362 83Q389 90 374 114Q325 171 253 177L108 179Q98 178 91 172Z',
};
const patternArt={
 tide:'<path d="M83 121q36-34 78 0t79 0 78 0 79 0m-316 9q39-34 79 0t79 0 78 0 78 0m-314 9q39-34 79 0t79 0 78 0 78 0m-315 9q39-34 79 0t78 0 79 0 79 0m-315 9q38-34 78 0t79 0 78 0 79 0m-314 9q39-34 79 0t79 0 78 0 78 0"/>',
 trace:'<path d="M90 167h45l18-22h59l27-28h45l12-13h61M105 161h24l18-23h58l23-28h62l17-17h59m-269 82h66l17-19h95l21-19h67m-200 43 18-17h62"/><circle cx="359" cy="104" r="3"/><circle cx="363" cy="137" r="3"/><circle cx="272" cy="155" r="3"/>',
 facet:'<g fill="currentColor" stroke-width=".8"><path d="m107 142 46-21 8 32zM162 152l2-36 52 14zm8 3 52-23 13 47zm57-26 65-19-47 61zm20 44 61-60 2 28zm64-27 61-47-20 41zM103 167l49-10-4 25zm211-18 33-12-19 28z"/></g>',
 bars:'<g fill="currentColor" stroke="none"><path d="m130 94 27 1-33 99-28-3zm48 0h22l-33 103-22-4zm46-1 22 2-30 103-23-2zm54-2 13 1-31 102-13 1zm46-1 15-1-31 104-14 1zm32-3 6 1-30 102-7 2z"/></g>',
 moire:'<g fill="none" stroke-width="1.4"><path d="M80 118q75 70 147 12t174-9M80 125q72 65 148 11t173-8M80 132q72 61 148 11t173-8M80 139q72 58 148 10t173-9M80 146q72 54 148 10t173-9M80 153q72 51 148 10t173-9M80 160q72 47 148 9t173-9M80 167q72 43 148 9t173-10M80 174q72 40 148 8t173-9"/></g>',
 ember:'<g fill="currentColor" stroke="none"><path d="m109 153 8 1-5 7zm24-18 8-4-1 10zm41 8 8 6-7 4zm18 22 8 4-8 3zm44-41 10 2-11 7zm13 34 6 5-7 4zm39-43 10 1-4 6zm39 19 8-4-3 9zm25-20 10 3-10 5z"/><circle cx="153" cy="159" r="3"/><circle cx="207" cy="144" r="2"/><circle cx="268" cy="146" r="2"/><circle cx="314" cy="132" r="3"/><circle cx="350" cy="142" r="2"/></g>',
};
function renderTrophy(s){
 const [name,edge,ink,shade,shine,pattern]=s,d=EDGES[edge];
 return '<svg class="cargo-trophy" viewBox="0 0 462 256" aria-hidden="true"><defs>'+
  '<linearGradient id="cargo-patina" x1=".12" y1=".87" x2=".82" y2=".04"><stop stop-color="'+shade+'"/><stop offset=".51" stop-color="'+ink+'"/><stop offset=".78" stop-color="'+shade+'"/><stop offset="1" stop-color="'+ink+'"/></linearGradient>'+
  '<linearGradient id="cargo-beam" gradientUnits="userSpaceOnUse" x1="0" y1="147" x2="420" y2="147" gradientTransform="translate(0)"><stop offset="0" stop-color="'+shine+'" stop-opacity="0"/><stop offset=".3" stop-color="'+shine+'" stop-opacity="0"/><stop offset=".48" stop-color="'+shine+'" stop-opacity=".82"/><stop offset=".52" stop-color="#fff" stop-opacity=".92"/><stop offset=".59" stop-color="'+shine+'" stop-opacity=".54"/><stop offset=".77" stop-color="'+shine+'" stop-opacity="0"/></linearGradient>'+
  '<linearGradient id="cargo-grip" x2="1" y2=".85"><stop stop-color="#162337"/><stop offset=".45" stop-color="#3d4d65"/><stop offset="1" stop-color="#101a2b"/></linearGradient>'+
  '<linearGradient id="cargo-glove" x2=".8" y2="1"><stop stop-color="#425367"/><stop offset="1" stop-color="#1c2333"/></linearGradient>'+
  '<clipPath id="cargo-silhouette"><path d="'+d+'"/></clipPath></defs>'+
  '<ellipse cx="221" cy="194" rx="157" ry="14" fill="#050815" opacity=".64"/>'+
  '<path d="'+d+'" fill="url(#cargo-patina)" stroke="'+ink+'" stroke-width="3"/>'+
  '<g clip-path="url(#cargo-silhouette)" color="'+shine+'" stroke="'+shine+'" fill="none" opacity=".57">'+patternArt[pattern]+'</g>'+
  '<path d="'+d+'" fill="url(#cargo-beam)" class="cargo-beam"/>'+
  '<path d="M110 174q54-13 88-9 89 7 161-54" fill="none" stroke="'+shine+'" stroke-width="1.4" opacity=".64"/>'+
  '<path d="m27 159 62-10 23 11-8 22-78 13-6-14z" fill="url(#cargo-grip)" stroke="#88a1b4" stroke-width="2"/><path d="m33 163 6 27m4-29 6 27m4-29 6 27m5-29 6 27m5-29 6 27" stroke="#90a7bc" stroke-opacity=".38" stroke-width="2"/><path d="m90 148 5 30 12-1 8-20z" fill="'+ink+'" stroke="'+shine+'" stroke-width="1.5"/>'+
  '<path d="M14 239 52 198l7-15q6-10 13-7 5 3 3 11l-3 10 12-11q7-5 11 0 4 4-1 9l-6 8q11-3 14 2 3 5-5 11l-9 6-6 17-15 17H36z" fill="url(#cargo-glove)" stroke="#77889e" stroke-width="2"/><path d="m15 239 32-29 34 26-14 20H30Z" fill="#293747" stroke="#131e2d" stroke-width="4"/><path d="m42 216 26 20" stroke="#b3b4a1" opacity=".75" stroke-width="2"/>'+
  '</svg>';
}
const crateIcon='<svg viewBox="0 0 58 43" aria-hidden="true"><path d="M19 10V7q0-2 2-2h16q2 0 2 2v3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M7 12h44l4 4v21H3V16z" fill="#162033" stroke="currentColor" stroke-width="2"/><path d="M3 24h52M9 14v21m40-21v21M19 20v8m20-8v8" fill="none" stroke="currentColor" stroke-opacity=".62" stroke-width="2"/></svg>';
export function createCargoCabinet({app,active,balance,locker,purchase}){
 let current=collection[0].id,index=0,confirm=false,pending=false,notice='',removeInspector=null;
 let yaw=0,tilt=-12,light=65;
 const bound=(n,a,b)=>Math.min(b,Math.max(a,n));
 function dispose(){if(removeInspector)removeInspector();removeInspector=null;}
 function leave(){dispose();confirm=false;notice='';}
 function mountInspector(){
  const view=app.querySelector('[data-cargo-view]'), art=view?.querySelector('.cargo-trophy');
  if(!view||!art)return;
  const yawIn=app.querySelector('[data-cargo-yaw]'),lightIn=app.querySelector('[data-cargo-light]'), out=app.querySelector('[data-cargo-output]');
  const patch=(sync=true)=>{
   view.style.setProperty('--cargo-yaw',yaw+'deg');view.style.setProperty('--cargo-tilt',tilt+'deg');view.style.setProperty('--cargo-lamp-x',light+'%');
   const power=bound(1-Math.abs((54+yaw*.55)-light)/65,.25,1);
   view.style.setProperty('--cargo-gloss',power.toFixed(3));
   art.querySelector('#cargo-beam').setAttribute('gradientTransform','translate('+Math.round((light-50)*5-yaw*2)+' 0) rotate('+(tilt*.32-19)+' 211 131)');
   if(sync){yawIn.value=yaw;lightIn.value=light;}
   out.textContent='Tilt '+yaw+'° · lamp '+light+'%';
  };
  const ac=new AbortController(), signal=ac.signal;
  let gesture=null;
  view.addEventListener('pointerdown',e=>{
   if(gesture||e.button>0)return;
   gesture={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,tilt};
   view.setPointerCapture?.(e.pointerId);
  },{signal});
  view.addEventListener('pointermove',e=>{
   if(gesture?.id!==e.pointerId)return;
   yaw=Math.round(bound(gesture.yaw+(e.clientX-gesture.x)*.51,-72,72));
   tilt=Math.round(bound(gesture.tilt+(e.clientY-gesture.y)*.34,-39,39));patch();
  },{signal});
  const stop=e=>{if(gesture?.id===e.pointerId)gesture=null;};
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])view.addEventListener(ev,stop,{signal});
  view.addEventListener('keydown',e=>{
   if(e.altKey||e.ctrlKey||e.metaKey)return;
   if(e.key==='ArrowLeft'||e.key==='ArrowRight')yaw=bound(yaw+(e.key==='ArrowLeft'?-6:6),-72,72);
   else if(e.key==='ArrowUp'||e.key==='ArrowDown')tilt=bound(tilt+(e.key==='ArrowUp'?-6:6),-39,39);
   else if(e.key==='Home'){yaw=0;tilt=-12;light=65;}
   else return;
   e.preventDefault();patch();
  },{signal});
  yawIn.addEventListener('input',()=>{yaw=Number(yawIn.value);patch(false);},{signal});
  lightIn.addEventListener('input',()=>{light=Number(lightIn.value);patch(false);},{signal});
  app.querySelector('[data-cargo-action=lamp]').addEventListener('click',()=>{yaw=24;tilt=-16;light=67;patch();view.focus({preventScroll:true});},{signal});
  app.querySelector('[data-cargo-action=reset]').addEventListener('click',()=>{yaw=0;tilt=-12;light=65;patch();},{signal});
  patch();removeInspector=()=>ac.abort();
 }
 function draw(focus=''){
  if(!active())return;
  dispose();
  const c=CATALOGUE.get(current),{owned}=locker(),has=owned.includes(c.id),xp=balance(),able=xp>=c.cost,s=c.skins[index];
  const crates=collection.map(k=>'<button type="button" data-cargo-case="'+k.id+'" aria-pressed="'+(k.id===c.id)+'" '+(pending?'disabled':'')+'><span class="cargo-case-glyph" style="color:'+k.ink+'">'+crateIcon+'</span><span><strong>'+k.name+'</strong><small>'+(owned.includes(k.id)?'OWNED · 3 FINISHES':fmt(k.cost)+' · 3 FINISHES')+'</small></span></button>').join('');
  const skins=c.skins.map((a,i)=>'<button type="button" data-cargo-skin="'+i+'" aria-pressed="'+(i===index)+'" '+(pending?'disabled':'')+'><i aria-hidden="true" style="background:linear-gradient(140deg,'+a[2]+','+a[3]+','+a[4]+')"></i>'+a[0]+'</button>').join('');
  app.innerHTML='<section class="cargo-cabinet" aria-labelledby="cargo-title"><nav class="cargo-links" aria-label="Cargo navigation"><a href="#training/@profile">Training Profile</a><a href="#training/@profile/shop">FINDR Shop</a></nav>'+
   '<header class="cargo-hero"><div><p class="cargo-kicker">FINDR · FLIGHT MANIFEST</p><h1 id="cargo-title">Cargo Cabinet</h1><p>Rotate fictional display pieces under a workshop lamp. Every case lists exactly what you get.</p></div><div class="cargo-wallet"><span>XP WALLET</span><strong>'+fmt(xp)+'</strong><small>'+owned.filter(id=>CATALOGUE.has(id)).length+' / '+collection.length+' cases owned</small></div></header>'+
   '<div class="cargo-layout"><aside class="cargo-cases" aria-label="Flight cases"><h2>Flight cases</h2><div>'+crates+'</div></aside><article class="cargo-inspection" aria-label="'+s[0]+' display finish" style="--cargo-accent:'+s[2]+';--cargo-shadow:'+s[3]+'">'+
   '<div class="cargo-room" aria-describedby="cargo-help" aria-label="Reflection inspection, use arrow keys to tilt" tabindex="0" data-cargo-view><div class="cargo-grille"></div><div class="cargo-light"></div><div class="cargo-view-name"><small>DISPLAY OBJECT / '+(has?'OWNED':'PREVIEW')+'</small><b>'+s[0]+'</b></div>'+renderTrophy(s)+'<div class="cargo-reticle" aria-hidden="true">⊙ KEEP IN THE LIGHT</div></div>'+
   '<div class="cargo-tools"><p id="cargo-help">Drag or use your arrow keys to tilt. Move the lamp to sweep reflections across the finish.</p><div class="cargo-controls"><label>Rotate <input data-cargo-yaw type="range" min="-72" max="72" value="0"></label><label>Lamp <input data-cargo-light type="range" min="0" max="100" value="65"></label><button type="button" data-cargo-action="lamp">Hold to light</button><button type="button" data-cargo-action="reset">Reset view</button></div><p class="cargo-reading" data-cargo-output></p></div>'+
   '<section class="cargo-manifest" aria-label="Exact case contents"><p class="cargo-kicker">'+c.tag+'</p><h2>'+c.name+'</h2><p>'+s[6]+'</p><div class="cargo-manifest-list">'+skins+'</div><p class="cargo-fine">All 3 listed finishes. Display only. No real purchases or random contents.</p></section>'+
   '<div class="cargo-buy">'+(has?'<b class="cargo-owned">Case unlocked · all three finishes owned</b>':confirm?'<p><b>Spend '+fmt(c.cost)+' on '+c.name+'?</b> You keep all three finishes permanently.</p><button type="button" data-cargo-action="buy" '+(!able||pending?'disabled':'')+'>Confirm purchase</button><button type="button" data-cargo-action="cancel" '+(pending?'disabled':'')+'>Cancel</button>':'<button type="button" data-cargo-action="ask" '+(!able?'disabled':'')+'>Unlock case for '+fmt(c.cost)+'</button>'+(able?'':'<p>Not enough XP yet.</p>'))+'<p role="status">'+notice+'</p></div></article></div></section>';
  mountInspector();
  if(focus)app.querySelector(focus)?.focus({preventScroll:true});
 }
 function handle(e){
  const b=e.target.closest?.('button[data-cargo-case],button[data-cargo-skin],button[data-cargo-action]');
  if(!b||!app.contains(b)||!active())return false;
  e.preventDefault();
  if(pending||b.disabled)return true;
  if(b.dataset.cargoCase&&CATALOGUE.has(b.dataset.cargoCase)){
   current=b.dataset.cargoCase;index=0;confirm=false;notice='';draw('[data-cargo-case="'+current+'"]');return true;
  }
  if(b.dataset.cargoSkin!==undefined){
   index=bound(Number(b.dataset.cargoSkin),0,2);draw('[data-cargo-skin="'+index+'"]');return true;
  }
  const a=b.dataset.cargoAction;
  if(a==='ask'){confirm=true;notice='';draw('[data-cargo-action=buy]');return true;}
  if(a==='cancel'){confirm=false;draw('[data-cargo-action=ask]');return true;}
  const c=CATALOGUE.get(current);
  if(a!=='buy'||!confirm||locker().owned.includes(current)||balance()<c.cost)return true;
  pending=true;notice='Saving your purchase…';draw();
  void(async()=>{
   try{await purchase({type:'buy',id:c.id});if(active()){confirm=false;notice=c.name+' unlocked · '+fmt(c.cost)+' spent.';}}
   catch(err){if(active())notice='Purchase could not be saved. No unlock was applied here.';}
   finally{pending=false;if(active())draw(confirm?'[data-cargo-action=buy]':'[data-cargo-case="'+c.id+'"]');}
  })();
  return true;
 }
 return {draw,handle,leave};
}

