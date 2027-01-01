import {goPaths} from './go-paths.mjs?findr_release=0.47.103';
// Isolated single-loop practice site. No authentication or real outputs.
const url='https://www.scribd.com/document/851175803/680-233-02-Go-Product-Manual';
const names=['Reception','Warehouse','Office','Workshop','Stairs','Plant room'];
const num=(n,w=3)=>String(n).padStart(w,'0');
const photos=['apollo-discovery-optical-58000-600.webp','apollo-intelligent-mcp-sa5900-908.webp'];
const points=names.flatMap((room,i)=>['Optical','MCP'].map((kind,j)=>({zone:i+1,id:i*2+j+1,room,kind,pic:photos[j]})));
const zoneName=z=>num(z,4)+' '+names[z-1];
const pointName=n=>'1:'+num(n)+' '+points[n-1].kind+' · '+points[n-1].room;
const roles=[{id:'al2',label:'Level 2 · supervisor'},{id:'al1',label:'Level 1 · observer'}];
const initialState=(role='al2')=>({
 screen:'home',role,cursor:0,stack:[],zone:1,room:1,off:[],out:[],groups:[],tests:{},seen:[],active:[],fires:[],muted:false,quiet:false,low:false,
 count:3,clock:'09:30',date:'01/01/27',digits:'',notice:'',lastKey:'',timer:0,output:0,delay:false,wait:0,pulse:0,
 history:[['09:24','System reset'],['09:12','Fire · 1:005 Office',true],['08:30','Battery restored'],['08:25','Power fault']]
});
const alarm=s=>s.fires.length>0;
const testing=s=>s.active.filter(i=>s.tests[points[i-1].zone]!==undefined&&!s.off.includes(i));
const blocked=(s,z)=>s.out.includes(z)||s.groups.includes(z<=3?1:2);
const on=(s,z)=>!blocked(s,z)&&(s.output===z||((alarm(s)||s.drill)?!s.quiet&&!s.wait:s.pulse>0));
const loud=s=>names.some((_,i)=>on(s,i+1));
const disabled=s=>[...s.off.map(pointName),...s.out.map(z=>'Sounder · '+zoneName(z)),...s.groups.map(g=>'Sounder group '+g)];
const faults=s=>s.low?['Battery · Too low','Panel supply 21.1 V']:[];
const add=(s,line,fire=false)=>({...s,history:[[s.clock,line,fire],...s.history].slice(0,80)});
const move=(s,screen,more={})=>({...s,screen,cursor:0,notice:'',digits:'',timer:0,output:0,stack:[...s.stack,[s.screen,s.cursor]],...more});
const home=(s,notice='')=>({...s,screen:'home',cursor:0,stack:[],notice,digits:'',timer:0,output:0});
const back=s=>{
 if(!s.stack.length)return home(s);
 const [screen,cursor]=s.stack.at(-1);
 return {...s,screen,cursor,stack:s.stack.slice(0,-1),timer:0,output:0,digits:'',notice:''};
};
function detect(s,id){
 const p=points[id-1],z=p.zone;
 if(s.active.includes(id)){
  const a=add({...s,active:s.active.filter(i=>i!==id),notice:'Input clear · '+pointName(id)},'Clear · '+pointName(id));
  return testing(a).length?a:{...a,pulse:0};
 }
 if(s.off.includes(id))return {...s,notice:'Disabled · '+pointName(id)};
 s={...s,active:[...s.active,id],notice:''};
 if(Object.hasOwn(s.tests,z)){
  return add({...s,seen:[...new Set([...s.seen,id])],pulse:s.tests[z]?10:s.pulse,notice:'Test fire · '+pointName(id)},'Test · '+pointName(id));
 }
 return add(home({...s,muted:false,quiet:false,fires:[...new Set([...s.fires,id])],count:s.count+1,
  wait:s.delay&&!alarm(s)&&p.kind==='Optical'?30:0,pulse:0}),'Fire · '+pointName(id),true);
}
function tick(s){
 const v={...s,wait:Math.max(0,s.wait-1),pulse:Math.max(0,s.pulse-1),timer:Math.max(0,s.timer-1)};
 if(s.timer===1)return s.screen==='display'?home(v):back(v);
 return v;
}
const tickActive=s=>!!(s.wait||s.timer||s.pulse);
const menu={
 l1:['Controls disabled',2,'Enable controls|View|LED test|Status','unlock view display home'],
 main:['Level 2 Menu',3,'View|Disable|Enable|Test|Delay|Tools|Status','view disable enable test delay tools home'],
 view:['View Menu 1',3,'Fires|Faults|Alarms|Disabled|Inputs|Outputs|Next menu','fires faults alarms disabled inputs outputs more'],
 more:['View Menu 2',3,'Panel|Log|Warnings|Supervisory|Next menu','panel log warnings supervisory view'],
 panel:['Panel information',2,'Local hardware|Software','circuits software'],
 software:['Software',4,'Panel|Loop|Cards|Peripheral','build loop cards peripheral'],
 log:['Event log',1,'All events|Fire events only|Alarm counter','history fire-log counter'],
 disable:['Disable',3,'Zone/Inputs|Outputs|Groups|Controls|User ID','off-inputs off-outputs off-groups controls user-id'],
 enable:['Enable',3,'Zone/Inputs|Outputs|Groups|Remote','on-inputs on-outputs on-groups remote'],
 scope:['Select inputs',1,'All inputs|Selected inputs|Only automatic detectors|Only manual devices','all off-points auto manual'],
 test:['Test menu',4,'Zones|Display|Buzzer|Outputs','zones display buzzer test-output'],
 zones:['Zone test',1,'Without sounders|With sounders','silent audible'],
 leave:['Leave zone test',1,'Finished test|Keep zones in test','finished keep'],
 tools:['Tools',2,'Commission|Change time','commission clock']
};
const labels={point:'Input details',event:'Event details',home:'Go · single loop','off-inputs':'Disable inputs','on-inputs':'Enable inputs','off-outputs':'Disable outputs','on-outputs':'Enable outputs',
 'off-groups':'Disable groups','on-groups':'Enable groups','off-points':'Disable device','on-points':'Enable device',inputs:'Inputs',outputs:'Outputs',points:'Inputs',loads:'Outputs',
 'test-output':'Test outputs','output-list':'Output test',confirm:'Test this device?',testLive:'Output test',walk:'Test zones',range:'Last zone',display:'LCD & KEY TEST',buzzer:'Buzzer test',
 circuits:'Panel circuits',build:'Panel software',loop:'Loop software',cards:'Cards',peripheral:'Peripheral',history:'All events','fire-log':'Fire events',counter:'Alarm counter',
 faults:'Faults',disabled:'Disabled',alarms:'Alarms',warnings:'Warnings',supervisory:'Supervisory',fires:'Fires',clock:'Set time/date',delay:'Investigation delay',unlock:'Level 1'};
