import {trainer} from '../test-builds/c-tec-cast-zfp.mjs';

// Deliberately separate from the diagnostic adapter and the standalone trainer.
// One synthetic zone and one pre-wired practice spare; no generic enable/disable, codes or hardware I/O.
const id='c-tec-cast-zfp-service';
const paths={
 access:new Set(['menu','back','practice-role:al3','engineering']),
 walk:new Set(['menu','back','practice-role:al3','engineering','walk-test','zone-1','fixture-1','tests','clear-tests']),
 log:new Set(['menu','back','practice-role:al3','engineering-event','event-log','alarm-log','up','down']),
 spare:new Set(['menu','back','practice-role:al3','commissioning','auto-address','pick-loop','find-new','confirm-find','find-yes','find-no','show-loop','address-3']),
 disablement:new Set(['menu','back','disables']),
};
const screens=new Set(['status','menu1','menu3','engineering','walk-test','walk-results','log-menu','event-log','alarm-log','commissioning','auto-address','confirm-find','confirm-find-again','device-manager','show-loop','address-spare','disables']);
const selectedKeys=state=>{
 const view=trainer.view(state);
 return [
  {id:'menu',label:'Menu',kind:'navigation'},{id:'back',label:'Back',kind:'navigation'},
  ...(state.screen==='menu1'?[{id:'practice-role:al3',label:'Access Level 3 · practice role',kind:'choice'}]:[]),
  ...(state.onTest.length?[{id:'tests',label:'Tests · devices still to test',kind:'choice'}]:[]),
  ...(['alarm-log','event-log'].includes(state.screen)?[{id:'up',label:'Up',kind:'navigation'},{id:'down',label:'Down',kind:'navigation'}]:[]),
  ...(state.scenario==='disables'?[{id:'disables',label:'Review demo disablement',kind:'choice'}]:[]),
  ...(view.menu||[]).filter(item=>!item.reference).map(item=>({id:item.id,label:item.label,kind:'choice',disabled:!!item.disabled,selected:state.selected===item.id})),
 ];
};
function safe(s){
 return !!s&&s.adapterId===id&&Object.hasOwn(paths,s.exercise)&&screens.has(s.screen)&&[1,3].includes(s.level)&&
  s.scenario===(s.exercise==='disablement'?'disables':'none')&&
  Array.isArray(s.onTest)&&s.onTest.length<=1&&s.onTest.every(z=>z===1&&s.exercise==='walk')&&
  Array.isArray(s.tested)&&s.tested.length<=1&&s.tested.every(d=>d===1&&s.exercise==='walk')&&
  (s.exercise==='spare'||(!s.hasSpare&&!s.findNew&&!s.loopPicked));
}
function press(s,key){
 if(!safe(s)||!paths[s.exercise].has(key)||!selectedKeys(s).some(k=>k.id===key&&!k.disabled))return s;
 const p=trainer.press(s,key);if(p===s)return s;
 const next={...p,adapterId:id,exercise:s.exercise,startedTest:s.startedTest||p.onTest.length>0,trialSeen:s.trialSeen||p.tested.length>0,reviewedTests:s.reviewedTests||p.screen==="walk-results"};
 return safe(next)?next:s;
}
function initial(c){
 const exercise=c.scenarioId;
 if(!Object.hasOwn(paths,exercise)||c.setupActions?.length||c.initialRole!==undefined)throw Error('Choose a supported fictional CAST service exercise.');
 const first=trainer.initialState(1);
 const p=exercise==='disablement'?trainer.press(first,'demo-disable'):first;
 return {...p,adapterId:id,exercise,startedTest:false,trialSeen:false,reviewedTests:false};
}

