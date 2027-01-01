// Repeatable birch grain. One tile is generated locally on first use and
// shared by the GPU and software renderers, including in the offline app.
const size=512;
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
 const fibre=field(16,256),pore=field(64,512),speck=field(256,512);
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
const arrows='M2 12h20M12 2v20M6 8l-4 4 4 4M18 8l4 4-4 4M8 6l4-4 4 4M8 18l4 4 4-4';
const sliders='M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10M7 4h4v4H7zM13 10h4v4h-4zM7 16h4v4H7z';
export const isWood=wrap=>wrap.dataset?.board==='wood';
export const dragPans=wrap=>isWood(wrap)||wrap.classList.contains('lbpan');

export function boardControls(wrap){
 const canvas=wrap.querySelector('canvas');
 const header=wrap.querySelector('.lhead');
 const tools=document.createElement('span');
 tools.className='lbtools';
 tools.innerHTML=`
  ${header?`<button type="button" data-surface="controls">${icon(sliders)}Controls</button>`:'<strong>Cabinet view</strong>'}
  <button type="button" data-surface="pan" aria-label="Pan board" title="Pan board" aria-pressed="false">${icon(arrows)}</button>
  <button type="button" data-surface="wood" aria-label="Wooden board" title="Wooden board" aria-pressed="false"><i aria-hidden="true"></i></button>
  <button type="button" data-surface="full" aria-label="Full screen" title="Full screen">${icon(expand)}</button>`;
 if(header)header.insertBefore(tools,header.querySelector('.lsub'));
 else wrap.prepend(tools);
 const get=name=>tools.querySelector('[data-surface='+name+']');
 const wood=get('wood'),full=get('full'),pan=get('pan'),menu=get('controls');
 const doc=wrap.ownerDocument;
 let wide=false,disposed=false;
 function panning(on){
  wrap.classList.toggle('lbpan',on);
  pan.setAttribute('aria-pressed',String(on));
  pan.title=on?'Return to 360° rotation':'Pan board';
 }
 function material(useWood){
  canvas.dataset.board=wrap.dataset.board=useWood?'wood':'black';
  wood.setAttribute('aria-pressed',String(useWood));
  wood.title=useWood?'Switch to black board':'Switch to wooden board';
  pan.hidden=useWood;
  panning(false);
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
  }else if(el===pan)panning(!dragPans(wrap));
  else if(el===menu)controls(!wrap.classList.contains('lbmenus'));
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
  doc.removeEventListener('fullscreenchange',changed);
  doc.removeEventListener('keydown',escape,true);
  if(wide)leave();
  tools.remove();
 };
}

// Convert a screen drag back to board coordinates. Looking from behind
// reverses an axis. Limit the gain when the board is nearly edge-on.
export function panDelta(wrap,view,dx,dy,scale){
 if(isWood(wrap))return [dx/scale,dy/scale];
 const stable=c=>Math.sign(c||1)*Math.max(.28,Math.abs(c));
 const u=dx/(scale*stable(Math.cos(view.yaw)));
 return [u,(dy/scale-u*Math.sin(view.yaw)*Math.sin(view.pitch))/stable(Math.cos(view.pitch))];
}
