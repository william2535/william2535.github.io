import {lessonHold} from './academy-hold.mjs';
// The teaching overlay is a sibling of the simulator, never a replacement key.
// Each cue names the evidence in a real rendered frame. The last stop remains
// marked for reading. Missing or hidden controls never get a guessed position.
const pref='findr.academy.tutor-pointer.v1';
export function pointerOn(){try{return localStorage.getItem(pref)!=='off';}catch{return true;}}
export function savePointer(on){try{localStorage.setItem(pref,on?'on':'off');}catch{}}
const display='.vp-display',labels='.vp-soft-labels',lamps='.vap-indicators';
const areas={brand:'.vap-brand',lcd:display,indicators:lamps,labels,functions:'.vp-function',state:'.vap-state'};
const lamp=name=>'[data-plus-lamp="'+name+'"]';
const line=n=>'[data-plus-lines] p:nth-child('+n+')';
const soft=n=>labels+' span:nth-child('+n+')';
const f=n=>'[data-ak="f'+n+'"]';
const state=n=>'.vap-state span:nth-child('+n+')';
// An ordered pair means “look here, then compare with this”. Use the visible
// model line on the LCD, since the outer door only says “Vigilon Plus”.
export const lessonStops=[
 [[line(3)], [lamp('Power'),'[data-plus-title]'], [labels,'.vp-function'], [lamps,display]],
 [[line(1),line(2)], [line(4)], [lamp('Fault'),lamp('Disablement')], [soft(1),soft(2)]],
 [[labels], [soft(3),f(3)], [line(1)], [line(1)]],
 [[labels], [soft(1),soft(3)], [line(2)], [line(2),soft(2)]],
 [[display], [lamp('Test'),state(2)], [state(1),state(2)], [state(1),state(2)]],
 [[line(1),line(2)], [line(2)], [line(2),line(4)], [line(5)]],
 // Recorded samples show the demo location on row five and the event wording on row six.
 [[line(2)], [line(2)], [line(6)], [line(2),line(6)]],
 [[line(3)], [line(2),line(4)], [line(1)]]
];
// Fraction of each narrated explanation at which the second detail is
// mentioned. The closing cue can revisit the first detail, for example
// “Spot the green Power light”. Using playback position also follows seeks.
export const lessonTiming=[
 [null,[.36,.85],[.55],[.6]],
 [[.56,.83],null,[.31],[.29]],
 [null,[.83],null,null],
 [null,[.72],null,[.36]],
 [null,[.68],[.31],[.52]],
 [[.38],null,[.57],null],
 [null,null,null,[.56]],
 [null,[.61],null]
];
export function teachingIndex(length,breaks,fraction,elapsed,speed=1){
 if(length<2)return 0;
 if(fraction===null)return Math.min(length-1,Math.floor(elapsed*speed/3300));
 if(length===2&&breaks.length===2&&fraction>=breaks[1])return 0;
 let index=0;
 while(index+1<length&&fraction>=(breaks[index]??(index+1)/length))index++;
 return index;
}
const visible=el=>{const r=el?.getBoundingClientRect();return !!(r&&r.width>0&&r.height>0);};
export function pointerTarget(panel,area,caption='',selector=''){
 const exact=panel.querySelector('.vap-target');
 if(visible(exact))return exact;
 const chosen=selector&&panel.querySelector(selector);
 if(chosen&&visible(chosen))return chosen;
 if(area==='indicators'){
  const items=[...panel.querySelectorAll('[data-plus-lamp]')].sort((a,b)=>b.dataset.plusLamp.length-a.dataset.plusLamp.length);
  const name=items.find(el=>caption.split('\n')[0].toLowerCase().includes(el.dataset.plusLamp.toLowerCase())&&visible(el));
  if(name)return name;
 }
 const target=panel.querySelector(areas[area]||display);
 return visible(target)?target:panel.querySelector(display);
}

