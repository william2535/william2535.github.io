// ESSER IQ8Control M: fictional current messages and cumulative alarm counts, not live equipment.
const pdf='https://smkatrade.com/docs/sistemi_pogarnoy_signalizatsii/priemno-kontrolnie_pribori/211bdea9620928fab835b97a41c144ad.pdf';
const data=Object.freeze([
 Object.freeze({type:'Fire',summary:'1. FIRE Det',ref:'Zone 004 · Det 02',label:'Sample west hall',info:'Fictional detector indication',time:'10:42'}),
 Object.freeze({type:'Trouble',summary:'1. TROUBLE',ref:'Sample panel supply',label:'Sample intake lobby',info:'Fictional supply supervision report',time:'10:36'}),
 Object.freeze({type:'Trouble',summary:'2. TROUBLE',ref:'Zone 006 · Det 05',label:'Sample office detector',info:null,time:'10:41'}),
]);
const types=Object.freeze(['Fire','Trouble']);
const messages=type=>data.filter(d=>d.type===type);
const counts=Object.freeze([{label:'Fire alarm',local:8,total:26},{label:'Tech. alarm',local:3,total:9}].map(Object.freeze));
const roles=Object.freeze([{id:'current',label:'Current message practice'},{id:'operator',label:'Fictional operator · message and counter practice'}]);
const initialState=(role='current')=>({screen:'overview',row:0,message:0,role});
const selected=s=>messages(types[s.row])[s.message];
function press(s,key){
 if(roles.some(r=>key==='practice-role:'+r.id))return initialState(key.slice(14));
 if(key==='f1'){
  if(s.screen==='overview')return {...s,screen:'detail',message:0};
  if(s.screen==='info')return {...s,screen:'detail'};
  return {...s,screen:'overview',message:0};
 }
 if((s.screen==='overview'||s.screen==='detail')&&(key==='up'||key==='down')){
  const row=Math.max(0,Math.min(types.length-1,s.row+(key==='up'?-1:1)));
  return row===s.row?s:{...s,row,message:0};
 }
 if(s.screen==='detail'&&(key==='left'||key==='right')){
  const message=Math.max(0,Math.min(messages(types[s.row]).length-1,s.message+(key==='left'?-1:1)));
  return message===s.message?s:{...s,message};
 }
 if(s.screen==='detail'&&key==='f4'&&selected(s).info)return {...s,screen:'info'};
 if(s.screen==='overview'&&key==='f4'&&s.role==='operator')return {...s,screen:'counter'};
 return s;
}
function view(s){
 const item=selected(s),over=s.screen==='overview',counter=s.screen==='counter',info=s.screen==='info';
 const title=over?'Overview':counter?'Alarm counter':info?'Info':item.summary;
 const categories=types.map(type=>({type,count:messages(type).length}));
 const canInfo=s.screen==='detail'&&Boolean(item.info);
 return {title,lines:counter?counts.map(x=>`${x.label}: ${x.local} · Sum: ${x.total}`):over?categories.map(x=>`${x.type}: ${x.count}`):[item.ref,info?item.info:item.label],...s,item,data,categories,counts,
  canInfo,canCounter:over&&s.role==='operator',messageCount:messages(types[s.row]).length,
  note:'These fictional messages and cumulative counts are distinct. Nothing here changes or acknowledges equipment.'};
}
export const trainer={
 id:'esser-iq8control-m',menuMapId:'esser-iq8control-m',title:'ESSER IQ8Control M',category:'Fire',packId:'esser-fire',
 image:'esser-iq8control-c-m.webp',illustration:'esser-iq8control-m-training.svg',fascia:'esser-iq8control-m-overview',
 source:{title:'ESSER by Honeywell IQ8Control C/M Operation Instruction · FB 798950.10.GB0',url:pdf},
 scope:'Current message overview, equal-priority message browsing, optional information text, and fictional operator alarm counter. No real panel access or actions.',
 roles,controls:[{id:'f1',label:'F1 · Status or Overview'},{id:'f4',label:'F4 · Info / Alarm counter'},{id:'up',label:'Cursor up'},{id:'down',label:'Cursor down'},{id:'left',label:'Cursor left'},{id:'right',label:'Cursor right'}],
 workflows:[
  {label:'Find and open a current message',description:'Use the cursor to highlight Fire or Trouble, then select the displayed Status option.',pdfPage:38,sourceUrl:pdf+'#page=38'},
  {label:'Compare messages of the same priority',description:'In the fictional Trouble details, use the horizontal cursor to browse the two records; the vertical cursor selects another priority.',pdfPage:25,sourceUrl:pdf+'#page=25'},
  {label:'Read optional information',description:'Open Info when the selected current report has an information-text prompt. Status returns to the current report; another Overview action returns to the list.',pdfPage:27,sourceUrl:pdf+'#page=27'},
  {label:'Read the cumulative alarm counter',description:'Choose the fictional operator role and open Alarm counter from Overview. Compare separate panel-local and network-total values for fire and technical alarms. These totals are not active event counts.',pdfPage:41,sourceUrl:pdf+'#page=41'},
 ],
 guideInitialState:s=>initialState(s.role),
 guidePosition:s=>s.message,
 guideRoutes:s=>[
  ['Inspect the fire message','f1 f4','current fire status information','info'],
  ['Inspect the trouble message','down f1 f4','current fault trouble information','info'],
  ['Inspect another current trouble message','down f1 right','additional current trouble same priority','detail'],
  s.role==='operator'?['Read cumulative alarm counts','f4','alarm counter totals fire technical','counter']:null,
 ],
 initialState,press,view,
};
