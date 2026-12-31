import {benchName} from "./practice-labels.mjs";
import {applyMinervaBench,fitMinervaBench,readMinervaBench} from './minerva-bench-inventory.mjs';
// Tyco 17A-05-O Issue 5 / firmware 5.0 training only. No panel transport exists.
const clone=value=>structuredClone(value);
const list=value=>Array.isArray(value)?value:[];
const mod=(n,max)=>max?(n%max+max)%max:0;
const text=value=>String(value??'');
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o||{},k);
const finite=(n,min,max,fallback)=>Number.isFinite(n)&&n>=min&&n<=max?n:fallback;
export const MINERVA_STORE_KEY='minerva-mx-emulator-v1';
export const MINERVA_TRAINING_LOGIN=Object.freeze({id:'01',pin:'246810',role:'Manager 2',rank:9});
export const MINERVA_TRAINING_USERS=Object.freeze([MINERVA_TRAINING_LOGIN,...Array.from({length:8},(_,i)=>Object.freeze({id:String(11+i),pin:String(864101+i),role:i===7?'Manager 1':'Operator '+(i+1),rank:i+1}))]);
const practiceUser=id=>MINERVA_TRAINING_USERS.find(u=>u.id===id);
export function minervaAccessRank(value){if(Number.isInteger(value))return Math.max(0,Math.min(9,value));const v=text(value).toLowerCase();if(/manager\s*2|m2/.test(v))return 9;if(/manager\s*1|m1/.test(v))return 8;const match=v.match(/(?:operator\s*|o)([1-7])/);return match?Number(match[1]):/^\d$/.test(v)?Number(v):1;}
export function minervaAccessLabel(rank){return rank===9?'Customer Manager 2':rank===8?'Customer Manager 1':rank?'Customer Operator '+rank:'Key OFF';}
function access(node){return minervaAccessRank(node?.accessLevel??node?.minAccess??node?.minLevel??1);}
function behavior(n){const b=n?.behavior||n?.action||'reference';return b==='event-log'?'event-view':b==='filter'?'event-filter':b==='season'?'summer':b==='print-log'?'event-print':b==='isolate-all'?'isolate-global-'+n.group:b==='text'?'text-'+n.textType:b==='loop-details'||b==='loop-scan'?'loop-counters-'+b:b;}
export function buildMinervaModel(data,{variant='mx',standaloneDemo=false}={}){
 const menus=Object.fromEntries(Object.entries(data.menus||{}).map(([id,n])=>[id,{...clone(n),id,kind:'menu',title:n.title||n.label||id,entries:list(n.entries)}]));
 const raw=data.screens||{};const screens=Object.fromEntries((Array.isArray(raw)?raw.map(n=>[n.id,n]):Object.entries(raw)).map(([id,n])=>[id,{...clone(n),id,kind:'screen',title:n.title||n.label||id}]));
 const models=list(data.models);const selected=models.find(m=>m.id===variant||m.id==='minerva-'+variant)||{id:variant,title:variant==='mx2'?'Tyco Minerva MX2':'Tyco Minerva MX'};
 const rootId=data.rootId||data.rootMenu||(['main','root','main-menu'].find(id=>menus[id]))||Object.keys(menus)[0];
 if(!menus[rootId])throw Error('The Minerva menu reference is unavailable.');
 const nodes={...menus,...screens};for(const menu of Object.values(menus))for(const entry of menu.entries)if(!nodes[entry.target])throw Error('Minerva reference target is missing: '+entry.target);
 return {...clone(data),standaloneDemo,variant:selected.id.replace(/^minerva-/,''),selected,rootId,menus,screens,nodes};
}
const fixtureDevices=[{id:'A001',loop:'A',address:1,zone:1,type:'801PH',text:'Training reception detector',input:'Normal',output:'Off',kind:'detector'},{id:'A002',loop:'A',address:2,zone:1,type:'CP820',text:'Training entrance callpoint',input:'Normal',output:'Off',kind:'callpoint'},{id:'A003',loop:'A',address:3,zone:2,type:'801PH',text:'Training corridor detector',input:'Normal',output:'Off',kind:'detector'},{id:'B001',loop:'B',address:1,zone:2,type:'801H',text:'Training workshop detector',input:'Normal',output:'Off',kind:'detector'}];
const demoPoint=Object.freeze({id:'A004',loop:'A',address:4,zone:2,type:'801PH',text:'Demo spare optical detector',input:'Normal',output:'Off',kind:'detector'});
export const canChangeMinervaDemo=s=>s.mode==='home'&&!s.walk&&!s.testActive&&!s.fire&&!s.sounders&&!s.pendingTexts.length;
export function changeMinervaDemoDevice(model,input,add){
 if(!model.standaloneDemo||!canChangeMinervaDemo(input))return input;
 const present=input.devices.some(d=>d.id===demoPoint.id);if(present===add)return input;
 const s=clone(input);
 if(add)s.devices.push(clone(demoPoint));
 else {s.devices=s.devices.filter(d=>d.id!==demoPoint.id);delete s.isolations[demoPoint.id];delete s.texts.point[demoPoint.id];}
 return result(s,add?'Added demo detector A004.':'Removed demo detector A004.');
}
const newBenchDetector=point=>({id:point.id,loop:point.loop,address:point.address,zone:2,type:'801PH',text:benchName(point.loop,point.address,'Workshop optical',24),input:point.fitted?'Normal':'Fault',output:'Off',kind:'detector'});
const getBench=s=>readMinervaBench(s.demoRows,fixtureDevices,s.devices.some(d=>d.id===demoPoint.id));
function syncBench(s,rows){
 const previous=getBench(s),previousIds=new Set(previous.map(d=>d.id)),ids=new Set(rows.filter(r=>r.allocated).map(d=>d.id));
 s.devices=s.devices.filter(d=>!previousIds.has(d.id)||ids.has(d.id));
 for(const old of previous)if(!ids.has(old.id)){delete s.isolations[old.id];delete s.texts.point[old.id];}
 for(const point of rows)if(point.allocated){
  const device=s.devices.find(d=>d.id===point.id);
  if(!device){
   const added=newBenchDetector(point);s.devices.push(added);
   if(typeof s.texts.point[added.id]!=='string')s.texts.point[added.id]=added.text;
  }else if(!point.fitted)device.input='Fault';
 }
 s.demoRows=rows;
 return s;
}
export function minervaBenchView(model,s){
 if(!model.standaloneDemo||model.practiceSite)return {rows:[],canFit:{A:false,B:false},canApply:false};
 const rows=getBench(s);
 return {rows:rows.map(p=>({...p,label:s.devices.find(d=>d.id===p.id)?.text||'FINDR demo optical detector'})),
  canFit:Object.fromEntries(['A','B'].map(loop=>[loop,JSON.stringify(fitMinervaBench(rows,fixtureDevices,loop))!==JSON.stringify(rows)])),
  canApply:rows.some(p=>!p.allocated||!p.fitted)};
}
export function changeMinervaBench(model,input,action,value){
 if(!model.standaloneDemo||model.practiceSite||!canChangeMinervaDemo(input))return input;
 let rows=getBench(input),s=clone(input),notice='';
 if(action==='fit'){
  const updated=fitMinervaBench(rows,fixtureDevices,value);
  if(JSON.stringify(rows)===JSON.stringify(updated))return input;
  const refit=rows.find(p=>p.loop===value&&!p.fitted);
  if(refit?.allocated)s=setMinervaInput(model,s,refit.id,'Normal');
  rows=updated;notice='Demo detector fitted to Loop '+value+'.';
 }else if(action==='apply'){
  if(!rows.some(p=>!p.allocated||!p.fitted))return input;
  rows=applyMinervaBench(rows,fixtureDevices);notice='FINDR bench configuration applied.';
 }else if(action==='unfit'){
  const point=rows.find(p=>p.id===value&&p.fitted);if(!point)return input;
  if(point.allocated)s=setMinervaInput(model,s,value,'Fault');
  rows=readMinervaBench(rows.map(p=>p===point?{...p,fitted:false}:p),fixtureDevices);
  notice='Demo detector '+value+' unfitted.';
 }else return input;
 syncBench(s,rows);
 if(!s.fire&&!s.devices.some(d=>d.input==='Fault'))s.buzzer=false;
 return result(s,notice);
}
export function carryMinervaBench(model,fresh,previous){
 if(!model.standaloneDemo||model.practiceSite)return fresh;
 const rows=getBench(previous);
 syncBench(fresh,rows);
 for(const d of fresh.devices){
  const point=rows.find(p=>p.id===d.id&&p.allocated);
  if(!point)continue;
  const label=previous.texts.point[d.id];
  if(typeof label==='string'){d.text=label;fresh.texts.point[d.id]=label;}
 }
 return fresh;
}
function record(s,message,category='Information'){s.events.unshift({id:++s.eventSequence,message,category,time:'Training clock '+s.clock.hour.toString().padStart(2,'0')+':'+s.clock.minute.toString().padStart(2,'0')});s.events=s.events.slice(0,150);}
function result(s,message='',ok=true){s.notice=message;s.lastAction={ok,message};return s;}
export function createMinervaState(model,{scenarioId='normal'}={}){
 const s={schemaVersion:1,variant:model.variant,mode:'home',nodeId:null,menuId:model.rootId,trail:[],accessRank:0,enabled:false,login:null,editor:null,stage:'select',eventIndex:0,filter:[],printJobs:[],devices:clone(fixtureDevices),isolations:{},zoneIsolations:{},globalIsolations:{},walk:null,dayMode:false,fire:false,sounders:false,buzzer:false,delay:false,testActive:false,alarmCount:0,initialisationCount:2,clock:{year:2026,month:1,day:1,hour:12,minute:0,second:0},summer:false,texts:{panel:'FINDR training site',zone:{1:'Training reception',2:'Training workshop'},sector:{1:'Training building'},point:Object.fromEntries(fixtureDevices.map(d=>[d.id,d.text])),info:{1:'Fictional training information'}},pendingTexts:[],dirtyTextKind:null,menuPoints:{1:false,2:true},events:[],eventSequence:0,scenarioId,notice:'Fictional site. All values and events below are training examples.',lastAction:{ok:true}};
 record(s,'Fictional training panel started');if(scenarioId==='fault'){s.devices[0].input='Fault';s.buzzer=true;record(s,'A001 — training detector fault','Fault');}if(scenarioId==='fire'){s.fire=true;s.sounders=true;s.buzzer=true;s.devices[1].input='Active';s.alarmCount++;record(s,'A002 — training callpoint active','Fire');}return s;
}
export function restoreMinervaState(model,saved){
 const fresh=createMinervaState(model);if(!saved||saved.schemaVersion!==1)return fresh;const s=clone(fresh);
 for(const key of ['enabled','dayMode','fire','sounders','buzzer','delay','testActive','summer'])if(typeof saved[key]==='boolean')s[key]=saved[key];
 s.accessRank=s.enabled&&Number.isInteger(saved.accessRank)?finite(saved.accessRank,1,9,1):s.enabled?1:0;s.variant=model.variant;
 for(const key of ['alarmCount','initialisationCount','eventSequence','eventIndex'])s[key]=Math.floor(finite(saved[key],0,100000,0));
 if(saved.clock)for(const [key,max]of Object.entries({year:2099,month:12,day:31,hour:23,minute:59,second:59}))s.clock[key]=Math.floor(finite(saved.clock[key],key==='year'?2000:['month','day'].includes(key)?1:0,max,s.clock[key]));
 if(!validClock(s.clock))s.clock=clone(fresh.clock);
 if(model.standaloneDemo&&!model.practiceSite){
  const rows=readMinervaBench(saved.demoRows,fixtureDevices,list(saved.devices).some(d=>d?.id===demoPoint.id));
  syncBench(s,rows);
 }

 for(const device of s.devices){const old=list(saved.devices).find(d=>d.id===device.id);if(old&&['Normal','Fault','Active','PreAlarm'].includes(old.input))device.input=old.input;}
 for(const point of s.demoRows||[])if(point.allocated&&!point.fitted){const d=s.devices.find(d=>d.id===point.id);if(d)d.input='Fault';}
 for(const [id,v]of Object.entries(saved.isolations||{}))if(s.devices.some(d=>d.id===id)&&v&&typeof v==='object')s.isolations[id]={input:v.input===true,output:v.output===true};
 for(const [key,v]of Object.entries(saved.zoneIsolations||{}))if(/^\d{1,3}:[a-z-]+$/.test(key)&&typeof v==='boolean')s.zoneIsolations[key]=v;
 for(const [key,v]of Object.entries(saved.globalIsolations||{}))if(['extinguish','fault-signalling','alarm-signalling','sounders'].includes(key)&&typeof v==='boolean')s.globalIsolations[key]=v;
 if(saved.texts&&typeof saved.texts==='object'){if(typeof saved.texts.panel==='string')s.texts.panel=saved.texts.panel.slice(0,160);for(const group of ['point','zone','sector','info'])for(const [key,value]of Object.entries(saved.texts[group]||{}))if(typeof value==='string'&&key.length<15)s.texts[group][key]=value.slice(0,160);}
 s.pendingTexts=list(saved.pendingTexts).filter(v=>['point','zone','sector','panel','info'].includes(v?.kind)&&typeof v?.value==='string'&&text(v.key).length<15).map(v=>({...v,value:v.value.slice(0,160)}));s.dirtyTextKind=s.pendingTexts.length?s.pendingTexts[0].kind:null;
 s.events=list(saved.events).filter(e=>typeof e?.message==='string').slice(0,150).map(e=>({id:Math.floor(finite(e.id,0,100000,0)),message:e.message.slice(0,350),category:text(e.category).slice(0,40),time:text(e.time).slice(0,80),...(e.accepted===true?{accepted:true}:{})}));
 s.filter=list(saved.filter).filter(v=>Number.isInteger(v)&&v>=1&&v<=9);s.printJobs=list(saved.printJobs).slice(0,30).filter(j=>typeof j?.title==='string');
 if(saved.walk?.settings&&typeof saved.walk.settings==='object')s.walk={...clone(saved.walk),selected:list(saved.walk.selected).filter(id=>s.devices.some(d=>d.id===id)),tested:list(saved.walk.tested).filter(id=>s.devices.some(d=>d.id===id))};
 for(const key of ['1','2'])if(typeof saved.menuPoints?.[key]==='boolean')s.menuPoints[key]=saved.menuPoints[key];
 if(s.enabled&&['menu','screen','login'].includes(saved.mode)&&(!saved.nodeId||model.nodes[saved.nodeId])){s.mode=saved.mode;s.nodeId=saved.nodeId;s.menuId=model.menus[saved.menuId]?saved.menuId:model.rootId;s.trail=list(saved.trail).filter(id=>model.menus[id]).slice(0,12);s.stage=['select','detail','text','confirm','running','settings'].includes(saved.stage)?saved.stage:'select';if(saved.editor&&typeof saved.editor==='object')s.editor={...clone(saved.editor),draft:text(saved.editor.draft).slice(0,160),fieldIndex:Math.floor(finite(saved.editor.fieldIndex,0,15,0)),digits:text(saved.editor.digits).replace(/\D/g,'').slice(0,6)};if(saved.mode==='login')s.login={stage:saved.login?.stage==='pin'?'pin':'id',digits:text(saved.login?.digits).replace(/\D/g,'').slice(0,6)};}
 for(const d of s.devices)if(typeof s.texts.point[d.id]==='string')d.text=s.texts.point[d.id];
 if(s.pendingTexts.length&&s.accessRank<access(model.menus.configuration)){s.pendingTexts=[];s.dirtyTextKind=null;}
 // A stale page in a saved lesson must not bypass a parent menu's role.
 if(['screen','menu'].includes(s.mode)){
  const n=model.nodes[s.nodeId],path=minervaPath(model,s.nodeId);
  const valid=n&&n.kind===s.mode&&path&&minervaRequiredRank(model,s.nodeId)<=s.accessRank&&
    (s.mode==='menu'?s.menuId===s.nodeId:s.editor?.values&&typeof s.editor.values==='object')&&
    (!s.pendingTexts.length||['change-text','configuration'].includes(s.menuId));
  if(!valid)Object.assign(s,{mode:'home',nodeId:null,menuId:model.rootId,trail:[],editor:null,stage:'select',testActive:false});
  else {
   const menus=path.map(step=>step.from).filter(id=>model.menus[id]);
   if(s.mode==='screen')s.menuId=menus.pop();
   s.trail=menus;
   if(n.id==='walk-test'&&!s.walk)s.stage='select';
  }
 }
 s.notice='Saved fictional practice restored. No live equipment is connected.';return s;
}
export function minervaRequiredRank(model,target){
 const path=minervaPath(model,target);
 if(!path)return Infinity;
 return Math.max(access(model.nodes[target]),...path.flatMap(p=>[
  access(model.nodes[p.to]),access(model.menus[p.from]?.entries.find(e=>e.target===p.to))
 ]));
}
export function minervaMenuEntries(model,s,id=s.menuId){
 if(!s.enabled||minervaRequiredRank(model,id)>s.accessRank)return [];
 return list(model.menus[id]?.entries).filter(e=>e.key!=null&&access(e)<=s.accessRank&&access(model.nodes[e.target])<=s.accessRank&&(!/restart/i.test(e.target)||s.pendingTexts.length)&&(!s.dirtyTextKind||id!==model.rootId)&&(!s.dirtyTextKind||!/(change.text|text.menu)/i.test(id)||behavior(model.nodes[e.target])==='text-'+s.dirtyTextKind||model.nodes[e.target]?.textKind===s.dirtyTextKind));}
