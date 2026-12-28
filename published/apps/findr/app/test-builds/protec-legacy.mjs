// Independent FINDR training illustrations; no real panel connection or access credentials.
// Each scenario is synthetic. The source references define model-specific indicators and readouts.
const source3300='https://www.firequeen.co.uk/wp-content/uploads/2021/10/Protec-3300.pdf';
const source3500='https://www.manualslib.com/manual/1440224/Protec-3500.html';
const source6400='https://www.firequeen.co.uk/wp-content/uploads/2021/10/Protec-6400-Operating-Manual.pdf';
const config = Object.freeze({
 'protec-3300':{model:'3308',title:'Protec 3300 · 3308',zones:8,code:'42321',lampKey:'1',source:source3300,edition:'3300 User Manual · N93-531-79 Issue 0 (2007)',fascia:'Eight-zone conventional · separate control and number buttons',scope:'Eight-zone 3308 illustrated fascia. Recognise fire, MCP, fault and test indications; practise a visual lamp check and simulated acknowledgement.',workflows:[
 ['Recognise normal and zone fire',10,'Compare the green supply indicator with the fire and zone LEDs in an example.'],
 ['Compare manual call point and detector indications',11,'The MCP fire lamp distinguishes the sample manual activation.'],
 ['Recognise zone or supply fault',12,'Compare a flashing zone fault and a power supply fault; the fault remains after acknowledgement.'],
 ['Recognise test and disablement status',10,'Compare the supplied example snapshots without changing a live configuration.'],
 ['Visual lamp check',11,'Use the fictional training access code and the numbered lamp-check button. Each row lights in order in the accelerated preview.']]},
 'protec-3504':{model:'3504',title:'Protec 3500 · 3504',zones:4,code:'314242',lampKey:'3',source:source3500,edition:'3500 User Manual · N 93-585-83 Issue 2 AB (2015)',fascia:'Four-zone conventional · family-based enclosure illustration',scope:'Four-zone 3504, based on the 3500 family enclosure and 3504 specification. Explore paired zone LEDs, status indicators and the visual lamp check; exact four-zone cabinet markings may vary.',workflows:[
 ['Read paired fire and fault indicators',9,'Compare normal, a fictional fire and a fictional zone fault.'],
 ['Recognise power and auxiliary supply faults',10,'The fault summary remains distinct from the specific fault indicator.'],
 ['Distinguish a yellow test or disablement indicator',11,'The same zone lamp has a different meaning depending on the general status indicator.'],
 ['Visual lamp check',15,'Use the fictional practice access code; check the simultaneous lamp preview.'],
 ['Accept a fictional fault',10,'Acknowledge the simulated buzzer without removing the underlying fault.']]},
 'protec-6400':{model:'6400',title:'Protec Algo-Tec 6400 · DCN',source:source6400,edition:'6400 Operating Manual · 93-310-10 Issue 5',code:'726491',fascia:'Legacy DCN · blue LCD, QWERTY and number pad',scope:'Legacy 6400 display/control node. Read active alarms and fault details, use the physical navigation keys and open fictional historical fire and fault records. Read-only report practice.',workflows:[
 ['Normal display recognition',7,'Read the fictional normal status screen.'],
 ['Scroll multiple active fire events',9,'Use left/right to compare two fictional device locations and zones.'],
 ['Open current fault details',12,'Highlight the fault count, open details and browse between two sample faults.'],
 ['Acknowledge a fictional event',12,'Accept the example buzzer indication while retaining the fault record.'],
 ['Open the display events submenu',22,'Use a FINDR-only practice code and the supported number-pad route.'],
 ['Browse past fire records',23,'Compare the most recent historic record with an earlier one.'],
 ['Browse past fault records',24,'Inspect older fictional faults and return to the report menu.']]}
});
const keys = (model)=> model==='6400'
 ? ['enter','esc','up','down','left','right','accept','sound','silence','reset',...Array.from({length:10},(_,i)=>String(i))]
 : ['1','2','3','4','enter','mute','sound','silence','reset'];
