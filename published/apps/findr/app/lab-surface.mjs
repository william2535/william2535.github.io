// Repeatable birch grain. One tile is generated locally on first use and
// shared by the GPU and software renderers, including in the offline app.
const size=1024;
export const boardSpan=560;
let tile;
export function woodTexture(){
 if(tile)return tile;
 let seed=50311;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)-.5;
 function field(w,h){
  const v=new Float32Array(w*h);
  for(let i=0;i<v.length;i++)v[i]=rand();
  return (x,y)=>{
   x*=w;y*=h;
   const i=Math.floor(x),j=Math.floor(y);
   const a=i&(w-1),b=(i+1)&(w-1),c=w*(j&(h-1)),d=w*((j+1)&(h-1));
   x-=i;y-=j;x*=x*(3-2*x);y*=y*(3-2*y);
   return (1-y)*(v[c+a]*(1-x)+v[c+b]*x)+y*(v[d+a]*(1-x)+v[d+b]*x);
  };
 }
 const rise=field(4,8),figure=field(4,16),band=field(8,64);
 const fibre=field(16,256),pore=field(64,512),speck=field(512,1024);
 const pixels=new Uint8ClampedArray(size*size*4);
 const knots=[[.23,.25,.029,.016],[.76,.416,.011,.007],[.61,.872,.017,.009],[.085,.758,.008,.006]];
 for(let y=0;y<size;y++){
  const v=y/size;
  // The veneer warp below shifts a row by at most .022 of the tile.
  const nearby=knots.filter(([,cy,,h])=>Math.abs(v-cy)<6*h+.022);
  for(let x=0;x<size;x++){
   const u=x/size;
   const r=rise(u,v),f=figure(u,v),b=band(u,v);
   let w=v+.033*r+.009*f+.002*b,mark=0;
   for(const [cx,cy,radius,h] of nearby){
    const dy=w-cy;
    if(Math.abs(dy)>6*h)continue;
    const dx=u-cx;
    const dist=(dx/radius)**2+(dy/h)**2;
    if(dist>=40)continue;
    w-=dy*Math.exp(-dist*.185)*1.02;
    if(dist<4)mark+=(.14+.10*Math.sin(dist*16))*(1-dist/4)+.31*Math.exp(-dist*3);
   }
   // Warp the annual rings with the broad undulations of the veneer.
   const m=figure(u,w),a=band(u,w),grain=fibre(u,w+.0014*a);
   const phase=w*88+2.6*m+.34*a+.12*grain;
   const ring=Math.max(0,Math.sin(6.283185*phase)),late=ring*ring*ring*ring;
   const pores=pore(u,w),dots=speck(u,w);
   const t=.095*r+.075*m+.083*a+.093*grain+.059*pores+.038*dots+.045*rand()-
    (.038+.047*a)*late-mark;
   const p=(y*size+x)*4;
   pixels[p]=211+158*t;pixels[p+1]=164+196*t;pixels[p+2]=108+183*t+7*f;pixels[p+3]=255;
  }
 }
 tile={size,pixels};
 return tile;
}

const storageKey='findr.wiring.board';
const icon=path=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
const expand='M9 3H3v6M3 3l7 7M15 3h6v6M21 3l-7 7M9 21H3v-6m0 6 7-7m5 7h6v-6m0 6-7-7';
const shrink='M3 9h6V3M3 3l6 6m12 0h-6V3m6 0-6 6M3 15h6v6m-6 0 6-6m12 0h-6v6m6 0-6-6';
const sliders='M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10M7 4h4v4H7zM13 10h4v4h-4zM7 16h4v4H7z';
export const isWood=wrap=>wrap.dataset?.board==='wood';

