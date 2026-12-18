// Classic EN Vigilon, 4188-856 Issue 7, p104 (MCC/MCB V4.53+).
// Only loaded into the standalone trainer model; course source data is untouched.
const sourceRefs=[{sourceId:'gent-vigilon-4188-856-2015',pages:[104]}];
const key=(key,label,to)=>({key,label,to});
const entry=(id,title,softKeys,extra={})=>({id,title,lines:[],confidence:'verified',sourceRefs,softKeys,...extra});
const display=(id,title,report,{form,customer=false}={})=>{
 const run={action:'standalone-report',args:{report}};
 const softKeys=[{key:'F2',label:'Enter',...run}];
 if(form)softKeys.push({key:'F3',label:'Cancel',to:id});
 softKeys.push({key:'F4',label:'Quit',action:'quit'});
 return entry(id,title,softKeys,{...(form?{field:form}:{}),enter:run,requiresCustomer:customer,
  note:'Read-only FINDR report with fictional contents. Optional network-node branches are not simulated.'});
};
const card={name:'reportCard',label:'Card',kind:'number',min:0,max:15,maxLength:2};
const fire={name:'reportFire',label:'Event',kind:'number',min:1,max:100,maxLength:3};

export function withGentStandaloneReports(raw){
 const nodes=raw.nodes.map(node=>{
  if(node.id==='info-events')return entry(node.id,'Events',[
   key('F1','Fault','diag-fault'),key('F2','Disable','diag-disable'),key('F3','Warning','diag-warning'),key('F4','<etc>','diag-events-more')]);
  if(node.id==='info-status-reference')return entry(node.id,'Status',[
   key('F3','Card','diag-card-status')],
   {requiresCustomer:true,note:'Local card status is implemented. Other status reports depend on the equipment and remain reference only.'});
  return node;
 });
 for(const [kind,label] of [['fault','Fault'],['disable','Disable'],['warning','Warning'],['test','Test']]){
  const id='diag-'+kind,customer=kind==='test';
  const n=display(id,label,kind,{customer});
  n.softKeys.splice(1,0,key('F3','Card',id+'-card'));
  nodes.push(n,display(id+'-card',label+' by card',kind,{form:card,customer}));
 }
 nodes.push(entry('diag-events-more','Events',[
  key('F3','HistFire','diag-histfire'),key('F4','<etc>','diag-events-test')],{requiresCustomer:true,note:'HistFire is available in this fixture. Supervis and Exception remain manual references.'}),
  entry('diag-events-test','Events',[key('F1','Test','diag-test'),key('F4','<etc>','info-events')],{requiresCustomer:true}),
  display('diag-histfire','HistFire','histfire',{form:fire,customer:true}),
  display('diag-card-status','Status: Card','card',{form:card,customer:true}));
 return {...raw,nodes};
}

export function isGentStandaloneReport(mode){return typeof mode==='string'&&mode.startsWith('standalone:');}
export function gentStandaloneRows(model,state,report,active){
 const card=state.form.reportCard;
 let rows=[];
 if(report==='fault'||report==='disable')rows=active.filter(row=>row.type===(report==='fault'?'fault':'disablement'));
 if(report==='warning')rows=state.history.filter(row=>row.type==='warning');
 if(report==='test')rows=state.history.filter(row=>row.test===true||/^zone-test-/.test(row.type));
 if(report==='histfire')return state.history.filter(row=>row.type==='fire-detected'&&!row.test).slice(0,100);
 if(report==='card'){
  const id=Number(card);
  if(id===0)return [{message:'Demo control card',at:'FINDR local panel'}];
  const devices=model.fixture.devices.filter(d=>d.loop===id);
  return devices.length?[{message:'Demo loop card '+id,at:devices.length+' configured demo devices'}]:[];
 }
 if(card!==undefined&&card!=='')rows=rows.filter(row=>Number(row.loop??model.devices[row.device]?.loop??0)===Number(card));
 return rows;
}