// A small hard-hat tutor. The face turns towards the subject. The sleeve,
// glove and pointer pivot at the shoulder, ending outside the target's text.
const character=`<g class="vap-tutor-avatar" stroke="#111722" stroke-linejoin="round" stroke-width="1.8">
 <path fill="#1b293b" d="M-19 19v-5Q-18 5-9 4H9q9 3 10 10v5Q1 24-19 19Z"/>
 <path fill="#ffdb32" d="M-14 7l6-2 5 16-7-1Zm29 0-6-2-5 16 7-1Z"/>
 <path stroke="#fff5c9" d="m-13 14 7 1m13 0 7-1"/>
 <rect x="-16" y="-13" width="33" height="25" rx="11" fill="#151d2b" stroke="#fef5c8"/>
 <path fill="#ffda20" d="M-16-10q0-14 16-14t16 14Z"/>
 <path fill="#fff6c4" d="M-3-15v-9h6v9" stroke-width="1.4"/>
 <path d="M-18-12q17-2 36 0v4h-36Z" fill="#ffeb72"/>
 <g stroke="#fff" stroke-width="3.6" stroke-linecap="round" class="vap-eyes"><path d="M-4-2v2m13-2v2"/></g>
 <path d="M-1 5q4 4 8 0" stroke="#ffdd30" stroke-linecap="round" fill="none" class="vap-smile"/>
</g>`;
export const tutorIcon=`<svg class="fa-tutor" aria-hidden="true" viewBox="-27 -27 54 54">${character}</svg>`;
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const hits=(x,y,half,b)=>x+half>b.left&&x-half<b.right&&y+half>b.top&&y-half<b.bottom;

