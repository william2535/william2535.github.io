// AVENAR panel 8000 · read-only Diagnostics and History training, using fictional data.
const pdf='https://cdn.commerce.boschsecurity.com/public/documents/AVENAR_panel_series_Operation_Manual_enUS_79561169035.pdf';
const sample=Object.freeze([
 {id:'001',at:'08:04',type:'Information',element:'PANEL',label:'Demo control panel status check'},
 {id:'002',at:'08:41',type:'Fault',element:'L1 / 016',label:'Demo lobby detector communication fault'},
 {id:'003',at:'10:24',type:'Alarm',element:'L2 / 031',label:'Demo store room historical alarm'},
 {id:'004',at:'13:06',type:'Fault',element:'PANEL',label:'Demo supply supervision fault'},
].map(Object.freeze));
const kinds=['Fault','Alarm','Information'];
const modules=Object.freeze([
 {slot:1,type:'LSN 300',state:'Responding'},
 {slot:3,type:'LSN 300',state:'Not responding'},
].map(Object.freeze));
const passport=Object.freeze([
 ['Device','AVENAR panel 8000'],['License','Standard'],['Redundancy mode','Master'],
 ['Production date','1 January 2024'],['Serial number','FINDR-DEMO-8000'],
 ['Material number','Demo identifier'],['BOM revision','Example only'],
 ['Firmware type','Official release (example)'],['Firmware version','4.3.0 (example)'],
 ['Hardware version','Example only'],['MAC 0 address host','Not shown in practice'],
].map(Object.freeze));
const fixtures=Object.freeze({
 1:Object.freeze([{id:'016',name:'Demo lobby detector',type:'Optical detector',condition:'No current sample fault'},{id:'022',name:'Demo office detector',type:'Optical detector',condition:'Stored sample contamination warning'},{id:'027',name:'Demo reception point',type:'Manual call point',condition:'Normal example'}]),
 3:Object.freeze([{id:'031',name:'Demo store detector',type:'Optical detector',condition:'Cached demonstration entry · no live response'}]),
});
const diagnosticFields=[['type','Device type'],['condition','Sample condition']];
const testColours=['White','Black','Red','Green','Blue'];
const selectedElements=s=>fixtures[s.slot]||[];
const resultElements=s=>selectedElements(s).filter(e=>s.elementIds.includes(e.id));
const pageAt=(i,size)=>Math.min(Math.max(0,size-1),Math.max(0,i));
const button=(id,label,extra)=>({id,label,...extra});
const initialState=()=>({page:'home',draft:null,active:null,historyOrigin:null,slot:null,mode:null,elementIds:[],field:null,result:0,phase:0,refreshCount:0});
const navigation=Object.freeze({maintenance:['home','maintenance'],diagnostics:['home','diagnostics'],
 'element-details':['diagnostics','element-details'],hardware:['diagnostics','hardware'],
 passport:['diagnostics','passport'],modules:['diagnostics','modules'],'by-number':['modules','module-list'],
 'module-compatibility':['module-menu','module-compatibility'],
 'module-status':['module-menu','module-status'],'module-passport':['module-menu','module-passport'],
 'module-counters':['module-menu','module-counters'],'led-test':['hardware','led-test'],'display-test':['hardware','display-test']});
