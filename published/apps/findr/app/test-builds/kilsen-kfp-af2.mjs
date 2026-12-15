// Kilsen KFP-AF2 fixed read-only public display excerpt.
const pdf='https://pim.firesecurityproducts.com/sites/default/files/product_downloads/2023/operation_manual/00-3252-505-0003-07_it.b_kfp-a_series_operation_manual_en.pdf';
const classes=Object.freeze(['Alarms','Alerts','Faults','Conditions']);
const items=Object.freeze([
 Object.freeze([]),
 Object.freeze([Object.freeze({at:'09:41',line:'Sample alert · demo annex'})]),
 Object.freeze([Object.freeze({at:'08:11',line:'Sample circuit supervision fault'}),Object.freeze({at:'10:42',line:'Sample detector communication fault'})]),
 Object.freeze([Object.freeze({at:'08:00',line:'Example shift status record'})]),
]);
const roles=Object.freeze([{id:'public',label:'Public · View events'},{id:'operator',label:'Operator · Read-only reports'}]);
const operatorMenus=Object.freeze({
 main:['Test','Reports','Alarm counter','Password setup'],
 reports:['Event log','Attention required','Revision','Contact details','Zone status','Device status','Panel I/O status','Output groups status','Rules status','Firenet status'],
 revision:['Firmware revision','Configuration revision','Serial numbers'],
});
const leaves=Object.freeze({
 attention:{title:'Attention required',lines:['L1 D014 · Sample detector fault','Demo stair lobby']},
 firmware:{title:'Firmware revision',lines:['Sample firmware: 3.7 DEMO']},
 configuration:{title:'Configuration revision',lines:['Sample configuration: 06','Demo change: 15/12/26 09:00']},
 serials:{title:'Serial numbers',lines:['Main board: DEMO-KFP-01','Loop board: DEMO-KFP-02']},
 count:{title:'Alarm counter',lines:['Recorded sample fire alarms: 7','Current sample fire alarms: 0']},
});
const initialState=(role='public')=>({role,page:role==='operator'?'main':'start',choice:0,index:0});
const operatorPage=(s,page,choice=0)=>({...s,page,choice});
function operatorPress(s,k){
 const options=operatorMenus[s.page];
 if(k==='back'){
  const parent={reports:['main',1],revision:['reports',2],attention:['reports',1],firmware:['revision',0],configuration:['revision',1],serials:['revision',2],count:['main',2]}[s.page];
  return parent?operatorPage(s,...parent):initialState();
 }
 if(options&&(k==='up'||k==='down')){
  const next=Math.max(0,Math.min(options.length-1,s.choice+(k==='up'?-1:1)));
  return next===s.choice?s:operatorPage(s,s.page,next);
 }
 if(k!=='press')return s;
 const destination={main:[null,'reports','count'],reports:[null,'attention','revision'],revision:['firmware','configuration','serials']}[s.page]?.[s.choice];
 return destination?operatorPage(s,destination):s;
}
function operatorView(s){
 const note='Fictional operator reports. Only read-only items are playable. The counter shows historical fire alarms, not current alarms.';
 const options=operatorMenus[s.page];
 if(!options)return {...leaves[s.page],rows:[],note};
 const start=Math.min(Math.max(0,options.length-4),Math.max(0,s.choice-3));
 return {title:{main:'Main menu',reports:'Reports',revision:'Revision'}[s.page],lines:options.slice(start,start+4),rows:[],current:options[s.choice],note};
}
function press(s,k){
 const role=roles.find(r=>k==='practice-role:'+r.id);
 if(role)return initialState(role.id);
 if(s.role==='operator')return operatorPress(s,k);
 if(k==='back')return s.page==='events'?{...s,page:'kinds',index:0}:initialState();
 if(k==='f1'&&s.page==='start')return {...s,page:'kinds'};
 if(k==='press'&&s.page==='kinds')return {...s,page:'events',index:0};
 if(k==='up'||k==='down'){
  const step=k==='up'?-1:1;
  if(s.page==='kinds')return {...s,choice:Math.max(0,Math.min(3,s.choice+step))};
  if(s.page==='events')return {...s,index:Math.max(0,Math.min(items[s.choice].length-1,s.index+step))};
 }
 return s;
}
function view(s){
 if(s.role==='operator')return operatorView(s);
 const title={start:'KFP-AF2 · Public view',kinds:'Show events',events:classes[s.choice]}[s.page];
 const rows=s.page==='events'?items[s.choice].map(x=>({...x})):[];
 const current=s.page==='kinds'?classes[s.choice]:s.page==='events'?(rows[s.index]?.line||''):'';
 const lines=s.page==='start'?['F1 · Show events']:s.page==='kinds'?classes.slice():rows.length?rows.map(r=>r.line):['No sample '+classes[s.choice].toLowerCase()];
 return {title,lines,counts:items.map(x=>x.length),rows,current,note:'Public status practice on fictional data only. The jog dial browses existing sample events; no acknowledge, reset, output or access changes.'};
}
export const trainer={
 id:'kilsen-kfp-af2',menuMapId:'kilsen-kfp-af2',title:'Kilsen KFP-AF2',category:'Fire',packId:'kidde-fire',image:'kidde-fx-64-and-fx-1000.webp',illustration:'kilsen-kfp-af2-training.svg',fascia:'kilsen-kfpaf2-public-events',
 source:{title:'Kilsen KFP-A Series Operation Manual',url:pdf},
 scope:'Public display for KFP-AF2: F1 Show events and jog dial selection. Read public events or choose the local Operator role to browse sample reports and alarm totals without changing equipment. Manual applies to firmware 3.7 or later.',
 roles,controlAvailable:(s,k)=>press(s,k)!==s,
 controls:[{id:'f1',label:'F1 · Show events'},{id:'up',label:'Jog dial up'},{id:'down',label:'Jog dial down'},{id:'press',label:'Press jog dial'},{id:'back',label:'Practice back'}],
 workflows:[{label:'Browse fictional public-status events',description:'Open Show events with F1, turn the jog dial to Faults and press it to inspect the demo list. Return to the sample categories without changing equipment.',pdfPage:27,sourceUrl:pdf+'#page=27'},
 {label:'Check the sample firmware revision',description:'Choose the local Operator practice role. Open Reports, then Revision and Firmware revision. Configuration revision and board serial numbers are available in the same sample menu.',pdfPage:32,sourceUrl:pdf+'#page=32'},
 {label:'Read the alarm counter',description:'Choose Alarm counter from the practice Main menu. Compare its recorded total with the sample current fire alarm count. There is no reset action.',pdfPage:34,sourceUrl:pdf+'#page=34'},
 ],
 initialState,press,view,
};
