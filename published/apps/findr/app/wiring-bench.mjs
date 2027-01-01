import setA from './wiring-sets-a.mjs';
import setB from './wiring-sets-b.mjs';
import setC from './wiring-sets-c.mjs';
import {drawBoard,homeCamera} from './wiring-scene.mjs';
import {available,connect,giveHint,newRound,number,undo,wireColour} from './wiring-practice.mjs';

export const lessons=new Map(Object.entries({...setA,...setB,...setC}));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const limit=(n,lo,hi)=>Math.min(Math.max(n,lo),hi);
const control=(key,text,more='')=>`<button type="button" data-wb="${key}" ${more}>${text}</button>`;

// One session per open picture. Switching back to its original source page
// retains work, camera and the current example without storing personal data.
export function createBench(entry) {
  const examples=lessons.get(entry.id);
  if(!examples) return null;
  const rounds=new Map();
  let selected=0,practice=false,camera=homeCamera();
  let disconnect=()=>{};
  function mount(root,openPage) {
    disconnect();
    const circuit=examples[selected];
    if(!rounds.has(circuit)) rounds.set(circuit,newRound(circuit));
    const round=rounds.get(circuit), {wires}=circuit;
    const match=circuit.kind==='identify';
    const guidance=match?'Match labels to functions. Dotted lines show meanings only.':
      'Selected circuit · Colours help you trace the example. Check the manual for actual core markings.';
    const banks=practice?round.shuffled:round.banks;
    const title=examples.length>1
      ? `<select aria-label="Choose example">${examples.map((c,i)=>`<option value="${i}" ${i===selected?'selected':''}>${i+1} / ${examples.length} · ${esc(c.title)}</option>`).join('')}</select>`
      : `<h3>${esc(circuit.title)}</h3>`;
    root.innerHTML=`<header><small>${esc(entry.brand)} &nbsp; / &nbsp; WIRING LAB</small>
      <h2>${esc(entry.title)}</h2></header>
      <div class="wb-tabs" role="group" aria-label="Wiring view">
        ${control('study','3D map',`aria-pressed="${!practice}"`)}
        ${control('practice','Practise',`aria-pressed="${practice}"`)}
        ${control('page','Manual · p'+entry.pdfPage)}
      </div>
      <div class="wb-sub">${title}
        <p>${guidance}</p>
      </div>
      <div class="wb-layout">
        <div class="wb-left">
          <div class="wb-instrument">
            <div class="wb-ends"><b>${esc(circuit.left)}</b><b>${esc(circuit.right)}</b></div>
            <div class="wb-stage">
              <canvas aria-hidden="true"></canvas>
              ${banks.map((bank,s)=>bank.map((label,i)=>`<button class="wb-terminal" type="button" data-bank="${s}" data-pos="${i}" aria-label="${esc(s?circuit.right:circuit.left)} · ${esc(label)}"><span>${esc(label)}</span></button>`).join('')).join('')}
            </div>
            ${practice?'':`<div class="wb-strip" aria-label="Quick colour index">${wires.map((row,i)=>`<button type="button" style="--wire:${wireColour(circuit,i)}" data-wire="${i}" aria-label="${esc(row[2])}">${number(i)}</button>`).join('')}</div>`}
            <div class="wb-camera"><small>Drag to rotate</small>
              ${control('flat','Top view')}${control('home','Reset 3D')}
            </div>
          </div>
          <div class="wb-feedback" role="status" aria-live="polite" aria-atomic="true"></div>
        </div>
        <div class="wb-tools">${practice?
          `<div class="wb-progress"></div>
           <div class="wb-actions">${control('hint','Hint')}${control('undo','Undo')}${control('again','Restart')}</div>`:
          `<div class="wb-legend-title"><b>${match?'Function':'Wire'} index</b>${control('all','Show all')}</div>
           <div class="wb-key">${wires.map(([a,b,name,why],i)=>`<button type="button" style="--wire:${wireColour(circuit,i)}" data-wire="${i}" aria-describedby="wb-desc-${i}">
            <span class="wb-swatch">${number(i)}</span><span>${esc(name)}<small>${esc(a)} ↔ ${esc(b)}</small></span>
            <span class="wb-sr" id="wb-desc-${i}">${esc(why)}</span></button>`).join('')}</div>`}
        </div>
      </div>
      <div class="wb-notes"><strong>${esc(circuit.title)}</strong> · ${esc(circuit.note)}
        <details><summary>Model, edition and limits</summary><p>${esc(entry.scope)}<br>${esc(entry.edition)} · PDF page ${entry.pdfPage}<br>${esc(entry.section)}</p>${entry.notes.map(n=>`<p>${esc(n)}</p>`).join('')}</details>
        <p>Training only. The board layout is schematic. Check the exact manufacturer’s drawing before site work. A match here does not verify an installation.</p>
      </div>`;

    const get=q=>root.querySelector(q);
    const action=k=>get(`[data-wb="${k}"]`);
    const canvas=get('canvas'),stage=get('.wb-stage');
    const sockets=[...root.querySelectorAll('.wb-terminal')];
    const keys=[...root.querySelectorAll('[data-wire]')];
    root.classList.toggle('wb-do',practice);
    let geometry,gesture,drag=null,frame=0,lastTouch=0;
    function repaint(){
      geometry=drawBoard(canvas,round,practice,camera,drag);
      geometry.points.forEach(({x,y,side,name,active,complete,highlight,dim},i)=>{
        const button=sockets[i];
        button.style.top=y+'px';
        button.style.setProperty('--lit',highlight&&!active&&!practice?wireColour(circuit,round.focus):'#ffdb36');
        button.style.width=(side?canvas.clientWidth-x:x)+16+'px';
        button.style.setProperty('--gap',Math.max(32,Math.min(49,canvas.clientWidth*.064+17))+'px');
        button.dataset.state=active?'start':highlight?'lit':complete?'done':dim?'dim':'';
        button.setAttribute('aria-pressed',String(highlight));
        button.setAttribute('aria-disabled',String(complete));
        button.title=name;
      });
    }
    function requestPaint(){
      if(frame) return;
      frame=requestAnimationFrame(()=>{frame=0;repaint()});
    }
    const observer=new ResizeObserver(requestPaint);
    observer.observe(stage);
    disconnect=()=>{observer.disconnect();cancelAnimationFrame(frame)};
    function update(){
      const info=get('.wb-feedback');
      if(practice){
        const count=round.linked.length,done=count===wires.length;
        const instructions=round.start?`${round.start.name} selected. Choose the other end.`:
          match?'Tap a label, then its function. You can also drag between them.':'Tap two terminals or drag between them. Read both labels as the order can change.';
        const heading=done?'All matched':round.result==='retry'?'Try again':round.result==='correct'?'Correct link':
          round.result==='hint'?'Hint':round.start?'Pick the other end':match?'Match the functions':'Connect the terminals';
        info.dataset.result=round.result;
        info.innerHTML=`<strong>${heading}</strong> ${esc(round.feedback||instructions)}`;
        get('.wb-progress').innerHTML=`<b>${count} of ${wires.length} matched</b>
          <progress max="${wires.length}" value="${count}"></progress>
          <small>${round.misses} ${round.misses===1?'retry':'retries'} · ${round.hints} ${round.hints===1?'hint':'hints'}</small>`;
        action('hint').disabled=done;
        action('undo').disabled=!count;
        action('again').textContent=done?'Try again':'Restart';
      } else {
        keys.forEach(btn=>btn.setAttribute('aria-pressed',String(round.focus===Number(btn.dataset.wire))));
        action('all').setAttribute('aria-pressed',String(round.focus===-1));
        const row=wires[round.focus];
        info.style.setProperty('--wire',row?wireColour(circuit,round.focus):'#ffda34');
        info.innerHTML=row
          ? `<strong>${number(round.focus)} · ${esc(row[2])} · ${esc(row[0])} ↔ ${esc(row[1])}</strong> ${esc(row[3])}`
          : `<strong>${wires.length} ${match?'functions':wires.length===1?'route':'routes'}</strong> Tap a colour, line or terminal to trace it and see what it does.`;
      }
      repaint();
    }
    function focus(i) {
      round.focus=round.focus===i?-1:i;
      update();
      if(stage.getBoundingClientRect().top<0 && !practice) {
        get('.wb-feedback').scrollIntoView({block:'end'});
        stage.scrollIntoView({block:'nearest'});
      }
    }
    function tap(point){
      if(practice) {connect(round,point.side,point.name);update();return}
      const hits=wires.map((w,i)=>w[point.side]===point.name?i:-1).filter(i=>i!==-1);
      focus(hits[(hits.indexOf(round.focus)+1)%hits.length]);
    }
    function remount(target){
      mount(root,openPage);
      if(target) action(target).focus({preventScroll:true});
    }
    root.onchange=e=>{
      if(e.target.matches('select')){
        selected=Number(e.target.value);
        remount();
        get('select').focus({preventScroll:true});
      }
    };
    root.onclick=e=>{
      const b=e.target.closest('button');
      if(!b) return;
      if(b.hasAttribute('data-wire')) return focus(Number(b.dataset.wire));
      if(b.hasAttribute('data-bank')) {
        // The browser can suppress a synthetic click immediately after a drag.
        // Touch is handled on release. Retain keyboard and assistive clicks.
        if(e.detail && lastTouch && performance.now()-lastTouch<600) return;
        return tap(geometry.points[sockets.indexOf(b)]);
      }
      const key=b.dataset.wb;
      switch(key){
        case 'study':case 'practice': practice=key==='practice';remount(key);return;
        case 'page':openPage();return;
        case 'all':focus(-1);return;
        case 'again':rounds.delete(circuit);remount('again');return;
        case 'hint':giveHint(round);break;
        case 'undo':undo(round);break;
        case 'flat':camera={yaw:0,pitch:0};break;
        case 'home':camera=homeCamera();break;
        default:return;
      }
      update();
    };
    const local=e=>{
      const rect=canvas.getBoundingClientRect();
      return [e.clientX-rect.left,e.clientY-rect.top];
    };
    stage.onpointerdown=e=>{
      if(!e.isPrimary || e.button!==0) return;
      const socket=e.target.closest('.wb-terminal');
      const from=socket&&geometry.points[sockets.indexOf(socket)];
      if(socket && (!practice || !available(round,from.side,from.name))) return;
      gesture={origin:local(e),camera:{...camera},from,id:e.pointerId,moved:false};
      // Keep native tap and keyboard activation on the terminal buttons.
      if(!socket) stage.setPointerCapture(e.pointerId);
    };
    stage.onpointermove=e=>{
      if(gesture?.id!==e.pointerId) return;
      const [x,y]=local(e),dx=x-gesture.origin[0],dy=y-gesture.origin[1];
      if(!gesture.moved&&Math.hypot(dx,dy)<6) return;
      if(!gesture.moved) stage.setPointerCapture(e.pointerId);
      gesture.moved=true;
      if(gesture.from) drag={begin:gesture.from.end,end:[x,y]};
      else camera={yaw:limit(gesture.camera.yaw+dx*.007,-.58,.58),pitch:limit(gesture.camera.pitch-dy*.007,0,.76)};
      requestPaint();
    };
    stage.onpointerup=e=>{
      if(gesture?.id!==e.pointerId) return;
      const {from,moved}=gesture;
      gesture=null;drag=null;
      if(from && e.pointerType==='touch'){
        lastTouch=performance.now();
        if(!moved){ tap(from);return; }
      }
      if(from&&moved){
        const other=document.elementFromPoint(e.clientX,e.clientY)?.closest('.wb-terminal');
        const to=geometry.points[sockets.indexOf(other)];
        if(to&&from.side!==to.side&&available(round,to.side,to.name)){
          round.start={side:from.side,name:from.name};
          connect(round,to.side,to.name);
        }
        update();
      }else if(!from&&!moved&&!practice){
        const i=geometry.hit(...local(e));
        if(i!==undefined) focus(i);
      }
    };
    stage.onpointercancel=()=>{gesture=null;drag=null;requestPaint()};
    update();
  }
  return {mount,detach:()=>disconnect(),get practice(){return practice}};
}
