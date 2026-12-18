import {trainer} from '../test-builds/mxpro5.mjs';
const clone=value=>structuredClone(value),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const id='mxpro5-service';
const screens=new Set(['home','level1','main','commission1','loopSelect','loopMenu','loopList','learnNew','learnSummary','testMenu','testSounders','testZones','testExit','view1','view2','logOptions','events','faultZones','faultInputs','faultDetail']);
const labels={level1:['ENABLE CONTROLS'],main:['TEST','VIEW','STATUS'],commission1:['LOOPS','VIEW','EXIT'],loopSelect:['1st-Loop'],loopMenu:['VIEW/EDIT','AUTO LEARN'],learnNew:['ACCEPT NEW DEVICE','REJECT NEW DEVICE'],testMenu:['ZONES'],testSounders:['WITHOUT SOUNDERS'],testExit:['FINISHED TEST','KEEP ZONES IN TEST'],view1:['FAULTS','Next Menu'],view2:['LOG','Next Menu'],logOptions:['ALL EVENTS','FIRE EVENTS ONLY']};
const allowedConfig=c=>['access','walk','walk-log','spare'].includes(c.exercise)&&[0,1].includes(c.targetZone??0);
const base=c=>trainer.initialState('al1');
function enrich(panel,c,proof,actions){return {...panel,adapterId:id,serviceTarget:c.targetZone,serviceStarted:proof.started,serviceResponded:proof.responded,serviceFinished:proof.finished,serviceCheckedRestored:proof.checked,serviceUnrelatedUnchanged:proof.unrelated,serviceSpareVerified:proof.spare,_course:{exercise:c.exercise,targetZone:c.targetZone,actions}};}
const blank=()=>({started:false,responded:false,finished:false,checked:false,unrelated:true,spare:false});
function keys(panel,c){
 const result=[{id:'menu',label:'MENU',kind:'navigation'},{id:'up',label:'↑',kind:'navigation'},{id:'down',label:'↓',kind:'navigation'},{id:'left',label:'←',kind:'navigation'},{id:'right',label:'→',kind:'navigation'},{id:'enter',label:'Select ✓',kind:'navigation'},{id:'esc',label:'ESC',kind:'navigation'}];
 if(!panel.onTest.length){result.push({id:'practice-role:al1',label:'Level 1 · training role',kind:'choice'});result.push({id:'practice-role:al2',label:'Level 2 · authorised training role',kind:'choice'});if(['access','spare'].includes(c.exercise))result.push({id:'practice-role:al3',label:'Level 3 · engineer training role',kind:'choice'});}
 const v=trainer.view(panel);if(v.matrix)for(let r=0;r<v.matrix.length;r++)for(let col=0;col<v.matrix[r].length;col++){const label=v.matrix[r][col];if(label&&labels[panel.screen]?.includes(label))result.push({id:`menu:${r}:${col}`,label,kind:'choice',selected:r===panel.row&&col===panel.column});}
 if(['walk','walk-log'].includes(c.exercise)&&panel.screen==='testZones'&&panel.onTest.includes(panel.testRow))result.push({id:'sample-detector',label:'Trigger the selected fictional detector',kind:'choice'});
 if(c.exercise==='spare'&&panel.screen==='loopMenu'&&panel.role==='al3'&&!panel.wireSpare)result.push({id:'demo-loop-spare',label:'Place the fictional spare on Loop 1',kind:'choice'});
 return result;
}
function reduce(panel,key,c){
 if(!keys(panel,c).some(k=>k.id===key))return panel;
 let p=panel;const matrix=/^menu:(\d+):(\d+)$/.exec(key);
 if(matrix){const [r,col]=matrix.slice(1).map(Number),v=trainer.view(p);if(!labels[p.screen]?.includes(v.matrix?.[r]?.[col]))return panel;for(let n=0;n<8&&p.row!==r;n++)p=trainer.press(p,p.row<r?'down':'up');for(let n=0;n<8&&p.column!==col;n++)p=trainer.press(p,p.column<col?'right':'left');if(p.row!==r||p.column!==col)return panel;key='enter';}
 if(key==='enter'){const v=trainer.view(p);if(v.matrix&&!labels[p.screen]?.includes(v.matrix[p.row]?.[p.column]))return panel;}
 const next=trainer.press(p,key);
 if(!screens.has(next.screen))return panel;
 if(c.exercise!=='spare'&&(next.wireSpare||next.storedSpare))return panel;
 if(!['walk','walk-log'].includes(c.exercise)&&(next.onTest.length||next.struck.length))return panel;
 if(c.exercise==='spare'&&next.onTest.length)return panel;
 return next;
}
function derive(c,actions){
 let panel=base(c),proof=blank();
 for(const key of actions){const prior=panel;panel=reduce(panel,key,c);if(same(panel,prior))throw Error('Invalid course action history.');const target=c.targetZone;
  proof.started ||= panel.onTest.includes(target);proof.responded ||= panel.struck.includes(target);
  proof.finished ||= prior.onTest.includes(target)&&!panel.onTest.includes(target)&&proof.responded;
  proof.unrelated &&= panel.onTest.every(z=>z===target)&&panel.struck.every(z=>z===target);
  proof.checked ||= proof.finished&&panel.screen==='testZones'&&panel.testRow===target&&panel.onTest.length===0&&panel.struck.length===0;
  proof.spare ||= c.exercise==='spare'&&panel.screen==='loopList'&&panel.wireSpare&&panel.storedSpare;
 }
 return enrich(panel,c,proof,actions);
}
function config(s){return {exercise:s?._course?.exercise,targetZone:s?._course?.targetZone};}
function safe(s){try{const c=config(s);return s?.adapterId===id&&allowedConfig(c)&&Array.isArray(s._course.actions)&&s._course.actions.length<=160&&same(s,derive(c,s._course.actions));}catch{return false;}}
function initial(c={}){const conf={exercise:c.exercise||'walk',targetZone:c.targetZone??0};if(!allowedConfig(conf)||c.setupActions?.length||c.initialRole!==undefined)throw Error('Unsupported fictional MxPro service setup.');return derive(conf,[]);}
function press(s,key){if(!safe(s))return s;const c=config(s),p=reduce(s,key,c);if(same(p,s)||s._course.actions.length>=160)return s;try{return derive(c,[...s._course.actions,key]);}catch{return s;}}

