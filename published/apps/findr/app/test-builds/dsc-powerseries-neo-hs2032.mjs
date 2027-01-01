// DSC PowerSeries Neo HS2032 / HS2LCD, user manual 29009034R001.
// Only the supported LCD menus are simulated. The site, faults, times,
// service actions and test records live entirely inside a practice session.
const manual='https://www.dsc.com/neo-mft/docs/HS2016-32-64-128_UME_v1-1_EN_29009034R001.pdf';
const zones=[
 {id:'001',name:'Front door',kind:'door'},
 {id:'002',name:'Stores PIR',kind:'pir'},
 {id:'003',name:'Office PIR',kind:'pir'},
 {id:'004',name:'Rear window',kind:'window'}
];
const days=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const dayId=day=>day.slice(0,3).toLowerCase();
const commands={'2':'Troubles','3':'Alarm memory','4':'Door chime','6':'User functions'};
const functions=[
 ['events','Event buffer'],['01','Time and date'],['04','System test'],['08','Walk test'],
 ['09','Late to open'],['10','Late open time'],['12','Brightness'],['13','Contrast'],['14','Buzzer volume']
];
const displayName=code=>functions.find(([k])=>k===code)?.[1];
const two=n=>String(n).padStart(2,'0');
const move=(i,length,d)=>(i+length+d)%length;
const clockText=timestamp=>{
 const d=new Date(timestamp*1000);
 return two(d.getUTCHours())+':'+two(d.getUTCMinutes())+' '+two(d.getUTCMonth()+1)+'/'+two(d.getUTCDate())+'/'+two(d.getUTCFullYear()%100);
};
const outputTime=n=>n==='9999'?'Off':n.slice(0,2)+':'+n.slice(2);
const isTime=digits=>/^([01]\d|2[0-3])[0-5]\d$/.test(digits);
const pad=digits=>digits.padEnd(4,'_');

// Section 8.15 pp. 29–31. Numbers are diagnostic references. On the LCD
// only present conditions appear. A type without an address has no third level.
const zoneNames=zones.map(z=>z.id+' '+z.name);
const wirelessZones=[zoneNames[1],zoneNames[2],zoneNames[3]];
const keypad=['01 Reception'];
const radioKeypad=['02 Annexe'];
const siren=['01 Courtyard'];
const repeater=['01 Landing'];
const power=['01 Workshop'];
const high=['01 Plant'];
const receiver=['01 Primary','02 Standby'];
const modules=[
 ['01','HSM2HOST'],['02','Keypad',keypad],['04','Zone expander',['01 Workshop']],
 ['05','Power supply',power],['06','High current',high],['08','Output expander',['01 Annexe']],['09','Audio expander']
];
const radioTypes=[['01','Zone',wirelessZones],['02','Keypad',radioKeypad],['03','Siren',siren],['04','Repeater',repeater]];
const keyType=['05','Wireless key',['01 Caretaker']];
export const troubleGroups=[
 ['01','Service required',[
  ['01','Bell circuit'],['02','RF jam'],['03','Aux supply'],['04','Clock lost'],['05','Output 1 fault']
 ]],
 ['02','Battery trouble',[
  ['01','Panel low'],['02','Panel absent'],['04','Output low',high],['05','Output absent',high],
  ['07','Supply low',power],['08','Supply absent',power]
 ]],
 ['03','Bus voltage',modules],
 ['04','AC trouble',[
  ['01','Zone',['009 Plant feed']],['03','Siren',siren],['04','Repeater',repeater],
  ['05','Power supply',power],['06','High current',high],['07','Panel AC']
 ]],
 ['05','Device fault',[['01','Zone',zoneNames],...radioTypes.slice(1)]],
 ['06','Device battery',[...radioTypes,keyType]],
 ['07','Device tamper',[...radioTypes,['05','Audio station',['01 Lobby']]]],
 ['08','RF delinquency',[['01','Zone',[zoneNames[2],zoneNames[1],zoneNames[3]]],...radioTypes.slice(1)]],
 ['09','Module missing',modules],
 ['10','Module tamper',[...modules,['10','Alt. comms']]],
 ['11','Communications',[
  ['01','Phone line'],['02','Failed report',receiver],['03','SIM lock'],['04','Cellular'],['05','Ethernet'],
  ['06','Receiver',receiver],['07','Supervision',receiver],['09','Alt. comms'],['10','Alt. report',receiver]
 ]],
 ['12','Not networked',[...radioTypes,['05','User',['01 Caretaker']]]]
].map(([id,name,types])=>({id,name,types:types.map(([number,label,units])=>({
 id:id+number,group:id,number,label,units:units||[]
}))}));
const troubleTypes=troubleGroups.flatMap(row=>row.types);
const typeById=id=>troubleTypes.find(t=>t.id===id);
const groupById=id=>troubleGroups.find(g=>g.id===id);
const issueId=(id,i=0)=>id+'-'+i;
const issueType=key=>typeById(key.slice(0,4));
const unitName=key=>issueType(key).units[Number(key.split('-')[1])]||'';
const matches=(s,id)=>s.issues.filter(key=>key.startsWith(id));
const activeGroups=s=>troubleGroups.filter(g=>matches(s,g.id).length);
const activeTypes=s=>groupById(s.group).types.filter(row=>matches(s,row.id).length);
const onlyLevelTwo=key=>!issueType(key).units.length;
const activeKeys=s=>matches(s,s.type);
const currentIssue=s=>s.screen==='units'?activeKeys(s)[s.index]:
 s.screen==='types'?matches(s,activeTypes(s)[s.index].id)[0]:null;
