// Visonic PowerMaxPro integrated keypad. Local read-only memory and trouble review.
const pdf='https://docs.johnsoncontrols.com/visonic/api/khub/documents/_PbOIWrwBGz6MSci6Io65w/content';
const makeRecord=(code,name,type)=>Object.freeze({code,name,type});
const troubles=Object.freeze([
 makeRecord('Z09 LOW BATT','DEMO STUDY','trouble'),
 makeRecord('Z16 LOW BATT','DEMO LANDING','trouble'),
]);
const combinedExtra=makeRecord('Z04 INACTIVE','SAMPLE OFFICE','trouble');
const memories=Object.freeze([
 makeRecord('Z12 ALARMED','DEMO ROOM','memory'),
 makeRecord('Z07 TAMPER-OPEN','SAMPLE HALL','memory'),
]);
const scenarios=Object.freeze(['normal','trouble','memory','combined']);
const initialState=()=>({fixture:'normal',index:-2});
const hasTrouble=s=>s.fixture==='trouble'||s.fixture==='combined';
const hasMemory=s=>s.fixture==='memory'||s.fixture==='combined';
const recordsFor=s=>[...(hasMemory(s)?memories:[]),...(hasTrouble(s)?troubles:[]),...(s.fixture==='combined'?[combinedExtra]:[])];
function press(s,key){
 if(key.startsWith('demo-')&&scenarios.includes(key.slice(5)))return {fixture:key.slice(5),index:-2};
 if(key==='info'&&recordsFor(s).length){
  // The documented first i OK displays the clock, then each press reviews the next entry.
  const list=recordsFor(s);
  return {...s,index:s.index>=list.length-1?-2:s.index+1};
 }
 return s;
}
function view(s){
 const active=hasTrouble(s),memory=hasMemory(s),records=recordsFor(s),issue=records[s.index];
 const status=s.index===-1?'READY 10:45':memory?'READY MEMORY':active?'READY TRBL':'READY 10:45';
 const indicators=[
  {label:'Armed',active:false,color:'red'},
  {label:'Trouble',active,color:'amber'},
  {label:'Chime',active:false,color:'green'},
  {label:'Power',active:true,color:'green'},
 ];
 const lines=issue?[issue.code,issue.name]:memory&&active&&s.index===-2?[status,'READY TRBL']:[status];
 return {...s,title:lines[0],lines,issue,active,memory,indicators,record:issue?s.index+1:0,recordCount:records.length,
 note:issue?`${issue.type==='memory'?'Stored event':'Current trouble'} · sample ${s.index+1} of ${records.length}. Read-only; code and name are shown together for legibility.`:
  memory&&active?'Fictional memory and current trouble. The real status display alternates; memory is reviewed before trouble. i OK does not clear records.':
  'Read-only local example. i OK reviews records without clearing sample memory or trouble.'};
}
export const trainer={
 id:'visonic-powermax-pro',menuMapId:'visonic-powermax-pro',title:'Visonic PowerMax Pro',category:'Intruder',packId:'visonic-security',
 image:'visonic-powermax-pro.webp',illustration:'visonic-powermax-pro-training.svg',fascia:'visonic-powermax-pro-troubles',
 source:{title:'Johnson Controls / Visonic PowerMaxPro User Guide · D-302542',url:pdf},
 scope:'Recognise the amber Trouble lamp, distinguish stored alarm memory from current trouble and press i OK to review fictional records on the integrated PowerMax Pro panel. This uses a single-partition display.',
 controls:[{id:'info',label:'i OK'},{id:'demo-normal',label:'Normal sample',demo:true},{id:'demo-trouble',label:'Trouble sample',demo:true},{id:'demo-memory',label:'Memory sample',demo:true},{id:'demo-combined',label:'Memory + trouble',demo:true}],
 workflows:[
  {label:'Identify a trouble',description:'Choose Trouble sample. READY TRBL and the steady amber Trouble indicator identify the fictional trouble state.',pdfPage:19,sourceUrl:pdf+'#page=19',mapNode:'trouble'},
  {label:'Review current trouble records',description:'Press i OK to show the clock and then inspect both sample battery records. After the final record, the status prompt returns without clearing the trouble.',pdfPage:20,sourceUrl:pdf+'#page=20',mapNode:'review'},
  {label:'Distinguish historical memory from an active trouble',description:'Choose Memory sample. The display indicates stored memory without the Trouble lamp. i OK browses sample stored events without altering them.',pdfPage:19,sourceUrl:pdf+'#page=19',mapNode:'memory'},
  {label:'Review both memory and trouble',description:'Choose Memory + trouble. i OK presents stored events before current battery and inactivity troubles, then returns to both status indications.',pdfPage:20,sourceUrl:pdf+'#page=20',mapNode:'combined'},
 ],
 // Start a key-by-key guide from the chosen fictional scenario rather than changing the fixture.
 guideInitialState:s=>({fixture:s.fixture,index:-2}),
 guidePosition:s=>s.fixture,
 guideRoutes:s=>{
  if(s.fixture==='normal')return [];
  const items=recordsFor(s),firstTrouble=items.findIndex(r=>r.type==='trouble');
  const steps=n=>Array(n).fill('info').join(' ');
  return [
   ...(hasMemory(s)?[['Read first stored event',steps(2),'alarm memory history stored event']]:[]),
   ...(hasTrouble(s)?[['Read first current trouble',steps(firstTrouble+2),'active trouble fault battery']]:[]),
   ['Review all sample records',steps(items.length+1),'status history trouble memory'],
  ];
 },
 initialState,press,view,
};
