// A short-lived session on the same fascia and engine as the directory panel.
// Never read a user's lesson, access settings, saved events or custom site.
import {guidedReports,takeSampleOrigin} from './main-menu-paths.mjs';

const scenarios={'fire-events':'fire','fault-events':'missing','view-disablement':'zone-disabled','logs-disablement':'zone-disabled','view-fire':'fire','view-fault':'fault',
 'events-disables':'disabled-zone','events-fires':'fire','events-faults':'zone-fault',accept:'fault',faults:'fault','event-filter':'fault'};
export function sampleStart(id,target,m,{create,route,press}){
 if(!Object.hasOwn(guidedReports,id)||!guidedReports[id].split(' ').includes(target))return null;
 let s=create(m,{scenarioId:scenarios[target]||'normal',...(id==='gent-nano'?{deviceDisablementLevel:3}:{})});
 // Synthetic roles are local to the sample. No code entry or saved session changes.
 if(id==='twinflex'){
  s.accessLevel=['software','pb-baud','pb-rate'].includes(target)?'3A':target==='events-disables'?'1':'2B';
  if(target==='root')s.menuOpen=true;
 }
 if(id==='minerva')Object.assign(s,{enabled:true,accessRank:9});
 if(id==='xfp'){
  s.accessLevel=m.nodesById[target].minLevel||1;
  if(target==='disabled-events')s.disabled.zones=[1];
  if(target==='test-events')s.walkZones=[1];
 }
 if(id==='gent-nano'&&!/^(logs|view-)/.test(target))Object.assign(s,{accessLevel:2,authenticatedLevel:2});
 if(id==='gent-vigilon'&&['diag-test','diag-histfire','diag-card-status','view-map','info-status-reference'].includes(target)){
  Object.assign(s,{authenticatedLevel:2,nodeId:'info-user',menuOpen:true,trail:['main','info','info-user']});
 }
 for(let step=0;step<64&&s.nodeId!==target;step++){
  if(['login','code'].includes(s.mode)||s.nodeId?.endsWith('pin'))return null;
  const hint=route(m,s,target);
  if(hint.keys){
   if(!hint.found||hint.nodeIds?.some(id=>id.endsWith('pin')))return null;
   s=hint.keys.reduce((current,k)=>press(m,current,k),s);
   break;
  }
  if(!hint.key)return null;
  s=press(m,s,hint.key);
 }
 return s.nodeId===target?s:null;
}

const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const source=id=>id==='minerva'?'minerva-mx':id;
const variants={xfp:['32','16'],minerva:['mx','mx2']};
const allowed={
 'gent-vigilon':/^(MENU_ON_OFF|F[1-4]|PREVIOUS|NEXT|ENTER|DELETE|[0-9])$/,
 'gent-nano':/^(LEFT_SOFT|RIGHT_SOFT|NEXT|PLUS|MINUS|UP|DOWN|LEFT|RIGHT)$/,
 xfp:/^(ACCEPT|UP|DOWN|ESCAPE|MORE)$/,
 twinflex:/^(ESC|ENTER|UP|DOWN|LEFT|RIGHT|HASH|[0-9])$/,
 minerva:/^(F[1-5]|[0-9]|UP|DOWN)$/,
};
const extraScreens={'gent-nano':['weekly-running'],'gent-vigilon':['diag-events-more','diag-events-test','view-device-loop','view-io-device','view-io-loop']};
const keyAttrs=['data-key','data-xfp-key','data-twinflex-key','data-minerva-key'];
const readKey=el=>keyAttrs.map(k=>el.getAttribute(k)).find(Boolean);

export function reopenWalk(model,state,{route,press}){
 if(state.nodeId!=='engineer'||!state.walkZones?.length)return null;
 let next=state;
 for(let i=0;i<40&&next.nodeId!=='walk-test';i++){
  const {key}=route(model,next,'walk-test');
  if(!['UP','DOWN','ACCEPT'].includes(key))return null;
  next=press(model,next,key);
 }
 return next.nodeId==='walk-test'?next:null;
}