function open(model,s,id){const n=model.nodes[id];if(!n)return result(s,'That documented menu is unavailable.',false);if(access(n)>s.accessRank)return result(s,'This route needs '+minervaAccessLabel(access(n))+'.',false);if(n.kind==='menu'){s.mode='menu';s.menuId=id;s.nodeId=id;s.editor=null;s.stage='select';return result(s);}
 s.mode='screen';s.nodeId=id;s.stage='select';s.editor={fieldIndex:0,values:{panel:1,loop:'A',point:1,zone:1,sector:1,rbus:0,category:'Real',info:1,area:'All',type:'Input',automatic:'NO',multisensor:'Part',count:10,priority:0},draft:'',cursor:0,digits:'',detailsPage:0};
 const b=behavior(n);
 if(b==='event-print')Object.assign(s.editor.values,{destination:'Training printer',howFarBack:1,entries:1,lowestPriority:0});
 if(b==='isolate-point'&&s.samplePoints){
  if(n.pointType!=='loop')s.editor.values.point=2;
  else if(n.direction==='output')Object.assign(s.editor.values,{loop:'B',point:3});
 }
 if(/walk/.test(b)&&s.walk)s.stage='running';if(/event.*view|view.*event|accept/.test(b)){s.stage='detail';s.eventIndex=0;}if(/test.*(?:led|lamp|buzzer)|lamp.*test/.test(b)){s.testActive=true;s.stage='detail';}
 if(b==='untested'&&s.walk)return result(s,'Fictional walk test in progress. Use the demo button to trigger and restore each point.');
 if(b==='isolated'&&s.samplePoints)return result(s,'F2 switches between inputs and outputs. F5 records a fictional list.');
 if(b==='isolate-point'&&s.samplePoints)return result(s,'Fictional '+n.direction+' selection. F2 changes field. F5 reviews the selected address.');
 return result(s,n.summary||n.hint||'Review this documented screen.');}