// Gold motes live behind the transparent renderer. Only their transforms
// and opacity animate, so a parked 3D view needs no extra draws.
function sparks(canvas,inspector,wrap){
 const sky=document.createElement('span');
 sky.className='lbsky';sky.setAttribute('aria-hidden','true');
 // One screen-space field for Quick Wire, independent of the drawer height.
 // Keep cabinet inspections and the separate Practice Board canvas-local.
 const full=wrap.matches('.wirelab:not(.pfboard)');
 const points=full?[
  [46,5],[28,7],[77,9],[95,19],[61,16],[32,21],[6,24],
  [76,28],[46,32],[19,36],[94,39],[61,42],[32,47],[10,47],
  [81,52],[51,56],[22,59],[96,63],[67,66],[38,69],[7,72],
  [86,76],[55,79],[25,82],[4,89],[71,89],[94,94],[42,95]
 ]:[[5,11],[22,19],[45,5],[74,9],[89,22],[96,6],[13,34],[32,43],
  [64,29],[81,41],[95,55],[5,62],[22,75],[48,69],[71,54],[88,81],[61,92],
  [37,88],[8,94],[98,96],[57,49],[47,24],[28,58],[3,45],[80,70],[90,34]];
 for(const [i,[x,y]] of points.entries()){
  const p=document.createElement('i');
  p.style.cssText='left:'+x+'%;top:'+y+'%;animation-duration:'+(11+i%7)+'s;animation-delay:-'+(3+i*7%17)+'s';
  sky.append(p);
 }
 if(inspector){
  const viewport=document.createElement('span');
  viewport.className='lbviewport';
  canvas.before(viewport);viewport.append(sky,canvas);
  return ()=>viewport.replaceWith(canvas);
 }
 if(full)wrap.prepend(sky);
 else canvas.before(sky);
 return ()=>sky.remove();
}