function meets(s,g){if(!g)return false;if(g.all)return g.all.every(x=>meets(s,x));if(g.any)return g.any.some(x=>meets(s,x));const v=g.path?.split('.').reduce((v,k)=>v?.[k],s);return Object.hasOwn(g,'eq')?same(v,g.eq):g.oneOf?.some(x=>same(v,x));}
function goalValue(g,path){if(g?.path===path)return g.eq;for(const child of g?.all||g?.any||[]){const v=goalValue(child,path);if(v!==undefined)return v;}}
function hint(s,c={}){if(!safe(s)||!s.serviceUnrelatedUnchanged)return null;const route=[],seen=new Set();let p=s;for(let i=0;i<90;i++){if(meets(p,c.goal))return route.length?{route}:null;const key=nextHint(p,c);if(!key)return null;const signature=JSON.stringify({...p,_course:undefined,feedback:undefined});if(seen.has(signature))return null;seen.add(signature);const next=press(p,key);if(same(next,p))return null;route.push(key);p=next;}return null;}

function nextHint(s,c){
 if(c.exercise==='access')return 'practice-role:'+(goalValue(c.goal,'role')||'al2');
 if(c.exercise==='spare'){
  if(s.role!=='al3')return 'practice-role:al3';
  if(s.screen==='commission1')return 'menu:0:0';if(s.screen==='loopSelect')return 'menu:0:0';
  if(s.screen==='loopMenu')return !s.wireSpare?'demo-loop-spare':s.storedSpare?'menu:0:0':'menu:0:1';
  if(s.screen==='learnNew')return 'menu:0:0';return 'esc';
 }
 if(s.role!=='al2')return 'practice-role:al2';
 const end=goalValue(c.goal,'serviceFinished')===true||goalValue(c.goal,'serviceCheckedRestored')===true;
 if(s.serviceCheckedRestored&&c.exercise==='walk-log'){
  if(s.screen==='main')return 'menu:0:0';if(s.screen==='view1')return 'menu:2:1';if(s.screen==='view2')return 'menu:1:1';if(s.screen==='logOptions')return 'menu:0:0';if(s.screen==='events')return s.eventIndex<(goalValue(c.goal,'eventIndex')??2)?'down':'up';return 'esc';
 }
 if(s.screen==='home'||s.screen==='level1')return 'menu';if(s.screen==='main')return 'menu:1:0';
 if(s.screen==='testMenu'||s.screen==='testSounders')return 'menu:0:0';
 if(s.screen==='testExit')return end&&s.serviceResponded?'menu:0:0':'esc';
 if(s.screen==='testZones'){
  if(s.testRow!==c.targetZone)return s.testRow<c.targetZone?'down':'up';
  if(s.serviceFinished)return null;
  if(!s.onTest.includes(c.targetZone))return 'enter';
  if(end&&!s.serviceResponded)return 'sample-detector';
  if(end&&s.serviceResponded)return 'esc';return null;
 }
 return 'esc';
}

export const mxproService=Object.freeze({id,title:'Advanced MxPro 5 · MX-5404',image:'advanced-mxpro5.webp',changesFixture:true,prepare(){},initial,safe,press,hint,controls:s=>keys(s,config(s)),view:s=>trainer.view(s),searchKey:s=>JSON.stringify({...s,_course:{...s._course,actions:undefined},feedback:undefined}),key:k=>({ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',Enter:'enter',Escape:'esc',m:'menu',M:'menu'})[k]||null});
