// EN54 FireFinder PLUS safe practice excerpt. Only immutable fictional history.
const pdf='https://ampac.net/wp-content/uploads/2017/05/MAN2995-11-FireFinder-Plus-Inst-Comm-EN-1.pdf';
const rows=Object.freeze({
  Alarm:Object.freeze([
    Object.freeze({at:'10:25',label:'Demo optical detector',where:'DEMO STORE ROOM · ZONE 2'}),
    Object.freeze({at:'10:50',label:'Demo detector activation history',where:'DEMO MAIN HALL · ZONE 3'}),
  ]),
  Fault:Object.freeze([
    Object.freeze({at:'08:20',label:'Demo detector missing indication',where:'DEMO LOBBY · LOOP 1 POINT 04'}),
    Object.freeze({at:'13:45',label:'Demo mains-fault record',where:'DEMO CONTROL PANEL'}),
  ]),
  Disable:Object.freeze([
    Object.freeze({at:'09:30',label:'Demo historical point status',where:'SAMPLE LOOP 1 POINT 03'}),
  ]),
  IO:Object.freeze([
    Object.freeze({at:'10:40',label:'Demo input history',where:'SAMPLE INPUT MODULE 05'}),
  ]),
  System:Object.freeze([
    Object.freeze({at:'07:30',label:'Demo panel startup history',where:'DEMO CONTROL PANEL'}),
    Object.freeze({at:'15:14',label:'Demo system status record',where:'DEMO CONTROL PANEL'}),
  ]),
});
const indexByDigit={'digit-0':'Alarm','digit-1':'Fault','digit-3':'System','digit-2':'Disable','digit-4':'IO'};
const initialState=()=>({name:null,index:0});
function press(s,k){
  if(k==='back'){
    if(s.page==='entry')return {...s,page:'options',invalid:false};
    if(s.page==='options')return {...s,page:'record'};
    return initialState();
  }
  if(!s.name)return Object.hasOwn(indexByDigit,k)?{name:indexByDigit[k],index:0,page:'record'}:s;
  if(s.page==='options')return k==='digit-0'?{...s,page:'entry',invalid:false}:s;
  if(s.page==='entry'){
    if(!/^digit-[0-9]$/.test(k))return s;
    const index=Number(k.at(-1))-1;
    return index>=0&&index<rows[s.name].length
      ?{name:s.name,index,page:'record'}
      :{...s,invalid:true};
  }
  if(k==='digit-1')return {...s,page:'options'};
  if(k==='previous'||k==='next'){
    const index=Math.max(0,Math.min(rows[s.name].length-1,s.index+(k==='next'?1:-1)));
    return index===s.index?s:{...s,index};
  }
  return s;
}
function view(s){
  const note='This starts inside the read-only history excerpt. No actual access codes, panel state, outputs or settings are involved.';
  if(!s.name)return {title:'EVENT LOG MENU',lines:['0:ALARM','1:FAULT','2:DISABLE','3:SYSTEM','4:I/O','SELECT NO'],index:-1,note};
  if(s.page==='options')return {title:'SHOW OPTIONS',lines:['0: VIEW BY ENTRY NUMBER','View by date: reference only'],index:-1,note};
  if(s.page==='entry')return {title:'VIEW BY ENTRY NUMBER',lines:[`Choose sample entry 1–${rows[s.name].length}`,...(s.invalid?['No sample with that number.']:[])],index:-1,note};
  const r=rows[s.name][s.index];
  return {title:(s.name==='IO'?'I/O':s.name.toUpperCase())+' LOG',lines:[`ENTRY ${s.index+1} OF ${rows[s.name].length} · ${r.at}`,r.label,r.where,'1: SHOW OPTIONS'],index:s.index,current:r.label,note};
}
export const trainer={
  id:'ampac-firefinder-plus-en54',menuMapId:'ampac-firefinder-plus-en54',title:'Ampac FireFinder PLUS EN54',category:'Fire',packId:'ampac-fire',
  image:'ampac-firefinder-plus-en54.webp',fascia:'ampac-firefinder-en54-log',
  source:{title:'Ampac EN54 FireFinder PLUS · MAN2995-11',url:pdf},
  scope:'Eight-line EN54 panel face with a read-only Event Log excerpt: Alarm, Fault, Disable, System, I/O, and Previous/Next or direct entry selection across fictional records.',
  controls:[{id:'digit-0',label:'0 · Alarm history / view by entry'},{id:'digit-1',label:'1 · Fault history / show options'},{id:'digit-3',label:'3 · System history'},{id:'previous',label:'Previous entry'},{id:'next',label:'Next entry'},{id:'back',label:'Back to sample log menu'}],
  workflows:[
    {label:'Browse a fictional history category',description:'This practice starts at Event Log Menu. Choose the documented number for Alarm, Fault or System and read the sample entry.',pdfPage:48,sourceUrl:pdf+'#page=48'},
    {label:'Jump to a sample entry',description:'In a log, press 1 Show Options, then 0 View by Entry Number. In this trainer, one digit selects the corresponding sample directly.',pdfPage:48,sourceUrl:pdf+'#page=48'},
    {label:'Step between sample entries',description:'Use Previous and Next, then return to the practice log menu. Viewing leaves the fictional history unchanged.',pdfPage:48,sourceUrl:pdf+'#page=48'},
  ],
  initialState,press,view,
};