// The wiring controls are rebuilt after each connection. Keep their divider
// on the stable layout so a redraw can't change the chosen height or capture.
function wireDivider(wrap){
 const side=wrap.querySelector('.lbody > .lside');
 if(!side)return;
 const body=side.parentElement,grip=document.createElement('div');
 const family=wrap.classList.contains('ilab')?'intruder':'fire';
 side.id='quick-wire-controls';
 grip.className='lwiregrip';
 grip.tabIndex=0;
 grip.setAttribute('role','separator');
 grip.setAttribute('aria-controls',side.id);
 grip.innerHTML='<span aria-hidden="true"><svg viewBox="0 0 12 16"><path d="m2.5 6 3.5-3.5L9.5 6m-7 4 3.5 3.5L9.5 10"/></svg>Slide</span>';
 body.prepend(grip);
 // Width and height are independent preferences. A phone rotation should
 // never turn a short Wire Index into a narrow, unreadable sidebar.
 let folded=false,axis,drag,limit=0,preferred=null,key,minimum=0;
 function current(){return side.getBoundingClientRect()[axis]}
 function position(e){return axis==='height'?e.clientY:e.clientX}
 function size(value){
  if(value===null)body.style.removeProperty('--wire-'+axis);
  else body.style.setProperty('--wire-'+axis,value+'px');
 }
 function cancel(){
  if(!drag)return;
  drag=null;
  grip.classList.remove('lpulling');
  size(folded?0:preferred);
 }
 function measure(){
  if(!grip.offsetHeight){
   cancel();
   side.inert=false;
   return;
  }
  const stacked=getComputedStyle(body).flexDirection==='column'&&getComputedStyle(body).display==='flex';
  const next=stacked?'height':'width';
  if(axis!==next){
   cancel();
   axis=next;
   folded=false;
   minimum=stacked?0:240;
   key='findr.wiring.'+axis+'.'+family;
   preferred=null;
   try{
    const saved=Number.parseFloat(localStorage.getItem(key));
    if(Number.isFinite(saved)&&saved>=minimum)preferred=saved;
   }catch{}
   size(preferred);
   grip.setAttribute('aria-orientation',stacked?'horizontal':'vertical');
   grip.setAttribute('aria-label','Quick Wire menu '+axis);
   grip.setAttribute('aria-valuemin',String(minimum));
   grip.title=stacked?'Tap to hide or show controls · Drag to resize':'Drag to resize the menu or tap to restore the default size';
  }
  // The footer and safe insets are outside the available space.
  const room=body.clientHeight-grip.offsetHeight;
  limit=stacked?Math.max(0,room-Math.min(150,Math.ceil(room/2))):Math.max(minimum,Math.floor(body.clientWidth*.55));
  body.style.setProperty('--wire-limit',limit+'px');
  const value=current();
  side.inert=value===0;
  grip.setAttribute('aria-valuemax',String(limit));
  grip.setAttribute('aria-valuenow',String(Math.round(value)));
  grip.setAttribute('aria-valuetext',value?Math.round(value)+' pixels':'Closed');
 }
 const observer=new ResizeObserver(measure);
 for(const el of [body,grip,side])observer.observe(el);
 const clamp=n=>Math.max(minimum,Math.min(limit,n));
 function save(value){
  folded=false;
  preferred=value===null?null:clamp(value);
  size(preferred);
  if(preferred===null)side.scrollTop=0;
  try{
   if(preferred===null)localStorage.removeItem(key);
   else localStorage.setItem(key,String(preferred));
  }catch{}
 }
 grip.onpointerdown=e=>{
  if(drag||!e.isPrimary||e.button!==0)return;
  e.preventDefault();
  measure();
  drag={id:e.pointerId,at:position(e),start:current()};
  grip.setPointerCapture(e.pointerId);
  grip.classList.add('lpulling');
 };
 grip.onpointermove=e=>{
  if(e.pointerId!==drag?.id)return;
  const distance=drag.at-position(e);
  if(Math.abs(distance)>=3)drag.moved=true;
  if(drag.moved)size(clamp(drag.start+distance));
 };
 // A tap restores the drawer on pointerup. Suppress the later touch click
 // that would otherwise land on a newly revealed Next section button.
 grip.addEventListener('touchend',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
 grip.onpointerup=e=>{
  if(e.pointerId!==drag?.id)return;
  const distance=drag.at-position(e);
  if(drag.moved||Math.abs(distance)>=3)save(drag.start+distance);
  else if(axis==='width')save(null);
  else if(drag.start>0){
   // Temporary focus mode leaves the saved drawer size and scroll position alone.
   folded=true;
   size(0);
  }else if(folded){
   folded=false;
   size(preferred);
  }else save(null);
  drag=null;
  grip.classList.remove('lpulling');
 };
 grip.onpointercancel=grip.onlostpointercapture=e=>{
  if(e.pointerId===drag?.id)cancel();
 };
 grip.onkeydown=e=>{
  const [grow,shrink]=axis==='height'?['ArrowUp','ArrowDown']:['ArrowLeft','ArrowRight'];
  if(drag||![grow,shrink,'Home','End','Enter',' '].includes(e.key))return;
  e.preventDefault();
  e.stopPropagation();
  if(e.key==='Enter'||e.key===' ')return save(null);
  const step=e.shiftKey?1:8;
  save(e.key==='Home'?minimum:e.key==='End'?limit:current()+(e.key===grow?step:-step));
 };
 return ()=>{observer.disconnect();grip.remove()};
}

// Mirror the drawer's own action, including its completion checks. The
// existing spacer keeps neighbouring buttons fixed when the drawer closes.
export function quickNext(wrap){
 const slot=wrap.querySelector('.lfoot .lspacer');
 const action=wrap.querySelector('.lside :is([data-lab=next],[data-sec=next])');
 if(!slot||!action)return;
 const button=document.createElement('button');
 button.type='button';
 button.dataset.quickNext='';
 button.disabled=action.disabled;
 button.title=action.textContent.trim();
 button.setAttribute('aria-label','Next');
 button.innerHTML='<span>Next</span>'+icon('M4 12h16m-7-7 7 7-7 7');
 slot.append(button);
}

// Fire and intruder labs share the same preference for this tab. Retain it
// across lab remounts even when a private browser blocks session storage.
const pairKey='findr.wiring.quickPair.v1';
let pairPreference;
function readPair(){
 try{
  const p=JSON.parse(sessionStorage.getItem(pairKey));
  if((p?.vertical===null||typeof p?.vertical==='boolean')&&
     Number.isInteger(p.spacing)&&p.spacing>=0&&p.spacing<=100)return p;
 }catch{}
 return pairPreference??{vertical:null,spacing:50};
}

// Only a fully lowered Quick Wire drawer makes room for these controls.
// Keep the DOM separate from terminal overlays, which are rebuilt on every draw.
export function quickPairControls(wrap,change){
 const stage=wrap.querySelector('.lstage'),side=wrap.querySelector('.lside');
 const grip=wrap.querySelector('.lwiregrip');
 const tools=document.createElement('div');
 tools.className='lcamera lpairtools';
 tools.hidden=true;
 tools.innerHTML=`
  <button type="button" data-pair-layout>
   <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10a8.2 8.2 0 0 1 14-4l2 2m0-5v5h-5m5 6a8.2 8.2 0 0 1-14 4l-2-2m0 5v-5h5"/></svg>
  </button>
  <button type="button" data-pair-spacing aria-label="Adjust device spacing" title="Adjust device spacing" aria-expanded="false" aria-controls="quick-pair-slider">
   <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h18M8 7l-5 5 5 5m8-10 5 5-5 5"/></svg>
  </button>
  <div id="quick-pair-slider" hidden>
   <svg viewBox="0 0 12 16" aria-hidden="true"><path d="M8 4 4 8l4 4"/></svg>
   <div class="lpairscale">
    <i aria-hidden="true">${Array.from({length:11},(_,i)=>'<b style="height:'+(4+i)+'px"></b>').join('')}</i>
    <input data-pair-range type="range" min="0" max="100" step="1" value="50" aria-label="Device spacing">
   </div>
   <svg viewBox="0 0 12 16" aria-hidden="true"><path d="m4 2 6 6-6 6"/></svg>
  </div>`;
 stage.append(tools);
 const [swap,toggle]=tools.querySelectorAll('button');
 const slider=tools.querySelector('#quick-pair-slider'),input=tools.querySelector('input');
 const saved=readPair();
 let vertical=saved.vertical,stacked=false;
 input.valueAsNumber=saved.spacing;
 function remember(){
  pairPreference={vertical,spacing:input.valueAsNumber};
  try{sessionStorage.setItem(pairKey,JSON.stringify(pairPreference))}catch{}
 }
 function expand(open){
  slider.hidden=!open;
  toggle.setAttribute('aria-expanded',String(open));
 }
 function mark(){
  const n=input.valueAsNumber;
  input.setAttribute('aria-valuetext',n===50?'Default spacing':n===0?'Closest':n===100?'Farthest':n+' of 100');
  toggle.classList.toggle('ladjusted',n!==50);
 }
 function reset(){
  expand(false);
  vertical=null;
  input.value='50';
  mark();remember();
 }
 swap.onclick=()=>{
  vertical=!stacked;
  remember();
  expand(false);
  change(true);
 };
 toggle.onclick=()=>expand(slider.hidden);
 input.oninput=()=>{mark();remember();change(false)};
 tools.onkeydown=e=>{
  if(e.key==='Escape'&&!slider.hidden){
   e.stopPropagation();expand(false);toggle.focus();
  }
 };
 wrap.addEventListener('pointerdown',e=>{
  if(!slider.hidden&&!tools.contains(e.target))expand(false);
 },true);
 mark();
 function current(eligible,automatic){
  const down=grip.offsetHeight>0&&side.getBoundingClientRect().height===0;
  // Raising the drawer temporarily uses auto-fit. Only Fit view resets
  // the layout the engineer chose for wiring with the drawer down.
  if(!down||!eligible){
   if(!tools.hidden){tools.hidden=true;expand(false)}
   return null;
  }
  const next=vertical??automatic;
  if(tools.hidden||next!==stacked){
   stacked=next;
   tools.classList.toggle('lacross',!stacked);
   swap.title=stacked?'Arrange side by side':'Stack devices vertically';
   swap.setAttribute('aria-label',swap.title);
   tools.hidden=false;
  }
  return {vertical:stacked,spacing:input.valueAsNumber};
 }
 return {current,reset};
}

// Suppress the browser's long-press actions, never a key's pointer sequence.
// A mounted keypad can move into a dialog. Resolve its actual editable field
// across the shadow boundary, not the host reported by event.target.
export function guardLabTouches(root){
 const types=['contextmenu','selectstart','dragstart'];
 function guard(event){
  const node=event.composedPath()[0];
  const el=node.nodeType===3?node.parentElement:node;
  if(event.cancelable&&!el?.matches?.(':read-write'))event.preventDefault();
 }
 for(const type of types)root.addEventListener(type,guard,true);
 return ()=>{for(const type of types)root.removeEventListener(type,guard,true)};
}

export function boardControls(wrap){
 const releaseTouches=guardLabTouches(wrap);
 const disposeDivider=wireDivider(wrap);
 const canvas=wrap.querySelector('canvas');
 const header=wrap.querySelector('.lhead');
 const removeSparks=sparks(canvas,!header,wrap);
 const tools=document.createElement('span');
 tools.className='lbtools';
 tools.innerHTML=`
  ${header?`<button type="button" data-surface="controls">${icon(sliders)}Controls</button>`:'<strong>Cabinet view</strong>'}
  <button type="button" data-surface="wood" aria-label="Wooden board" title="Wooden board" aria-pressed="false"><i aria-hidden="true"></i></button>
  <button type="button" data-surface="full" aria-label="Full screen" title="Full screen">${icon(expand)}</button>`;
 if(header)header.insertBefore(tools,header.querySelector('.lsub'));
 else wrap.prepend(tools);
 const get=name=>tools.querySelector('[data-surface='+name+']');
 const wood=get('wood'),full=get('full'),menu=get('controls');
 const doc=wrap.ownerDocument;
 let wide=false,disposed=false;
 function material(useWood){
  canvas.dataset.board=wrap.dataset.board=useWood?'wood':'black';
  wood.setAttribute('aria-pressed',String(useWood));
  wood.title=useWood?'Switch to black board':'Switch to wooden board';
  wrap.dispatchEvent(new Event('boardchange'));
 }
 let useWood=false;
 try{useWood=localStorage.getItem(storageKey)==='wood'}catch{}
 material(useWood);
 function controls(open){
  wrap.classList.toggle('lbmenus',open);
  menu?.setAttribute('aria-expanded',String(open));
 }
 function immersive(enable){
  wide=enable;
  wrap.classList.toggle('lbfull',enable);
  full.innerHTML=icon(enable?shrink:expand);
  full.title=enable?'Exit full screen':'Full screen';
  full.setAttribute('aria-label',full.title);
  controls(false);
 }
 function leave(){
  immersive(false);
  if(doc.fullscreenElement===wrap)doc.exitFullscreen().catch(()=>{});
 }
 // The CSS layout also works on iPhones and embedded pages where the
 // browser may reject or omit the Fullscreen API.
 const changed=()=>{
  if(doc.fullscreenElement!==wrap&&wide)immersive(false);
  else if(doc.fullscreenElement===wrap&&!wide)leave();
 };
 const escape=e=>{
  if(e.key==='Escape'&&wide&&!wrap.querySelector('dialog[open]')){
   e.stopPropagation();leave();
  }
 };
 doc.addEventListener('fullscreenchange',changed);
 doc.addEventListener('keydown',escape,true);
 tools.onclick=e=>{
  const el=e.target.closest('button');if(!el)return;
  e.stopPropagation();
  if(el===wood){
   material(!isWood(wrap));
   try{localStorage.setItem(storageKey,wrap.dataset.board)}catch{}
  }else if(el===menu)controls(!wrap.classList.contains('lbmenus'));
  else if(el===full){
   if(wide)return leave();
   immersive(true);
   if(!doc.fullscreenElement&&wrap.requestFullscreen){
    try{
     wrap.requestFullscreen().then(()=>{if(disposed&&doc.fullscreenElement===wrap)leave()}).catch(()=>{});
    }catch{}
   }
  }
 };
 return ()=>{
  disposed=true;
  releaseTouches();
  disposeDivider?.();
  doc.removeEventListener('fullscreenchange',changed);
  doc.removeEventListener('keydown',escape,true);
  if(wide)leave();
  removeSparks();
  tools.remove();
 };
}

// Practice markings are part of the timber face. Measure the perpendicular
// distance between grid lines in CSS pixels, even when the sheet is tilted.
// Fade the 40 mm lines first, leaving the 200 mm divisions at lower zoom.
export const gridStep=40;
export function boardGrid(scale,cs,sn,cp,sp){
 if(cs*cp<=0)return null;
 const dx=gridStep*scale*Math.abs(cs);
 const dy=dx*Math.abs(cp)/Math.hypot(cs,sn*sp);
 const gap=Math.min(dx,dy);
 const fade=pixels=>Math.min(1,Math.max(0,(pixels-6)/7));
 return gap*5<=6?null:[dx,dy,.29*fade(gap),.42*fade(gap*5)];
}

// A full 18 mm plywood slab. The mounting face sits 1 mm below the
// devices. Round the corners and bevel both veneers.
const front=-1,back=-19;
function slab(m,w,h){
 const radius=9;
 function rim(z,cut){
  const points=[];
  for(let c=0;c<4;c++){
   const x=(c===0||c===3?1:-1)*(w/2-radius);
   const y=(c<2?1:-1)*(h/2-radius);
   for(let j=0;j<=6;j++){
    const t=(c+j/6)*Math.PI/2;
    points.push([x+(radius-cut)*Math.cos(t),y+(radius-cut)*Math.sin(t),z]);
   }
  }
  return points;
 }
 let ring=rim(back,2);
 function face(z,reverse){
  ring.forEach((p,i)=>{
   const q=ring[(i+1)%ring.length];
   m.tri([0,0,z],reverse?q:p,reverse?p:q,reverse?'#efece5':'#ffffff');
  });
 }
 function layer(z,cut,colour){
  const next=rim(z,cut);
  ring.forEach((p,i)=>{
   const j=(i+1)%ring.length;
   m.quad(p,ring[j],next[j],next[i],colour);
  });
  ring=next;
 }
 face(back,true);
 layer(-18.4,.6,'#fffaed');layer(-17,0,'#ecd2b0');
 for(let i=0;i<7;i++)layer(-15+i*2,0,i%2?'#ffe9d0':'#bb936e');
 layer(-1.6,.6,'#f0d5af');layer(front,2,'#fffbee');
 face(front,false);
}
function fixings(m,w,h){
 for(const x of [14-w/2,w/2-14])for(const y of [14-h/2,h/2-14]){
  // Countersunk screw heads and backed washers.
  m.cyl(x,y,front,5.4,.17,'#785137',4.8,20);
  m.cyl(x,y,-.83,4.8,.64,'#a8a29a',4.1,20);
  m.cyl(x,y,-.19,3.9,.14,'#49443b',3.9,20);
  m.screw(x,y,.42,3.37,x*.35+y*.17);
  m.cyl(x,y,back-.45,6,.5,'#62462f',6.4,20);
  m.cyl(x,y,back-.9,5.6,.5,'#acaaa6',6,20);
  m.cyl(x,y,back-2,3.85,1.1,'#747782',4.2,6);
  m.cyl(x,y,back-2.25,2.33,.25,'#c2c3be',2.45,14);
 }
}
// Close-ups without an explicit board use a fixed backing below the
// terminal banks. Zooming and panning must never resize the wood.
export function mountingBoard(mesh,view){
 const {width=420,height=376,x=0,y=0}=view.board||{};
 const id=width+'x'+height;
 const wood=mesh('ply/'+id,m=>slab(m,width,height));
 const metal=mesh('mounts/'+id,m=>fixings(m,width,height));
 return {plate:{key:wood,x,y,finish:-2},screws:{key:metal,x,y}};
}
