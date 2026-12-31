// Local Advanced practice only. 680-014 Rev 13 pp29,35,37–38 and
// 680-165 Rev 05 pp39,45,49. The text editor uses the ASCII subset of
// the printed keypad tables. Retain the original label on a blank edit.
import {openMx5Label,pressMx5Label,settleMx5Label} from './mx5-label-entry.mjs';

const cleanLabel=value=>typeof value==='string'?value.slice(0,26).replace(/[^ -~]/g,'').trim():'';
export const restoredZones=(defaults,labels)=>defaults.map((fallback,i)=>cleanLabel(labels?.[i])||fallback);

export function zoneKey(s,key,zones,list,index){
  const chosen=s[index];
  if(s.screen==='zoneEdit'){
    if(key==='esc')return {...s,screen:list,labelDraft:null};
    if(key==='enter'){
      const text=cleanLabel(s.labelDraft.text);
      return {...s,screen:list,labelDraft:null,zoneLabels:s.zoneLabels.map((old,i)=>i===chosen&&text?text:old),
        feedback:text?'Zone '+zones[chosen]+' saved on the demo bench.':'Empty label. The previous location was kept.'};
    }
    return {...s,labelDraft:pressMx5Label(s.labelDraft,key)};
  }
  if(key==='esc')return s.entry?{...s,entry:''}:{...s,screen:'commission1',row:0,column:1};
  if(key==='up'||key==='down')return {...s,entry:'',[index]:Math.max(0,Math.min(zones.length-1,chosen+(key==='up'?-1:1)))};
  if(/^digit-[0-9]$/.test(key))return {...s,entry:(s.entry+key.at(-1)).slice(0,4)};
  if(key==='enter'&&s.entry){
    const found=zones.indexOf(s.entry.padStart(4,'0'));
    return found<0?{...s,entry:'',feedback:'Zone not in this demo.'}:{...s,[index]:found,entry:''};
  }
  if(key==='enter')return {...s,screen:'zoneEdit',labelDraft:openMx5Label(s.zoneLabels[chosen])};
  return s;
}

export function zoneScreen(s,output,zones,index){
  if(s.screen==='zoneEdit'){
    const draft=settleMx5Label(s.labelDraft),i=draft.index,text=draft.text.padEnd(i+1,' ');
    return {...output('Zone Location Text',[
      text.slice(0,i)+'['+text[i]+']'+text.slice(i+1),
      '← / → Position · ↑ / ↓ Character','✓ Save · ESC Cancel'
    ],'Use the number keys or arrows. Saved locations appear on the bench reports.'),numericEntry:true};
  }
  const rows=zones.map((zone,i)=>zone+'   '+s.zoneLabels[i]);
  return {...output('Commission Zones',['ZONE     LOCATION',...rows.map((row,i)=>i===index?'['+row+']':row),
    ...(s.entry?['# '+s.entry]:[])],'Scroll or type a demo zone and press ✓. Press ✓ on the highlighted zone to edit the location.'),
    current:rows[index],numericEntry:true};
}

// Both manuals describe an increasing analogue response followed by Fire
// Test. Delay and readings below are illustrative, never actual thresholds.
// The timer belongs to the current view. Leaving the list cancels it.
export function advanceDetector(s){
  if(s.screen!=='loopList'||!s.pointTest||s.pointTest.phase>=2)return s;
  return {...s,pointTest:{...s.pointTest,phase:s.pointTest.phase+1}};
}

export function detectorReading(test,normal){
  return ['Testing','Rising','Fire Test'][test.phase]+'  '+(normal+[0,5,10][test.phase]);
}

export const detectorNote='Simulated detector LED on. Watch the value rise to Fire Test. ↑ / ↓ or ESC ends the test.';

