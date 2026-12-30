import {foundations} from './academy-plus-foundations.mjs';
import {field} from './academy-plus-field.mjs?findr_release=0.47.84';
import {buildCourse} from './academy-engine.mjs';
import {trainer,plusTip,plusAccess} from './test-builds/gent-vigilon-plus.mjs?findr_release=0.47.84';

export const legacyId='field-gent-vigilon-plus-service';
export const modules=[...foundations,...field];
export const academy=buildCourse({
 id:'field-gent-vigilon-plus-academy',manufacturer:'Gent by Honeywell',
 title:'Gent Vigilon Plus · Interactive academy',model:'VIGPLUS-24 / VIGPLUS-72',
 trainerId:'gent-vigilon-plus-service',durationMinutes:90,
 scope:'Eight modules from first indications to engineer maintenance and commissioning. Watch the panel, try it with a tutor, then take your own fictional site visit.'
},modules);

// Exclude transient engine notes and stale fields from unrelated menu pages.
// Preserve actual reports, records, drafts, unsaved changes and all service state.
function signature(s){
 return JSON.stringify([s.role,s.variant,s.screen,s.scenario,s.screen==='home'?s.fireIndex:null,
  s.field,s.args,s.report,s.index,s.clock,s.savedClock,s.labels,s.savedLabels,
  s.screen==='label-edit'?[s.labelKey,s.labelCursor,s.labelDraft]:null,
  s.screen==='clock'?[s.clockDraft,s.clockIndex]:null,
  s.onTest,s.tested,s.approved,s.masterOff,s.sectorOff,s.loops,s.response,s.verified]);
}
export const plus={
 initial:()=>trainer.initialState(),view:trainer.view,tip:s=>s.screen==='label-edit'?'Use the arrows to position the cursor. Del removes the previous character. Enter accepts the draft. Save it separately.':plusTip(s).split(' Shortcuts')[0],signature,
 access:{
  ...plusAccess,
  instruction:'Use the number keys on the panel to enter the practice code for your role. Then press Enter.',
  hint:'Read the four digits beside your role below the panel. Del takes off one digit. Enter confirms all four.',
  // The checkpoint, rather than the intermediate door position, tells us
  // which practice role this demonstration or guided task needs.
  guide(panel,gate,role){
   const choice=this.choices.find(c=>c.id===role);
   const preview=this.preview(panel,gate);
   if(!choice)return {panel:preview,key:''};
   const {digits}=gate;
   const key=!choice.code.startsWith(digits)?'delete':
    digits===choice.code?'enter':'digit-'+choice.code[digits.length];
   return {panel:{...preview,accessTarget:role},key};
  },
  // Preserve the original lesson cursor, prediction frames and assessment
  // trace. A single access action can show several physical keys in Watch.
  watch(plan,n){
   const panel=plan.frames[n],step=plan.steps[n];
   const frames=[{...step,panel}];
   if(!step)return frames;
   const door=step.key==='demo-door';
   if(door&&plan.steps[n+1]?.key.startsWith('practice-role:'))return frames;
   let gate=this.open(panel,step.key);
   if(!gate)return frames;
   const role=plan.frames[n+1].role;
   if(!door)frames.length=0;
   const caption=door&&step.caption!==plan.steps[n+1]?.caption?this.instruction:step.caption;
   const choice=this.choices.find(c=>c.id===role);
   for(let i=0;i<=choice.code.length;i++){
    const frame=this.guide(panel,gate,role);
    frames.push({...frame,caption});
    gate=this.press(gate,frame.key).gate;
   }
   return frames;
  }
 },
 // Both open practice roles can run the same visual test. Keep L1 distinct
 // so opening and closing the door are still required. No other job changes.
 practiceSignature:(s,exercise)=>signature(s.role==='al3'&&
  (exercise===modules[0].demo||exercise===modules[0].solo)?{...s,role:'al2'}:s),
 press:(s,key)=>key==='label-clear'?s:trainer.press(s,key),
 reached:(s,target,a,b,last)=>{
  if(a===b)return true;
  if(!/^demo-(isolation-input|clear-input|loop-started:|loop-complete:|strike:)/.test(last))return false;
  return ['role','scenario','approved','masterOff','sectorOff','response','loops','verified','onTest','tested','labels','savedLabels','clock','savedClock']
    .every(k=>JSON.stringify(s[k])===JSON.stringify(target[k]));
 },
 finish:(s,target)=>signature(s)===signature(target)&&(target.scenario!=='service'||
  (s.approved&&s.verified&&s.screen==='home'&&!s.masterOff&&!s.sectorOff.length&&!s.onTest.length&&
  Object.values(s.loops).every(x=>x==='complete')&&s.response!=='active')),
 autoKey:s=>s.screen==='display-test'?'display-finish':null,
 sources:[
  ['Plus operating instructions · 4188-1098', 'https://prod-edam.honeywell.com/content/dam/honeywell-edam/hbt/en-us/documents/manuals-and-guides/repair-and-maintenance-guides/gent-112425/hon-ba-fire-4188-1098-issue-3-03-19-vigplus-comp-op.pdf?download=false'],
  ['Honeywell Gent · Commissioning course notes', 'https://myhoneywellbuildingsuniversity.com/training/resources/VBC%20Course%20Notes.pdf']
 ]
};

// Each teaching slide points at a real frame from its worked example.
// "solo" lets us compare a different fault without disclosing the answer.
const frames=[
 [0,0,2,4],[1,9,'solo:0',6],[1,4,32,17],[8,5,63,70],
 [0,14,34,36],[6,13,24,15],[4,24,'solo:4',13],[5,30,67]
];
const callouts=[
 ['Match VIGPLUS on the cabinet','Spot the green Power light','Read the four prompts above F1–F4','Notice the lamps and the blank LCD'],
 ['Watch the first fire stay put','Find the zone, loop and device','Look for both amber lamps','Compare Active with Historic'],
 ['Read all four choices','Find Device above F3','Find the line number','Notice which number the prompt wants'],
 ['Compare the label types','Find Modify and Save','Look for the cursor after BAY4','Check the save prompt'],
 ['Check the starting conditions','Spot Test and the recorded zone','Read Master and Sectors separately','Check what stayed isolated'],
 ['Compare both loop states','Look for Started on loop 2','Check the address and zone','Read the verification status'],
 ['Read the event time','Compare the stores label','Find the input fault wording','Read the earlier record'],
 ['Match the sector to the handover','Check the device and zone','Look for outstanding events']
];
plus.preview=(plans,i,j)=>{
 const ref=frames[i][j],solo=typeof ref==='string';
 const panel=solo?plans.solo.frames[Number(ref.split(':')[1])]:plans.guided.frames[ref];
 return {panel,caption:callouts[i][j],area:[
  ['brand','indicators','functions','indicators'],['lcd','lcd','indicators','labels'],
  ['labels','labels','lcd','lcd'],['labels','labels','lcd','labels'],
  ['state','indicators','state','state'],['state','state','lcd','state'],
  ['lcd','lcd','lcd','lcd'],['lcd','lcd','lcd']
 ][i][j]};
};