const zoneLists=['inputs','outputs','off-inputs','on-inputs','test-output','walk','range'];
const pair=z=>points.filter(p=>p.zone===z);
const zonesOn=s=>Object.keys(s.tests).length;
const listZones=s=>names.map((_,i)=>i+1).filter(z=>s.screen!=='on-inputs'||pair(z).some(p=>s.off.includes(p.id)));
const mode=(s,z)=>['Enabled','Part off','Disabled'][pair(z).filter(p=>s.off.includes(p.id)).length];
const readings=s=>[['Sounder A',loud(s)?'25.1 V':'5.5 V'],['Sounder B','5.6 V'],['Load A',loud(s)?'165 mA':'0 mA'],['Load B','0 mA'],['Battery',s.low?'21.1 V LOW':'27.6 V'],['Charger','28.0 V'],['Charger','130 mA'],['Temperature','23°C'],['Supply','27.4 V'],['Loop','22.8 V']].map(([a,b])=>a+' · '+b);
function lines(s){
 const sc=s.screen;
 if(menu[sc])return menu[sc][2].split('|');
 if(zoneLists.includes(sc))return listZones(s).map(z=>{
  const mark=sc==='walk'?((testing(s).some(i=>points[i-1].zone===z)?'FIRE ':Object.hasOwn(s.tests,z)?'Test ':'– ')):
   ['test-output','outputs','range'].includes(sc)?'':mode(s,z)+' ';
  return mark+zoneName(z);
 });
 switch(sc){
  case 'point':{
   const p=points[s.point-1];
   return [pointName(p.id),zoneName(p.zone),s.off.includes(p.id)?'Disabled':s.active.includes(p.id)?'Active':'Normal',s.seen.includes(p.id)?'Walk test · seen':'Walk test · no reading'];
  }
  case 'event':return [s.record[0],s.record[1],s.record[2]?'Fire event':'System event'];
  case 'home':return [
   ...(alarm(s)?s.fires.map(i=>'FIRE '+pointName(i)):[]),...(s.wait?['Delay '+s.wait+' s']:[]),...faults(s),
   ...testing(s).map(i=>'Test FIRE '+pointName(i)),
   ...(!s.low&&!alarm(s)&&!testing(s).length?['Advanced   '+s.clock,s.date+'   '+s.role.toUpperCase()]:[]),
   zonesOn(s)+' on test · '+disabled(s).length+' disabled',...(s.delay?['Delay mode ON']:[])];
  case 'fires':return s.fires.map(pointName);
  case 'faults':return faults(s);
  case 'disabled':return disabled(s);
  case 'alarms':case 'warnings':case 'supervisory':return [];
  case 'points':case 'off-points':case 'on-points':return pair(s.zone).map(p=>num(p.id)+' '+p.kind+' · '+(s.off.includes(p.id)?'Off':s.active.includes(p.id)?'Active':'Normal'));
  case 'loads':case 'output-list':case 'testLive':case 'confirm':return [zoneName(s.zone),'Sounder '+num(s.zone)+' · '+(blocked(s,s.zone)?'Disabled':on(s,s.zone)?'ON':'OFF'),...(sc==='confirm'?['✓ confirm · Esc cancel']:sc==='testLive'?[s.timer+' s · Esc to stop']:[])];
  case 'off-outputs':case 'on-outputs':return ['All sounders',...names.map((x,i)=>x+' · '+(blocked(s,i+1)?'Off':'Enabled'))];
  case 'off-groups':case 'on-groups':return ['Group 1 · Zones 1–3','Group 2 · Zones 4–6'].map((x,i)=>x+(s.groups.includes(i+1)?' OFF':' ON'));
  case 'circuits':return readings(s);
  case 'build':return ['Program ID · Go demo','Checksum · sample 1258'];
  case 'loop':return ['01  Loop Card  04.05','Build 00 · sample'];
  case 'cards':case 'peripheral':return ['None fitted'];
  case 'history':case 'fire-log':return s.history.filter(r=>sc==='history'||r[2]).map(([t,name])=>t+' '+name);
  case 'counter':return ['Fire alarms · '+s.count];
  case 'display':return ['All lamps ON',s.lastKey||'Press a key',s.timer+' s'];
  case 'buzzer':return ['Buzzer ON · '+s.timer+' s'];
  case 'delay':return [s.delay?'ON → turn off?':'OFF → turn on?','✓ confirm · Esc cancel'];
  case 'clock':return ['Time '+(s.cursor===0&&s.digits?s.digits:s.clock),'Date '+(s.cursor===1&&s.digits?s.digits:s.date),'HHMM or DDMMYY · ✓ save'];
  case 'unlock':return ['Choose the Level 2','practice role to continue'];
  default:return [];
 }
}
function change(s,field,ids,off,label){
 if(alarm(s)||s.output||ids.some(id=>field==='off'&&(s.active.includes(id)||points[id-1].zone in s.tests)))return {...s,notice:'End the active exercise first'};
 const next=off?[...new Set([...s[field],...ids])]:s[field].filter(i=>!ids.includes(i));
 const text=(off?'Disabled · ':'Enabled · ')+label;
 return add({...s,[field]:next,notice:text,cursor:0},text);
}
function openItem(s,id){
 switch(id){
  case 'home':return home(s);
  case 'view':if(s.screen==='more')return {...back(s),cursor:0};break;
  case 'controls':return home({...s,role:'al1'},'Controls disabled');
  case 'user-id':return add(home({...s,defaultUser:true},'User 1 · restricted'),'User 1');
  case 'remote':case 'commission':return {...s,notice:id==='remote'?'No remote fitted':'Level 3 · reference only'};
  case 'clock':if(s.defaultUser)return {...s,notice:'Supervisor required'};break;
  case 'display':return move(s,id,{timer:5,lastKey:''});
  case 'buzzer':return move(s,id,{timer:5});
  case 'silent':case 'audible':return move(s,'walk',{audible:id==='audible',numberColumn:false});
  case 'keep':return home(s);
  case 'finished':
   if(testing(s).length)return {...s,notice:'Clear active test inputs first'};
   return add(home({...s,tests:{},pulse:0}),'Zone tests finished');
  case 'all':case 'auto':case 'manual':
   return change(back(s),'off',pair(s.zone).filter(p=>id==='all'||p.kind===(id==='manual'?'MCP':'Optical')).map(p=>p.id),true,'Zone '+s.zone+' '+id);
 }
 return move(s,id,{modeColumn:false});
}
function editClock(s){
 const d=s.digits,h=Number(d.slice(0,2)),m=Number(d.slice(2,4)),y=2000+Number(d.slice(4));
 const date=new Date(Date.UTC(y,m-1,h));
 if(!s.cursor&&d.length===4&&h<24&&m<60)return add({...s,clock:d.slice(0,2)+':'+d.slice(2),digits:'',notice:'Time stored'},'Time changed');
 if(s.cursor&&d.length===6&&date.getUTCMonth()===m-1&&date.getUTCDate()===h)
  return add({...s,date:d.match(/../g).join('/'),digits:'',notice:'Date stored'},'Date changed');
 return {...s,notice:'Invalid entry',digits:''};
}
function walk(s,from,to){
 if(to<from||alarm(s))return {...s,notice:'Check range and panel status'};
 const tests={...s.tests};
 for(let z=from;z<=to;z++){
  if(pair(z).some(p=>s.off.includes(p.id)||s.active.includes(p.id)))return {...s,notice:'Check inputs · Zone '+z};
  if(s.screen==='walk'&&z in tests)delete tests[z];else tests[z]=s.audible;
 }
 const a=s.screen==='range'?back(s):s;
 return add({...a,tests,numberColumn:false,notice:'Test zones · '+Object.keys(tests).length},'Zone test · '+from+'–'+to);
}
function press(s,k){
 const sc=s.screen;
 if(/^practice-role:al[12]$/.test(k))return home({...s,role:k.slice(-3),defaultUser:false});
 if(/^go-room-[1-6]$/.test(k))return {...s,room:Number(k.at(-1))};
 if(/^go-trip-([1-9]|1[012])$/.test(k))return detect(s,Number(k.slice(8)));
 if(k==='go-power')return add({...s,low:!s.low,muted:false,notice:''},s.low?'Battery restored':'Low battery');
 if(k==='mute')return {...s,muted:true,notice:'Internal buzzer muted'};
 if(k==='esc'){
  if(s.digits)return {...s,digits:'',notice:''};
  if(sc==='walk'&&zonesOn(s))return move(s,'leave');
  if(sc==='testLive')return back(s);
  return back(s);
 }
 if(sc==='display')return {...s,lastKey:k,timer:5};
 if(sc==='testLive'&&['down','up'].includes(k))return back(s);
 if(k==='menu')return move(home(s),s.role==='al1'?'l1':'main');
 if(['reset','silence','resound','evacuate'].includes(k)){
  if(s.role!=='al2')return {...s,notice:'Controls disabled'};
  if(k==='reset'){
   const fires=s.active.filter(id=>!testing(s).includes(id));
   return add(home({...s,fires,quiet:false,muted:false,wait:0,drill:false}),'Panel reset');
  }
  if(k==='evacuate')return add(home({...s,drill:true,quiet:false,wait:0}),'Evacuation · demo');
  if(!alarm(s)&&!s.drill)return s;
  return add({...s,quiet:k==='silence',wait:0},k==='silence'?'Silenced':'Re-sounded');
 }
 if((sc==='clock'||zoneLists.includes(sc))&&/^\d$/.test(k))return {...s,digits:(s.digits+k).slice(0,sc==='clock'?(s.cursor?6:4):4),notice:''};
 if(k==='enter'&&sc==='clock')return editClock(s);
 if(k==='enter'&&s.digits){
  const cursor=listZones(s).indexOf(+s.digits);
  return {...s,cursor:cursor<0?s.cursor:cursor,digits:'',notice:cursor<0?'No such zone':''};
 }
 const rows=lines(s),n=rows.length,c=Math.min(s.cursor,Math.max(0,n-1));
 if(menu[sc]){
  const cols=menu[sc][1],col=c%cols;
  if(k==='enter')return openItem(s,menu[sc][3].split(' ')[c]);
  const i=k==='right'?c+1:k==='left'?c-1:k==='down'?c+cols:k==='up'?c-cols:c;
  if(i===c)return s;
  const cursor=i<0?(k==='up'?Math.floor((n-1-col)/cols)*cols+col:n-1):i>=n?(k==='down'?(i-col<n?n-1:col):0):i;
  return {...s,cursor,notice:''};
 }
 if(!n)return s;
 if(['up','down'].includes(k)){
  const len=sc==='clock'?2:n;
  return {...s,cursor:(c+(k==='down'?1:-1)+len)%len,digits:'',notice:''};
 }
 const zone=listZones(s)[c];
 if(sc==='walk'&&['left','right'].includes(k))return {...s,numberColumn:k==='left'};
 if(['off-inputs','on-inputs'].includes(sc)&&k==='right'){
  if(s.modeColumn)return move(s,sc==='off-inputs'?'off-points':'on-points',{zone});
  return {...s,modeColumn:true,notice:'Mode · ✓ select'};
 }
 if(k==='right'&&['inputs','outputs','test-output'].includes(sc))return move(s,{inputs:'points',outputs:'loads','test-output':'output-list'}[sc],{zone});
 if(k!=='enter')return s;
 switch(sc){
  case 'points':return move(s,'point',{point:pair(s.zone)[c].id});
  case 'history':case 'fire-log':return move(s,'event',{record:s.history.filter(r=>sc==='history'||r[2])[c]});
  case 'inputs':case 'outputs':case 'test-output':return press(s,'right');
  case 'walk':return s.numberColumn?move(s,'range',{zone:zone,cursor:c}):walk(s,zone,zone);
  case 'range':return walk(s,s.zone,zone);
  case 'off-inputs':return move(s,'scope',{zone});
  case 'on-inputs':return change(s,'off',pair(zone).map(p=>p.id),false,zoneName(zone));
  case 'off-points':case 'on-points':{
   const id=pair(s.zone)[c].id;
   return change(s,'off',[id],sc==='off-points',pointName(id));
  }
  case 'off-outputs':case 'on-outputs':return change(s,'out',c?[c]:names.map((_,i)=>i+1),sc==='off-outputs',c?'Sounder '+c:'All sounders');
  case 'off-groups':case 'on-groups':return change(s,'groups',[c+1],sc==='off-groups','Group '+(c+1));
  case 'output-list':return blocked(s,s.zone)||alarm(s)?{...s,notice:'Check device state'}:move(s,'confirm');
  case 'confirm':return move(back(s),'testLive',{output:s.zone,timer:70});
  case 'delay':return alarm(s)?{...s,notice:'Fire active'}:add(home({...s,delay:!s.delay}),'Delay mode '+(s.delay?'off':'on'));
  default:return s;
 }
}
function view(s){
 const sc=s.screen,all=lines(s),grid=menu[sc],cols=grid?.[1],test=sc==='display',lamps=[];
 const lamp=(label,active,color='amber',zone=false)=>lamps.push({label,active:!!(test||active),color,zone});
 lamp('Fire',alarm(s),'red');lamp('Fault',s.low);lamp('Disabled',disabled(s).length);lamp('Test',zonesOn(s)||s.output||s.timer);lamp('Power',true,'green');
 lamp('Silenced',s.quiet);lamp('Delay',s.delay);lamp('Sounders off',s.out.length||s.groups.length);
 names.forEach((_,i)=>lamp('Zone '+(i+1),s.fires.some(id=>points[id-1].zone===i+1)||testing(s).some(id=>points[id-1].zone===i+1),'red',true));
 const cursor=Math.min(s.cursor,Math.max(0,all.length-1)),offset=Math.max(0,Math.min(cursor-1,all.length-4));
 const rows=grid?Array.from({length:Math.ceil(all.length/cols)},(_,row)=>all.slice(row*cols,row*cols+cols).map((a,i)=>row*cols+i===cursor?'['+a+']':a).join(' ')):all.slice(offset,offset+4);
 const extra=s.digits&&sc!=='clock'?'# '+s.digits:s.notice;
 if(!rows.length)rows.push('No entries');
 if(extra)rows.push(extra);
 const heading=sc==='home'?(alarm(s)?'FIRE · '+s.fires.length:s.drill?'Evacuate · practice':s.low?'FAULT · battery':labels.home):grid?.[0]||labels[sc];
 return {screen:sc,title:heading+(sc==='walk'&&s.numberColumn?' · Zone #':''),lines:rows,indicators:lamps,
  choices:grid?{labels:all,columns:cols,cursor}:null,rowCount:Math.min(all.length-offset,sc==='clock'?2:4),
  selectedRow:!grid&&all.length&&(zoneLists.includes(sc)||all.length>4||['clock','points','off-points','on-points','off-outputs','on-outputs','off-groups','on-groups','history','fire-log'].includes(sc))?cursor-offset:-1,
  buzzerActive:sc==='buzzer'||(!s.muted&&(s.low||alarm(s))),soundersActive:loud(s)};
}
const key=(id,label)=>({id,label});
const controls=[key('up','↑'),key('left','←'),key('enter','✓'),key('right','→'),key('down','↓'),
 ...'123456789'.split('').map(n=>key(n,n)),key('esc','Esc'),key('0','0'),key('menu','Menu'),
 key('mute','Mute'),key('silence','Silence'),key('reset','Reset'),key('resound','Resound'),key('evacuate','Evacuate')];
