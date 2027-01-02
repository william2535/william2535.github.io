import {twistControl} from './lab-core-ui.mjs?findr_release=pair-11';
import {leads,coreNames} from './lab-intruder-circuit.mjs?findr_release=pair-11';
// Use the real screw IDs even for repeated labels. Four positions at
// once leave enough room for fingers on a narrow phone.
export function lensPages(groups){
 const pages=[];
 for(const [bank,pins] of groups.entries()){
  for(let i=0;i<pins.length;i+=4)pages.push({bank,pins:pins.slice(i,i+4)});
 }
 return pages;
}
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const caption=p=>p.label.replace(/^ZONE (\d+) · /,'Z$1 ');
function groupName({pins},i){
 const first=caption(pins[0]),last=caption(pins.at(-1));
 const zones=pins.map(p=>p.label.match(/^Z(\d+) [−+]$/)?.[1]);
 const text=zones.every(Boolean)?'Zones '+zones[0]+'–'+zones.at(-1):first===last?first:first+'  …  '+last;
 return (i+1)+' · '+text;
}
const centre=el=>{
 const r=el.getBoundingClientRect();
 return [r.left+r.width/2,r.top+r.height/2];
};
const colourNames={'#ad6331':'Brown','#1396e8':'Blue',...Object.fromEntries(leads.map((colour,i)=>[colour,coreNames[i]]))};
const coreName=c=>colourNames[c.color]||'Core '+(c.line+1);