const userHome={screen:'home',index:0,group:'',type:'',digits:'',option:'',note:''};
const home=s=>({...s,...userHome});
function page(s,screen,fields={}){
 return {...home(s),screen,...fields};
}
const begin=Date.UTC(2027,0,4,8,30)/1000;
const initialState=()=>({
 ...userHome,issues:['0601-0','0801-0'],seen:[],fixed:[],catalogue:false,category:'',choice:'',
 opened:[],walk:null,pulse:0,chime:false,ring:0,late:false,day:0,now:begin,
 schedule:['9999','0900','0900','0900','0900','0900','9999'],
 settings:{'12':10,'13':8,'14':6},preview:0,report:'',
 memory:['001','002'],
 events:[
  {text:'RF 003',at:begin-360},{text:'Battery 002',at:begin-780},
  {text:'Alarm 002',at:begin-6800},{text:'Alarm 001',at:begin-6810}
 ]
});
const clockLost=s=>s.issues.includes('0104-0');
function log(s,text){
 const now=s.now+1;
 return {...s,now,events:[{text,at:clockLost(s)?null:now},...s.events].slice(0,1000)};
}
const isTrouble=s=>['troubles','types','units'].includes(s.screen);
function inspect(s){
 const key=currentIssue(s);
 if(!key||s.seen.includes(key)||s.screen==='types'&&!onlyLevelTwo(key))return s;
 return {...s,seen:[...s.seen,key]};
}
// The LCD list is live. Changing a field fixture cannot leave an invalid
// cursor or count an item that the learner has not seen.
function reindex(s){
 if(s.screen==='open'&&!visibleOpen(s).length)return home(s);
 if(isTrouble(s)&&!s.issues.length)return page(s,'troubles');
 if(s.screen==='units'&&!activeKeys(s).length)s=page(s,'types',{group:s.group});
 if(s.screen==='types'&&!matches(s,s.group).length)s=page(s,'troubles');
 const rows=items(s);
 return rows?.length?inspect({...s,index:Math.min(s.index,rows.length-1)}):s;
}
function setIssue(s,key,add){
 const type=issueType(key);
 if(!type||s.issues.includes(key)===add)return s;
 const issues=add?[...s.issues,key].sort():s.issues.filter(id=>id!==key);
 const seen=s.seen.filter(id=>id!==key);
 const fixed=add?s.fixed.filter(id=>id!==key):[...s.fixed,key];
 const next={...s,issues,seen,fixed,catalogue:false,category:'',choice:'',note:''};
 const unit=unitName(key).split(' ')[0];
 const event=(add?'F ':'OK')+type.group+'/'+type.number+(unit?' '+unit:'');
 return reindex(log(next,event));
}
function fieldIssue(s,key){
 if(key==='neo-library')return {...s,catalogue:!s.catalogue,category:'',choice:''};
 const category=troubleGroups.find(row=>key==='neo-group-'+row.id);
 if(category&&s.catalogue)return {...s,category:category.id,choice:''};
 const type=groupById(s.category)?.types.find(row=>key==='neo-type-'+row.id);
 if(type)return type.units.length>1?{...s,choice:type.id}:setIssue(s,issueId(type.id),true);
 const selected=typeById(s.choice);
 if(selected){
  const i=selected.units.findIndex((_,i)=>key==='neo-unit-'+issueId(selected.id,i));
  if(i>=0)return setIssue(s,issueId(selected.id,i),true);
 }
 const fault=s.issues.find(id=>key==='neo-restore-'+id);
 if(!fault||!s.seen.includes(fault)||fault==='0104-0')return s;
 return setIssue(s,fault,false);
}