function benchHTML(s){
 const {room}=s;
 const rooms=names.map((name,i)=>'<button data-key="go-room-'+(i+1)+'" aria-pressed="'+(room===i+1)+'">'+(i+1)+' '+name+'</button>').join('');
 const buttons=pair(room).map(p=>'<button data-key="go-trip-'+p.id+'" aria-pressed="'+s.active.includes(p.id)+'"><img alt="" src="../devices/'+p.pic+'">'+num(p.id)+' '+p.kind+'<strong>'+(s.off.includes(p.id)?'Disabled':s.active.includes(p.id)?'Clear input':s.seen.includes(p.id)?'Tested · retry':'Trigger')+'</strong></button>').join('');
 return '<section class="go-site"><strong>Loop 1 · '+(Object.hasOwn(s.tests,room)?'Zone in test':'Live exercise')+'</strong><div>'+rooms+'</div><div>'+buttons+'</div><p>Zone sounder '+(blocked(s,room)?'disabled':on(s,room)?'ON':'off')+' · '+s.seen.length+'/12 tested</p><button data-key="go-power">'+(s.low?'Restore battery':'Simulate low battery')+'</button></section>';
}
const tasks=Object.entries(goPaths).map(([id,path])=>{
 const s=path.split(' ').reduce(press,initialState());
 const label=({'view-more':'Second View menu',silent:'Walk test without sounders',audible:'Walk test with sounders',range:'Choose a range of zones','leave-test':'Finish or keep zones in test',controls:'Return to Level 1','user-id':'Return to User 1',scope:'Select inputs to disable',points:'Input details',loads:'Output status'})[id]||view(s).title;
 return {id,path,label,end:s.screen};
});
const pages={"circuits": 69, "points": 67, "loop": 69, "history": 71, "fire-log": 71, "counter": 71, "off-points": 73, "off-groups": 76, "on-inputs": 77, "on-outputs": 77, "silent": 80, "audible": 80, "range": 81, "leave-test": 81, "display": 82, "buzzer": 82, "test-confirm": 83, "clock": 83};
export const trainer={id:'advanced-go',title:'Advanced Go',category:'Fire',packId:'advanced-fire',image:'advanced-go.webp',fascia:'advanced-go',
 scope:'UK controls • six fictional zones. Practise the Level 2 menu, circuit reports, selective disablement, timed testing and restoration. Authorised practice roles. No live hardware.',
 source:{title:'Advanced Go · 680-233-02 §6',url},roles,controls,initialState,view,press,tick,tickActive,benchHTML,
 guidePosition:s=>[s.modeColumn,s.numberColumn,s.defaultUser],
 guideInitialState:s=>home(s),guideRoutes:s=>s.role!=='al2'?[]:tasks.filter(t=>!(s.defaultUser&&t.id==='clock')&&!(t.id==='leave-test'&&(1 in s.tests||s.off.length||alarm(s)||s.active.length))).map(t=>[t.label,t.path,t.id+' '+t.label,t.end]),
 workflows:tasks.filter(t=>['circuits','points','loop','history','fire-log','counter','off-points','off-groups','on-inputs','on-outputs','silent','audible','range','leave-test','display','buzzer','test-confirm','clock'].includes(t.id)).map(t=>({label:t.label,pdfPage:pages[t.id],description:'Use Menu and the arrow keys. Confirm with ✓ and return with Esc. '+t.label+'.'}))
};
