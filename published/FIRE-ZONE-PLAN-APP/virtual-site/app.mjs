import {sample,validate,simulate,expected,eventKey,eventLabel,handoffKey} from './site.mjs';
import {createModel} from './model.mjs';
const $=i=>document.getElementById(i);
const is3d=location.pathname.includes('/zone-sketch/')||new URLSearchParams(location.search).get('view')==='3d';
const findr='/apps/findr/app/virtual-site/',zone='/apps/zone-sketch/virtual-site/';
const ids=['office','warehouse'],draftKey='findr.virtual-site.phase.draft.v1';
const fields={name:'Area name',detector:'Smoke detector name',address:'Practice address',door:'Fire door name',sounding:'Sounder group name'};
const names={immediate:'On the first alarm',evacuation:'When this area evacuates',none:'No closing action'};
const inputFor=(id,k)=>$(id+'-'+k);
const message=(s='',error=false)=>{$('message').textContent=s;$('message').toggleAttribute('data-error',error);};
const el=(tag,text,klass)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(klass)n.className=klass;return n;};
for(const [i,id] of ids.entries()){
 const box=el('fieldset');box.append(el('legend',i===0?'Area 1':'Area 2'));
 for(const [k,l] of Object.entries(fields)){
  const label=el('label',l),n=el('input');n.id=id+'-'+k;n.maxLength=55;n.required=true;label.append(n);box.append(label);
 }
 const label=el('label','Fire door closes'),n=el('select');n.id=id+'-close';
 for(const [key,value] of Object.entries(names))n.add(new Option(value,key));label.append(n);box.append(label);$('area-fields').append(box);
}
const read=()=>validate({...sample,name:$('name').value,trigger:$('trigger').value,delay:$('delay').valueAsNumber,stuckDoor:$('stuck').checked,areas:ids.map(id=>({id,...Object.fromEntries([...Object.keys(fields),'close'].map(k=>[k,inputFor(id,k).value]))}))});
function setForm(s){
 $('name').value=s.name;$('delay').value=s.delay;$('stuck').checked=s.stuckDoor;
 for(const a of s.areas){for(const k of [...Object.keys(fields),'close'])inputFor(a.id,k).value=a[k];$('trigger').querySelector('[value="'+a.id+'"]').textContent=a.name;}
 $('trigger').value=s.trigger;
}
let site=validate(sample),want=[],seen=[],time=0,stopAt=0,active=false,running=false,frame=0,last=0,shown=-1000,shownPhase='';
const model=is3d?createModel($('model')):null;
if(is3d){
 document.body.dataset.zone='';$('brand').textContent='ZONE SKETCH · VIRTUAL SITES';$('page-title').textContent='3D fire drill replay';
 $('subtitle').textContent='See which fire doors close and when each area starts to evacuate.';
 $('home').textContent='Back to Zone Sketch';$('home').href='/apps/zone-sketch/';
 $('mode-label').textContent='ZONE SKETCH · TWO-AREA EXAMPLE';$('run').textContent='Play drill';$('rotate-left').onclick=()=>model.rotate(-.16);$('rotate-right').onclick=()=>model.rotate(.16);
 $('setup').hidden=true;$('export').hidden=true;$('transfer').hidden=false;$('visual').hidden=false;
 const nav=el('a','Set up in FINDR','secondary');nav.href=findr;$('transfer').append(nav);
}else{
 $('mode-label').textContent='2. TEST ON THE PRACTICE PANEL';
 $('sample').onclick=()=>{loadSite(sample);message('Example loaded.');};
 $('settings').oninput=()=>{try{const next=read();
  for(const a of next.areas)$('trigger').querySelector('[value="'+a.id+'"]').textContent=a.name;
  loadSite(next,false);message();
 }catch(e){if(active)reset();message(e.message,true);}};
}
$('settings').onsubmit=e=>e.preventDefault();
function loadSite(input,fill=true){
 site=validate(input);
 if(!is3d){if(fill)setForm(site);try{localStorage.setItem(draftKey,JSON.stringify(site));}catch{}}
 want=expected(site);seen=simulate(site);stopAt=Math.max(site.delay,...want.map(e=>e.t))+6;
 $('site-title').textContent=site.name;$('time').max=stopAt;
 if(!is3d)$('run').textContent='Test '+site.areas.find(a=>a.id===site.trigger).name+' detector';
 reset();
}
let panelReady=false,panelKey='';
const fitPanel=()=>{
 const box=$('cabinet'),face=box.querySelector('.face-scale');if(!face)return;
 const scale=Math.min(1,box.clientWidth/510);
 face.style.setProperty('--panel-scale',scale);
 box.style.height=Math.ceil(face.offsetHeight*scale)+'px';
};
function paintPanel(events,states){
 const alarm=events.find(e=>e.kind==='trigger');
 const key=alarm?events.map(eventKey).join('|'):'standby';
 if(!panelReady||key===panelKey)return;panelKey=key;
 $('cabinet').dataset.fire=alarm?'yes':'no';
 const lcd=$('cabinet').querySelector('.mx-lcd');if(!lcd)return;
 const source=site.areas.find(a=>a.id===site.trigger);
 const status=site.areas.map(a=>[a.name,states.get(a.id).phase]).map(([a,b])=>a+': '+({evacuate:'EVAC',alert:'ALERT',standby:'NORMAL'})[b]);
 const lines=alarm?['FIRE ALARM',source.address+' · '+source.detector,...status]:['SYSTEM NORMAL','Practice panel ready'];
 lcd.replaceChildren(...lines.map((s,i)=>el(i?'p':'strong',s)));fitPanel();
}
try{
 const {mxproFascia}=await import('/apps/findr/app/test-builds/panel-faces.mjs');
 const frame=el('div','','face-scale');frame.innerHTML=mxproFascia();$('cabinet').replaceChildren(frame);
 frame.querySelector('.mx-leds').innerHTML='<li><i class="power"></i>Power</li><li><i class="fire"></i>Fire</li>';
 for(const b of frame.querySelectorAll('button')){b.disabled=true;b.tabIndex=-1;}
 new ResizeObserver(fitPanel).observe($('cabinet'));panelReady=true;
}catch{const p=el('p','Panel face unavailable. The virtual detector and replay still work.','hint');$('cabinet').append(p);}
function paint(force=false){
 const events=active?seen.filter(e=>e.t<=time):[];
 const states=new Map(site.areas.map(a=>[a.id,{phase:'standby',door:false,trigger:false}]));
 for(const e of events){const s=states.get(e.area);if(e.kind==='alert')s.phase='alert';if(e.kind==='trigger')s.trigger=true;if(e.kind==='door')s.door=true;if(e.kind==='evacuate'){s.phase='evacuate';s.at=e.t;}}
 $('clock').textContent=active?time.toFixed(1)+' / '+stopAt+' s':'Standby';
 $('time').value=time;$('pause').hidden=!active||time>=stopAt;$('pause').textContent=running?'Pause':'Resume';
 if(model)model.render(site,states,time);
 paintPanel(events,states);
 const stateKey=[active,time>=stopAt,...events.map(eventKey)].join('|');
 if(force||stateKey!==shownPhase){
  shownPhase=stateKey;
  $('zones').replaceChildren(...site.areas.map(a=>{
   const s=states.get(a.id);const row=el('li');row.dataset.phase=s.phase;row.append(el('strong',a.name),document.createTextNode(({alert:'On alert',evacuate:'Evacuating',standby:'Standby'})[s.phase]+' · Fire door '+(s.door?'closed':'open')));return row;
  }));
  const observed=new Set(seen.map(eventKey)),past=new Set(events.map(eventKey)),items=want.map(e=>({...e,status:past.has(eventKey(e))?'seen':active&&time>=e.t&&!observed.has(eventKey(e))?'missed':'future'}));
  $('events').replaceChildren(...items.map(e=>{
   const li=el('li'),b=el('button','','event secondary');b.type='button';b.dataset.status=e.status;
   b.append(el('span',e.t+' s'),el('span',eventLabel(e,site)),el('small',({seen:'Observed',missed:'Not observed',future:'Expected'})[e.status]));
   b.onclick=()=>seek(e.t);li.append(b);return li;
  }));
  const count=items.filter(e=>e.status==='missed').length;
  $('verdict').textContent=!active?'Ready to test':count?count+' mismatch'+(count===1?'':'es'):time>=stopAt?'All expected actions observed':'Run in progress';
 }
}
function stop(){if(frame)cancelAnimationFrame(frame);frame=0;running=false;last=0;}
function reset(){stop();time=0;active=false;panelKey='';paint(true);}
function seek(t){stop();time=Math.max(0,Math.min(stopAt,t));active=true;panelKey='';paint(true);}
function tick(ts){
 if(!running)return;
 if(last)time=Math.min(stopAt,time+(ts-last)/1000*Number($('speed').value));last=ts;
 if(time>=stopAt){stop();paint(true);return;}
 if(ts-shown>=65){shown=ts;paint();}
 frame=requestAnimationFrame(tick);
}
function play(){stop();running=true;shown=-1000;paint();frame=requestAnimationFrame(tick);}
$('reset').onclick=reset;
$('run').onclick=()=>{
 if(!is3d){try{loadSite(read(),false);message();}catch(e){message(e.message,true);return;}}
 time=0;active=true;play();
};
$('pause').onclick=()=>{if(running){stop();paint();}else play();};
$('time').oninput=e=>seek(Number(e.target.value));
$('import').onchange=async e=>{
 const file=e.target.files?.[0];e.target.value='';if(!file)return;
 try{if(file.size>32768)throw Error('This is larger than a Virtual Site practice file.');loadSite(JSON.parse(await file.text()));message('Virtual Site loaded. Press Play drill.');}
 catch(error){message(error instanceof SyntaxError?'That file is not a valid Virtual Site JSON file.':error.message,true);}
};
$('load-example').onclick=()=>{loadSite(sample);message('Example loaded. Press Play drill.');};
$('download').onclick=()=>{
 try{
 const s=read(),url=URL.createObjectURL(new Blob([JSON.stringify(s,null,2)+'\n'],{type:'application/json'})),a=el('a');
 a.href=url;a.download=(s.name.replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,'')||'practice-site')+'.virtual-site.json';
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
 message('Saved a practice file. Open it in Zone Sketch 3D.');
 }catch(e){message(e.message,true);}
};
$('open3d').onclick=()=>{
 try{sessionStorage.setItem(handoffKey,JSON.stringify(read()));location.assign(zone+'?from=findr');}
 catch(e){message(e.message+' You can also use Download Virtual Site.',true);}
};
let initial=sample;
if(!is3d)try{const saved=localStorage.getItem(draftKey);if(saved)initial=validate(JSON.parse(saved));}catch{}
loadSite(initial);
if(is3d&&new URLSearchParams(location.search).get('from')==='findr')try{
 const pending=sessionStorage.getItem(handoffKey);sessionStorage.removeItem(handoffKey);
 if(!pending)throw Error('No transfer found. Open your exported Virtual Site file instead.');
 loadSite(JSON.parse(pending));message('Opened from FINDR on this device. Press Play drill.');
}catch(e){message(e.message,true);}