function back(model,s){if(s.mode==='login'){s.login=null;s.mode='home';return result(s,'Login cancelled.');}if(s.pendingTexts.length&&s.mode==='menu'&&/(configuration|config)/i.test(s.menuId))return result(s,'Saved text needs menu 9 Restart. The manual prohibits Back here; turn the key OFF to discard instead.',false);s.testActive=false;const previousEditor=s.editor;if(s.mode==='screen'&&model.nodes[s.nodeId]?.parentScreen){s.nodeId=model.nodes[s.nodeId].parentScreen;s.mode='screen';s.stage='detail';s.editor=previousEditor||{fieldIndex:0,values:{panel:1,loop:'A',point:1},detailsPage:0};return result(s);}s.editor=null;if(s.mode==='screen'){s.mode='menu';s.nodeId=s.menuId;s.stage='select';return result(s);}const parent=s.trail.pop();if(parent){s.menuId=parent;s.nodeId=parent;s.mode='menu';}else{s.mode='home';s.nodeId=null;}return result(s);}
// The map session is disposable. Example circuits never join a saved bench,
// a Gallery site, a device scan, or the read-only examples on pp18–19.
export function prepareMinervaSample(model,state,target){
 if(model.practiceSite)return state;
 const s=clone(state);
 s.samplePoints=[
  {id:'R0-02',pointType:'rbus',rbus:0,category:'Real',address:2,text:'Practice remote I/O',kind:'io'},
  {id:'L02',pointType:'local',category:'Real',address:2,text:'Practice local I/O',kind:'io'},
  ...['sounders','controls','extinguish','alarm-signalling','fault-signalling'].map((group,i)=>({
   id:'B00'+(i+3),loop:'B',address:i+3,group,text:'Practice '+group,kind:'output'
  }))
 ].map(d=>({...d,zone:1,input:'Normal',output:'Off',type:d.kind==='io'?'I/O':'Output'}));
 if(target==='maintenance-request')s.devices[0].maintenanceRequested=true;
 if(target==='isolated-points')s.isolations.A001={input:true,output:true};
 if(target==='untested'){
  // Report access does not grant permission to start or stop a test.
  s.walk={settings:{area:'All',type:'Input',loop:'A',automatic:'NO',multisensor:'Part'},
   selected:s.devices.filter(d=>d.loop==='A').map(d=>d.id),tested:[]};
 }
 return s;
}
const trainingPoints=s=>s.samplePoints?[...s.devices,...s.samplePoints]:s.devices;
function currentDevice(s,e=s.editor,node={}){
 const v=e?.values||{},type=node.pointType||'loop';
 if(v.panel!==1)return null;
 const points=node.behavior==='point-values'?s.devices:trainingPoints(s);
 return points.find(d=>(d.pointType||'loop')===type&&d.address===v.point&&
   (type==='loop'?d.loop===v.loop:d.category===v.category&&(type!=='rbus'||d.rbus===v.rbus)))||null;
}
// 17A-05-O Issue 5 pp18–19. Three fictional records for the read-only
// status display. Keep them out of saved inventories and test/operation lists.
const demoStatus=[
 {id:'B002',pointType:'loop',loop:'B',address:2,zone:2,type:'Output',text:'Demo loop output',kind:'output',output:'Off'},
 {id:'R0-01',pointType:'rbus',rbus:0,category:'Real',address:1,zone:1,type:'I/O',text:'Demo remote I/O',kind:'io',input:'Normal',output:'Off'},
 {id:'L01',pointType:'local',category:'Real',address:1,zone:1,type:'I/O',text:'Demo local I/O',kind:'io',input:'Normal',output:'Off'},
];
const statusExample=(model,n)=>model.standaloneDemo&&!model.practiceSite&&/^status-(point|input|output)-(loop|local|rbus)$/.test(n.id);
function statusDevice(model,s,e,n){
 if(!statusExample(model,n))return currentDevice(s,e,n);
 const v=e.values;
 if(v.panel!==1)return null;
 const matches=d=>(d.pointType||'loop')===n.pointType&&d.address===v.point&&
   (n.pointType==='loop'?d.loop===v.loop:
    d.category===v.category&&(n.pointType!=='rbus'||d.rbus===v.rbus));
 return trainingPoints(s).find(matches)||demoStatus.find(matches)||null;
}
function statusNotice(model,s,n){
 if(!statusExample(model,n)||s.stage!=='select')return '';
 if(n.pointType==='rbus')return 'Fictional status sample · Panel 1, RBus 0, Real point 1.';
 if(n.pointType==='local')return 'Fictional status sample · Panel 1, Local Real point 1.';
 if(n.parentId==='status-output'&&!s.devices.some(d=>d.loop==='B'&&d.address===2))
  return 'Fictional status sample · Panel 1, loop B, output point 2.';
 return '';
}
// 17A-05-O Issue 5, pp18–19. A detector's initial Output: Off
// field is not evidence that the point has a fitted output.
function pointStatusLines(n,d,values){
 const inputOnly=n.parentId==='status-input',outputOnly=n.parentId==='status-output';
 const input=d&&['detector','callpoint','input','io'].includes(d.kind);
 const output=d&&['sounder','output','io'].includes(d.kind);
 if(outputOnly&&!output)return ['No configured training output'];
 if(inputOnly&&!input)return ['No configured training input'];
 if(!d)return ['No configured training point'];
 const lines=[d.id+' Zone '+d.zone,d.text,d.type];
 if(!outputOnly)lines.push('Input: '+d.input);
 if(!inputOnly)lines.push('Output: '+d.output);
 if(values)lines.push('Fictional detector example','20 °C — not a service limit');
 return lines;
}
function fieldDefs(node,s){const b=behavior(node);if(Array.isArray(node.fields)&&node.fields.length&&!/walk|time/.test(b))return node.fields.filter(f=>f!=='text').map(f=>typeof f==='string'?({id:f,label:f,...({panel:{min:1,max:99},loop:{values:['A','B','C','D']},point:{min:1,max:node.pointType==='rbus'?({Real:24,Pseudo:8,XBus:96}[s.editor.values.category]||24):node.pointType==='local'?({Real:18,Pseudo:42,IOBus:24,Timer:10,User:10}[s.editor.values.category]||18):250},rbus:{min:0,max:15},category:{values:node.pointType==='rbus'?['Real','Pseudo','XBus']:['Real','Pseudo','IOBus','Timer','User']},zone:{min:1,max:240},sector:{min:1,max:240},info:{min:1,max:99},destination:{values:['Training printer']},howFarBack:{min:1,max:150},entries:{min:1,max:150},lowestPriority:{min:0,max:13}}[f]||{min:1,max:250})}):f);if(/walk/.test(b))return [{id:'panel',min:1,max:99},{id:'area',values:['All','Zone','Point']},{id:'type',values:['Input','Detectors','Alarm I/Ps','Call Points','Sounders']},{id:'loop',values:['All','A','B']},...(s.editor.values.area==='Zone'?[{id:'zone',min:1,max:240}]:s.editor.values.area==='Point'?[{id:'zone',min:1,max:240},{id:'point',min:1,max:250}]:[]),{id:'automatic',values:['NO','YES']},{id:'multisensor',values:['Part','Full']}];if(/zone/.test(b))return [{id:'zone',min:1,max:240}];if(/sector/.test(b))return [{id:'sector',min:1,max:240}];if(/info/.test(b))return [{id:'info',min:1,max:99}];if(/time/.test(b))return Object.keys(s.clock).map(id=>({id,min:id==='year'?2000:['month','day'].includes(id)?1:0,max:{year:2099,month:12,day:31,hour:23,minute:59,second:59}[id]}));if(/counter/.test(b))return[{id:'loop',values:['A','B']}];if(/rbus/.test(b))return[{id:'rbus',min:0,max:15},{id:'category',values:['Real','Pseudo','XBus']},{id:'point',min:1,max:24}];if(/local/.test(b))return[{id:'category',values:['Real','Pseudo','IOBus','Timer','User']},{id:'point',min:1,max:18}];return[{id:'loop',values:['A','B']},{id:'point',min:1,max:250}];}
function changeField(node,s,delta){const fields=fieldDefs(node,s),e=s.editor,f=fields[e.fieldIndex%fields.length];if(!f)return;const id=f.id||f.name||f.key,values=f.values||f.options;if(values?.length)e.values[id]=values[mod(values.indexOf(e.values[id])+delta,values.length)];else{const start=e.values[id]??s.clock[id]??f.min??1;e.values[id]=Math.min(f.max??250,Math.max(f.min??1,Number(start)+delta));}e.digits='';}
// 17A-05-O §3.7. Keep point directions, zone categories and whole groups
// independent. A matching point may still be covered by another selection.
const alarmInput=d=>['detector','callpoint','input'].includes(d.kind);
function zoneMatches(d,group){
 if(group==='alarm-inputs')return alarmInput(d);
 if(group==='callpoints')return d.kind==='callpoint';
 if(group==='detectors')return d.kind==='detector';
 return !!d.group&&d.group===group;
}
function pointIsolated(s,d,part){
 if(s.isolations[d.id]?.[part])return true;
 if(part==='input')return ['alarm-inputs','callpoints','detectors'].some(g=>zoneMatches(d,g)&&s.zoneIsolations[d.zone+':'+g]);
 return !!d.group&&!!(s.zoneIsolations[d.zone+':'+d.group]||s.globalIsolations[d.group]);
}
function isolationTarget(s,n){
 const v=s.editor.values,group=n.group,global=n.behavior==='isolate-all',zone=n.behavior==='isolate-zone';
 if(zone||global){
  const key=global?group:v.zone+':'+group,flags=global?s.globalIsolations:s.zoneIsolations;
  const matches=trainingPoints(s).filter(d=>(global||d.zone===v.zone)&&zoneMatches(d,group));
  // Older saved detector benches have group switches without an output inventory.
  const groupOnly=!s.samplePoints&&(global||s.devices.some(d=>d.zone===v.zone));
  return {label:(global?'All ':'Zone '+v.zone+' ')+group,matches,key,flags,available:matches.length>0||groupOnly};
 }
 const d=currentDevice(s,s.editor,n),part=n.direction;
 if(!d||s.samplePoints&&((part==='output'&&!['output','io'].includes(d.kind))||(part==='input'&&d.kind==='output')))
  return {label:'No configured '+part,matches:[],available:false};
 return {label:d.id+' · '+part,matches:[d],available:true,parts:part==='point'?['input','output']:[part]};
}
function isolationLines(s,n){
 const {label,matches,flags,key,parts,available}=isolationTarget(s,n),d=matches[0];
 const lines=[label];
 if(flags)lines.push('Matches: '+matches.length,...(s.editor.successes==null?[]:['Successes: '+s.editor.successes]),flags[key]?'Isolated':'Not isolated');
 else if(d)lines.push(d.text,...parts.map(p=>p+' isolated: '+(pointIsolated(s,d,p)?'Yes':'No')));
 const remaining=trainingPoints(s).filter(d=>pointIsolated(s,d,'input')||pointIsolated(s,d,'output')).length;
 lines.push('Isolated points: '+remaining);
 return [...lines,...(available?['1 - Isolate','2 - De-Isolate']:['No matching training points'])];
}
function changeIsolation(s,n,on){
 const {label,matches,key,flags,parts,available}=isolationTarget(s,n);
 if(!available)
  return result(s,'No matching training points. No changes made.',false);
 if(flags){
  flags[key]=on;s.editor.successes=matches.length;
 }else{
  const id=matches[0].id,changed=s.isolations[id]||{input:false,output:false};
  for(const part of parts)changed[part]=on;
  s.isolations[id]=changed;
 }
 record(s,(on?'Isolated ':'De-isolated ')+label,'Isolate');
 return result(s,'Fictional '+label+' '+(on?'isolated':'de-isolated')+'. Review any remaining isolations.');
}
function isolatedRows(s,output){
 const part=output?'output':'input';
 return trainingPoints(s).filter(d=>pointIsolated(s,d,part)).map(d=>d.id+' '+d.text);
}
function maintenanceRows(s){
 return s.devices.filter(d=>d.kind==='detector'&&d.maintenanceRequested).map(d=>d.id+' '+d.text+' · fictional request');
}
function untestedRows(s){
 if(!s.walk)return [];
 return s.walk.selected.flatMap(id=>{
  const d=s.devices.find(p=>p.id===id);
  if(!d)return [];
  if(['Fault','PreAlarm'].includes(d.input))return [id+' Failed · '+d.input];
  return s.walk.tested.includes(id)?[]:[id+' Untested'];
 });
}
function textKind(node){return node.textKind||node.textType||behavior(node).replace(/^text-|^change-text-/,'');}
function targetText(s,node){const kind=textKind(node),e=s.editor,v=e.values,key=kind==='point'?(v.loop+String(v.point).padStart(3,'0')):kind==='panel'?'panel':String(v[kind]||v.info||1);return {kind,key,value:kind==='panel'?s.texts.panel:s.texts[kind]?.[key]||''};}
function print(s,title,rows=[],settings={}){
 s.printJobs.push({title,sequence:s.eventSequence+1,rows:[...rows],settings:clone(settings)});
 s.printJobs=s.printJobs.slice(-30);
 record(s,'Fictional print request: '+title);
 return result(s,'Fictional print request recorded · '+title+' · '+rows.length+' rows. No printer is connected.');
}
function clockDraft(s){return Object.fromEntries(Object.keys(s.clock).map(k=>[k,s.editor.values[k]??s.clock[k]]));}
function clockChanged(s){return Object.entries(clockDraft(s)).some(([k,v])=>v!==s.clock[k]);}
function validClock({year,month,day,hour,minute,second}){
 return [year,month,day,hour,minute,second].every(Number.isInteger)&&year>=2000&&year<=2099&&month>=1&&month<=12&&
 day>=1&&day<=new Date(Date.UTC(year,month,0)).getUTCDate()&&hour>=0&&hour<=23&&minute>=0&&minute<=59&&second>=0&&second<=59;
}
function handleScreen(model,s,key){const n=model.nodes[s.nodeId],b=behavior(n),e=s.editor;
 if(n.simulationStatus==='reference-only'||b==='reference'||b==='diagnostics'){return key==='F1'?back(model,s):result(s,n.hint||'The source does not establish this procedure. No guessed control is run.',false);}
 if(key==='F1')return back(model,s);
 if(/restart/.test(b)){if(key==='F5'||key==='9')return commitTexts(model,s);return s;}
 if(/event.*filter|filter.*event/.test(b)&&s.stage!=='detail'){if(/^[1-9]$/.test(key)){const value=Number(key);s.filter=s.filter.includes(value)?s.filter.filter(v=>v!==value):[...s.filter,value];return result(s);}if(key==='F4'){s.stage='detail';s.eventIndex=0;return result(s,'Selected event categories.');}if(key==='F5')return print(s,'Selected event categories',visibleEvents(s).map(event=>event.message),{categories:[...s.filter]});}
 if(/event.*view|view.*event|accept/.test(b)||/event.*filter|filter.*event/.test(b)&&s.stage==='detail'){const events=visibleEvents(s);
  if(!events.length){s.eventIndex=0;return result(s,'No matching training events');}
  s.eventIndex=Math.max(0,Math.min(s.eventIndex,events.length-1));
  if(key==='F3'&&/accept/.test(b)){const event=events[s.eventIndex];if(event){event.accepted=true;s.buzzer=false;return result(s,'Event accepted. The cause is unchanged.');}}if(key==='F2')s.eventIndex=events.length-1;if(key==='F3'&&!/accept/.test(b))s.eventIndex=Math.min(events.length-1,s.eventIndex+1);if(key==='F4')s.eventIndex=/accept/.test(b)?Math.min(events.length-1,s.eventIndex+1):Math.max(0,s.eventIndex-1);if(key==='F5')s.eventIndex=/accept/.test(b)?Math.max(0,s.eventIndex-1):0;return s;}
 if(b==='event-print'&&key==='F5'){
  const {destination,howFarBack,entries,lowestPriority}=e.values;
  // Keep the chosen priority on the request. The fixture has no priority
  // mapping from the manufacturer, so we never infer one from a category.
  const rows=s.events.slice(howFarBack-1,howFarBack-1+entries).map(event=>event.message);
  return print(s,'Event log',rows,{destination,howFarBack,entries,lowestPriority});
 }
 if(/summer/.test(b)){if(key==='F5'){s.summer=!s.summer;record(s,'Season changed to '+(s.summer?'Summer':'Winter'));return result(s,'Fictional seasonal setting saved.');}return s;}
 if(/text-|text$/.test(b)&&!['info','reference'].includes(b)){
  if(s.stage==='select'&&key==='F5'){if(textKind(n)==='panel'&&e.values.panel!==1)return result(s,'Only training Panel 01 exists. Select Panel 01; no other panel configuration is simulated.',false);const target=targetText(s,n);
   if(target.kind!=='panel'&&!own(s.texts[target.kind],target.key))return result(s,'No configured training '+target.kind+' at that address.',false);
   e.draft=s.pendingTexts.find(t=>t.kind===target.kind&&t.key===target.key)?.value??(target.kind==='info'?target.value:'');
   e.cursor=e.draft.length;s.stage='text';return result(s,'Use the alphanumeric keys. F5 Enter requests Save Data.');}
  if(s.stage==='text'){if(key==='F2'){e.lastTextKey=null;e.draft=textKind(n)==='info'?'':targetText(s,n).value;e.cursor=e.draft.length;}if(key==='F3'){e.cursor=Math.max(0,e.cursor-1);e.lastTextKey=null;}if(key==='F4'){e.cursor=Math.min(e.draft.length,e.cursor+1);e.lastTextKey=null;}if(key==='UP')e.upper=true;if(key==='DOWN')e.upper=false;if(/^\d$/.test(key)){const chars=[' ','.,-','ABC','DEF','GHI','JKL','MNO','PQRS','TUV','WXYZ'][Number(key)];const cycling=e.lastTextKey===key&&e.lastTextPosition===e.cursor-1;e.textCycle=cycling?mod((e.textCycle||0)+1,chars.length):0;let char=chars[e.textCycle];if(!e.upper)char=char.toLowerCase();const at=cycling?e.cursor-1:e.cursor;if(!cycling&&e.draft.length>=160)return result(s,'Training text is full.',false);e.draft=(e.draft.slice(0,at)+char+e.draft.slice(at+(cycling?1:0))).slice(0,160);if(!cycling)e.cursor++;e.lastTextKey=key;e.lastTextPosition=at;}if(key==='F5'){s.stage='confirm';return result(s,'Review Save Data. F4 Yes stages the edit. F5 No resumes editing.');}return s;}
  if(s.stage==='confirm'){if(key==='F5'){s.stage='text';return result(s,'Return to text editing.');}if(key==='F4'){const t=targetText(s,n);s.pendingTexts=s.pendingTexts.filter(x=>x.kind!==t.kind||x.key!==t.key);s.pendingTexts.push({...t,value:e.draft});s.dirtyTextKind=t.kind;s.mode='menu';s.nodeId=s.menuId;s.editor=null;s.stage='select';return result(s,'Text staged. F1 returns to Configuration. Use 9 Restart to apply or turn the key OFF to discard.');}return s;}
 }
 if(b.startsWith('isolate-')){
  if(n.behavior==='isolate-all'||s.stage==='detail'){
   if(key==='1'||key==='2')return changeIsolation(s,n,key==='1');
   return s;
  }
  if(key==='F5'){
   s.stage='detail';
   const target=isolationTarget(s,n);
   if(!target.available)return result(s,'No matching training points. F1 returns to the menu.',false);
   return result(s,'Review the exact target. 1 isolates, 2 de-isolates.');
  }
 }
 if(/walk/.test(b)){
  if(s.stage==='running'){if(key==='F3'){s.stage='settings';return result(s,'Current walk-test settings. F1 returns to the menu; reopen Walk Test to see the running test.');}if(key==='F5'){if(s.walk?.selected.some(id=>s.devices.find(d=>d.id===id)?.input==='Active'))return result(s,'Cannot end: a selected training point is still active. Clear the fictional input first.',false);record(s,'Walk test ended','Test Mode');s.walk=null;s.stage='select';return result(s,'Walk test ended.');}return s;}
  if(s.stage==='settings')return key==='F5'?(s.stage='running',s):s;
  if(key==='F5'){if(s.walk)return result(s,'Only one walk-test session can be active.',false);const v=e.values;if(v.panel!==1)return result(s,'Only fictional panel 01 is available.',false);if(v.area==='Point')v.type='Input';const selected=s.devices.filter(d=>!inputIsolated(s,d)&&(v.type!=='Detectors'||d.kind==='detector')&&(v.type!=='Call Points'||d.kind==='callpoint')&&(v.type!=='Sounders'||d.kind==='sounder')&&(v.area!=='Zone'||d.zone===v.zone)&&(v.area!=='Point'||d.address===v.point&&d.zone===v.zone)&&(v.loop==='All'||v.loop===d.loop)).map(d=>d.id);if(!selected.length)return result(s,'No eligible training points in this scope.',false);
  const settings=Object.fromEntries(fieldDefs(n,s).map(({id})=>[id,v[id]]));
  s.walk={settings,selected,tested:[]};s.stage='running';record(s,'Walk test started','Test Mode');return result(s,'Fictional walk test started. Use training input controls to activate and clear a point.');}
 }
 if(/counter/.test(b)){
  if(s.stage==='select'&&key==='F5'){if(e.values.panel!==1)return result(s,'No training counter data for that panel. Select Panel 01.',false);s.stage='detail';return result(s,'Fictional counters displayed instantly. The real scan can take about two minutes.');}
  if(s.stage==='detail'&&key==='F2'){s.stage='settings';s.nodeId='loop-details';e.counterPage='details';return s;}if(s.stage==='detail'&&key==='F3'){s.stage='settings';s.nodeId='loop-scan';e.counterPage='scan';return s;}if(s.stage==='settings'&&key==='F2'){e.detailsPage=mod(e.detailsPage+1,3);return s;}
 }
 if(/menu-points/.test(b)){if(key==='F4'){e.detailsPage=mod(e.detailsPage+1,2);return result(s,'Next configured menu-point page.');}if(['1','2'].includes(key)&&e.detailsPage===0){s.menuPoints[key]=!s.menuPoints[key];record(s,'Training menu point '+key+' toggled');return result(s,'Fictional configured menu point '+key+' '+(s.menuPoints[key]?'ON':'OFF')+'.');}return result(s,'This fixture has only two configured menu points.',false);}
 if(/init.*count/.test(b)&&key==='F5'){s.initialisationCount=0;return result(s,'Fictional initialisation counter reset.');}
 if(/versions/.test(b)&&key==='F5'){e.detailsPage=mod(e.detailsPage+1,2);return s;}
 if(b==='time'&&key==='F5'){
  if(!clockChanged(s))return result(s,'No change to save.',false);
  const draft=clockDraft(s);
  if(!validClock(draft))return result(s,'Check the calendar date and time. The training clock is unchanged.',false);
  s.clock=draft;e.digits='';record(s,'Training clock updated');return result(s,'Fictional time/date saved.');}
 if(key==='F2'&&/isolated/.test(b)){e.showOutputs=!e.showOutputs;return s;}
 if(key==='F5'&&b==='isolated')return print(s,n.title+(e.showOutputs?' · Output':' · Input'),isolatedRows(s,e.showOutputs));
 if(key==='F5'&&b==='untested')return s.walk?print(s,n.title,untestedRows(s)):result(s,'Requires an active fictional walk test.',false);
 if(key==='F5'&&b==='maintenance-request')return print(s,n.title,maintenanceRows(s));
 if(key==='F5'&&s.stage==='detail'&&b==='point-values'){
  if(!currentDevice(s,e,n))return result(s,'No configured training point.',false);
  return print(s,n.title+' · Loop '+e.values.loop,s.devices.filter(d=>d.loop===e.values.loop).map(d=>d.id+' '+d.text));
 }
 if(b==='status-zone'&&s.stage==='detail'&&(key==='F3'||key==='F4')){changeField(n,s,key==='F4'?1:-1);return s;}
 if(key==='F5'&&s.stage==='select'&&/point|values|status|zone/.test(b)){s.stage='detail';return result(s);}
 if(s.stage==='select'){if(key==='F2'){e.fieldIndex=mod(e.fieldIndex+1,fieldDefs(n,s).length);e.digits='';}if(key==='F3'||key==='F4')changeField(n,s,(/walk/.test(b)?key==='F3':key==='F4')?1:-1);if(/^\d$/.test(key)){const fields=fieldDefs(n,s),f=fields[e.fieldIndex%fields.length],id=f.id||f.key;if(!f.values&&!f.options){e.digits=(e.digits+key).slice(-String(f.max||250).length);e.values[id]=b==='time'?Number(e.digits):Math.min(f.max||250,Math.max(f.min||0,Number(e.digits)));}}}
 return s;
}
function commitTexts(model,s){if(!s.pendingTexts.length)return result(s,'No saved text changes require Restart.',false);for(const t of s.pendingTexts){if(t.kind==='panel')s.texts.panel=t.value;else s.texts[t.kind][t.key]=t.value;const d=s.devices.find(d=>d.id===t.key);if(t.kind==='point'&&d)d.text=t.value;}s.pendingTexts=[];s.dirtyTextKind=null;s.editor=null;s.stage='select';s.initialisationCount++;s.mode='home';s.nodeId=null;s.menuId=model.rootId;s.trail=[];record(s,'Configuration text applied by Restart');return result(s,'Fictional restart complete; saved text is now applied.');}
export function pressMinervaKey(model,state,key){const s=clone(state);s.lastAction={ok:true,message:''};s.notice='';
 if(key==='ENABLE'){s.enabled=!s.enabled;s.accessRank=s.enabled?1:0;s.mode='home';s.nodeId=null;s.menuId=model.rootId;s.trail=[];s.login=null;s.editor=null;s.stage='select';s.testActive=false;if(!s.enabled&&s.pendingTexts.length){s.pendingTexts=[];s.dirtyTextKind=null;return result(s,'Key OFF: pending text changes discarded, as the source describes.');}return result(s,s.enabled?'Key ON — Customer Operator 1. F3 Passcode for the fictional Manager 2 login.':'Key OFF.');}
 if(key==='SILENCE_BUZZER'){s.buzzer=false;return result(s,'Internal buzzer silenced; the fault or fire is unchanged.');}
 if(['SILENCE_RESOUND','RESET','DAY_NIGHT','INVESTIGATE_DELAY','EVACUATE','FUNCTION'].includes(key)){
  if(!s.enabled)return result(s,'Turn the enable key ON before using this fire control.',false);
  if(key==='SILENCE_RESOUND'){s.sounders=!s.sounders;record(s,'Training sounders '+(s.sounders?'resounded':'silenced'));}
  if(key==='RESET'){if(s.devices.some(d=>d.input==='Active'))return result(s,'Active training input remains. Reset does not prove the cause has cleared.',false);s.fire=false;s.sounders=false;s.buzzer=s.devices.some(d=>d.input==='Fault');record(s,'Training panel reset');}
  if(key==='DAY_NIGHT'){s.dayMode=!s.dayMode;record(s,'Training '+(s.dayMode?'day':'night')+' mode selected');}
  if(key==='INVESTIGATE_DELAY'){if(!s.dayMode||!s.fire)return result(s,'Investigate Delay applies to a fire alert during day mode. No timing or live output is simulated.',false);s.delay=true;return result(s,'Training investigation delay selected; real configured timing must be checked.');}
  if(key==='EVACUATE'){s.fire=true;s.sounders=true;s.buzzer=true;s.alarmCount++;record(s,'Training evacuate control','Fire');}
  if(key==='FUNCTION')return result(s,'MX2 FUNCTION is configuration dependent; this source does not establish a universal action.',false);
  return result(s,'Fictional control applied.');
 }
 if(!s.enabled){if(key==='F1'){s.testActive=!s.testActive;return result(s,s.testActive?'Lamp / buzzer / LCD test shown. Press F1 again to end the training display.':'Display test ended.');}return result(s,'Turn the enable key ON for the main menu.',false);}
 if(s.mode==='login'){
  if(key==='F1')return back(model,s);
  const choose=id=>{const u=practiceUser(id);if(!u)return result(s,'Fictional user ID not recognised. F1 cancels the login.',false);s.login=u.id==='01'?{stage:'pin',digits:''}:{stage:'pin',digits:'',userId:u.id};return s;};
  if(/^\d$/.test(key)){s.login.digits=(s.login.digits+key).slice(0,s.login.stage==='id'?2:6);if(s.login.stage==='id'&&s.login.digits.length===2)return choose(s.login.digits);}
  if(key==='F5'){if(s.login.stage==='id')return choose(s.login.digits==='1'?'01':s.login.digits);
   const u=practiceUser(s.login.userId||'01');if(!u||s.login.digits!==u.pin){s.login.digits='';return result(s,'That is not this user’s fictional FINDR practice PIN.',false);}
   s.accessRank=u.rank;s.login=null;s.mode='menu';s.menuId=model.rootId;s.nodeId=model.rootId;s.trail=[];return result(s,'Fictional '+minervaAccessLabel(u.rank)+' login complete.');
  }return s;
 }
 if(s.mode==='home'){if(key==='F3'){s.mode='login';s.login={stage:'id',digits:''};return result(s);}if(key==='F1'){s.mode='menu';s.menuId=model.rootId;s.nodeId=model.rootId;return s;}if(key==='F2')return result(s,'Fictional information text: '+s.texts.info[1]);return result(s,'Use F1 Menu or F3 Passcode.',false);}
 if(s.mode==='menu'){if(key==='F1')return back(model,s);const entry=minervaMenuEntries(model,s).find(e=>text(e.key)===key);if(!entry)return result(s,'That option is not displayed at the current access level.',false);if(/restart/.test(behavior(model.nodes[entry.target]))||/restart/.test(entry.target))return commitTexts(model,s);if(model.menus[entry.target])s.trail.push(s.menuId);return open(model,s,entry.target);}
 if(s.mode==='screen'){
  if(model.nodes[s.nodeId]?.simulationStatus!=='reference-only'&&s.accessRank<minervaRequiredRank(model,s.nodeId))
   return result(s,'The current fictional role cannot use this screen.',false);
  return handleScreen(model,s,key);
 }return s;
}
export function setMinervaText(model,state,value){const s=clone(state);if(s.mode!=='screen'||s.stage!=='text'||!s.enabled||s.accessRank<minervaRequiredRank(model,s.nodeId)||model.nodes[s.nodeId]?.behavior!=='text')return result(s,'Open the documented text editor first.',false);s.editor.lastTextKey=null;s.editor.draft=text(value).slice(0,160);s.editor.cursor=s.editor.draft.length;return result(s,'Text entered in the training helper; use F5 Enter and F4 Yes to save the pending change.');}
function inputIsolated(s,d){return pointIsolated(s,d,'input');}
export function setMinervaInput(model,state,id,value){const s=clone(state),d=s.devices.find(d=>d.id===id);if(!d||!['Normal','Fault','Active','PreAlarm'].includes(value))return result(s,'Unknown training input.',false);d.input=value;if(s.walk?.selected.includes(id)){if(value==='Active'&&!s.walk.tested.includes(id))s.walk.tested.push(id);record(s,'Walk-test input '+id+' '+value,'Test Mode');}else if(value==='Active'&&!inputIsolated(s,d)){s.fire=true;s.sounders=!s.globalIsolations.sounders;s.buzzer=true;s.alarmCount++;record(s,id+' active','Fire');}else{if(value==='Fault'&&!inputIsolated(s,d))s.buzzer=true;record(s,id+' '+value,value==='Fault'?'Fault':'Information');}return result(s,'Fictional input '+id+' '+value+'.');}
const categories=['Fire','Gas Alert','Pre Alarm','Supervisory','Fault','Isolate','Test Mode','Warning','Information'];
function visibleEvents(s){return s.nodeId==='event-filter'&&s.filter.length?s.events.filter(e=>s.filter.some(n=>categories[n-1]===e.category)):s.events;}
export function minervaPath(model,target){const child=model.nodes[target];if(child?.simulationStatus==='reference-only')return null;if(child?.parentScreen){const parent=minervaPath(model,child.parentScreen);return parent?[...parent,{from:child.parentScreen,key:'F5',to:child.parentScreen+':results'},{from:child.parentScreen+':results',key:child.physicalKey,to:target}]:null;}if(target===model.rootId)return[];const queue=[{id:model.rootId,path:[]}],seen=new Set();while(queue.length){const {id,path}=queue.shift();if(seen.has(id))continue;seen.add(id);for(const e of list(model.menus[id]?.entries)){if(e.key==null)continue;const next=[...path,{from:id,key:text(e.key),to:e.target}];if(e.target===target)return next;if(model.menus[e.target])queue.push({id:e.target,path:next});}}return null;}
export function minervaHint(model,state,target){const n=model.nodes[target],path=minervaPath(model,target);if(!n||path===null)return {key:null,arrived:false,reason:'No documented physical selection number leads to this reference. Read its cited page.'};if(target==='restart'&&!state.pendingTexts.length)return{key:null,arrived:false,reason:'Restart appears only after a text change is saved. Open Change Text and stage a deliberate edit first.'};if(state.pendingTexts.length){if(target==='restart'){if(state.mode==='menu'&&state.menuId==='configuration')return{key:null,arrived:true,reason:'9 Restart is displayed. Press it yourself to apply the saved text, or turn the key OFF to discard. Hints will not confirm it.'};return{key:'F1',reason:'F1 Back returns from this text screen towards Configuration. Stop there before choosing 9 Restart.'};}if(target!==state.nodeId)return{key:null,arrived:false,reason:'Finish the pending text change first: Configuration → 9 Restart, or key OFF to discard. Hints will not apply or discard it for you.'};}if(state.mode==='screen'&&state.nodeId===target||state.mode==='menu'&&state.menuId===target)return{key:null,arrived:true,reason:'You have reached '+n.title+'. Review the displayed target and source before any change.'};if(!state.enabled)return{key:'ENABLE',reason:'Turn the physical enable key ON.'};const needed=minervaRequiredRank(model,target);if(state.mode==='login'){if(state.login.stage==='pin'&&(practiceUser(state.login.userId||'01')?.rank||0)<needed)return{key:'F1',reason:'This fictional role cannot open the requested menu. Cancel and use the Manager 2 practice login.'};const expected=state.login.stage==='id'?'01':(practiceUser(state.login.userId||'01')?.pin||MINERVA_TRAINING_LOGIN.pin),prefix=state.login.digits;if(!expected.startsWith(prefix))return{key:'F1',reason:'The practice login differs. F1 cancels so you can retry the fictional credentials.'};return{key:prefix.length<expected.length?expected[prefix.length]:'F5',reason:state.login.stage==='id'?'Enter fictional user ID 01 (two digits). F5 Enter is used for a one-digit ID.':'Enter fictional practice PIN 246810, then F5 Enter. This is not a real default code.'};}if(state.accessRank<needed){if(state.mode!=='home')return{key:'F1',reason:'Return to the home display to enter the appropriate practice login.'};return{key:'F3',reason:'F3 Passcode opens the fictional Customer Manager 2 login for this route.'};}if(state.mode==='home')return{key:'F1',reason:'Press F1 Menu.'};if(state.mode==='screen'&&n.parentScreen===state.nodeId){return{key:state.stage==='select'?'F5':n.physicalKey,reason:state.stage==='select'?'F5 Enter opens the selected loop counters.':'Press '+n.physicalKey+' — '+n.title+'.'};}if(state.mode==='screen')return{key:'F1',reason:'This is a different screen. F1 Back returns towards the requested route.'};const next=path.find(p=>p.from===state.menuId);if(next)return{key:next.key,reason:'Press '+next.key+' — '+model.nodes[next.to].title+'.'};return{key:'F1',reason:'Use F1 Back to return to the shared part of the documented route.'};}
function fieldsLines(n,s){return fieldDefs(n,s).map((f,i)=>{const id=f.id||f.name||f.key;return(i===s.editor.fieldIndex?'▸ ':'  ')+(f.label||id)+': '+text(s.editor.values[id]??s.clock[id]??f.min??'');});}
export function minervaView(model,s){const n=model.nodes[s.nodeId]||{id:'home',title:'MINERVA '+model.variant.toUpperCase(),sourceRefs:[]},b=behavior(n),e=s.editor;let lines=[],softkeys=['','','','',''];
 if(s.mode==='home'){lines=[s.texts.panel,'Firmware 5.0 training',s.fire?'FIRE':s.devices.some(d=>d.input==='Fault')?'FAULT':'System normal',minervaAccessLabel(s.accessRank),'Fictional training data'];softkeys=s.enabled?['Menu','Info','Passcode','','']:['LED Test','','','',''];}
 if(s.mode==='login'){lines=['Passcode',s.login.stage==='id'?'User ID: '+s.login.digits:'Passcode: '+'*'.repeat(s.login.digits.length),s.login.stage==='id'||(s.login.userId||'01')==='01'?'Training ID 01':'Fictional '+(practiceUser(s.login.userId)?.role||'practice user'),s.login.stage==='id'||(s.login.userId||'01')==='01'?'Training PIN 246810':'See practice login list'];softkeys=['Back','','','','Enter'];}
 if(s.mode==='menu'){lines=[n.title,...(s.pendingTexts.length?['Pending: '+s.pendingTexts.length+' '+s.dirtyTextKind]:[]),...minervaMenuEntries(model,s).filter(x=>!/^F/.test(x.key)).map(x=>x.key+' - '+x.label)];softkeys=['Back','','','',''];for(const entry of minervaMenuEntries(model,s))if(/^F[2-5]$/.test(text(entry.key)))softkeys[Number(entry.key[1])-1]=entry.label;}
 if(s.mode==='screen'){
  softkeys=['Back','>>','−','+','Enter'];lines=[n.title];
  if(n.simulationStatus==='reference-only'||['reference','diagnostics'].includes(b)){lines.push('SOURCE REFERENCE ONLY',n.summary||'Procedure not described','No guessed menu or action');softkeys=['Back','','','',''];}
  else if(/event.*filter|filter.*event/.test(b)&&s.stage!=='detail'){lines.push(...categories.map((name,i)=>(i+1)+' '+name+' '+(s.filter.includes(i+1)?'+':'−')));softkeys=['Back','','','View','Print'];}
  else if(/event.*view|view.*event|accept/.test(b)||/event.*filter|filter.*event/.test(b)&&s.stage==='detail'){const events=visibleEvents(s),event=events[Math.max(0,Math.min(s.eventIndex,events.length-1))];lines.push(...(event?['Event ID '+event.id,event.message,event.category,event.time,event.accepted?'ACCEPTED':'',String(s.eventIndex+1)+' / '+events.length]:['No matching training events']));softkeys=/accept/.test(b)?['Back','','Accept','<<','>>']:['Back','|<<','<<','>>','>>|'];}
  else if(/battery/.test(b)){lines.push('Fictional values only','Battery state: Normal','Battery voltage: 26.4 V','Charger current: 0.100 A');softkeys=['Back','','','',''];}
  else if(/alarm.*count|cycle.*count/.test(b)){lines.push('Count: '+s.alarmCount);softkeys=['Back','','','',''];}
  else if(/init.*count/.test(b)){lines.push('Firmware: '+s.initialisationCount);softkeys=['Back','','','','Reset'];}
  else if(/project/.test(b)){lines.push('Project: FINDR TRAINING','CONSYS: source example','No real panel download');softkeys=['Back','','','',''];}
  else if(/versions/.test(b)){lines.push('Firmware: V5.0 training','Other version fields: illustrative','Details page '+(e.detailsPage+1));softkeys=['Back','','','','+'];}
  else if(/fault/.test(b)&&!/isolate/.test(b)){lines.push(...s.devices.filter(d=>d.input==='Fault').map(d=>d.id+' '+d.text));if(lines.length===1)lines.push('No fictional faults');softkeys=['Back','','','',''];}
  else if(/summer/.test(b)){lines.push(s.summer?'Summer':'Winter','Configured dates not supplied');softkeys=['Back','','','','Toggle'];}
  else if(/menu-points/.test(b)){if(e.detailsPage){lines.push('5 Unconfigured','6 Unconfigured','7 Unconfigured','8 Unconfigured');}else lines.push('1 Training menu point: '+(s.menuPoints[1]?'ON':'OFF'),'2 Training menu point: '+(s.menuPoints[2]?'ON':'OFF'),'3 Unconfigured','4 Unconfigured');softkeys=['Back','','','>>',''];}
  else if(/test.*(?:led|lamp|buzzer)|lamp.*test/.test(b)){lines.push('LED / buzzer / LCD test','Training indication active','F1 Back ends the display');softkeys=['Back','','','',''];}
  else if(/text-|text$/.test(b)&&s.stage!=='select'){
   const t=targetText(s,n);
   lines.push('Target: '+t.key,'Old: '+t.value,'New: '+e.draft);
   if(s.stage==='text')lines.push('Cursor '+(e.cursor+1)+' · '+(e.upper?'ABC':'abc'),t.kind==='info'?'F2 clears text':'F2 copies old text');if(s.stage==='confirm'){lines.push('Save Data?');softkeys=['Back','','','Yes','No'];}}
  else if(/walk/.test(b)&&s.walk){lines.push('Fictional walk test',s.walk.settings.area+' / '+s.walk.settings.type,'Selected: '+s.walk.selected.length,'Successful: '+s.walk.tested.length,'Curr.Active: '+s.walk.selected.filter(id=>s.devices.find(d=>d.id===id)?.input==='Active').length);if(s.stage==='settings')lines.push(...Object.entries(s.walk.settings).map(([k,v])=>k+': '+v));softkeys=s.stage==='settings'?['Back','','','','Return']:['Back','','Settings','','End'];}
  else if(/counter/.test(b)&&s.stage!=='select'){const ds=s.devices.filter(d=>d.loop===e.values.loop&&e.values.panel===1),missing=0;if(e.values.panel!==1){lines.push('No training data for this panel');softkeys=['Back','','','',''];}else if(s.stage==='detail'){lines.push('Loop: '+e.values.loop,missing?'ATTENTION':'PASSED','Configured: '+ds.length,'Conf. & Ident: '+(ds.length-missing),'Synthetic logical counts');softkeys=['Back','Details','Scan','',''];}else{const first=e.detailsPage*90;lines.push(e.counterPage==='scan'?'Left / Right Scan':'Details','Point 0123456789',...Array.from({length:Math.min(9,Math.ceil((250-first)/10))},(_,i)=>{const start=first+i*10;return String(start).padStart(3,'0')+' : '+Array.from({length:Math.min(10,250-start)},(_,j)=>ds.some(d=>d.address===start+j)?e.counterPage==='scan'?'*':'o':'.').join('');}),'Addresses are NOT cable order');softkeys=['Back','>>','','',''];}}
  else if(b.startsWith('isolate-')&&(s.stage==='detail'||n.behavior==='isolate-all')){lines.push(...isolationLines(s,n));softkeys=['Back','','','',''];}
  else if(/isolated/.test(b)){lines.push(e.showOutputs?'Output':'Input',...isolatedRows(s,e.showOutputs));if(lines.length===2)lines.push('No matching isolated points');softkeys=['Back',e.showOutputs?'Input':'Output','','','Print'];}
  else if(/untested/.test(b)){lines.push(...(s.walk?untestedRows(s):['Only while walk test is active']));if(lines.length===1)lines.push('No untested or failed points');softkeys=['Back','','','',s.walk?'Print':''];}
  else if(/maintenance-request/.test(b)){lines.push(...maintenanceRows(s));if(lines.length===1)lines.push('No threshold warnings in fixture');softkeys=['Back','','','','Print'];}
  else if(s.stage==='detail'){const d=statusDevice(model,s,e,n);if(/zone/.test(b)){const zone=e.values.zone,points=s.devices.filter(d=>d.zone===zone&&alarmInput(d));
   lines.push('Zone '+zone,s.texts.zone[zone]||'Fictional zone status',
    'Isolate: '+(points.length&&points.every(d=>inputIsolated(s,d))?'Yes':'No'),
    'Walk Test: '+(points.some(d=>s.walk?.selected.includes(d.id))?'Yes':'No'),
    ...points.map(d=>d.id+' '+d.input+(inputIsolated(s,d)?' · Isolated':'')));softkeys=['Back','','−','+',''];}else{
    lines.push(...pointStatusLines(n,d,/values/.test(b)));
    if(d&&n.direction!=='output'&&pointIsolated(s,d,'input'))lines.push('Input isolated');
    if(d&&n.direction!=='input'&&pointIsolated(s,d,'output'))lines.push('Output isolated');
   }if(/values/.test(b))softkeys=['Back','','','','Print'];else if(!/zone/.test(b))softkeys=['Back','','','',''];}
  else{lines.push(...fieldsLines(n,s));if(/walk/.test(b))softkeys=['Back','>>','+','−','Start'];if(/time/.test(b))softkeys=['Back','>>','−','+',clockChanged(s)?'Save':''];if(/print/.test(b))softkeys=['Back','>>','−','+','Print'];}
 }
 return {node:n,title:n.title,lines,softkeys,access:minervaAccessLabel(s.accessRank),notice:[statusNotice(model,s,n),s.notice].filter(Boolean).join(' '),sourceRefs:n.sourceRefs||[],fieldDefs:s.mode==='screen'&&e?fieldDefs(n,s):[],fire:s.fire,fault:s.devices.some(d=>d.input==='Fault'),disabled:Object.values(s.isolations).some(v=>v.input||v.output)||Object.values(s.zoneIsolations).some(Boolean)||Object.values(s.globalIsolations).some(Boolean),test:!!s.walk||s.testActive,sounders:s.sounders,buzzer:s.buzzer,dayMode:s.dayMode,enabled:s.enabled};
}