// Curriculum revision 2 keeps the original state machine and its exact controls.
// The trace records only local, fictional actions so restoration can be checked
// against what happened, not a learner-supplied completion flag.
const v2Paths={
 access:new Set([...paths.access]),
 walk:new Set([...paths.walk,'zone-2','fixture-2']),
 log:new Set([...paths.log,'faults','fault-detail']),
 spare:new Set([...paths.spare,'engineering','device-manager','address-1','address-2','device-data']),
 disablement:new Set([...paths.disablement]),
 combined:new Set([...paths.walk,...paths.log,'zone-2','fixture-2']),
};
const v2Screens=new Set([...screens,'faults','fault-detail','address-info','device-data']);
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function v2Config(c){
 if(!Object.hasOwn(v2Paths,c.scenarioId)||c.setupActions?.length||c.initialRole!==undefined||![1,2].includes(c.targetZone??1)||!['normal','active-fault'].includes(c.fixture??'normal')||(c.fixture==='active-fault'&&c.scenarioId!=='log'))throw Error('Choose a supported fictional CAST course scenario.');
 return {exercise:c.scenarioId,targetZone:c.targetZone??1,fixture:c.fixture??'normal'};
}
function v2Initial(config){
 let p=trainer.initialState(1);
 if(config.exercise==='disablement')p=trainer.press(p,'demo-disable');
 if(config.fixture==='active-fault')p=trainer.press(p,'demo-fault');
 return {...p,adapterId:id,curriculumRevision:2,...config,trace:[],startedTest:false,trialSeen:false,reviewedTests:false,sawCurrentFault:false,testCompleted:false,targetInTest:false,unrelatedZonesNormal:true,selectedPoint:null,selectedRecord:null};
}
function v2Choices(s){
 const v=trainer.view(s),out=selectedKeys(s);
 if(s.screen==='show-loop')for(const item of v.menu||[])if(!out.some(a=>a.id===item.id))out.push({...item,kind:'choice'});
 if(v.reportAction)out.push({...v.reportAction,kind:'choice'});
 if(s.fixture==='active-fault')out.push({id:'faults',label:'Faults · current conditions',kind:'choice'});
 if(v.entryAction)out.push({id:v.entryAction,label:'Open selected fault details',kind:'choice'});
 return out.filter(a=>v2Paths[s.exercise].has(a.id));
}
function derive(previous,p,key){
 const target=previous.targetZone,started=previous.startedTest||p.onTest.includes(target),trial=previous.trialSeen||(p.onTest.includes(target)&&p.tested.includes(target));
 const reviewed=previous.reviewedTests||(trial&&p.screen==='walk-results'&&p.onTest.includes(target)&&p.tested.includes(target));
 const view=trainer.view(p),record=['event-log','alarm-log'].includes(p.screen)?view.records?.[0]:null;
 const point=p.screen==='address-spare'?'019':p.screen==='address-info'||p.screen==='device-data'?({'address-1':'017','address-2':'018','address-3':'019'})[p.deviceChoice]:null;
 return {...p,adapterId:id,curriculumRevision:2,exercise:previous.exercise,targetZone:target,fixture:previous.fixture,trace:[...previous.trace,key],startedTest:started,trialSeen:trial,reviewedTests:reviewed,
  sawCurrentFault:previous.sawCurrentFault||(p.screen==='fault-detail'&&p.scenario==='faults'&&p.cursor===0),
  testCompleted:started&&trial&&reviewed&&p.onTest.length===0,
  targetInTest:p.onTest.includes(target),unrelatedZonesNormal:p.onTest.every(z=>z===target),selectedPoint:point||null,
  selectedRecord:record?{kind:record.kind,time:record.time,message:record.message}:null};
}
function v2Step(s,key){
 if(!v2Paths[s.exercise].has(key)||!v2Choices(s).some(a=>a.id===key&&!a.disabled))return s;
 const p=trainer.press(s,key);if(p===s||same(p,s))return s;
 return derive(s,p,key);
}
function v2Safe(s){
 if(!s||s.adapterId!==id||s.curriculumRevision!==2||!Object.hasOwn(v2Paths,s.exercise)||!v2Screens.has(s.screen)||!Array.isArray(s.trace)||s.trace.length>160)return false;
 try{
  let expected=v2Initial(v2Config({scenarioId:s.exercise,targetZone:s.targetZone,fixture:s.fixture}));
  for(const key of s.trace){if(typeof key!=='string')return false;const next=v2Step(expected,key);if(next===expected)return false;expected=next;}
  return same(s,expected);
 }catch{return false;}
}

export const castService=Object.freeze({
 id,title:'C-TEC CAST ZFP · Service practice',image:'c-tec-cast-zfp-course-emulator.webp',changesFixture:true,
 prepare(){},initial:c=>c?.curriculumRevision===2?v2Initial(v2Config(c)):initial(c),safe:s=>s?.curriculumRevision===2?v2Safe(s):safe(s),press:(s,key)=>s?.curriculumRevision===2?(v2Safe(s)?v2Step(s,key):s):press(s,key),
 view:s=>trainer.view(s),
 controls:s=>s?.curriculumRevision===2?(v2Safe(s)?v2Choices(s):[]):selectedKeys(s).filter(k=>paths[s.exercise].has(k.id)),
 searchKey:s=>{const {trace,...rest}=s;return JSON.stringify(rest);},
 key:k=>({Escape:'back',Home:'menu',ArrowDown:'down',ArrowUp:'up'})[k]||null,
});
