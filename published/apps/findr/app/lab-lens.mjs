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
const colourNames={'#ad6331':'Brown','#1396e8':'Blue','#d93033':'Red','#262838':'Black',
 '#f5c423':'Yellow','#17b677':'Green','#268ee0':'Blue','#edeee2':'White'};

export function terminalLens(wrap,stage,{icon,start,read,apply,strip}){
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
  <div class="plnote" role="status"></div>`;
 wrap.append(dialog);
 const $=q=>dialog.querySelector(q),rack=$('.plstrip'),cores=$('.plcores'),wires=$('.plleads');
 const jumper=$('nav select'),cables=$('.plcable select'),note=$('.plnote');
 const markers=new Map();
 let owner,pages,page,run,ends=[],active,drag;
 const end=()=>ends.find(c=>c.id===active);
 const pinFor=c=>pages.flatMap(g=>g.pins).find(p=>p.id===c.pin);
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
  render();
  dialog.scrollTop=0;
 }
 function render(message=''){
  const data=read(owner);
  if(!data.runs.some(r=>r.id===run))run=data.runs[0]?.id;
  const cable=data.runs.find(r=>r.id===run);
  ends=data.ends.filter(c=>c.run===run);
  if(!end())active=ends.find(c=>c.pin==null)?.id??ends[0]?.id;
  jumper.value=String(page);
  $('[data-lens-prev]').disabled=!page;
  $('[data-lens-next]').disabled=page===pages.length-1;
  rack.innerHTML=pages[page].pins.map((p,i)=>{
   const on=data.ends.filter(c=>c.pin===p.id);
   return '<button type="button" data-lens-pin="'+esc(p.id)+'" aria-label="'+esc(p.label)+(on.length?', '+on.length+' connected':'')+'">'+
    '<strong>'+esc(caption(p))+'</strong><span><i style="--turn:'+(i*59+14)+'deg"></i><b></b></span>'+
    '<em>'+on.map(c=>'<i style="background:'+c.color+'"></i>').join('')+'</em></button>';
  }).join('');
  cores.innerHTML=!cable?'<small>Route a cable to this panel first.</small>':!cable.stripped?
   '<button type="button" data-lens-strip>Strip ends</button>':ends.map(c=>{
    const label=c.pin==null?'Loose':caption(pinFor(c));
    const name=colourNames[c.color]||'Core '+(c.line+1);
    return '<button type="button" data-lens-core="'+esc(c.id)+'" aria-label="'+name+' · core '+(c.line+1)+' · '+esc(label)+
     '" style="--lead:'+c.color+'"><i></i><strong>'+name+'</strong><small>'+esc(label)+'</small></button>';
   }).join('');
  cables.innerHTML=data.runs.map(r=>'<option value="'+r.id+'">Cable '+r.number+'</option>').join('');
  cables.value=String(run);cables.hidden=!cable;cables.disabled=data.runs.length===1;
  $('.plcable span').textContent=cable?.stripped?ends.filter(c=>c.pin!=null).length+' / '+ends.length+' fitted':'';
  highlight(message);
 }
 function highlight(message){
  const selected=end();
  for(const b of cores.querySelectorAll('[data-lens-core]'))b.setAttribute('aria-pressed',String(b.dataset.lensCore===active));
  for(const b of rack.children)b.classList.toggle('plfitted',selected?.pin===b.dataset.lensPin);
  $('[data-lens-remove]').hidden=selected?.pin==null;
  note.textContent=message||(!selected?'Inspect the terminal labels.':selected.pin!=null?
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
  const pin=end()?.pin;
  const index=pin==null?-1:pages.findIndex(g=>g.pins.some(p=>p.id===pin));
  if(index>=0&&index!==page){page=index;render()}else highlight();
 }
 function attach(pin){
  const c=end();
  if(!c||pin?.id===c.pin){
   note.textContent=pin?pin.label+(c?' · Already connected':''):'Choose a core first.';
   return;
  }
  if(!apply(c,pin,pages[page].bank))return;
  const other=ends.find(e=>e.id!==c.id&&e.pin==null);
  active=pin&&other?other.id:c.id;
  render((colourNames[c.color]||'Core '+(c.line+1))+(pin?' connected to '+pin.label:' disconnected')+'.');
 }
 function jump(i){page=clamp(i,0,pages.length-1);render()}
 jumper.onchange=()=>jump(Number(jumper.value));
 cables.onchange=()=>{run=Number(cables.value);active=null;render()};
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
 dialog.onclose=()=>{drag=null};
 const watcher=new ResizeObserver(drawLeads);
 watcher.observe($('.plwork'));
 return {position,dispose(){watcher.disconnect();if(dialog.open)dialog.close();dialog.remove();dock.remove()}};
}
