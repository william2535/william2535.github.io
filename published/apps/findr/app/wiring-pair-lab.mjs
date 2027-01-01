import {pairSpec} from './wiring-pairs.mjs';
import {renderPair} from './wiring-pair-scene.mjs';
import {preparePair} from './wiring-device-view.mjs';

const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
const btn=(k,t)=>`<button type="button" data-pair="${k}">${t}</button>`;
const blank=()=>({mode:'3d',focus:-1,start:null,hint:false,done:[],misses:0,hints:0,drag:null,feedback:null,connections:{}});
export function createPairLab(entry,examples,legacy){
  const drawing=pairSpec(entry,examples);
  if(!drawing)return legacy;
  let model=drawing;
  const state=blank(), photo=new Image();
  photo.src='./'+entry.image;
  let view={frame:model.view,pitch:.38,yaw:-.12},zoom=-1,dispose=()=>{},other=false;
  const pin=(wire,side)=>model.points[side][wire.ends[side]];
  const routeLabel=w=>model.single?pin(w,0).name:`${pin(w,0).name} → ${pin(w,1).name}`;
  const complete=()=>model.single?['All points found','Every marked position matches this drawing.','#52e1b2']:
    [model.schematic?'Circuit traced':'Both devices connected','All the links match this example.','#52e1b2'];
  function mount(root,openPage){
    dispose();
    if(other) {
      root.onclick=null;
      const inner=document.createElement('section');
      inner.className='wp-other';root.replaceChildren(inner);
      legacy.mount(inner,openPage);
      const back=document.createElement('button');
      back.type='button';back.textContent='← Back to pictured devices';
      back.onclick=()=>{other=false;mount(root,openPage)};
      root.prepend(back);dispose=()=>legacy.detach();return;
    }
    model=preparePair(entry.id,drawing,entry.category);
    root.classList.remove('wb-do');
    root.innerHTML=`<div class="wp">
      <header><small>${escape(entry.brand)} &nbsp; / &nbsp; WIRING LAB${model.schematic?" · SCHEMATIC":""}</small><h2>${escape(model.title)}</h2></header>
      <div class="wb-tabs" role="group" aria-label="View">
        ${btn('map','Drawing')}${btn('3d',model.schematic?'3D circuit':model.sourcePoints&&!model.hardware?'Pictured devices':'3D devices')}${btn('practice','Practise')}
      </div>
      <div class="wp-layout">
      <div class="wp-main">
        <div class="wb-instrument">
          <div class="wp-ident">${model.single?`<b>${escape(model.names[0])}</b>${model.detail?btn('left','Terminals'):''}${btn('fit',model.hardware?'Fit device':'Fit drawing')}`:
            btn('left',escape(model.names[0]))+btn('fit','Fit both')+btn('right',escape(model.names[1]))}</div>
          <div class="wb-stage wp-art"><canvas role="img" aria-label="${escape(model.title)}"></canvas>
            ${model.points.map((bank,b)=>bank.map((point,i)=>`<button type="button" class="wp-screw" data-port="${b}-${i}" aria-label="${escape(model.names[b])} · ${escape(point.name)}"></button>`).join('')).join('')}
          </div>
          <div class="wp-foot"><span></span>${model.sourcePoints?btn('minus','−')+btn('plus','+') : ''}${btn('page',`Manual · p${entry.pdfPage} ↗`)}</div>
        </div>
        <div class="wb-feedback" role="status" aria-live="polite"></div>
      </div>
      <div class="wp-side">
        <div class="wb-legend-title"><b></b> ${btn('clear','Show all')}</div>
        <div class="wb-key">${model.wires.map((wire,i)=>`<button type="button" style="--wire:${wire.colour}" data-route="${i}">
          <span class="wb-swatch">${String(i+1).padStart(2,'0')}</span>
          <span>${escape(wire.name)}<small>${escape(routeLabel(wire))}</small></span></button>`).join('')}</div>
        <div class="wp-score"><div class="wb-progress"></div><div class="wb-actions">${btn('hint','Hint')}${btn('undo','Undo')}${btn('again','Restart')}</div></div>
      </div></div>
      <div class="wb-notes"><strong>${escape(entry.edition)} · p${entry.pdfPage}</strong>
        <p>${escape(model.note)}</p>
        <p>Training only. Colours are a visual key. Check the exact model, manual and core markings before any work.</p>
        ${btn('more','Other circuit examples')}
      </div></div>`;
    const get=q=>root.querySelector(q),all=q=>[...root.querySelectorAll(q)];
    const control=k=>get(`[data-pair="${k}"]`);
    const canvas=get('canvas'),info=get('.wb-feedback'),stage=get('.wp-art');
    const sockets=all('[data-port]');
    let geometry,raf=0,gesture=null;
    const practice=()=>state.mode==='practice';
    function paint(){
      geometry=renderPair(canvas,model,view,photo,state);
      if(!geometry)return;
      const pins=geometry.pins.flat();
      for(let j=0;j<pins.length;j++){
        const q=pins[j],el=sockets[j];
        el.style.left=q.x+'px';el.style.top=q.y+'px';
        el.hidden=q.x<0||q.x>canvas.clientWidth||q.y<0||q.y>canvas.clientHeight||!!(model.cable&&!q.side);
        el.setAttribute('aria-pressed',String(state.start?.j===q.j && state.start.side===q.side));
      }
    }
    const observer=new ResizeObserver(paint);observer.observe(stage);
    photo.onload=paint;
    photo.onerror=()=>{
      if(model.sourcePoints)info.textContent='Drawing unavailable. Reconnect to load this manual page.';
    };
    dispose=()=>{observer.disconnect();cancelAnimationFrame(raf);photo.onload=photo.onerror=null;model.hardware?.dispose()};
    function move(next,reset=false){
      zoom=next;
      const from=view.frame,to=next<0?model.view:model.close[next],start=performance.now();
      const {pitch,yaw}=view;
      const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:300;
      cancelAnimationFrame(raf);
      function tween(){
        const t=duration?Math.min(1,(performance.now()-start)/duration):1;
        const f=t*t*(3-2*t);
        view.frame=from.map((x,i)=>x+(to[i]-x)*f);
        if(reset||next!==-1){
          view.pitch=pitch+((next<0?.38:.16)-pitch)*f;
          view.yaw=yaw+((next<0?-.12:0)-yaw)*f;
        }
        paint();if(t<1)raf=requestAnimationFrame(tween);
      }
      tween();
    }
    function magnify(inward){
      cancelAnimationFrame(raf);
      if(state.mode==='map')state.mode='3d';
      const [x,y,width]=view.frame;
      const target=clamp(width*(inward ? .64 : 1/.64),68,model.view[2]);
      if(target>=model.view[2]){move(-1,true);return}
      const point=state.focus<0?null:pin(model.wires[state.focus],zoom===1?1:0);
      const centre=point&&inward&&Math.abs(point.x-x)<width*.5&&Math.abs(point.y-y)<width*.5;
      view.frame=[centre?point.x:x,centre?point.y:y,target];
      view.pitch=.08;view.yaw=0;
      if(zoom<0)zoom=2;
    }
    if(model.sourcePoints){
      control('plus').setAttribute('aria-label','Zoom in');
      control('minus').setAttribute('aria-label','Zoom out');
    }
    function update(){
      const task=practice(),done=state.done.length===model.wires.length;
      get('.wp').dataset.mode=state.mode;
      ['map','3d','practice'].forEach(k=>control(k)?.setAttribute('aria-pressed',String(k===state.mode)));
      ['left','fit','right'].forEach((k,i)=>control(k)?.setAttribute('aria-pressed',String(state.mode!=='map'&&zoom===[0,-1,1][i])));
      get('.wp-foot span').textContent=model.sourcePoints?
        (state.mode==='map'?'Original drawing':zoom<0?'Drag to rotate':'Drag to pan'):state.mode==='map'?'Original figure · tap a colour':zoom<0?'Drag to rotate · tap a device name':'Detail view · drag to pan';
      const route=model.wires[state.focus];
      const question=model.wires[state.done.length];
      const identify=done?complete():[`Find · ${question.name}`,'Tap its position. Zoom in for small markings.'];
      const [title,detail,accent]=task?(state.feedback||(
        model.single?identify:state.start?[`${model.names[state.start.side]} · ${state.start.name}`,`Select the matching point on ${model.names[1-state.start.side]}.`]:
        model.cable?['Choose a reader core','Tap its colour below, then find the correct screw on Reader 1.']:
        model.sourcePoints?['Link the two sides','Tap a marked point on each side or drag between them. Zoom in using the device names.']:
        ['Connect the two bases','Tap a terminal on each base or drag a wire between them.'])):route?
          [`${route.name} · ${routeLabel(route)}`,route.why,route.colour]:
          state.feedback||(model.single?[model.hardware&&state.mode!=='map'?model.schematic?'Explore the circuit':'Explore the device':'Explore the drawing','Tap a colour or a marked position to see what it does.']:
          ['Trace a wire', 'Choose a colour below or tap a terminal to see its route and purpose.']);
      info.style.setProperty('--wire',accent||'#ffdc39');
      info.innerHTML=`<strong>${escape(title)}</strong>${escape(detail)}`;
      get('.wp-score').hidden=!task;
      get('.wb-legend-title').hidden=task&&!model.cable;
      get('.wb-legend-title b').textContent=task?'Reader cores':model.single?'Function index':'Wire index';
      get('.wb-key').hidden=task&&!model.cable;
      control('clear').hidden=task;
      all('[data-route]').forEach((el,i)=>{
        const w=model.wires[i];
        el.disabled=task&&state.done.includes(i);
        el.setAttribute('aria-pressed',String(task?state.start?.j===i:state.focus===i));
        el.lastElementChild.innerHTML=task?escape(pin(w,0).name)+(el.disabled?' ✓':''):
          `${escape(w.name)}<small>${escape(routeLabel(w))}</small>`;
      });
      get('.wb-progress').innerHTML=`<b>${state.done.length} / ${model.wires.length} ${model.single?'found':'linked'}</b><progress max="${model.wires.length}" value="${state.done.length}"></progress><small>${state.misses} ${state.misses===1?'retry':'retries'} · ${state.hints} ${state.hints===1?'hint':'hints'}</small>`;
      control('undo').disabled=!state.done.length;control('hint').disabled=done;
      control('again').textContent=done?'Try again':'Restart';
      paint();
    }
    const same=(p,q)=>p.group===q.group;
    function trace(i){
      state.feedback=null;state.focus=state.focus===i?-1:i;
      if(model.sourcePoints&&zoom>=0&&state.focus>=0){
        const point=pin(model.wires[i],zoom===1?1:0);
        const [x,y,width]=view.frame;
        if(zoom===2&&!model.single)move(-1,true);
        else if(Math.abs(x-point.x)>width*.42||Math.abs(y-point.y)>width*.28){
          cancelAnimationFrame(raf);
          view.frame=[point.x,point.y,width];
        }
      }
      update();
    }
    function pick(p){
      if(!p)return;
      const {side,name,j}=p;
      const found=model.wires.findIndex(w=>same(p,pin(w,side)));
      if(!practice()){
        if(found>=0)trace(found);
        else {state.focus=-1;state.feedback=[name,'This terminal is outside the selected circuit.'];update()}
        return;
      }
      const old=state.start;
      state.hint=false;state.focus=-1;
      if(model.single){
        const i=state.done.length;
        if(!model.wires[i])return;
        if(found!==i){
          state.misses++;
          state.feedback=['Try again · '+model.wires[i].name,'That position is marked '+name+'. Try another point.','#ff846b'];
        }else{
          state.connections[i]=[j];
          state.done.push(i);
          const next=model.wires[i+1];
          state.feedback=next?['Correct · '+name,'Next, find '+next.name+'.','#52e1b2']:complete();
        }
        update();return;
      }
      if(model.cable&&!old&&side===1){state.feedback=['Choose a core first','Pick a colour from the reader cable below.'];update();return}
      if(!old||side===old.side){
        if(found<0||state.done.includes(found))state.feedback=[name,found<0?'This terminal is outside this exercise.':'That wire is already connected.'];
        else {
          state.start=old&&old.j===j?null:p;
          state.feedback=null;
        }
      }else{
        const i=model.wires.findIndex((w,k)=>!state.done.includes(k)&&same(old,pin(w,old.side))&&same(p,pin(w,side)));
        if(i<0){
          state.misses++;state.feedback=['Try again',`${old.name} and ${name} do not match this drawing. Choose the other end again.`,'#ff846b'];
        }else{
          state.done.push(i);state.connections[i]=side?[old.j,j]:[j,old.j];
          state.feedback=[state.done.length===model.wires.length?'Both devices connected':'Correct connection',
            `${pin(model.wires[i],0).name} → ${pin(model.wires[i],1).name} · ${model.wires[i].name}`,'#52e1b2'];
          state.start=null;
        }
      }
      update();
    }
    root.onclick=e=>{
      const el=e.target.closest('button');if(!el)return;
      if(el.dataset.port){
        const [s,j]=el.dataset.port.split('-').map(Number);return pick(geometry.pins[s][j]);
      }
      if(el.hasAttribute('data-route')){
        const i=Number(el.dataset.route);
        if(!practice()){
          trace(i);
          const dialog=root.closest('dialog');
          if(dialog&&stage.getBoundingClientRect().top<dialog.getBoundingClientRect().top){
            stage.scrollIntoView({block:'nearest'});
          }
          return;
        }
        pick(geometry.pins[0][i]);
        if(zoom!==1){move(1);update()}
        return;
      }
      const key=el.dataset.pair;
      if(['map','3d','practice'].includes(key)){
        const change=practice()!==(key==='practice');
        if(key==='practice'&&change){
          if(model.detail)move(0,true);
          else if(zoom!==-1)move(-1,true);
        }
        if(change){state.focus=-1;state.feedback=null;state.start=null;state.hint=false}
        if(key==='map'){cancelAnimationFrame(raf);view.frame=model.view;zoom=-1}
        state.mode=key;
        if(key==='practice'&&state.done.length===model.wires.length)
          state.feedback=complete();
      }else if(key==='plus'||key==='minus'){
        magnify(key==='plus');
      }else if(['left','fit','right'].includes(key)){
        if(state.mode==='map')state.mode='3d';
        move(key==='fit'?-1:key==='left'?0:1,true);
      }else if(key==='page'){openPage();return}
      else if(key==='more'){other=true;mount(root,openPage);root.closest('dialog')?.scrollTo(0,0);return}
      else if(key==='clear'){trace(-1);return}
      else if(key==='again'){Object.assign(state,blank(),{mode:'practice'});move(model.detail?0:-1,true)}
      else if(key==='undo'){
        delete state.connections[state.done.pop()];
        state.start=state.feedback=null;state.hint=false;state.focus=-1;
      }else if(key==='hint'){
        const i=model.wires.findIndex((w,k)=>!state.done.includes(k)&&(!state.start||same(pin(w,state.start.side),state.start)));
        if(i>=0){
          const w=model.wires[i];
          state.hints++;state.hint=true;state.focus=i;
          state.feedback=model.single?['Hint · '+pin(w,0).name,w.why,w.colour]:['Hint',`${model.names[0]} · ${pin(w,0).name} → ${model.names[1]} · ${pin(w,1).name}`,w.colour];
          if(model.detail)move(0,true);
          else if(model.sourcePoints&&zoom>=0)move(-1,true);
          if(model.cable){state.start=geometry.pins[0][i];move(1)}
        }
      }
      update();
    };
    const local=e=>{const b=canvas.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]};
    stage.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return;
      cancelAnimationFrame(raf);
      const origin=local(e);
      gesture={origin,pin:geometry.hit(...origin),view:{...view},id:e.pointerId};
      stage.setPointerCapture(e.pointerId);
    };
    stage.onpointermove=e=>{
      if(gesture?.id!==e.pointerId)return;
      const [x,y]=local(e),{pin,origin,view:v}=gesture,dx=x-origin[0],dy=y-origin[1];
      if(!gesture.moved && Math.hypot(dx,dy)<6)return;
      gesture.moved=true;
      if(state.mode==='map')return;
      if(practice()&&pin&&!model.cable&&!model.single)state.drag=[[pin.x,pin.y],[x,y]];
      else if(zoom<0){
        view.yaw=clamp(v.yaw+dx*.006,-.52,.52);view.pitch=clamp(v.pitch-dy*.006,0,.68);
      }else{
        const [cx,cy,width]=v.frame;
        const [mx,my,mw]=model.view;
        view.frame=[clamp(cx-dx/geometry.s,mx-mw*.49,mx+mw*.49),clamp(cy-dy/geometry.s,my-mw*.27,my+mw*.27),width];
      }
      paint();
    };
    stage.onpointerup=e=>{
      if(gesture?.id!==e.pointerId)return;
      const {pin:from,moved}=gesture;gesture=null;
      if(state.drag){
        const to=geometry.hit(...local(e));state.drag=null;
        if(from&&to&&from.side!==to.side){state.start=from;pick(to)}
        else paint();
      }else if(!moved){
        if(from)pick(from);
        else if(!practice())trace(geometry.wire(...local(e))??-1);
      }
    };
    stage.onpointercancel=()=>{gesture=null;state.drag=null;paint()};
    update();
  }
  return {mount,detach:()=>dispose(),get practice(){return other?legacy.practice:state.mode==='practice'}};
}