const examples=['normal','detector','mcp','fault','supply','test','disabled'];
const examplesFor=id=>id==='protec-6400'?['normal','detector','fault','disabled']:examples;
const activeFire=[{node:1,loop:2,address:17,zone:3,type:'OPT SMOKE',place:'Demo office',time:'09:41:06'},{node:2,loop:1,address:34,zone:6,type:'MCP',place:'Demo stair lobby',time:'09:43:12'}];
const activeFault=[{node:1,loop:2,address:23,zone:4,type:'DEVICE NO REPLY',place:'Demo loading bay',time:'10:10:21'},{node:2,loop:1,address:7,zone:1,type:'DEVICE FAULT',place:'Demo reception',time:'10:11:42'}];
const historicFire=[{...activeFire[1],time:'Yesterday 14:04'},{...activeFire[0],time:'Previous visit 08:21'}];
const historicFault=[{...activeFault[1],time:'Yesterday 17:02'},{...activeFault[0],time:'Previous visit 10:15'}];
export function initialState(id){if(!config[id])throw Error('Unknown Protec trainer');return {id,scene:'normal',access:false,entry:'',screen:'status',choice:0,index:0,ack:false,silenced:false,causeCleared:false,lamps:0,message:''};}
const params=s=>config[s.id];
function sceneStatus(s){return s.scene==='normal'?'NORMAL':s.scene==='detector'||s.scene==='mcp'?'FIRE':s.scene==='fault'||s.scene==='supply'?'FAULT':s.scene==='test'?'TEST':'DISABLEMENT';}
const isFire=s=>sceneStatus(s)==='FIRE';
const isFault=s=>sceneStatus(s)==='FAULT';
const nav=(value,length)=>((value%length)+length)%length;
const constrain=(value,length)=>Math.min(length-1,Math.max(0,value));
function menuItems(s){return [s.scene==='disabled'?'1 DISABLEMENT TO VIEW':'NO DISABLEMENTS TO VIEW',isFault(s)?'2 FAULTS TO VIEW':'NO FAULTS','ENTER SECURITY CODE'];}
const mainItems=['0 EXIT FROM MAIN MENU','1 SET DATE/TIME','2 DISPLAY EVENTS','3 PRINTER MENU','4 DISABLEMENT MENU','5 TEST OPTIONS','6 TEXT EDITOR MENU','7 CLEAR SYSTEM FAULT','8 ADVANCED OPTIONS'];
const displayItems=['0 RETURN TO MAIN MENU','1 DISPLAY PAST FIRES/ALARMS','2 DISPLAY PAST FAULTS'];
function select6400(s){
 if(s.screen==='options'){
   if(s.choice===1&&isFault(s))return {...s,screen:'faults',index:0};
   if(s.choice===0&&s.scene==='disabled')return {...s,screen:'disable-report',index:0};
   if(s.choice===2)return {...s,screen:'code',entry:'',message:''};
   return {...s,message:'No records in this fictional scenario.'};
 }
 if(s.screen==='main')return mainChoice(s,s.choice);
 if(s.screen==='display')return displayChoice(s,s.choice);
 return s;
}
function mainChoice(s,n){if(n===0)return {...s,screen:'status',access:false,choice:0};if(n===2)return {...s,screen:'display',choice:0,message:''};return {...s,message:'This route is documented but not playable in this experimental build.'};}
function displayChoice(s,n){if(n===0)return {...s,screen:'main',choice:2};if(n===1||n===2)return {...s,screen:n===1?'past-fires':'past-faults',index:0,message:''};return s;}
function press6400(s,k){
 if(k==='esc'||(k==='0'&&!['code','main','display'].includes(s.screen))){
   if(['past-fires','past-faults'].includes(s.screen))return {...s,screen:'display',choice:s.screen==='past-fires'?1:2,index:0};
   if(s.screen==='display')return {...s,screen:'main',choice:2};
   if(['faults','disable-report','code'].includes(s.screen))return {...s,screen:'options',entry:'',index:0};
   return {...s,screen:'status',access:false,index:0,choice:0,entry:'',message:''};
 }
 if(s.screen==='code'){
   if(k==='enter')return s.entry===params(s).code?{...s,screen:'main',access:true,entry:'',choice:2,message:''}:{...s,entry:'',message:'Incorrect FINDR practice code. No real codes accepted.'};
   if(/^\d$/.test(k))return {...s,entry:(s.entry+k).slice(0,6)};
   return s;
 }
 if(s.screen==='status'){
   if(k==='enter')return {...s,screen:'options',choice:0,message:''};
   if(isFire(s)&&['left','right'].includes(k))return {...s,index:nav(s.index+(k==='right'?1:-1),activeFire.length)};
   return s;
 }
 if(['options','main','display'].includes(s.screen)){
   let len=s.screen==='options'?3:s.screen==='main'?mainItems.length:displayItems.length;
   if(k==='up'||k==='down')return {...s,choice:nav(s.choice+(k==='down'?1:-1),len),message:''};
   if(k==='enter')return select6400(s);
   if(s.screen==='main'&&/^\d$/.test(k))return mainChoice(s,Number(k));
   if(s.screen==='display'&&/^[012]$/.test(k))return displayChoice(s,Number(k));
 }
 if(['faults','past-fires','past-faults'].includes(s.screen)&&['left','right'].includes(k)){
   let current=s.screen==='faults', delta=(k==='right'?1:-1)*(current?1:-1);
   return {...s,index:current?nav(s.index+delta,activeFault.length):constrain(s.index+delta,2)};
 }
 return s;
}
export function press(s,key){
 const c=params(s);
 if(key.startsWith('scenario:')){
   const scene=key.slice(9);
   return examplesFor(s.id).includes(scene)?{...initialState(s.id),scene}:s;
 }
 
 if(key==='tick'){
   if(!s.lamps)return s;
   const max=c.model==='3308'?4:1;
   return {...s,lamps:s.lamps>=max?0:s.lamps+1,message:s.lamps>=max?'Lamp preview complete; prior indicators restored.':'Accelerated visual lamp preview.'};
 }
 if(key==='accept'||key==='mute'){
   if(c.model==='3504'&&!s.access)return {...s,message:'Enter the fictional FINDR practice code first.'};
   return {...s,ack:true,message:'Fictional buzzer acknowledged; the underlying indication stays visible.'};
 }
 if(['sound','silence','reset'].includes(key)){
   // These buttons exist on the physical fascia, but external outputs and live operations are out of scope.
   return {...s,message:'Physical control shown for identification. External outputs and live reset are not simulated. Select a new fictional scenario instead.'};
 }
 if(c.model==='6400')return press6400(s,key);
 if(!s.access && /^[1-4]$/.test(key)){
   const entry=s.entry+key;
   if(entry.length<c.code.length)return {...s,entry,message:'Fictional training code entry: '+'•'.repeat(entry.length)};
   return entry===c.code?{...s,entry:'',access:true,message:'FINDR practice access active.'}:{...s,entry:'',message:'Incorrect fictional code. Try the displayed practice code.'};
 }
 if(s.access&&key===c.lampKey)return {...s,lamps:1,message:'Accelerated visual lamp preview; no real outputs.'};
 if((c.model==='3308'&&key==='4')||(c.model==='3504'&&key==='enter'))return {...s,access:false,entry:'',lamps:0,message:'Returned to general-user practice.'};
 if(s.access&&/^[1-4]$/.test(key))return {...s,message:'This programming option is not playable in the experimental build.'};
 return s;
}
const indicator=(id,label,color,row)=>({id,label,color,row});
function conventionalIndicators(s){
 const c=params(s), n=c.zones;
 let all=[
 indicator('general-fire','General Fire','red',1),indicator('mcp','MCP Fire','red',1),
 ...Array.from({length:n},(_,i)=>indicator('fire-'+(i+1),'Zone '+(i+1)+' fire','red',1)),
 ...Array.from({length:n},(_,i)=>indicator('zone-'+(i+1),'Zone '+(i+1)+' fault / test / disablement','amber',2)),
 indicator('power',c.model==='3308'?'Supply Present':'Power','green',3),indicator('access',c.model==='3308'?'Level 2 Accessed':'Access Level','amber',3),
 indicator('test','General Test','amber',3),indicator('disable','General Disablement','amber',3),indicator('delay','Outputs Delayed','amber',3),indicator('alarms-disabled','Alarms Disabled','amber',3),
 indicator('fault','General Fault','amber',4),indicator('system','System Fault','amber',4),indicator('alarm-fault','Alarm Fault','amber',4),indicator('power-fault','Power Supply Fault','amber',4),indicator('aux','Aux Supply Fault','amber',4)
 ];
 if(c.model==='3308')all.push(indicator('fire-link','Fire Link Operated','red',3),indicator('fire-link-disabled','Fire Link Disabled','amber',3),indicator('silenced','Alarms Silenced','amber',4),indicator('fire-link-fault','Fire Link Fault','amber',4),indicator('repeat','Repeat Panel Fault','amber',4));
 if(c.model==='3504')all=all.filter(x=>x.id!=='mcp');
 const lit=new Set(['power',...(s.access?['access']:[])]);
 const flash=new Set();
 if(isFire(s)){lit.add('general-fire');lit.add('fire-2');if(c.model!=='3308'||!s.ack)flash.add('fire-2');if(s.scene==='mcp'&&c.model==='3308')lit.add('mcp');}
 if(s.scene==='fault'){lit.add('fault');lit.add('zone-3');flash.add('zone-3');}
 if(s.scene==='supply'){lit.add('fault');lit.add('power-fault');}
 if(s.scene==='test'){lit.add('test');lit.add('zone-1');}
 if(s.scene==='disabled'){lit.add('disable');lit.add('zone-1');}
 return all.map(x=>({...x,active:s.lamps?(c.model==='3308'?x.row===s.lamps:true):lit.has(x.id),pattern:!s.lamps&&flash.has(x.id)?'flashing':'steady'}));
}
function eventLines(e,title,index,total){return [title+' '+(index+1)+' OF '+total,e.type+' · ZONE '+e.zone,'NODE '+e.node+' LOOP '+e.loop+' ADDR '+e.address,e.time,e.place];}
export function view(s){
 const c=params(s),status=sceneStatus(s);
 if(c.model!=='6400'){
   const title=s.lamps?'Visual lamp test':status==='NORMAL'?'Normal':'Sample '+status.toLowerCase();
   return {title,lines:[title,s.lamps?'Row '+s.lamps:'Training only; inspect indicators'],indicators:conventionalIndicators(s),note:s.message||(s.scene==='mcp'&&c.model==='3504'?'This model shows a zone fire; the source of activation is a fictional scenario label.':'All values are fictional. Indicators do not establish actual equipment condition.')};
 }
 let lines=[],options=null,selected=s.choice;
 const head='SYSTEM STATUS : '+status;
 if(s.screen==='status')lines=isFire(s)?[head,...eventLines(activeFire[s.index],'FIRE',s.index,2),'← → TO VIEW MORE','ENTER FOR OPTIONS']:[head,'DEMO SITE · 28 DEC 2026',isFault(s)?'2 FAULTS TO VIEW':s.scene==='disabled'?'1 DISABLEMENT TO VIEW':'NO ACTIVE EVENTS','ENTER FOR OPTIONS'];
 else if(s.screen==='options'){lines=[head];options=menuItems(s);}
 else if(s.screen==='code')lines=[head,'SECURITY CODE','X'.repeat(s.entry.length)||'·','ESC TO CANCEL'];
 else if(s.screen==='main'){lines=['MAIN MENU'];options=mainItems;}
 else if(s.screen==='display'){lines=['DISPLAY EVENTS','FIRE ALARM COUNT = 2'];options=displayItems;}
 else if(s.screen==='faults')lines=[head,...eventLines(activeFault[s.index],'FAULT',s.index,2),'ESC TO EXIT OR ← → TO VIEW MORE'];
 else if(s.screen==='disable-report')lines=[head,'1 SAMPLE DISABLEMENT','DEMO STORE · ZONE 1','Existing fictional status only','ESC TO EXIT'];
 else {const fire=s.screen==='past-fires',events=fire?historicFire:historicFault;lines=['HISTORIC '+(fire?'FIRE':'FAULT'),...eventLines(events[s.index],'LOG',s.index,2),'← OLDER · → NEWER · ESC'];}
 return {title:lines[0],lines,options,selected,indicators:[{id:'power',label:'Power',color:'green',active:true},{id:'fire',label:'Fire',color:'red',active:isFire(s)},{id:'fault',label:'Fault',color:'amber',active:isFault(s)},{id:'disabled',label:'Disablement',color:'amber',active:s.scene==='disabled'}],note:s.message||'Fictional DCN. Report navigation only; unsupported system-control options are clearly marked.'};
}
export const protecTrainers=Object.freeze(Object.entries(config).map(([id,c])=>({
 id,menuMapId:id,title:c.title,category:'Fire',packId:'protec-fire',fascia:'protec-experimental-legacy',illustration:id+'-training.svg',image:id+'-training.svg',scope:c.scope,source:{title:c.edition,url:c.source},
 controls:keys(c.model).map(k=>({id:k,label:k})),
 workflows:c.workflows.map(([label,pdfPage,description])=>({label,pdfPage,description,sourceUrl:c.model==='3504'?c.source+'?page='+pdfPage:c.source+'#page='+pdfPage})),
 initialState:()=>initialState(id),press,view,
})));
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const pin=(key,label,extra='')=>'<button type="button" class="prx-key '+extra+'" data-prx-key="'+esc(key)+'">'+esc(label)+'</button>';
const controls=(s,c,keys)=>keys.map(([k,l])=>pin(k,l,k==='sound'?'prx-red':'')).join('');
function lamp(i,mini=false){return '<span class="prx-lamp '+(mini?'prx-mini ':'')+(i.active?'is-on ':'')+(i.pattern==='flashing'?'is-flash ':'')+'" data-colour="'+esc(i.color)+'" aria-label="'+esc(i.label)+': '+(i.active?(i.pattern==='flashing'?'flashing':'on'):'off')+'" title="'+esc(i.label)+'"><i aria-hidden="true"></i>'+(mini?'':esc(i.label))+'</span>'}
function face3300(s,v){
 const get=id=>v.indicators.find(i=>i.id===id), z=Array.from({length:8},(_,i)=>i+1), row=ids=>ids.map(x=>lamp(get(x))).join('');
 return '<div class="prx-case prx-3300"><div class="prx-brand">Protec <strong>3308</strong></div><div class="prx-3300-face"><div class="prx-3300-keys">'+controls(s,params(s),[['reset','Reset Panel'],['1','1'],['mute','Mute Buzzer'],['2','2'],['silence','Silence Alarm'],['3','3'],['sound','Sound Alarms'],['4','4']])+'</div><div class="prx-3300-lamps"><div class="prx-led-label">Fire zones</div>'+row(['general-fire','mcp'])+'<div class="prx-zones">'+z.map(n=>'<div>'+lamp(get('fire-'+n),true)+'<b>'+n+'</b>'+lamp(get('zone-'+n),true)+'</div>').join('')+'</div><div class="prx-led-label">Fault / disablement / test zones</div><div class="prx-status-grid">'+row(['power','fire-link','access','test','delay','disable','alarms-disabled','fire-link-disabled','silenced','fault','system','alarm-fault','power-fault','fire-link-fault','aux','repeat'])+'</div></div></div><div class="prx-case-footer">FIRE ALARM CONTROL PANEL <span aria-hidden="true">◉</span></div></div>';
}
function face3504(s,v){
 const get=id=>v.indicators.find(i=>i.id===id), z=Array.from({length:4},(_,i)=>i+1), row=ids=>ids.map(x=>lamp(get(x))).join('');
 return '<div class="prx-case prx-3504"><div class="prx-3504-face"><header class="prx-plate"><strong>3504</strong><small>Fire Alarm Control Panel</small></header><div class="prx-general">'+row(['general-fire','fault','disable','test'])+'</div><div class="prx-zones">'+z.map(n=>'<div>'+lamp(get('zone-'+n),true)+lamp(get('fire-'+n),true)+'<b>'+n+'</b></div>').join('')+'</div><div class="prx-3504-controls"><div>'+controls(s,params(s),[['reset','Reset Panel'],['silence','Silence Alarms']])+'</div><div class="prx-navpad">'+pin('1','▲ 1')+pin('2','◀︎ 2')+pin('enter','↵')+pin('3','3 ▶︎')+pin('4','▼ 4')+'</div><div>'+controls(s,params(s),[['sound','Sound Alarms'],['mute','Mute Buzzer']])+'</div></div><div class="prx-status-grid">'+row(['power','system','alarms-disabled','alarm-fault','aux','power-fault','delay','access'])+'</div></div><div class="prx-case-footer"><strong>Protec</strong><span aria-hidden="true">◉</span></div></div>';
}
function face6400(s,v){
 const options=v.options?'<div class="prx-menu">'+v.options.map((x,i)=>'<div '+(i===v.selected?'class="prx-selected" aria-current="true"':'')+'>'+esc(x)+'</div>').join('')+'</div>':'';
 return '<div class="prx-case prx-6400"><div class="prx-6400-top"><div class="prx-6400-lamps">'+v.indicators.map(i=>lamp(i)).join('')+'</div><div class="prx-lcd" aria-label="Fictional 6400 display" role="status" aria-live="polite">'+v.lines.map(l=>'<div>'+esc(l)+'</div>').join('')+options+'</div></div><div class="prx-6400-keys"><div class="prx-6400-actions">'+controls(s,params(s),[['sound','Sound Alarms'],['silence','Silence'],['accept','Accept'],['reset','Reset']])+'</div><div class="prx-qwerty" aria-label="Illustrated QWERTY keys, not simulated">'+Array.from('QWERTYUIOPASDFGHJKLZXCVBNM').map(x=>'<span>'+x+'</span>').join('')+'</div><div class="prx-6400-nav">'+controls(s,params(s),[['up','↑'],['left','←'],['enter','Enter'],['right','→'],['down','↓'],['esc','Esc']])+'</div><div class="prx-num">'+['7','8','9','4','5','6','1','2','3','0'].map(k=>pin(k,k)).join('')+'</div></div><div class="prx-case-footer"><strong>Protec · Algo-Tec 6400</strong><span aria-hidden="true">◉</span></div></div>';
}
export function renderProtec(content,t){
 let state=initialState(t.id),timer;
 const c=config[t.id], docs=t.workflows.map(w=>'<li><strong>'+esc(w.label)+'</strong><p>'+esc(w.description)+'</p><a href="'+esc(w.sourceUrl)+'" target="_blank" rel="noopener noreferrer">Manual p. '+w.pdfPage+'</a></li>').join('');
 content.innerHTML='<div class="nav"><a class="button" href="#builds">← All test builds</a><a class="button" href="../#pack/protec-fire">Open manual pack</a><a class="button" href="../#menus/'+esc(t.id)+'">Menu map →</a></div><p class="eyebrow">EXPERIMENTAL · FIRE · OFFLINE PRACTICE</p><h1>'+esc(t.title)+'</h1><p class="intro">'+esc(t.scope)+'</p><div class="prx-trainer"><div class="prx-panel" aria-label="Interactive fictional panel"></div><div class="prx-instructions"><p class="eyebrow">FINDR ONLY · FICTIONAL ACCESS</p><p>Practice code <kbd>'+esc(c.code)+'</kbd> (not a real panel code). '+(c.model==='6400'?'Use the display options, choose security code, then open Display Events.':c.model==='3308'?'Mute Buzzer works in general-user practice. Enter the fictional code on the number keys for the visual lamp check.':'Use the numbered fascia keys. The fictional code unlocks the visual lamp check and sample acknowledgement.')+'</p><p class="prx-feedback" role="status" aria-live="polite"></p></div><div class="demo"><p class="eyebrow">FINDR SCENARIOS · NO CONNECTION TO REAL EQUIPMENT</p><div class="prx-scenarios">'+examplesFor(t.id).map(k=>'<button type="button" data-prx-key="scenario:'+k+'">'+esc(({normal:'Normal',detector:c.model==='6400'?'Multiple active fires':'Detector fire',mcp:'Manual call point',fault:'Zone / device fault',supply:'Supply fault',test:'Test indication',disabled:'Existing disablement'})[k])+'</button>').join('')+'</div></div></div><section class="scope"><h2>Practice and evidence</h2><p>Experimental front-panel illustration. No hardware, actual codes or outputs; configuration and other unverified functions are not simulated. Always use current manufacturer instructions and authorised procedures on site.</p><ol class="source-list">'+docs+'</ol><p><a href="'+esc(c.source)+'" target="_blank" rel="noopener noreferrer">'+esc(c.edition)+'</a></p></section>';
 const panel=content.querySelector('.prx-panel'),feedback=content.querySelector('.prx-feedback');
 function paint(focusKey){
   const v=view(state);panel.innerHTML=c.model==='3308'?face3300(state,v):c.model==='3504'?face3504(state,v):face6400(state,v);
   feedback.textContent=v.title+' · '+(state.ack?'Example buzzer acknowledged. ':'')+v.note;
   content.querySelectorAll('.prx-scenarios button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.prxKey==='scenario:'+state.scene)));
   if(focusKey)panel.querySelector('[data-prx-key="'+CSS.escape(focusKey)+'"]')?.focus({preventScroll:true});
 }
 function schedule(){clearTimeout(timer);if(state.lamps)timer=setTimeout(()=>{if(!panel.isConnected)return;state=press(state,'tick');paint();schedule();},650);}
 function operate(k){state=press(state,k);paint(k);schedule();}
 const trainer=content.querySelector('.prx-trainer');
 trainer.addEventListener('click',e=>{const k=e.target.closest('[data-prx-key]')?.dataset.prxKey;if(k)operate(k);});
 trainer.addEventListener('keydown',e=>{if(e.target.tagName==='BUTTON'&&['Enter',' '].includes(e.key))return;const map={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',Escape:'esc',Enter:'enter'},k=map[e.key]||(/^[0-9]$/.test(e.key)?e.key:null);if(k&&keys(c.model).includes(k)){e.preventDefault();operate(k);}});
 paint();
}