export function terminalLens(wrap,stage,{icon,start,read,apply,strip,twist}){
 const dock=document.createElement('div');
 dock.className='lcamera pflenses';
 stage.append(dock);
 const dialog=document.createElement('dialog');
 dialog.className='pflens';
 dialog.setAttribute('aria-label','Panel magnifier');
 dialog.innerHTML=`<header>${icon}<b></b><button type="button" data-lens-close>Done</button></header>
  <nav><button type="button" data-lens-prev aria-label="Previous terminals"><svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg></button>
   <select aria-label="Magnified terminals"></select>
   <button type="button" data-lens-next aria-label="Next terminals"><svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg></button></nav>
  <div class="plwork"><div class="plstrip"></div><div class="plcores"></div><svg class="plleads" aria-hidden="true"></svg></div>
  <div class="plcable"><select aria-label="Magnified cable"></select><span></span><button type="button" data-lens-remove>Disconnect</button></div>
  <div class="plnote"><span role="status"></span><button type="button" data-lens-reveal hidden>Show screw</button></div>`;
 wrap.append(dialog);
 const $=q=>dialog.querySelector(q),rack=$('.plstrip'),cores=$('.plcores'),wires=$('.plleads');
 const jumper=$('nav select'),cables=$('.plcable select'),note=$('.plnote span'),reveal=$('[data-lens-reveal]');
 const markers=new Map();
 let owner,pages,page,run,ends=[],active,drag,guide;
 const twister=twist&&twistControl($('.plwork'),id=>{
  twist.finishTwist(id);render({message:'Both pairs ready · Select a core'});
 });
 const end=()=>ends.find(c=>c.id===active);
 const pinFor=id=>pages.flatMap(g=>g.pins).find(p=>p.id===id);
 const pageOf=id=>id==null?-1:pages.findIndex(g=>g.pins.some(p=>p.id===id));
 const hint=c=>guide?.route?.blocked?null:guide?.ends.get(c?.id);
 const suggestedPin=c=>{
  const h=hint(c);
  return !h||h.status==='correct'?c?.pin:h.pin??h.targets?.[0];
 };
 function nextCore(){
  const suggested=!guide?.route?.blocked&&ends.find(c=>c.id===guide?.next);
  return suggested||ends.find(c=>hint(c)?.status==='wrong')||
   ends.find(c=>c.pin==null&&(!guide||hint(c)?.pin!=null));
 }
 const pinButton=id=>[...rack.children].find(n=>n.dataset.lensPin===id);
 function position(geo,canvas){
  const shown=new Set(),occupied=[];
  if(geo){
   const w=canvas.clientWidth,h=canvas.clientHeight;
   for(const part of geo.objects){
    if(part.type!=='panel'||!geo.pins.some(p=>p.owner===part.id))continue;
    const corners=[-1,1].flatMap(a=>[-1,1].map(b=>geo.project([part.x+a*part.w/2,part.y+b*part.h/2,10])));
    if([c=>c[0]<0,c=>c[1]<0,c=>c[0]>w,c=>c[1]>h].some(test=>corners.every(test)))continue;
    const [u,v]=corners[0],x=clamp(u,28,w-28),y=clamp(v-36,28,h-28);
    // Prefer the timber above the cabinet. Avoid the grid, supply and
    // loose wires even if the top left corner is already off screen.
    // On a short screen, use the narrow gap just below the padlock
    // before falling back onto the case itself.
    const spots=[[x,y],[x,Math.max(y,74)],[x,y+54],[x+52,y],[x-52,y],[28,78],[w/2,28],[28,h-28],[w-28,h-28]];
    const clear=([a,b])=>a>=26&&b>=26&&a<=w-26&&b<=h-26&&
     !(a<114&&b<74)&&!(a>w-132&&b<74)&&!(a>w-85&&b<118)&&
     !occupied.some(([l,t])=>Math.hypot(a-l,b-t)<47)&&
     !geo.loose.some(c=>Math.hypot(a-c.u,b-c.v)<43)&&
     !geo.pins.some(p=>Math.hypot(a-p.u,b-p.v)<32);
    const point=spots.find(clear);
    if(!point)continue;
    occupied.push(point);
    let button=markers.get(part.id);
    if(!button){
     button=document.createElement('button');
     button.type='button';button.dataset.lens=part.id;
     button.setAttribute('aria-label','Magnify panel '+part.id+' terminals');
     button.setAttribute('aria-haspopup','dialog');
     button.innerHTML=icon;button.onclick=()=>open(part.id);
     markers.set(part.id,button);dock.append(button);
    }
    button.style.left=point[0]+'px';button.style.top=point[1]+'px';
    shown.add(part.id);
   }
  }
  for(const [id,button] of markers)if(!shown.has(id)){button.remove();markers.delete(id)}
 }
 function open(id,preferred){
  const {groups,selected,bank,cable}=start(id);
  pages=lensPages(groups);
  if(!pages.length)return;
  owner=id;run=preferred??selected?.run??cable;active=preferred?null:selected?.id;
  page=Math.max(0,pages.findIndex(g=>g.bank===bank));
  $('header b').textContent='Panel '+id+' · Terminals';
  jumper.innerHTML=pages.map((g,i)=>'<option value="'+i+'">'+esc(groupName(g,i))+'</option>').join('');
  dialog.showModal();
  render({follow:true});
  dialog.scrollTop=0;
 }
 function render({message='',follow=false,placed}={}){
  const data=read(owner);
  guide=data.hints?data.guide:null;
  dialog.toggleAttribute('data-guided',!!guide);
  if(!data.runs.some(r=>r.id===run))run=data.runs[0]?.id;
  const cable=data.runs.find(r=>r.id===run);
  ends=data.ends.filter(c=>c.run===run);
  // Keep a mislanded conductor selected so the apprentice can correct it.
  // Page arrows and the bank picker always win over automatic navigation.
  if(placed&&hint(placed)?.status!=='wrong'){
   const next=nextCore();
   if(next){active=next.id;follow=true}
  }
  // Never arm an already fitted core just by switching between cables.
  // Selecting it deliberately, dragging it or correcting a fault still works.
  if(!end())active=nextCore()?.id;
  // A dedicated sounder feed belongs on the output strip even with
  // guidance off. Only follow it on entry or a change of cable.
  const output=follow&&data.guide?.steps.find(e=>e.sounder&&e.owner===owner&&e.run===run);
  const suggested=follow&&hint(end())?pageOf(suggestedPin(end())):output?pageOf(output.actual||output.pin):-1;
  if(suggested>=0)page=suggested;
  jumper.value=String(page);
  $('[data-lens-prev]').disabled=!page;
  $('[data-lens-next]').disabled=page===pages.length-1;
  rack.innerHTML=pages[page].pins.map((p,i)=>{
   const on=data.ends.filter(c=>c.pin===p.id);
   return '<button type="button" data-lens-pin="'+esc(p.id)+'" aria-label="'+esc(p.label)+(on.length?', '+on.length+' connected':'')+'">'+
    '<strong>'+esc(caption(p))+'</strong><span><i style="--turn:'+(i*59+14)+'deg"></i><b></b></span>'+
    '<em>'+on.map(c=>'<i style="background:'+c.color+'"></i>').join('')+'</em></button>';
  }).join('');
  const pending=twist?.needsTwist(cable);
  twister?.show(pending?run:null);
  if(pending){active=null;ends=[]}
  cores.innerHTML=pending?'':!cable?'<small>Route a cable to this panel first.</small>':!cable.stripped?
   '<button type="button" data-lens-strip>Strip ends</button>':ends.map(c=>{
    const label=c.pin==null?'Loose':caption(pinFor(c.pin)??{label:String(c.pin)});
    const name=coreName(c),status=hint(c)?.status;
    const state=status==='wrong'?'Check':status==='correct'?'Correct':status==='pending'?'Pending':'';
    return '<button type="button" data-lens-core="'+esc(c.id)+'" aria-label="'+name+' · core '+(c.line+1)+' · '+esc(label)+
     (state?' · '+state:'')+'"'+(status?' data-lens-state="'+esc(status)+'"':'')+
     ' style="--lead:'+c.color+'"><i></i><strong>'+name+'</strong><small>'+esc(label)+'</small></button>';
   }).join('');
  cables.innerHTML=data.runs.map(r=>'<option value="'+r.id+'">Cable '+r.number+'</option>').join('');
  cables.value=String(run);cables.hidden=!cable;cables.disabled=data.runs.length===1;
  const wrong=ends.filter(c=>hint(c)?.status==='wrong').length;
  const verified=ends.filter(c=>hint(c)?.status==='correct').length;
  $('.plcable span').textContent=!cable?.stripped?'':wrong?wrong+' to check':
   guide?.ready&&verified?verified+' checked':ends.filter(c=>c.pin!=null).length+' / '+ends.length+' fitted';
  highlight(pending?'Hold to twist red with black and yellow with blue.':guide&&cable&&!cable.stripped?'Strip cable '+cable.number+' to expose its cores.':message);
 }
 function instruction(c,h){
  if(!h)return guide?.route?.blocked?guide.message:'';
  const terminal=h.label||pinFor(suggestedPin(c))?.label;
  const lead=[coreName(c),h.role].filter(Boolean).join(' · ');
  if(!terminal)return guide.message||lead;
  if(drag?.moved)return lead+' → '+terminal;
  if(h.status==='correct')return lead+' · '+(pinFor(c.pin)?.label||terminal)+' matches';
  if(h.status==='pending'&&c.pin!=null){
   const next=guide.ends.get(guide.next);
   if(next?.label&&next.part){
    const where=next.owner===owner?'Cable '+next.number+' · '+next.role:next.part;
    return 'Next · '+where+' · '+next.colour+' → '+next.label;
   }
   return guide.message||lead+' · Checks pending';
  }
  return (h.status==='wrong'?'Move ':'')+lead+' → '+terminal;
 }
 function highlight(message){
  const selected=end(),h=hint(selected),preferred=suggestedPin(selected);
  for(const b of cores.querySelectorAll('[data-lens-core]'))b.setAttribute('aria-pressed',String(b.dataset.lensCore===active));
  for(const b of rack.children){
   const landed=!drag?.moved&&selected?.pin===b.dataset.lensPin;
   b.classList.toggle('plfitted',landed);
   const suggested=h&&preferred===b.dataset.lensPin&&!landed;
   b.toggleAttribute('data-lens-target',!!suggested);
   b.toggleAttribute('data-lens-avoid',!!(drag?.moved&&h?.targets?.length&&
    b.classList.contains('plover')&&!h.targets.includes(b.dataset.lensPin)));
   if(landed&&h)b.dataset.lensState=h.status;
   else delete b.dataset.lensState;
  }
  $('[data-lens-remove]').hidden=selected?.pin==null;
  const group=h?pageOf(preferred):-1;
  const show=group>=0&&group!==page;
  const next=h?.status==='pending'&&guide.ends.get(guide.next);
  const change=next?.owner===owner&&next.run!==run;
  reveal.hidden=!show&&!change;
  reveal.textContent=show?'Show screw':'Next cable';
  reveal.value=show?'':change?String(next.run):'';
  note.textContent=instruction(selected,h)||message||(!selected?'Inspect the terminal labels.':selected.pin!=null?
   'Tap a screw to move this core or disconnect it.':'Drag a core or tap a screw to connect.');
  drawLeads();
 }
 function drawLeads(){
  if(!dialog.open)return;
  const r=wires.getBoundingClientRect();
  let svg='';
  for(const [i,c] of ends.entries()){
   const moving=drag?.moved&&drag.id===c.id;
   const target=pinButton(c.pin);
   if(!target&&!moving)continue;
   const [x,y]=centre(cores.children[i].querySelector('i'));
   const [u,v]=moving?[drag.x,drag.y]:centre(target.querySelector('b'));
   const a=x-r.left,b=y-r.top,l=u-r.left,t=v-r.top;
   const d='M'+a+' '+b+' C'+a+' '+(b-44)+' '+l+' '+(t+44)+' '+l+' '+t;
   svg+='<path d="'+d+'" stroke="#021612" stroke-width="11"/><path d="'+d+'" stroke="'+c.color+
    '" stroke-width="8"/><path d="'+d+'" transform="translate(-1.5 0)" stroke="#ffffff44" stroke-width="2"/>';
  }
  wires.innerHTML=svg;
 }
 function choose(id){
  active=id;
  const index=pageOf(suggestedPin(end()));
  if(index>=0&&index!==page){page=index;render()}else highlight();
 }
 function attach(pin){
  const c=end();
  if(!c||pin?.id===c.pin){
   highlight(pin?pin.label+(c?' · Already connected':' · Choose a core first.'):'Choose a core first.');
   return;
  }
  if(!apply(c,pin,pages[page].bank))return;
  render({placed:pin&&c,message:coreName(c)+(pin?' connected to '+pin.label:' disconnected')+'.'});
 }
 function jump(i){page=clamp(i,0,pages.length-1);render()}
 jumper.onchange=()=>jump(Number(jumper.value));
 cables.onchange=()=>{run=Number(cables.value);active=null;render({follow:true})};
 dialog.onclick=e=>{
  e.stopPropagation();
  const target=e.target.closest('button');
  if(e.target===dialog){
   const r=dialog.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
  }
  if(!target)return;
  const d=target.dataset;
  if(d.lensClose!=null)dialog.close();
  if(d.lensPrev!=null)jump(page-1);
  if(d.lensNext!=null)jump(page+1);
  if(d.lensReveal!=null){
   if(reveal.value){run=Number(reveal.value);active=null;render({follow:true})}
   else jump(pageOf(suggestedPin(end())));
  }
  if(d.lensCore!=null)choose(d.lensCore);
  if(d.lensPin!=null)attach(pages[page].pins.find(p=>p.id===d.lensPin));
  if(d.lensRemove!=null)attach(null);
  if(d.lensStrip!=null){
   const id=owner,cable=run;
   dialog.close();strip(cable,()=>open(id,cable));
  }
 };
 cores.onpointerdown=e=>{
  const button=e.target.closest('[data-lens-core]');
  if(!button||!e.isPrimary||e.button!==0||drag)return;
  drag={id:button.dataset.lensCore,x:e.clientX,y:e.clientY,pointer:e.pointerId};
  button.setPointerCapture(e.pointerId);
 };
 function targetAt(x,y){
  return [...rack.children].find(b=>{
   const r=b.getBoundingClientRect();
   return x>=r.left-1&&x<=r.right+1&&y>=r.top&&y<=r.bottom+14;
  });
 }
 cores.onpointermove=e=>{
  if(!drag||drag.pointer!==e.pointerId)return;
  const x=e.clientX,y=e.clientY;
  if(!drag.moved&&Math.hypot(x-drag.x,y-drag.y)<5)return;
  active=drag.id;
  Object.assign(drag,{x,y,moved:true});
  const over=targetAt(x,y);
  for(const b of rack.children)b.classList.toggle('plover',b===over);
  highlight(over?'Release on '+over.getAttribute('aria-label'):'Drag to a screw');
 };
 function stop(e){
  if(!drag||drag.pointer!==e.pointerId)return;
  const over=e.type==='pointerup'&&targetAt(e.clientX,e.clientY),moved=drag.moved;
  drag=null;
  if(moved){
   for(const b of rack.children)b.classList.remove('plover');
   if(over)attach(pages[page].pins.find(p=>p.id===over.dataset.lensPin));
   else render();
   drawLeads();
  }
 }
 cores.onpointerup=cores.onpointercancel=cores.onlostpointercapture=stop;
 dialog.onclose=()=>{drag=null;twister?.show(null)};
 const watcher=new ResizeObserver(drawLeads);
 watcher.observe($('.plwork'));
 return {position,dispose(){twister?.dispose();watcher.disconnect();if(dialog.open)dialog.close();dialog.remove();dock.remove()}};
}