function press(s,k){
 if(k==='home')return initialState();
 if(k==='back'){
   const parent={maintenance:'home',diagnostics:'home',passport:'diagnostics',modules:'diagnostics',
     'module-list':'modules','module-menu':'module-list','module-status':'module-menu','module-compatibility':'module-menu',
     'module-passport':'module-menu','module-counters':'module-menu','element-details':'diagnostics',
     'element-mode':'element-details','element-select':'element-mode','element-field':s.mode==='all'?'element-mode':'element-select',
     'element-results':s.mode==='one'?'element-select':'element-field',
     hardware:'diagnostics','led-test':'hardware','display-test':'hardware',
     filter:s.historyOrigin,types:'filter',results:'filter'}[s.page];
   return parent?{...s,page:parent,...(s.page==='filter'?{draft:null,active:null,historyOrigin:null}:{}),
     ...(s.page==='module-menu'?{slot:null}:{})}:s;
 }
 const route=Object.hasOwn(navigation,k)?navigation[k]:null;
 if(route&&s.page===route[0])return {...s,page:route[1],result:0,phase:0,refreshCount:0};
 const selectedModule=modules.find(m=>k==='slot-'+m.slot);
 if(selectedModule&&s.page==='module-list')return {...s,page:'module-menu',slot:selectedModule.slot};
 if(selectedModule&&s.page==='element-details')return {...s,page:'element-mode',slot:selectedModule.slot,elementIds:[],field:null};
 if(s.page==='element-mode'&&['element-one','element-group','element-all'].includes(k)){
  const mode=k.slice(8);
  return {...s,mode,elementIds:mode==='all'?selectedElements(s).map(e=>e.id):[],field:null,
    page:mode==='all'?'element-field':'element-select'};
 }
 const element=selectedElements(s).find(e=>'element-'+e.id===k);
 if(s.page==='element-select'&&element)
  return s.mode==='one'?{...s,page:'element-results',elementIds:[element.id],result:0,refreshCount:0}:{...s,
    elementIds:s.elementIds.includes(element.id)?s.elementIds.filter(id=>id!==element.id):[...s.elementIds,element.id]};
 if(s.page==='element-select'&&s.mode==='group'&&k==='element-yes'&&s.elementIds.length)return {...s,page:'element-field',field:null};
 if(s.page==='element-field'){
  if(diagnosticFields.some(([name])=>k==='field-'+name))return {...s,field:k.slice(6)};
  if(k==='element-cancel')return {...s,page:s.mode==='all'?'element-mode':'element-select',field:null};
  if(k==='element-start'&&s.field&&s.elementIds.length)return {...s,page:'element-results',result:0,refreshCount:0};
 }
 if(['element-results','module-passport','module-counters'].includes(s.page)){
  const size=s.page==='element-results'?resultElements(s).length:2;
  if(k==='page-prev'||k==='page-next')return {...s,result:pageAt(s.result+(k==='page-next'?1:-1),size)};
  if(k==='report-refresh')return {...s,refreshCount:s.refreshCount+1};
 }
 if(s.page==='led-test'&&k==='test-done')return {...s,page:'hardware'};
 if(s.page==='display-test'&&k==='next-colour')return s.phase+1<testColours.length?{...s,phase:s.phase+1}:{...s,page:'hardware'};

 if(k==='history'&&['maintenance','diagnostics'].includes(s.page))
   return {...s,page:'filter',historyOrigin:s.page,draft:null,active:null};
 if(k==='types'&&(s.page==='filter'||s.page==='results'))return {...s,page:'types'};
 if(k==='change'&&s.page==='results')return {...s,page:'filter'};
 const kind=kinds.find(t=>'kind-'+t.toLowerCase()===k);
 if(kind&&s.page==='types')return {...s,draft:kind};
 if(k==='show'&&s.page==='types'&&s.draft)return {...s,page:'results',active:s.draft};
 if(k==='all'&&s.page==='filter')return {...s,page:'results',active:null,draft:null};
 return s;
}
function view(s){
 const title={home:'Start menu',maintenance:'Maintenance',diagnostics:'Diagnostics',
   passport:'Panel passport',modules:'Modules','module-list':'By number','module-menu':'Module information',
   'module-status':'Module status','module-compatibility':'Module Compatibility',filter:'History log',types:'Event types',results:'History log'}[s.page];
 const selected=modules.find(m=>m.slot===s.slot);
 const report=s.page==='passport'?passport.map(pair=>[...pair]):s.page==='module-status'&&selected?
   [['Slot',String(selected.slot)],['Module',selected.type],['Sample communication state',selected.state]]:s.page==='module-compatibility'&&selected?
   [['Slot',String(selected.slot)],['Module',selected.type],['Example compatibility',selected.slot===1?'Compatible':'Not evaluated in this fixture']]:[];
 const reportMenu=(heading,data,actions=[],note='Fictional offline diagnostic data.')=>({title:heading,lines:[heading],report:data,boschPage:true,
   actions,note});
 const choices=(heading,actions,note)=>reportMenu(heading,[],actions,note);
 const pagination=count=>[
   button('page-prev','Previous',{disabled:s.result===0}),button('page-next','Next',{disabled:s.result+1>=count}),button('report-refresh','Refresh')];
 const refreshed=s.refreshCount?' · refreshed from the same sample':'';
 if(s.page==='element-details')return choices('Element details',modules.map(m=>button('slot-'+m.slot,m.slot+' · '+m.type)));
 if(s.page==='element-mode')return choices('LSN module · Slot '+s.slot,[
  button('element-one','All info for one element'),button('element-group','Info for element group'),button('element-all','Info for all elements on the module')]);
 if(s.page==='element-select')return choices(s.mode==='one'?'Choose one element':'Select elements',[
  ...selectedElements(s).map(e=>button('element-'+e.id,e.id+' · '+e.name,s.mode==='group'?{pressed:s.elementIds.includes(e.id)}:{})),
  ...(s.mode==='group'?[button('element-yes','Yes',{disabled:!s.elementIds.length})]:[])]);
 if(s.page==='element-field')return choices('Diagnostic data type',[
  ...diagnosticFields.map(([id,label])=>button('field-'+id,label,{pressed:s.field===id})),
  button('element-start','Start',{disabled:!s.field}),button('element-cancel','Cancel')], 'Report labels and values are examples. Nothing is sent to a module.');
 if(s.page==='element-results'){
  const list=resultElements(s), e=list[s.result];
  if(!e)return choices('Diagnostic results',[],'No sample element selected.');
  const data=[['Element',e.id+' · '+e.name]];
  if(s.mode==='one'||s.field==='type')data.push(['Device type',e.type]);
  if(s.mode==='one'||s.field==='condition')data.push(['Sample condition',e.condition]);
  return reportMenu('Diagnostic results · '+(s.result+1)+' / '+list.length,data,pagination(list.length),'Read-only fictional report'+refreshed+'.');
 }
 if(s.page==='module-passport')return reportMenu('Module passport · '+(s.result+1)+' / 2',
  s.result===0?[['Slot',String(s.slot)],['Module type',selected.type],['Device identifier','DEMO-SLOT-'+s.slot]]:
  [['Firmware','Demo version'],['Revision','Training sample']],pagination(2),'Read-only fictional module passport'+refreshed+'.');
 if(s.page==='module-counters')return reportMenu('Module status and counters · '+(s.result+1)+' / 2',
  s.result===0?[['Module',selected.type],['Sample communication state',selected.state]]:
  [['Cached sample messages',s.slot===1?'24':'0'],['Cached sample interruptions',s.slot===1?'0':'2']],
  pagination(2),'Fictional counters'+refreshed+'. Reset counters is not available.');
 if(s.page==='hardware')return choices('Hardware',[button('led-test','LED test'),button('display-test','Display test')]);
 if(s.page==='led-test')return {...reportMenu('LED test',[['Indicator bank','All demo lamps illuminated']],[button('test-done','Finish preview')],'Silent visual preview. No real indicator or sounder is connected.'),lampTest:true};
 if(s.page==='display-test')return {...reportMenu('Display test',[['Colour sample',testColours[s.phase]]],[button('next-colour',s.phase===testColours.length-1?'Finish preview':'Next colour')],'Learner-paced visual sample. The real panel sequences automatically; this demo makes no sound.'),swatch:testColours[s.phase].toLowerCase()};
 const rows=s.page==='results'?sample.filter(r=>!s.active||r.type===s.active).map(r=>({...r})):[];
 return {title,lines:rows.length?rows.map(r=>r.label):[title],rows,report,modules:modules.map(m=>({slot:m.slot,type:m.type})),selected:selected?{slot:selected.slot,type:selected.type}:null,kinds:[...kinds],current:s.page==='types'?(s.draft||''):'',note:'Fictional offline data. Report values and layout are training examples, not a firmware capture. No live connections or changes.'};
}
export const trainer={
 id:'bosch-avenar-panel-8000',title:'Bosch AVENAR panel 8000',category:'Fire',menuMapId:'bosch-avenar-8000',packId:'bosch-fire',
 image:'bosch-fpa1000.webp',illustration:'bosch-avenar-panel-8000-training.svg',fascia:'bosch-avenar8000-history',
 source:{title:'Bosch AVENAR operation manual · revision 9.0',url:pdf},
 scope:'Explore LSN element reports, module passports and counters, and silent display checks. Filter the same fictional history from Diagnostics or Maintenance.',
 controls:[{id:'diagnostics',label:'Diagnostics'},{id:'passport',label:'Panel passport'},{id:'modules',label:'Modules'},{id:'by-number',label:'By number'},{id:'slot-1',label:'Demo slot 1'},{id:'slot-3',label:'Demo slot 3'},{id:'module-status',label:'Module status'},{id:'module-compatibility',label:'Module Compatibility'},{id:'maintenance',label:'Maintenance'},{id:'history',label:'History log'},{id:'types',label:'Event types'},{id:'kind-fault',label:'Fault'},{id:'kind-alarm',label:'Alarm'},{id:'kind-information',label:'Information'},{id:'show',label:'Show in history log'},{id:'all',label:'Show all · remove filter'},{id:'change',label:'Change filter'},{id:'back',label:'Back'},{id:'home',label:'Home'}],
 workflows:[
 {mapNode:'element-one',label:'Inspect one fictional LSN element',description:'Open Diagnostics → Element details, pick an example LSN module and then All info for one element. Choose an element for its read-only example.',pdfPage:58,sourceUrl:pdf+'#page=58'},
 {mapNode:'element-group',label:'Compare selected demo elements',description:'Select Info for element group, mark the demo elements, choose Yes and a sample data type, then Start. Back or Cancel leaves the fixtures unchanged.',pdfPage:59,sourceUrl:pdf+'#page=59'},
 {mapNode:'element-all',label:'Compare all demo elements on a module',description:'Choose Info for all elements on the module, a sample data type and Start. Use Next or Previous to see each fixture.',pdfPage:58,sourceUrl:pdf+'#page=58'},
 {mapNode:'module-passport',label:'Browse the fictional module passport',description:'Under Diagnostics → Modules → By number, choose a sample slot and Module passport. Next pages through sample details.',pdfPage:59,sourceUrl:pdf+'#page=59'},
 {mapNode:'module-counters',label:'Check sample LSN counters',description:'In the sample module’s menu open Module status and counters. Read both pages; no reset or live data is available.',pdfPage:59,sourceUrl:pdf+'#page=59'},
 {mapNode:'hardware-led',label:'Run a silent lamp preview',description:'Open Diagnostics → Hardware → LED test, see the fictional indicator bank and choose Finish or Back.',pdfPage:59,sourceUrl:pdf+'#page=59'},
 {mapNode:'hardware-display',label:'Preview the display colours',description:'Open Diagnostics → Hardware → Display test. Step through the static colour samples, then return to Hardware.',pdfPage:60,sourceUrl:pdf+'#page=60'},
 {mapNode:'module-compatibility',label:'Review demo module compatibility',description:'From Diagnostics open Modules, choose By number, then select one of the sample slots. Module Compatibility shows an illustrative result, not a firmware compatibility decision.',pdfPage:59,sourceUrl:pdf+'#page=59'},
 {mapNode:'passport',label:'Read the panel passport',description:'Open Diagnostics → Panel passport and find the example licence and firmware information. All identifiers are fictional or omitted.',pdfPage:61,sourceUrl:pdf+'#page=61'},
 {mapNode:'module-status',label:'Compare two module statuses',description:'Open Diagnostics → Modules → By number, select slot 1 or 3, then Module status. Back returns to the same module menu. Status labels are a training example.',pdfPage:59,sourceUrl:pdf+'#page=59'},
 {mapNode:'diagnostic-history',label:'Open history from Diagnostics',description:'Diagnostics → History log opens the same record set as Maintenance. Back from History log returns to the menu you came from.',pdfPage:11,sourceUrl:pdf+'#page=11'},
 {mapNode:'event-types',label:'Select and view a sample fault filter',description:'From Maintenance open History log and choose Event types, Fault, then Show in history log. Entries are fictional and sorted chronologically.',pdfPage:73,sourceUrl:pdf+'#page=73'},
 {mapNode:'history-results',label:'Show the full sample history again',description:'Change filter returns to filters; Show all removes the view filter and displays all of the unchanged samples.',pdfPage:74,sourceUrl:pdf+'#page=74'},
 ],
 initialState,press,view,
};