// Score free locations around the target. Prefer a short reach which doesn't
// cross any controls. On a packed keyboard, use the empty strip above it.
export function pointerPose(w,h,t,blocks,viewport=null){
 const cx=(t.left+t.right)/2,cy=(t.top+t.bottom)/2;
 let best=null;
 for(const size of [48,38]){
  const half=size/2+3;
  if(w<2*half||h<2*half)continue;
  const test=(x,y)=>{
   x=clamp(x,half,w-half);y=clamp(y,half,h-half);
   if(hits(x,y,half+8,t)||blocks.some(b=>hits(x,y,half,b)))return;
   const tx=clamp(x,t.left,t.right),ty=clamp(y,t.top,t.bottom);
   const dx=tx-x,dy=ty-y,len=Math.hypot(dx,dy);
   const ux=dx/len,uy=dy/len;
   let cost=len+(48-size)*2+Math.max(0,y-cy)*.16;
   // Prefer the visible side of a diagram on compact phones. Preserve
   // geometry when the panel itself is offscreen or in a zoomed canvas.
   if(viewport&&(y-half<viewport.top||y+half>viewport.bottom))cost+=h+400;
   if(best&&cost>=best.cost)return;
   for(let n=half;n<len-4;n+=9){
    if(blocks.some(b=>hits(x+ux*n,y+uy*n,1,b)))cost+=14;
    if(best&&cost>=best.cost)return;
   }
   best={x,y,size,ux,uy,len,cost,tx:tx-ux*3,ty:ty-uy*3};
  };
  for(const gap of [half+17,half+37,half+72,half+126]){
   for(const y of [cy,t.top-gap,t.bottom+gap]){
    test(t.left-gap,y);test(t.right+gap,y);
   }
   for(const x of [cx,t.left+half,t.right-half]){
    test(x,t.top-gap);test(x,t.bottom+gap);
   }
  }
  if(!best||best.cost>96){
   for(let y=half;y<h;y+=18)for(let x=half;x<w;x+=22)test(x,y);
   test(cx,half);test(cx,h-half);
  }
  if(best&&best.cost<80)break;
 }
 return best;
}
// Break a long leader behind other keys and captions so their text stays
// readable. Intersect the line with the inset rectangles in parameter space.
export function leaderPath(x,y,tx,ty,obstacles){
 const dx=tx-x,dy=ty-y,gaps=[];
 for(const b of obstacles){
  let a=0,z=1;
  for(const [v,d,min,max] of [[x,dx,b.left,b.right],[y,dy,b.top,b.bottom]]){
   const inset=Math.min(5,(max-min)*.16);
   if(Math.abs(d)<.001){if(v<min+inset||v>max-inset)z=-1;continue;}
   const first=(min+inset-v)/d,last=(max-inset-v)/d;
   a=Math.max(a,Math.min(first,last));z=Math.min(z,Math.max(first,last));
  }
  if(a<z)gaps.push([a,z]);
 }
 let cursor=0,path='';
 const xy=t=>[x+dx*t,y+dy*t].join(' ');
 for(const [a,z] of gaps.sort((a,b)=>a[0]-b[0]).concat([[1,1]])){
  if(a>cursor)path+='M'+xy(cursor)+'L'+xy(a);
  cursor=Math.max(cursor,z);
 }
 return path;
}
const obstacle='[data-tutor-obstacle],[data-tutor-avoid],.vap-script :is(h1,h2,h3,h4,p,legend,figcaption,small,.ar-claim,.ar-result,.av-bar,.ep-art,.ag-copy,.ag-views,.ar-evidence,.ag-teach figure>svg),.ar-cue-host :is(strong,b,figure),.bs-question :is(h3,p,strong),.vap-picture>figure,.vap-picture>.ep-art,.vap-picture>svg,button,select,summary,input,header,.vp-inert,.vp-display,.vp-zone-strip,.vp-lamp,.vp-bottom,.vap-brand,.vap-state,.vap-access,.training-panel-note,.training-panel-indicators,.training-lcd,.gent-screen,.mx-leds,.mx-printed,.xfp-lamp,.at-practice-card,.training-board-visual [class*="lcd"],.training-board-visual [class*="display"],.training-board-visual [class*="readout"],.training-board-visual [class*="indicator"],.training-board-visual [class*="brand"],.training-board-visual [role="status"],.ad-fixture,figcaption,img:not(.xfp-source-fascia),.at-example>*:not(.vap-tutor-pointer)';
function readingBounds(){
 const bar=document.querySelector('body > header.header')?.getBoundingClientRect();
 return {top:bar&&bar.top<24?Math.max(bar.bottom,0):0,bottom:window.visualViewport?.height||window.innerHeight};
}
function place(panel,target,overlay){
 const rect=overlay.getBoundingClientRect(),{width:w,height:h}=rect;
 if(w<60||h<20)return false;
 const box=el=>{
  const b=el.getBoundingClientRect();
  return {left:b.left-rect.left,right:b.right-rect.left,top:b.top-rect.top,bottom:b.bottom-rect.top};
 };
 // An inline phrase may wrap over more than one line. Draw a tight
 // outline on each line so neighbouring words never appear selected.
 const lines=target.getClientRects?.().length>1&&getComputedStyle(target).display==='inline'?
  Array.from(target.getClientRects(),b=>({left:b.left-rect.left,right:b.right-rect.left,top:b.top-rect.top,bottom:b.bottom-rect.top}))
   .filter(b=>b.right-b.left>1&&b.bottom>b.top):[];
 if(!lines.length)lines.push(box(target));
 const t=lines[0];
 if(t.right<=0||t.bottom<=0||t.left>=w||t.top>=h)return false;
 const blocks=Array.from(panel.querySelectorAll(obstacle)).filter(el=>el!==target&&!target.contains(el));
 const obstacles=[],crossings=[];
 for(const el of blocks){
  const b=box(el);
  if(b.right<=b.left||b.bottom<=b.top)continue;
  obstacles.push(b);
  if(!el.contains(target)&&!el.hasAttribute('data-tutor-transparent'))crossings.push(b);
 }
 obstacles.push(...lines.slice(1));
 let viewport=null;
 if(panel.classList.contains('vap-script')){
  const {top,bottom}=readingBounds();
  if(rect.top+t.top>=top&&rect.top+t.bottom<=bottom){
   viewport={top:top-rect.top,bottom:bottom-rect.top};
  }
 }
 const pose=pointerPose(w,h,t,obstacles,viewport);
 if(!pose&&!panel.classList.contains('vap-room')){
  panel.classList.add('vap-room');return place(panel,target,overlay);
 }
 const svg=overlay.firstElementChild;
 svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
 const ring=lines.map(t=>{
 const pad=Math.min(lines.length>1?1:3,(t.bottom-t.top)/6);
 const x1=Math.max(1,t.left-pad),y1=Math.max(1,t.top-pad);
 const width=Math.min(w-1,t.right+pad)-x1,height=Math.min(h-1,t.bottom+pad)-y1;
 return `<rect class="vap-spot" x="${x1}" y="${y1}" width="${width}" height="${height}" rx="${Math.min(8,height/4)}" />`;
 }).join('');
 if(!pose){svg.innerHTML=ring;return true;}
 const {x,y,size,ux,uy,tx,ty}=pose;
 const flip=ux<0?-1:1;
 const vertical=Math.abs(ux)<.66;
 const side=x<w/2?1:-1;
 const handSide=vertical?side:flip;
 const ax=x+handSide*size*(vertical ? .53 : .65);
 const ay=y+size*(vertical?uy*.45:uy*.48+.12);
 const handAngle=Math.atan2(ty-ay,tx-ax)*180/Math.PI;
 const elbow=x+handSide*size*.56;
 const arm=`<g class="vap-arm">
   <path d="M${x+handSide*11} ${y+size*.28} Q${elbow} ${y+size*.37} ${ax} ${ay}" fill="none" stroke="#121b28" stroke-width="10"/>
   <path d="M${x+handSide*11} ${y+size*.28} Q${elbow} ${y+size*.37} ${ax} ${ay}" fill="none" stroke="#ffda29" stroke-width="6"/>
   <g transform="translate(${ax} ${ay}) rotate(${handAngle})"><path d="M-5-4Q-3-7 1-5h8q4 2 0 4H5Q7 5 1 6h-5Z" stroke="#151922" stroke-width="1.6" fill="#fff9e1"/></g>
  </g>`;
 svg.innerHTML=ring+`<g class="vap-guide">
   <path class="vap-tutor-leader" d="${leaderPath(ax,ay,tx,ty,panel.classList.contains('vap-picture')?[]:crossings)}" pathLength="1"/>
   ${arm}
   <g transform="translate(${x} ${y}) scale(${handSide*size/48} ${size/48}) rotate(${uy*7})">${character}</g>
   <circle cx="${tx}" cy="${ty}" r="3" fill="#fff49b" stroke="#161719" stroke-width="1.5"/>
  </g>`;
 return true;
}