// Device motion exists independently of a report reaching the keypad.
// In this exercise an RF loss or missing radio host blocks new reports.
const zoneById=id=>zones.find(z=>z.id===id);
const missed=(s,z)=>s.issues.some(key=>{
 const type=issueType(key);
 if(key==='0901-0'&&z.id!=='001')return true;
 return ['0501','0801','1201'].includes(type.id)&&unitName(key).startsWith(z.id);
});
const visibleOpen=s=>s.opened.filter(id=>!missed(s,zoneById(id)));
function contact(s,z){
 const open=!s.opened.includes(z.id);
 const next={...s,opened:open?[...s.opened,z.id].sort():s.opened.filter(id=>id!==z.id),note:''};
 if(missed(s,z))return reindex({...next,note:'No report from '+z.name+'. Check the current troubles.'});
 if(open&&s.walk){
  const tested=s.walk.tested.includes(z.id)?s.walk.tested:[...s.walk.tested,z.id];
  const walk={tested,idle:0,last:z.id};
  return reindex(log({...next,walk,pulse:1},'Test '+z.id));
 }
 return reindex(open&&s.chime&&z.kind==='door'?{...next,ring:2}:next);
}
function walkSwitch(s,timeout=false){
 if(!s.walk)return log({...home(s),walk:{tested:[],idle:0,last:''},pulse:2,report:''},'Walk start');
 const report=(timeout?'Idle exit · ':'Test ended · ')+s.walk.tested.length+' of '+zones.length+' reported';
 return log({...home(s),walk:null,pulse:0,report},timeout?'Walk idle':'Walk end');
}
const tickActive=s=>!!(s.walk||s.pulse||s.ring);
function tick(s){
 if(!tickActive(s))return s;
 const next={...s,pulse:Math.max(0,s.pulse-1),ring:Math.max(0,s.ring-1),now:s.now+1};
 if(!s.walk)return next;
 next.walk={...s.walk,idle:s.walk.idle+1};
 return next.walk.idle>=900?walkSwitch(next,true):next;
}
function items(s){
 switch(s.screen){
  case 'open':return visibleOpen(s);
  case 'commands':return Object.keys(commands);
  case 'troubles':return activeGroups(s);
  case 'types':return activeTypes(s);
  case 'units':return activeKeys(s);
  case 'memory':return s.memory;
  case 'user':return functions;
  case 'events':return s.events;
  case 'days':return days;
 }
}
function command(s,key){
 switch(key){
  case '2':return page(s,'troubles');
  case '3':return page(s,'memory');
  case '4':return page(s,'chime',{chime:!s.chime});
  case '6':return page(s,'user');
  default:return {...s,note:'Choose 2, 3, 4 or 6 in this exercise.'};
 }
}
function userFunction(s,code){
 if(!displayName(code))return {...s,digits:'',note:'No exercise here. Use the arrows to browse.'};
 const option={option:code};
 switch(code){
  case 'events':return page(s,'events');
  case '01':return page(s,'clock');
  case '04':return log(page(s,'system',{pulse:2}),'System test');
  case '08':case '09':return page(s,'confirm',option);
  case '10':return page(s,'days');
  default:return page(s,'level',{...option,preview:s.settings[code]});
 }
}
function adjust(s,key,dir){
 if(dir)return {...s,preview:move(s.preview,16,dir),digits:'',note:''};
 if(/^\d$/.test(key)){
  const digits=s.digits+key;
  if(digits.length===1)return {...s,digits,note:''};
  if(Number(digits)>15)return {...s,digits:'',note:'Enter a level from 00 to 15.'};
  return {...s,preview:Number(digits),digits:'',note:''};
 }
 const save=key===(s.option==='12'?'star':'hash');
 if(save||key==='hash')return page(s,'user',{
  index:functions.findIndex(([code])=>code===s.option),
  settings:save?{...s.settings,[s.option]:s.preview}:s.settings
 });
 return s;
}
function enterClock(s,key){
 const digits=s.digits+key;
 if(digits.length<10)return {...s,digits,note:''};
 const [hour,min,month,day,year]=digits.match(/../g).map(Number);
 const date=new Date(Date.UTC(2000+year,month-1,day,hour,min));
 if(!isTime(digits.slice(0,4))||date.getUTCDate()!==day||date.getUTCMonth()!==month-1)
  return {...s,digits:'',note:'Invalid date or time. Enter ten digits in the displayed order.'};
 const next=home({...s,now:date.getTime()/1000});
 return clockLost(s)?setIssue(next,'0104-0',false):log(next,'Clock set');
}
function enterSchedule(s,key){
 const digits=s.digits+key;
 if(digits.length<4)return {...s,digits,note:''};
 if(digits!=='9999'&&!isTime(digits))return {...s,digits:'',note:'Invalid time. Use four digits or 9999 to leave the day unset.'};
 const schedule=s.schedule.map((value,i)=>i===s.day?digits:value);
 return page(s,'days',{index:s.day,schedule});
}
function back(s){
 switch(s.screen){
  case 'units':return page(s,'types',{group:s.group,index:activeTypes(s).findIndex(t=>t.id===s.type)});
  case 'types':return page(s,'troubles',{index:activeGroups(s).findIndex(g=>g.id===s.group)});
  case 'time':return page(s,'days',{index:s.day});
  case 'clock':case 'confirm':return page(s,'user');
  default:return home(s);
 }
}
function select(s){
 switch(s.screen){
  case 'home':case 'open':return page(s,'commands');
  case 'commands':return command(s,items(s)[s.index]);
  case 'troubles':{
   const group=activeGroups(s)[s.index];
   return group?inspect(page(s,'types',{group:group.id})):s;
  }
  case 'types':{
   const type=activeTypes(s)[s.index];
   return type.units.length?inspect(page(s,'units',{group:s.group,type:type.id})):s;
  }
  case 'user':return userFunction(s,functions[s.index][0]);
  case 'days':return page(s,'time',{day:s.index});
  case 'confirm':return s.option==='08'?walkSwitch(s):
   page(s,'late',{late:!s.late});
  case 'events':case 'chime':case 'late':return home(s);
  default:return s;
 }
}
function openingCheck(s){
 const day=s.screen==='days'?s.index:s.day,deadline=s.schedule[day];
 if(!s.late||s.walk||clockLost(s)||deadline==='9999')return s;
 const due=new Date(s.now*1000);
 due.setUTCDate(due.getUTCDate()+(day+7-due.getUTCDay())%7);
 due.setUTCHours(Number(deadline.slice(0,2)),Number(deadline.slice(2)),0,0);
 if(due.getTime()/1000<=s.now)due.setUTCDate(due.getUTCDate()+7);
 const report=days[day]+' · missed '+outputTime(deadline);
 return log({...s,now:due.getTime()/1000-1,report,day},'Late '+days[day].slice(0,3));
}
function press(s,key){
 if(key.startsWith('neo-zone-')){
  const zone=zoneById(key.slice(9));
  return zone?contact(s,zone):s;
 }
 if(key==='neo-wait'&&s.walk)return walkSwitch({...s,now:s.now+900-s.walk.idle},true);
 if(key==='neo-late')return openingCheck(s);
 if(key.startsWith('neo-'))return fieldIssue(s,key);
 const dir=key==='next'?1:key==='prev'?-1:0;
 if(s.screen==='level')return adjust(s,key,dir);
 if(key==='hash')return back(s);
 if(key==='star')return select(s);
 if(dir){
  if(s.screen==='home'&&visibleOpen(s).length)return page(s,'open',{index:dir>0?0:visibleOpen(s).length-1});
  const list=items(s);
  if(!list?.length)return s;
  return inspect({...s,index:move(s.index,list.length,dir),digits:'',note:''});
 }
 if(!/^\d$/.test(key))return s;
 switch(s.screen){
  case 'commands':return command(s,key);
  case 'user':return s.digits?userFunction(s,s.digits+key):{...s,digits:key,note:''};
  case 'clock':return enterClock(s,key);
  case 'time':return enterSchedule(s,key);
  default:return s;
 }
}