// Advanced 680-014 Rev 13 §§3.3.15.3–4 and 680-165 Rev 05 §§3.3.17.3–4.
// Booking and contact text live only in this fictional bench session.
// The clock is advanced deliberately. Never read a workstation or panel clock.
export const initialService=version=>({
  contact:'',time:version===4?'1000':'1200',date:version===4?'150127':'240427',due:false,
});
const serviceClock=s=>Array.isArray(s.clock)?{time:s.clock[0],date:s.clock[1]}:s.clock;
const minuteKey=({date,time})=>date.slice(4)+date.slice(2,4)+date.slice(0,2)+time;
const displayDigits=(value,n=4)=>value.padEnd(n,'-').match(/../g).join(n===4?':':'/');
export const serviceSchedule=s=>displayDigits(s.service.date,6)+' '+displayDigits(s.service.time);
const benchOnly=s=>!s.archive&&s.site!=='library'&&!s.statusExample&&!s.conditionSample;
export const serviceFault=s=>benchOnly(s)&&s.service.due;
export const serviceBanner=s=>serviceFault(s)?['SERVICE DUE · PANEL FAULT']:[];
const validAppointment=({date,time})=>{
  if(!/^\d{6}$/.test(date)||!/^([01]\d|2[0-3])[0-5]\d$/.test(time))return false;
  const [day,month,yy]=date.match(/../g).map(Number);
  return month>=1&&month<=12&&day>=1&&day<=new Date(Date.UTC(2000+yy,month,0)).getUTCDate();
};

export function checkServiceClock(s){
  if(!benchOnly(s)||s.service.due||minuteKey(serviceClock(s))<minuteKey(s.service))return s;
  return {...s,service:{...s.service,due:true},feedback:'Demo clock reached the next service. SERVICE DUE · PANEL FAULT.'};
}

export function openService(s,screen){
  if(s.role!=='al3'||!benchOnly(s))return {...s,feedback:'Use the fictional engineer bench for service practice.'};
  return screen==='setupService'
    ?{...s,screen,labelDraft:openMx5Label(s.service.contact)}
    :{...s,screen,appointment:{date:s.service.date,time:s.service.time,field:'time',replace:true}};
}

export function serviceKey(s,key,parent){
  const back={...s,screen:parent,appointment:null,labelDraft:null};
  if(key==='esc'||s.role!=='al3'||!benchOnly(s))return back;
  if(s.screen==='setupService'){
    if(key!=='enter')return {...s,labelDraft:pressMx5Label(s.labelDraft,key)};
    const contact=cleanLabel(s.labelDraft.text);
    return {...back,service:{...s.service,contact},feedback:'Fictional service contact updated for this session.'};
  }
  const draft=s.appointment;
  if(key==='up'||key==='down')return {...s,appointment:{...draft,field:key==='up'?'time':'date',replace:true}};
  if(/^digit-[0-9]$/.test(key)){
    const {field}=draft,limit=field==='time'?4:6;
    const digits=draft.replace||draft[field].length===limit?'':draft[field];
    return {...s,appointment:{...draft,[field]:digits+key.at(-1),replace:false}};
  }
  if(key!=='enter')return s;
  if(!validAppointment(draft))return {...s,appointment:{...draft,replace:true},
    feedback:'Check both fields. Use HHMM and DDMMYY. The previous booking remains unchanged.'};
  const {date,time}=draft;
  if(date===s.service.date&&time===s.service.time)return {...back,feedback:'Service date unchanged.'};
  const due=minuteKey(draft)<=minuteKey(serviceClock(s));
  return {...back,service:{...s.service,date,time,due},
    feedback:due?'This demo appointment is already due. SERVICE DUE · PANEL FAULT.':
      s.service.due?'Future service saved. Service Due cleared. Other faults remain unchanged.':'Next fictional service saved.'};
}

export function serviceScreen(s,output){
  if(s.screen==='setupService'){
    const draft=settleMx5Label(s.labelDraft),i=draft.index,text=draft.text.padEnd(i+1,' ');
    return {...output('Setup · Service Number',[
      'SERVICE NUMBER',text.slice(0,i)+'['+text[i]+']'+text.slice(i+1),
      '← / → Position · ↑ / ↓ Character','✓ Save · ESC Cancel'
    ],'Use a fictional contact only. The keypad edits local text for this session. No calls are made.'),numericEntry:true};
  }
  const {time,date,field}=s.appointment;
  const row=(id,value)=>field===id?'['+value+']':value;
  const clock=serviceClock(s);
  return {...output('Next Service Due',[
    row('time','TIME = '+displayDigits(time)),row('date','DATE = '+displayDigits(date,6)),
    'Bench '+displayDigits(clock.date,6)+' '+displayDigits(clock.time),...serviceBanner(s)
  ],'↑ / ↓ changes field. Enter HHMM and DDMMYY. ✓ saves the demo appointment. ESC cancels.'),numericEntry:true};
}
