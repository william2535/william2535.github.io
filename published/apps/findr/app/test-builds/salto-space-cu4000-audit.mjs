const guide='https://support.saltosystems.com/space/user-guide/operator/monitoring/audit-trail/';
const keys=['date','operation','source','person'];
const defaults=Object.freeze({from:'2026-11-28',to:'2026-12-04',operation:'',source:'',person:''});
const ops=['Door opened (key)','Access denied','Door closed','Communication with the reader reestablished'];
const events=Object.freeze([
 ['2026-12-04','14:42',ops[2],'Workshop',''],
 ['2026-12-04','14:39',ops[0],'Workshop','Sample engineer'],
 ['2026-12-04','12:05',ops[1],'Workshop','Example visitor'],
 ['2026-12-03','15:31',ops[0],'Reception','Example visitor'],
 ['2026-12-03','15:11',ops[2],'Reception',''],
 ['2026-12-02','08:02',ops[3],'Demo CU4000','Sample operator'],
 ['2026-12-01','07:46',ops[0],'Test Store','Sample engineer'],
 ['2026-11-27','17:21',ops[0],'Workshop','Sample engineer'],
].map(Object.freeze));
const choices={
 who:['Sample engineer','Example visitor','Sample operator'],
 where:['Workshop','Reception','Test Store','Demo CU4000'],
 what:ops
};
const defaultPeriod=()=>({from:defaults.from,to:defaults.to,start:'00:00',end:'23:59'});
const newFilter=()=>({name:'',description:'',who:[],where:[],what:[],when:[defaultPeriod()]});
const validDate=value=>{
 if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
 const date=new Date(value+'T00:00Z');
 return Number.isFinite(date.getTime())&&date.toISOString().slice(0,10)===value;
};
const validTime=value=>/^([01]\d|2[0-3]):[0-5]\d$/.test(value);
const validPeriod=p=>validDate(p.from)&&validDate(p.to)&&validTime(p.start)&&validTime(p.end)&&p.from<=p.to&&p.start<=p.end;
const initialState=()=>({
 screen:'monitoring',editing:null,applied:{...defaults},draft:{...defaults},
 active:null,filter:null,saved:[],dialog:null,picks:[],message:''
});
// Immutable drafts keep an applied or saved search unchanged while its copy is edited.
function advanced(s,key,data){
 const f=s.filter;
 const field=s.dialog;
 if(field){
  if(key==='cancel')return {...s,dialog:null,picks:[],message:''};
  if(key==='accept'){
   if(field==='when'&&!s.picks.every(validPeriod))return {...s,message:'Enter valid dates and times in order.'};
   return {...s,filter:{...f,[field]:s.picks},dialog:null,picks:[],message:''};
  }
  if(field==='when'){
   if(key==='add-period'&&s.picks.length<4)return {...s,picks:[...s.picks,defaultPeriod()],message:''};
   const remove=/^remove-period-([0-3])$/.exec(key);
   if(remove&&s.picks.length>1&&s.picks[remove[1]])return {...s,picks:s.picks.filter((_,i)=>i!==Number(remove[1])),message:''};
   const match=key==='set'&&/^([0-3])-(from|to|start|end)$/.exec(data?.field);
   if(match&&s.picks[match[1]]&&typeof data.value==='string'){
    return {...s,picks:s.picks.map((p,i)=>i===Number(match[1])?{...p,[match[2]]:data.value.slice(0,10)}:p),message:''};
   }
   return s;
  }
  const index=/^pick-(\d)$/.exec(key)?.[1];
  const item=choices[field][index];
  if(item)return {...s,picks:s.picks.includes(item)?s.picks.filter(x=>x!==item):[...s.picks,item]};
  return key==='any'?{...s,picks:[]}:s;
 }
 if(key==='cancel')return {...s,screen:'audit',filter:null,message:''};
 const group=/^edit-(who|where|what|when)$/.exec(key)?.[1];
 if(group)return {...s,dialog:group,picks:f[group],message:''};
 if(key==='set'&&typeof data?.value==='string'){
  if(data.field==='name'||data.field==='description')return {...s,filter:{...f,[data.field]:data.value.slice(0,data.field==='name'?45:90)},message:''};
  if(data.field==='saved'){
   if(data.value==='')return {...s,filter:newFilter(),message:''};
   if(/^\d+$/.test(data.value)&&s.saved[data.value])return {...s,filter:s.saved[data.value],message:''};
  }
 }
 if(key==='apply-filter'||key==='save-filter'){
  const named={...f,name:f.name.trim()};
  if(!named.name)return {...s,message:'Give this practice filter a name.'};
  if(key==='apply-filter')return {...s,screen:'audit',active:named,filter:null,message:''};
  const saved=s.saved.slice();
  const index=saved.findIndex(x=>x.name===named.name);
  if(index===-1)saved.push(named);
  else saved[index]=named;
  return {...s,saved,filter:named,message:'Saved in this practice session.'};
 }
 return s;
}
function matchesAdvanced(f,[date,time,operation,source,who]){
 return f.when.some(p=>date>=p.from&&date<=p.to&&time>=p.start&&time<=p.end)
  &&(!f.who.length||f.who.includes(who))
  &&(!f.where.length||f.where.includes(source))
  &&(!f.what.length||f.what.includes(operation));
}
function press(s,key,data){
 if(s.screen==='monitoring')return key==='audit-trail'?{...s,screen:'audit'}:s;
 if(s.screen==='advanced')return advanced(s,key,data);
 if(key==='advanced'&&!s.editing)return {...s,screen:'advanced',filter:s.active||newFilter(),message:''};
 if(s.active)return key==='clear-advanced'?{...s,active:null}:s;
 if(key.startsWith('filter-')&&keys.includes(key.slice(7)))return {...s,editing:key.slice(7),draft:{...s.applied}};
 if(key==='cancel')return s.editing?{...s,editing:null,draft:{...s.applied}}:s;
 if(key.startsWith('remove-')&&keys.slice(1).includes(key.slice(7))){
  const applied={...s.applied,[key.slice(7)]:''};
  return {...s,applied,editing:null,draft:{...applied}};
 }
 if(key==='set'&&s.editing&&data){
  const allowed=s.editing==='date'?['from','to']:[s.editing];
  const {field,value}=data;
  if(allowed.includes(field)&&typeof value==='string'){
   if(field==='operation'&&value&&!ops.includes(value))return s;
   return {...s,draft:{...s.draft,[field]:value.trim().slice(0,45)}};
  }
 }
 if(key==='search'&&s.editing&&validDate(s.draft.from)&&validDate(s.draft.to)&&s.draft.from<=s.draft.to)return {...s,applied:{...s.draft},editing:null};
 return s;
}
const contains=(hay,term)=>hay.toLowerCase().includes(term.toLowerCase());
function view(s){
 const f=s.applied;
 const rows=s.screen!=='audit'?[]:s.active?events.filter(e=>matchesAdvanced(s.active,e)):events.filter(([d,,op,src,person])=>d>=f.from&&d<=f.to&&(!f.operation||f.operation===op)&&contains(src,f.source)&&contains(person,f.person));
 const title=s.screen==='advanced'?'Advanced filtering':s.screen==='audit'?'Audit trail':'Monitoring';
 return {...s,title,rows,ops,choices,lines:[title],note:'Use fictional names only. Filters stay in the current practice session. No door control, export, purge or connection.'};
}
export const trainer={
 id:'salto-space-cu4000-audit',menuMapId:'salto-space-cu4000-audit',title:'Salto Space (CU4000)',category:'Access control',packId:'salto-access-control',
 fascia:'salto-space-cu4000-audit',image:'salto-cu4000.webp',illustration:'salto-space-audit-training.svg',
 source:{title:'Salto Support · Audit trail in Space',url:guide},
 scope:'Practise the Salto Space companion interface for sample CU4000 doors; the controller itself has no such screen.',
 controls:[{id:'advanced',label:'Advanced filtering'},{id:'edit-when',label:'When'},{id:'apply-filter',label:'Apply Filter'},{id:'save-filter',label:'Save'},{id:'audit-trail',label:'Audit trail'},{id:'filter-source',label:'Filter Source'},{id:'filter-operation',label:'Filter Operation'},{id:'filter-date',label:'Filter Date/Time'},{id:'filter-person',label:'Filter Cardholder/Operator'}],
 workflows:[{label:'Filter the sample audit trail',description:'Open Audit trail from Monitoring. Use Source’s funnel to look for Workshop, then add an Operation filter. Remove a green filter with its × button.',sourceSection:'Filtering audit trail data',sourceUrl:guide+'#filtering-audit-trail-data'},
 {label:'Compare doors and cardholders',description:'In Advanced filtering give the filter a sample name. In Who select Example visitor. In Where add both Workshop and Reception. Accept each selection, then Apply Filter.',sourceSection:'Advanced filtering',sourceUrl:guide+'#advanced-filtering'},
 {label:'Find access denials within a period',description:'Under What choose Access denied and accept. Set When to 12:00–13:00 on the sample dates. Apply the filter to check the Workshop event.',sourceSection:'Advanced filtering',sourceUrl:guide+'#advanced-filtering'},
 {label:'Recall a sample filter',description:'Save a named filter, then select it from the saved list in Advanced filtering. Apply Filter to see the results. Saved names last only in this practice session.',sourceSection:'Advanced filtering',sourceUrl:guide+'#advanced-filtering'}],
 guidePosition:s=>[s.editing,s.dialog,s.active?.name],
 initialState,press,view,
};