// Keep the position live through zoom, key tray expansion and rotation. No
// document listeners or timers outlive the frame that requested a cue.
export function teachPointer(panel,{area='',caption='',stops=[],target,targets,voice,guided=false,breaks=[],script=null}={}){
 if(!panel||!pointerOn())return ()=>{};
 const nodes=targets|| (target?[target]:(stops.length?stops:['']).map(s=>pointerTarget(panel,area,caption,s)));
 const list=script?nodes:[...new Set(nodes.filter(Boolean))];
 if(!list.length)return ()=>{};
 panel.classList.add('vap-present');
 const overlay=document.createElement('div');
 overlay.className='vap-tutor-pointer';overlay.setAttribute('aria-hidden','true');
 overlay.innerHTML='<svg width="100%" height="100%" preserveAspectRatio="none"></svg>';
 panel.append(overlay);
 let current=-2,request=0,elapsed=0,last=performance.now(),timer;
 let shown=-2,manualUntil=0,scrollFrame=0;
 const handScroll=()=>{manualUntil=performance.now()+5500;};
 function followReading(index,active){
  if(!active){shown=-2;return;}
  if(shown===index)return;
  shown=index;
  cancelAnimationFrame(scrollFrame);
  const el=list[index];
  if(!el)return;
  scrollFrame=requestAnimationFrame(()=>{
   if(!el.isConnected||!voice?.speaking||document.hidden||performance.now()<manualUntil)return;
   if(window.visualViewport?.scale>1.05||!visible(el))return;
   const r=el.getBoundingClientRect(),{top,bottom}=readingBounds();
   const actor=overlay.querySelector('.vap-tutor-avatar')?.getBoundingClientRect();
   let first=Math.min(r.top,actor?.top??r.top),last=Math.max(r.bottom,actor?.bottom??r.bottom);
   if(last-first>bottom-top-38){first=r.top;last=r.bottom;}
   if((first<top+6||last>bottom-6)&&last-first<bottom-top-12){
    const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const distance=(first+last-top-bottom)/2;
    window.scrollBy({top:distance,behavior:reduce?'instant':'smooth'});
   }
  });
 }
 const repaint=()=>{
  request=0;
  const el=list[current];
  if(!panel.isConnected)return;
  overlay.style.visibility=visible(el)&&place(panel,el,overlay)?'visible':'hidden';
 };
 const refresh=()=>{if(!request)request=requestAnimationFrame(repaint);};
 const sync=()=>{
  const now=performance.now(),speaking=!!voice?.speaking;
  const paused=!!voice?.busy&&!speaking;
  if(!document.hidden&&!paused)elapsed+=Math.min(350,now-last);
  last=now;
  const progress=panel.closest('.fa-academy,.ag-general,.ar-deck,.ep-deck,.training-page')?.querySelector('.av-playback progress');
  const fraction=progress&&progress.max>1?progress.value/progress.max:null;
  let index,follow;
  if(script){
   const {speech,plan,silent}=script;
   const clock=voice?.positionFor?.(speech);
   if(clock!=null){
    index=cueAt(plan,clock);
    followReading(index,speaking);
    follow=!!voice?.busy;
   }else if(!voice?.positionFor&&fraction!==null){
    index=cueAt(plan,fraction*speech.length);
    follow=!!voice?.busy;
   }else{
    index=0;
    while(index+1<plan.length&&elapsed*(voice?.speed||1)>=silent[index+1])index++;
    follow=index<plan.length-1;
   }
  }else{
   index=teachingIndex(list.length,breaks,fraction,elapsed,voice?.speed||1);
   follow=list.length>1&&(fraction===null?index<list.length-1:voice?.busy);
  }
  if(script&&!speaking)shown=-2;
  overlay.classList.toggle('is-speaking',speaking);
  overlay.classList.toggle('is-resting',guided&&!speaking&&!paused&&elapsed>=2300);
  if(index!==current){
   if(script)list[current]?.removeAttribute('data-tutor-current');
   current=index;
   if(script)list[current]?.setAttribute('data-tutor-current','');
   if(script){
    overlay.dataset.cueIndex=String(index);
    overlay.dataset.cueCount=String(list.length);
    overlay.dataset.cueOffset=String(script.plan[index]?.at??-1);
   }
   repaint();
  }
  clearTimeout(timer);
  if(panel.isConnected&&(follow||(guided&&elapsed<2400)||paused))timer=setTimeout(sync,speaking?55:160);
 };
 const observer=typeof ResizeObserver==='function'?new ResizeObserver(refresh):null;
 observer?.observe(panel);list.filter(Boolean).forEach(el=>observer?.observe(el));
 if(script)for(const name of ['wheel','touchmove'])window.addEventListener(name,handScroll,{passive:true});
 window.addEventListener('resize',refresh);
 window.addEventListener('findr-tutor-speaking',sync);
 panel.addEventListener('scroll',refresh,true);
 panel.addEventListener('toggle',refresh,true);
 sync();
 return ()=>{
  clearTimeout(timer);cancelAnimationFrame(request);observer?.disconnect();
  cancelAnimationFrame(scrollFrame);
  if(script)for(const name of ['wheel','touchmove'])window.removeEventListener(name,handScroll);
  window.removeEventListener('resize',refresh);
  window.removeEventListener('findr-tutor-speaking',sync);
  panel.removeEventListener('scroll',refresh,true);
  panel.removeEventListener('toggle',refresh,true);
  if(script)list[current]?.removeAttribute('data-tutor-current');
  overlay.remove();panel.classList.remove('vap-present','vap-room');
 };
}