// Only offer guides for faults currently present on the practice site.
function guideList(s){
 const guides=[];
 const add=(id,title,keys,end,keywords='')=>guides.push({id:'neo-'+id,title,keys,end,keywords});
 add('2','View active troubles','star 2','troubles','faults service');
 activeGroups(s).forEach((group,i)=>{
  const path='star 2'+' next'.repeat(i)+' star';
  add('2-'+group.id,'Investigate '+group.name,path,'types','trouble '+group.id);
  const rows=activeTypes({...s,group:group.id});
  rows.forEach((type,j)=>{
   const level3=type.units.length>0;
   const keys=path+' next'.repeat(j)+(level3?' star':'');
   add('2-'+group.id+'-'+type.number,group.name+' · '+type.label,keys,level3?'units':'types','trouble '+group.id+' '+type.number);
  });
 });
 add('3','Read alarm memory','star 3','memory','last alarms');
 add('4',s.chime?'Turn off door chime':'Try the door chime','star 4','chime');
 add('6','Enter user functions','star 6','user');
 for(const [code,name] of functions){
  const confirm=['08','09'].includes(code);
  const end=({events:'events','01':'clock','04':'system','08':'home','09':'late','10':'days'})[code]||'level';
  const path='star 6 '+(code==='events'?'star':code.split('').join(' ')+(confirm?' star':''));
  const title=code==='08'?s.walk?'Finish the walk test':'Start the walk test':name;
  add('6-'+code,title,path,end,code==='events'?'event log history':'user function '+code);
 }
 days.forEach((day,i)=>add('6-10-'+dayId(day),'Late to open · '+day,'star 6 1 0'+' next'.repeat(i)+' star','time','opening schedule'));
 return guides;
}
// Keep the same slot for each guide when faults appear or clear. Only
// the active panel state determines the keys shown in Quick guides.
const guideIds=guideList({...initialState(),issues:troubleTypes.map(t=>issueId(t.id))}).map(g=>g.id);
function guideRoutes(s){
 const active=new Map(guideList(s).map(g=>[g.id,g]));
 return guideIds.map(id=>{
  const g=active.get(id);
  return g?[g.title,g.keys,g.keywords,g.end]:null;
 });
}

