import {trainer} from '../test-builds/gent-sentri-one.mjs';
import {serviceAccess,expandServiceRoute} from './mxpro-service.mjs';
const access=serviceAccess(trainer);
const id='gent-sentri-one-service',same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const screens=new Set(['status','menu','user','zone-form','logs','active-kind','historic-view','fault-view','historic-log','fault-log']);
const allowed=c=>['access','walk','walk-log'].includes(c.exercise)&&[1,2].includes(c.targetZone);
function view(s){
 const v=access.view(s);
 if(s.role==='al1'&&s.screen==='status'&&!s.findrNativeAccess)return {...v,legend:['','Quit'],note:'Press the right-hand Quit key to open FINDR practice access.'};
 return v;
}
function keys(s){
 const v=view(s),keys=[
  {id:'menu-select',label:v.legend[0]||'Select',kind:'navigation'},
  {id:'minus',label:'−',kind:'navigation'},
  {id:'cycle',label:s.findrNativeAccess?'Cycle':'Next field / option ⟳',kind:'navigation'},
  {id:'plus',label:'+',kind:'navigation'},
  {id:'quit',label:v.legend[1]||'Back',kind:'navigation'}
 ];
 if(s.screen==='zone-form'&&s.zoneTests.includes(s.zone)&&!s.tested.includes(s.zone))keys.push({id:'demo-sentri-detector',label:'Trigger this fictional test detector',kind:'choice'});
 return keys;
}
function reduce(s,key,c){
 // Only replay of an old, validated snapshot can supply a role action.
 if(!s.zoneTests.length&&!s.findrNativeAccess&&['practice-role:al1','practice-role:al2'].includes(key))return trainer.press(s,key);
 if(!keys(s).some(k=>k.id===key))return s;
 const next=s.role==='al1'?access.press(s,key,c.exercise):trainer.press(s,key);
 if(!screens.has(next.screen)||!['al1','al2'].includes(next.role))return s;
 if(c.exercise==='access'&&(next.zoneTests.length||next.tested.length))return s;
 return next;
}
function derive(c,actions){let s=trainer.initialState('al1'),started=false,responded=false,finished=false,checked=false,unrelated=true;for(const key of actions){const before=s;s=reduce(s,key,c);if(same(s,before))throw Error('Invalid course action history.');started ||= s.zoneTests.includes(c.targetZone);responded ||= s.tested.includes(c.targetZone);finished ||= before.zoneTests.includes(c.targetZone)&&!s.zoneTests.includes(c.targetZone)&&responded;unrelated &&= s.zoneTests.every(z=>z===c.targetZone)&&s.tested.every(z=>z===c.targetZone);checked ||= finished&&s.screen==='zone-form'&&s.zone===c.targetZone&&!s.testDraft&&!s.zoneTests.includes(c.targetZone)&&!s.tested.includes(c.targetZone);}
 return {...s,adapterId:id,serviceTarget:c.targetZone,serviceStarted:started,serviceResponded:responded,serviceFinished:finished,serviceCheckedRestored:checked,serviceUnrelatedUnchanged:unrelated,_course:{...c,actions}};}
const config=s=>({exercise:s?._course?.exercise,targetZone:s?._course?.targetZone});
function safe(s){try{const c=config(s);return s?.adapterId===id&&allowed(c)&&Array.isArray(s._course.actions)&&s._course.actions.length<=160&&same(s,derive(c,s._course.actions));}catch{return false;}}
function initial(c={}){const conf={exercise:c.exercise||'walk',targetZone:c.targetZone??1};if(!allowed(conf)||c.setupActions?.length||c.initialRole!==undefined)throw Error('Unsupported fictional SenTRI ONE service setup.');return derive(conf,[]);}
function press(s,key){if(!safe(s)||s._course.actions.length>=160||!keys(s).some(k=>k.id===key))return s;try{return derive(config(s),[...s._course.actions,key]);}catch{return s;}}

function meets(s,g){if(!g)return false;if(g.all)return g.all.every(x=>meets(s,x));if(g.any)return g.any.some(x=>meets(s,x));const v=g.path?.split('.').reduce((v,k)=>v?.[k],s);return Object.hasOwn(g,'eq')?same(v,g.eq):g.oneOf?.some(x=>same(v,x));}
function goalValue(g,path){if(g?.path===path)return g.eq;for(const child of g?.all||g?.any||[]){const v=goalValue(child,path);if(v!==undefined)return v;}}
function hint(s,c={}){if(!safe(s)||!s.serviceUnrelatedUnchanged)return null;const route=[],seen=new Set();let p=s;for(let i=0;i<90;i++){if(meets(p,c.goal))return route.length?{route}:null;const key=nextHint(p,c);if(!key)return null;const signature=JSON.stringify({...p,_course:undefined,feedback:undefined});if(seen.has(signature))return null;seen.add(signature);const next=press(p,key);if(same(next,p))return null;route.push(key);p=next;}return null;}

function nextHint(s,c){
 if(s.findrNativeAccess)return access.hint(s,c.exercise);
 if(s.role!=='al2')return 'quit';
 if(c.exercise==='access')return s.screen==='status'?'menu-select':'quit';
 const end=goalValue(c.goal,'serviceFinished')===true||goalValue(c.goal,'serviceCheckedRestored')===true;
 if(s.serviceCheckedRestored&&c.exercise==='walk-log'){
  if(s.screen==='menu')return s.menuOption===0?'menu-select':'cycle';if(s.screen==='logs')return s.type==='historic'?'menu-select':'cycle';if(s.screen==='historic-view')return 'menu-select';if(s.screen==='historic-log')return s.cursor<(goalValue(c.goal,'cursor')??0)?'plus':'minus';return 'quit';
 }
 if(s.screen==='status')return 'menu-select';if(s.screen==='menu')return s.menuOption===1?'menu-select':'cycle';if(s.screen==='user')return s.userOption===1?'menu-select':'cycle';
 if(s.screen==='zone-form'){
  if(s.zone!==c.targetZone)return s.field===0?'plus':'cycle';
  if(s.serviceFinished)return null;
  if(end&&s.zoneTests.includes(c.targetZone)&&!s.serviceResponded)return 'demo-sentri-detector';
  const desired=!(end&&s.serviceResponded);if(s.testDraft!==desired)return s.field===2?'plus':'cycle';
  if(s.zoneTests.includes(c.targetZone)!==desired)return 'menu-select';return null;
 }
 return 'quit';
}

export const sentriService=Object.freeze({id,title:'Gent SenTRI ONE',image:'gent-sentri-one.webp',changesFixture:true,prepare(){},initial,safe,press,hint,controls:s=>keys(s),view,expandRoute:(s,keys)=>expandServiceRoute(sentriService,s,keys),searchKey:s=>JSON.stringify({...s,_course:{...s._course,actions:undefined}}),key:k=>({ArrowUp:'minus',ArrowDown:'plus',ArrowLeft:'quit',ArrowRight:'cycle',Enter:'menu-select',Escape:'quit','+':'plus','-':'minus'})[k]||null});