// The original controller retains its directory, course, virtual site and guided URLs.
export function withPanelSamples(app,controller,spec){
 const {id,build,face,view,press}=spec;
 const valid=new Set([...guidedReports[id].split(' '),...(extraScreens[id]||[])]);
 let token=0,timer,sourceData;
 function close(){
  token++;clearTimeout(timer);timer=null;
 }
 function leave(){close();controller.leave();}
 async function render(section,target,...rest){
  close();
  if(section!=='sample')return controller.render(section,target,...rest);
  controller.leave();
  const stamp=token,hash=location.hash;
  const live=()=>stamp===token&&hash===location.hash;
  const home=takeSampleOrigin(hash,id);
  const unavailable=()=>{if(live())app.innerHTML=`<section class="empty"><p>Sample unavailable for this panel.</p><a href="${esc(home)}">Return to map</a></section>`;};
  if(!valid.has(target)||!guidedReports[id].split(' ').includes(target))return unavailable();
  try{
   app.innerHTML='<p role="status">Opening fictional panel…</p>';
   if(!sourceData){
    const response=await fetch('./data/'+source(id)+'.json');
    if(!response.ok)throw Error('Missing panel fixture');
    const data=await response.json();
    if(!live())return;
    sourceData=data;
   }
   let model,state,variant,finished=false,notice='';
   function restart(version){
    clearTimeout(timer);timer=null;notice='';finished=false;variant=version;
    model=build(structuredClone(sourceData),{variant,standaloneDemo:true});
    state=sampleStart(id,target,model,spec);
    if(!state)return unavailable();
    draw();
   }
   function take(next){
    if(!live())return;
    // A parent may be outside this exercise. Render that return screen, then
    // end the exercise before accepting a key on any unrelated branch.
    if(next.nodeId?.endsWith('pin')||['login','code'].includes(next.mode)||
       (!valid.has(next.nodeId)&&!['screen','menu','home',undefined].includes(next.mode))){
     notice='This option is outside the sample.';draw();return;
    }
    // Keep a Twinflex exploration session in the reviewed tree. Unsupported
    // branches are visible in the original menu, but cannot open in this sample.
    if(id==='twinflex'&&target==='root'&&!valid.has(next.nodeId)){
     notice='This branch is not yet verified for free exploration. Choose Current Events, Test Modes, Time and Date or View Logs.';draw();return;
    }
    state=next;finished=!valid.has(state.nodeId)||(id==='twinflex'&&!state.menuOpen);draw();
   }
   function draw(){
    if(!live())return;
    const v=view(model,state);
    const variantButtons=(variants[id]||[]).map(x=>`<button type="button" class="secondary" data-version="${x}" aria-pressed="${x===variant}">${x.toUpperCase()}</button>`).join(' ');
    const walkPending=id==='xfp'&&target==='walk-test'&&state.nodeId==='engineer'&&state.walkZones.length>0;
    const action=(!finished||walkPending)&&spec.action?.(state);
    const twinflexCue=id==='twinflex'&&!finished?(v.notice|| (state.nodeId==='time-date'?'Editing '+['date (DDMMYY)','time (HHMMSS)'][state.fieldIndex]+' · UP/DOWN selects the field. ENTER confirms; ESC cancels.':state.nodeId==='root'?'Explore Current Events, Test Modes, Time and Date, and View Logs. Other branches remain unverified in this sample.':'')):'';
    const status=notice||twinflexCue||(!finished&&id==='minerva'&&v.notice)||(walkPending?(state.testPulse?'Fictional detector recorded. Test pulse active.':'Zones in test · '+state.walkZones.join(', ')):finished?'Returned from the sample. Replay or return to the map.':'Only keys for this sample are active. Practice progress stays unchanged.');
    const old=app.querySelector('[data-panel-sample]'),scroll=old?.querySelector('[class*="-viewport"],[class*="-panel-scroll"]')?.scrollLeft||0;
    app.innerHTML=`<section class="${spec.root}" data-panel-sample="${target}"><a class="back" href="${esc(home)}">← Back to map</a>
      <p class="eyebrow">FINDR · FICTIONAL PANEL</p>
      <div class="gent-inline">${variantButtons}<button type="button" class="secondary" data-replay>Replay</button>
      ${walkPending?'<button type="button" class="secondary" data-walk-return>Return to Walk Test</button>':''}
      ${action?`<button type="button" class="secondary" data-sample-action>${esc(action.label)}</button>`:''}</div>
      <p role="status">${esc(status)}</p>${face(model,state,v)}</section>`;
    const root=app.querySelector('[data-panel-sample]');
    for(const button of root.querySelectorAll('button')){
     if(button.matches('[data-replay],[data-version],[data-sample-action],[data-walk-return]'))continue;
     const key=readKey(button);
     if(finished||!key||!allowed[id].test(key))button.disabled=true;
    }
    spec.fit?.();
    const viewport=root.querySelector('[class*="-viewport"],[class*="-panel-scroll"]');
    if(viewport)viewport.scrollLeft=scroll;
    root.addEventListener('click',event=>{
     const button=event.target.closest('button');
     if(!live()||!button||button.disabled||!root.isConnected)return;
     if(button.hasAttribute('data-replay'))return restart(variant);
     if(button.hasAttribute('data-version'))return restart(button.dataset.version);
     notice='';
     if(action&&button.hasAttribute('data-sample-action'))return take(action.run(model,state));
     if(walkPending&&button.hasAttribute('data-walk-return')){
      const next=reopenWalk(model,state,spec);
      if(next)return take(next);
      notice='Walk Test could not reopen. Replay to clear this sample.';draw();return;
     }
     if(finished)return;
     const key=readKey(button);
     if(!key||!allowed[id].test(key))return;
     const next=press(model,state,key);
     // A display test has its own timeout. The exit key on other screens
     // goes through the same reducer as the directory panel.
     take(next);
    });
    const duration=state.displayTestRemainingMs||(state.mode==='lamps'?2000:0);
    if(!duration||finished){clearTimeout(timer);timer=null;}
    else if(!timer&&spec.expire)timer=setTimeout(()=>{timer=null;if(live())take(spec.expire(model,state));},duration);
   }
   restart(variants[id]?.[0]);
  }catch{unavailable();}
 }
 return {...controller,render,leave};
}