// A cue is anchored in the actual voice-bar text. This keeps a repeated
// mention distinct and lets a withheld question explicitly end the gesture.
export function cuePlan(speech,stops){
 const source=String(speech||'');
 const fold=s=>s.toLowerCase().replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/[–—‑]/g,'-');
 const text=fold(source);
 const ordered=new Map();
 for(const [target,phrase='',occurrence=0] of stops){
  let at=phrase;
  if(typeof phrase==='string'){
   const term=fold(phrase);at=-1;
   for(let n=0;n<=occurrence;n++){
    at=text.indexOf(term,n?at+term.length:0);
    if(at===-1)break;
   }
  }
  if(!Number.isInteger(at)||at<0||at>source.length||target===undefined)continue;
  ordered.set(at,target);
 }
 const plan=[];
 for(const at of [...ordered.keys()].sort((a,b)=>a-b)){
  const target=ordered.get(at);
  if(plan.length&&plan.at(-1).target===target)continue;
  plan.push({at,target});
 }
 return plan;
}

export function cueAt(plan,offset){
 let lo=0,hi=plan.length;
 while(lo<hi){
  const mid=(lo+hi)>>1;
  if(plan[mid].at<=offset)lo=mid+1;else hi=mid;
 }
 return lo-1;
}
function readSchedule(plan,speech){
 let ms=0;
 return plan.map(({at},i)=>{
  const start=ms;
  const count=speech.slice(at,plan[i+1]?.at).trim().split(/\s+/).length;
  ms+=Math.max(1600,Math.min(4600,count*275));
  return start;
 });
}
const presentations=new WeakMap();
export function presentCues(root,host,voice,speech,stops,{guided=false,toggle=false}={}){
 if(!host?.ownerDocument||!root||!stops?.length)return ()=>{};
 presentations.get(host)?.();
 const plan=cuePlan(speech,stops);
 if(!plan.some(s=>s.target))return ()=>{};
 const silent=readSchedule(plan,speech);
 let clear=()=>{},button,hold,closed=false;
 host.classList.add('vap-script');
 if(toggle){
  hold=lessonHold(root,host,speech);
  if(hold)host.append(hold);
  button=document.createElement('button');
  button.type='button';button.className='vap-picture-toggle';
  button.addEventListener('click',flip);
  host.append(button);
 }
 function flip(){savePointer(!pointerOn());paint();}
 function paint(){
  clear();
  const on=pointerOn();
  if(button){
   button.setAttribute('aria-pressed',String(on));button.textContent=on?'Hide tutor':'Show tutor';
   host.classList.toggle('vap-room',on);
  }
  clear=on?teachPointer(host,{voice,guided,targets:plan.map(s=>s.target),script:{plan,silent,speech}}):()=>{};
 }
 const observer=new MutationObserver(()=>{
  if(!host.isConnected||!root.isConnected||root.hidden||button&&!button.isConnected)dispose();
 });
 function dispose(){
  if(closed)return;
  closed=true;observer.disconnect();clear();button?.remove();hold?.remove();
  host.classList.remove('vap-script','vap-room');
  presentations.delete(host);
 }
 presentations.set(host,dispose);
 paint();
 // Watch only the ancestry of the host. A redraw of a single slide must
 // dispose of its observer even if the route container itself is replaced.
 for(let ancestor=host;ancestor&&ancestor!==document;ancestor=ancestor.parentNode){
  observer.observe(ancestor,{childList:true,attributes:true,attributeFilter:['hidden']});
 }
 return dispose;
}
