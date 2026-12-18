// Tyco MINERVA MZX125. Fictional current and historical events, read-only.
const pdf='https://www.manualslib.com/manual/2978907/Tyco-Minerva-Mzx-125.html';
const types=Object.freeze(['Fault','Warning','Information']);
const data=Object.freeze([
 Object.freeze([Object.freeze({time:'08:24',title:'Sample detector missing',where:'Demo library · Zone 3'}),Object.freeze({time:'09:51',title:'Sample supply supervision fault',where:'Demo control panel'})]),
 Object.freeze([Object.freeze({time:'10:07',title:'Sample maintenance warning',where:'Demo lobby · Zone 1'})]),
 Object.freeze([Object.freeze({time:'07:53',title:'Sample status record',where:'Demo building'})]),
]);
const historySource='https://www.notice-facile.com/en/manual/3232346/minerva%2Bmzx-125-250#:~:text=4.9.1%20VIEW%20EVENT%20LOG';
const history=Object.freeze([
 {id:418,time:'09:51',title:data[0][1].title,where:data[0][1].where},
 {id:417,time:'09:14',title:'Sample detector restored',where:'Demo store · Loop A / 014'},
 {id:416,time:'09:03',title:'Sample detector missing',where:'Demo store · Loop A / 014'},
 {id:415,time:'08:24',title:data[0][0].title,where:data[0][0].where},
]);
const initialState=()=>({page:'current',category:0,index:data[0].length-1,logIndex:0});
function press(s,k){
 if(s.page==='main')return k==='5'?{...s,page:'event-menu'}:k==='back'?{...s,page:'current'}:s;
 if(s.page==='event-menu')return k==='1'?{...s,page:'history',logIndex:0}:k==='back'?{...s,page:'main'}:s;
 if(s.page==='history'){
  if(k==='back')return {...s,page:'event-menu'};
  const logIndex=k==='oldest'?history.length-1:k==='newest'?0:k==='up'?Math.min(history.length-1,s.logIndex+1):k==='down'?Math.max(0,s.logIndex-1):s.logIndex;
  return logIndex===s.logIndex?s:{...s,logIndex};
 }
 if(k==='demo-main')return {...s,page:'main'};
 if(k==='f5'){const category=(s.category+1)%types.length;return {...s,category,index:data[category].length-1};}
 if(k==='up'||k==='down'){
  const index=Math.max(0,Math.min(data[s.category].length-1,s.index+(k==='up'?-1:1)));
  return index===s.index?s:{...s,index};
 }
 return s;
}
function view(s){
 const base={counts:data.map(x=>x.length),page:s.page};
 if(s.page==='main')return {...base,title:'Main Menu',lines:['5 Event Log'],note:'Demo access opens the menu without credentials. Other paths are outside this exercise.'};
 if(s.page==='event-menu')return {...base,title:'Event Log',lines:['1 View Event Log'],note:'Read-only history. Printing and filters are outside this exercise.'};
 if(s.page==='history'){
  const item=history[s.logIndex], pad=n=>String(n).padStart(4,'0');
  return {...base,title:'View Event Log',record:pad(s.logIndex+1),total:pad(history.length),lines:[item.title,item.where,item.time,'EventID '+item.id],note:'These are historical sample events. The current category and its selected event have not changed.'};
 }
 const item=data[s.category][s.index],group=types[s.category];
 return {...base,title:group,lines:[item.title,item.where,item.time],current:item.title,group,record:s.index+1,total:data[s.category].length,counts:data.map(x=>x.length),
 note:'Read-only fictional example. F5 changes the displayed event category; the scroll buttons browse records without acknowledging or changing anything.'};
}
export const trainer={
 id:'tyco-minerva-mzx125',menuMapId:'tyco-minerva-mzx125',title:'Tyco MINERVA MZX125',category:'Fire',packId:'tyco-fire',image:'tyco-mzx125.webp',fascia:'tyco-mzx125-event-window',
 source:{title:'MINERVA MZX 125/250 User Manual · V1.0 13/11/08',url:pdf},
 scope:'MZX125 event monitoring excerpt with fictional Fault, Warning and Information groups. Use scroll and F5 to read examples without changing live status. Different from the Minerva MX/MX2 original trainers.',
 sources:[{title:'Tyco user manual · §4.9.1',url:historySource}],
 controls:[{id:'demo-main',label:'Demo Main Menu',demo:true,hiddenShortcut:true},{id:'up',label:'Scroll to older event'},{id:'down',label:'Scroll to newer event'},{id:'f5',label:'F5 · Next event category'}],
 workflows:[
  {label:'Read a sample fault and change category',description:'Scroll to an older sample fault, then use F5 to switch to the next available event group.',pdfPage:17,sourceUrl:pdf+'?page=17'},
  {label:'Compare current events with chronological history',description:'Open Demo Main Menu, choose 5 then 1. The latest is position 0001; use the scroll controls or jump to either end.',sourceUrl:historySource,sourceSection:'Tyco manual §4.9–4.9.1 (full text copy)'},
  {label:'Recognise the status and soft-key windows',description:'The sample counts stay unchanged as you browse. No event is acknowledged or reset.',pdfPage:16,sourceUrl:pdf+'?page=16'},
 ],
 initialState,press,view,
};