const levelOf=s=>({troubles:1,types:2,units:3})[s.screen]||0;
const visibleLabel=str=>str.length>16?str.slice(0,15)+'…':str;
const displayed=(s,option)=>s.screen==='level'&&s.option===option?s.preview:s.settings[option];
function view(s){
 const open=visibleOpen(s),issue=!!s.issues.length;
 const lights=!!s.pulse;
 const indicators=[
  {label:'Ready',color:'green',active:lights||!open.length&&!s.walk},
  {label:'Armed',color:'red',active:lights},
  {label:'Trouble',color:'amber',active:lights||issue},
  {label:'AC',color:'green',active:lights||!s.issues.includes('0407-0')}
 ];
 const instructions=s.walk?'Operate a detector, then restore it. Use ✱6 → 08 → ✱ again to end the test.':
  'Try ✱2 for current troubles, ✱3 for alarm memory and ✱6 for user functions. No access entry is needed.';
 const general='Use the arrows to browse. ✱ selects and # returns.';
 const lcd=(title,line1,line2,note=general)=>{
  const lines=[line1,line2].map(visibleLabel);
  return {screen:s.screen,title,lines,lcd:lines.join('\n'),current:lines[0],indicators,note:s.note||note,
   buzzerActive:!!(s.ring||s.pulse)&&s.settings['14']>0,
   benchTitle:s.walk?'Walk test · '+s.walk.tested.length+' of '+zones.length+' reported':'Fictional master session · one partition',
   benchLines:s.walk?[instructions]:[s.report||'Compare the stored alarms with today’s service call. Inspect each active fault on the LCD to unlock its simulated repair.']};
 };
 const rows=items(s),n=rows?.length||0,current=rows?.[s.index],counter=(s.index+1)+'/'+n;
 switch(s.screen){
  case 'home':
   if(s.walk)return lcd('Walk test','Walk test active',s.walk.last?'Last zone '+s.walk.last:'Awaiting input',instructions);
   return lcd('PowerSeries Neo',open.length?'Open zones    ‹›':'System ready',s.ring?'Door chime':clockLost(s)?'Clock unset':clockText(s.now),instructions);
  case 'open':return lcd('Open zones','Open '+counter,current+' '+zoneById(current).name,'Use the arrows to compare reported open zones. # returns.');
  case 'commands':return lcd('Star menu','Select (✱)    ‹›',current+' '+commands[current],'Use a single command number or scroll and press ✱. This site includes troubles, alarm memory, chime and user functions.');
  case 'troubles':
   if(!current)return lcd('Troubles','No troubles','System clear','All current conditions are clear. Earlier events remain in the buffer.');
   return lcd('Troubles','L1 '+current.id+'    '+counter,current.name,'Browse active families. Press ✱ to narrow the fault to its type.');
  case 'types':{
   const group=groupById(s.group);
   return lcd(group.name,'L2 '+group.id+'/'+current.number+'  '+counter,current.label,
    current.units.length?'Press ✱ for the affected equipment. # returns to the family list.':
    current.id==='0104'?'This report ends here. Return to standby and set Time and date under ✱6.':
    'This report ends at level two. Check the service desk below for its simulated repair.');
  }
  case 'units':{
   const type=typeById(s.type);
   return lcd(type.label,'L3 '+type.group+'/'+type.number+'  '+counter,unitName(current),
    'This is the affected unit. Use the arrows to check for others before restoring the fictional fixture.');
  }
  case 'memory':return lcd('Alarm memory','Memory '+counter,current+' '+zoneById(current).name,'These zones belong to the previous alarm. A walk test does not replace them. # returns.');
  case 'chime':return lcd('Door chime','Door chime',s.chime?'Enabled':'Disabled','Try the front door. Only this entrance has a chime. # returns.');
  case 'user':return lcd('User functions','Select (✱)    ‹›',s.digits?'Option '+s.digits+'_':current[1],'Use the arrows and ✱, or enter the two-digit option. Scroll to the event buffer.');
  case 'events':
   return lcd('Event buffer',String(s.events.length-s.index).padStart(4,'0')+' '+current.text,current.at===null?'Time unset':clockText(current.at),
    current.text+' · '+counter+'. F marks a fault and OK marks a restoration. Newest first. Use the arrows to compare records.');
  case 'clock':{
   const input=s.digits.padEnd(10,'_');
   const line=input.slice(0,2)+':'+input.slice(2,4)+' '+input.slice(4,6)+'/'+input.slice(6,8)+'/'+input.slice(8);
   return lcd('Time and date','HH:MM MM/DD/YY',line,'Enter a 24-hour time, then month, day and year. Ten valid digits set the fictional clock. # cancels.');
  }
  case 'system':return lcd('System test','System test',s.pulse?'LEDs + sounders':'Complete','The indicator test lasts two seconds. All signalling is simulated. # returns.');
  case 'confirm':{
   const on=s.option==='08'?!!s.walk:s.late;
   return lcd(displayName(s.option),displayName(s.option),on?'✱ to disable':'✱ to enable',s.option==='08'?'Use ✱ to start or finish. Only the four practice detectors take part.':'Use ✱ to change the simulated opening check. Choose option 10 to set its daily times.');
  }
  case 'late':return lcd('Late to open','Late to open',s.late?'Enabled':'Disabled','Check the schedule under ✱6 → 10. # returns.');
  case 'days':return lcd('Opening schedule',current,outputTime(s.schedule[s.index])+'        ‹›','Use the arrows to find the day. ✱ edits its opening time, # leaves the schedule.');
  case 'time':{
   const input=pad(s.digits);
   return lcd('Opening time',days[s.day],input.slice(0,2)+':'+input.slice(2),'Enter a 24-hour time. 9999 leaves the day unset. Four valid digits return to the week.');
  }
  case 'level':return lcd(displayName(s.option),displayName(s.option),'Level '+(s.digits?s.digits+'_':two(s.preview))+'      ‹›',
   'Enter 00–15 or browse with the arrows. '+(s.option==='12'?'✱':'#')+' saves the level on this practice keypad.');
 }
}
function icon(z,active){
 const art=z.kind==='pir'?
  '<rect x="12" y="3" width="28" height="37" rx="9" fill="#e4eaed"></rect><rect x="22" y="9" width="8" height="4" rx="2" fill="'+(active?'#f04a25':'#6c808b')+'"></rect><path d="M16 18H36L34 33H18Z" fill="#93b6c9"></path><path d="M17 23H35M17 28H35M22 18V33M30 18V33" stroke="#dfe8eb"></path>':
  z.kind==='window'?'<rect x="4" y="5" width="44" height="34" stroke="#ddd" stroke-width="3" fill="#48647d"></rect><path d="M26 5V39M4 22H48" stroke="#ddd" stroke-width="3"></path>'+(active?'<path d="M4 5L20 11V35L4 39Z" stroke="#ffd563" fill="#24354a"></path>':''):
  '<path d="M9 40V4H43V40" stroke="#d2dfe5" stroke-width="4" fill="none"></path><path d="'+(active?'M13 8L32 13V42L13 39Z':'M13 8H39V39H13Z')+'" fill="#e9c997"></path><circle cx="'+(active?27:34)+'" cy="25" r="2" fill="#4c4338"></circle>';
 return '<svg viewBox="0 0 52 44" aria-hidden="true">'+art+'</svg>';
}
const button=(id,label,attrs='')=>'<button type="button" data-key="neo-'+id+'"'+attrs+'>'+label+'</button>';
function deviceTile(s,z){
 const active=s.opened.includes(z.id),blocked=missed(s,z);
 const status=blocked?'No report':s.walk?.tested.includes(z.id)?'✓ Tested':s.walk?'To test':'Online';
 const action=z.kind==='pir'?(active?'Step clear':'Walk past'):(active?'Close':'Open');
 return button('zone-'+z.id,icon(z,active)+'<span><b>'+z.id+' · '+z.name+'</b><small>'+status+'</small><em>'+action+'</em></span>',
  ' data-blocked="'+blocked+'" aria-pressed="'+active+'"');
}
function catalogue(s){
 if(!s.catalogue)return '';
 const group=groupById(s.category),type=typeById(s.choice);
 const row=troubleGroups.map(g=>button('group-'+g.id,'<small>'+g.id+'</small>'+g.name,' aria-pressed="'+(g===group)+'"')).join('');
 const types=group?'<p>Select a condition</p><div class="neo-grid">'+group.types.map(t=>{
  const active=s.issues.includes(issueId(t.id))&&t.units.length<2;
  return button('type-'+t.id,t.number+' · '+t.label+(active?' · Active':''),active?' disabled':' aria-pressed="'+(type===t)+'"');
 }).join('')+'</div>':'';
 const devices=type?'<p>Choose the affected unit</p><div class="neo-grid">'+type.units.map((u,i)=>{
  const key=issueId(type.id,i),active=s.issues.includes(key);
  return button('unit-'+key,u+(active?' · Active':''),active?' disabled':'');
 }).join('')+'</div>':'';
 return '<section class="neo-picker" aria-label="Simulated fault choices"><p>Select a trouble family</p><div class="neo-grid">'+row+'</div>'+types+devices+'</section>';
}
function serviceDesk(s){
 const jobs=s.issues.map((key,i)=>{
  const type=issueType(key),inspected=s.seen.includes(key);
  const label=inspected?type.group+'/'+type.number+' · '+type.label:'Call '+two(i+1);
  const sub=inspected?(unitName(key)||groupById(type.group).name):'Inspect on LCD';
  const repair=!inspected?'':type.id==='0104'?'<small>Set clock · ✱6 01</small>':button('restore-'+key,'Restore',' aria-label="Restore '+type.label+' '+sub+'"');
  return '<div class="neo-call"><span><b>'+label+'</b><small>'+sub+'</small></span>'+repair+'</div>';
 }).join('');
 return '<section class="neo-desk" aria-label="Fictional service desk"><div class="neo-top"><b>Service desk</b><span>'+s.issues.length+' open · '+s.fixed.length+' restored</span></div>'+
  (jobs||'<p>No outstanding reports. Check ✱2 again or start a new call.</p>')+
  button('library',s.catalogue?'Close fault choices':'Add a simulated fault',' class="neo-library" aria-expanded="'+s.catalogue+'"')+catalogue(s)+'</section>';
}
function benchHTML(s){
 const level=levelOf(s),meter=displayed(s,'14');
 const message=s.pulse?'Test pulse':s.ring?'Chime':s.chime?'Chime on':'Chime off';
 const day=s.screen==='days'?s.index:s.day;
 const plan=s.late?'<section aria-label="Opening simulation" class="neo-late"><b>Late to open</b><p>'+days[day]+' · '+outputTime(s.schedule[day])+'</p>'+
  (s.walk?'End the walk test first.':clockLost(s)?'Set the clock first.':s.schedule[day]==='9999'?'Choose a time in ✱6 → 10.':button('late','Advance to missed opening'))+'</section>':'';
 return '<section class="neo-controls" aria-label="Neo practice site" data-depth="'+level+'" data-light="'+Math.floor(displayed(s,'12')/4)+'" data-contrast="'+Math.floor(displayed(s,'13')/4)+'">'+
  '<div class="neo-top"><b>Orchard Studios</b><span>'+message+' · '+meter+'/15</span></div>'+
  '<div class="neo-zones">'+zones.map(z=>deviceTile(s,z)).join('')+'</div>'+
  (s.walk?button('wait','Simulate 15 minutes without activity',' class="neo-library"'):'')+
  serviceDesk(s)+plan+'</section>';
}
const id='dsc-powerseries-neo-hs2032';
const workflow=(label,description,pdfPage)=>({label,description,pdfPage,sourceUrl:manual+'#page='+pdfPage});
export const trainer={
 id,fascia:id,title:'DSC PowerSeries Neo HS2032 · HS2LCD',category:'Intruder',packId:null,image:id+'.svg',illustration:id+'.svg',
 scope:'Three levels of LCD trouble reporting, detector checks, event history and local user functions at a fictional studio. The master session is already open. No real devices, access entry or monitoring.',
 source:{title:'DSC PowerSeries Neo · User Manual 29009034R001',url:manual},
 controls:['prev','next','1','2','3','4','5','6','7','8','9','star','0','hash'].map(id=>({id,label:({prev:'←',next:'→',star:'✱',hash:'#'})[id]||id})),
 workflows:[
  workflow('Trace a service call','Start at ✱2. Scroll to the family and select with ✱. Some reports have a third level for the affected unit. Only inspected calls can be restored at the service desk.',29),
  workflow('Investigate a missing detector','Compare the RF report with the battery report. Restore the office link, then include that detector in a fresh walk test.',30),
  workflow('Retest all four inputs','Open ✱6, choose 08 and confirm with ✱. Operate and restore each detector. Repeat the menu choice to end the test.',28),
  workflow('Compare the evidence','Choose the event buffer under user functions. Scroll back from the newest record and compare the test with the earlier alarms.',25),
  workflow('Check an opening time','Enable the fictional opening check in 09. Choose 10 and edit a weekday, then simulate a missed opening and read its event.',27),
  workflow('Recover a lost clock','Add the clock fault under Service required. Inspect it, then enter the displayed time and date format in option 01. Revisit the trouble list.',25)
 ],
 initialState,view,press,tick,tickActive,benchHTML,guideRoutes,guideInitialState:home,
 guidePosition:s=>[s.group,s.type,s.option,s.day]
};
