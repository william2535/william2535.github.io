const instructions='https://cdn.thefirepanel.com/docs/radionics/Radionics%20-%20D7024%20Fire%20Control%20Panel%20Operating%20Instructions.pdf';
const operation='https://cdn.thefirepanel.com/docs/radionics/Radionics%20-%20D7024%20Reference%20Guide%20Fire%20Control.pdf#page=21';
const records=Object.freeze([
 Object.freeze(['PWR RSTR','15:52  120326']),
 Object.freeze(['LOCAL TRBL','15:47  120326']),
 Object.freeze(['SYS START','15:19  120326']),
]);
const samples=Object.freeze({
 normal:{lines:['SYSTEM NORMAL','SELECT: HISTORY'],power:'on',trouble:'off'},
 ac:{lines:['SYSTEM TROUBLE','AC POWER FAIL'],power:'flashing',trouble:'on'},
 point:{lines:['POINT TROUBLE','DEMO POINT 02'],power:'on',trouble:'on'},
});
const initialState=()=>({screen:'standby',index:0,hint:false,sample:'normal'});
function press(s,key){
 if(key.startsWith('sample-')&&Object.hasOwn(samples,key.slice(7)))return {...initialState(),sample:key.slice(7)};
 if(key==='history'&&s.screen==='standby')return {...s,screen:'history'};
 if(s.screen!=='history')return s;
 if(key==='clear')return {...initialState(),sample:s.sample};
 if(key==='swap-hint')return {...s,hint:!s.hint};
 if(key==='seven'||key==='nine'){
  const index=Math.min(records.length-1,Math.max(0,s.index+(key==='seven'?-1:1)));
  return index===s.index?s:{...s,index,hint:false};
 }
 return s;
}
function view(s){
 const sample=samples[s.sample];
 const count=String(records.length).padStart(2,'0');
 const title=s.screen==='standby'?sample.lines[0]:String(records.length-s.index).padStart(2,'0')+'/'+count+' '+records[s.index][0];
 const line=s.screen==='standby'?sample.lines[1]:s.hint?'7-BACK 9-FORWARD':records[s.index][1];
 return {...s,title,lamps:{Power:sample.power,Trouble:sample.trouble,Alarm:'off',Silenced:'off'},lines:[title,line],note:'Sample records only. Clear goes back to the practice home screen; it does not erase any events. No credential, physical panel or network is used.'};
}
export const trainer={
 id:'radionics-d7024-history',menuMapId:'radionics-d7024-history',title:'Radionics D7024',category:'Fire',packId:'radionics-fire',
 fascia:'radionics-d7024-history',image:'radionics-d7024.webp',illustration:'radionics-d7024-training.svg',
 source:{title:'Radionics D7024 Operating Instructions · Built-in Keypad',url:instructions},
 scope:'Compare normal, AC power loss and point trouble readouts, then review fictional events on the built-in display.',
 controls:[{id:'sample-normal',label:'Normal sample'},{id:'sample-ac',label:'AC power-loss sample'},{id:'sample-point',label:'Point trouble sample'},{id:'history',label:'History'},{id:'seven',label:'7 · Back'},{id:'nine',label:'9 · Forward'},{id:'clear',label:'* / Clear (exit view)'}],
 workflows:[{label:'Tell AC failure from point trouble',description:'Use the training sample buttons to compare normal, AC Power Loss and Point Trouble. The power light flashes on the battery sample; the trouble light appears on both faults. These buttons select examples and do not operate a real panel.',pdfPage:1,sourceUrl:instructions+'#page=1'},{label:'Read and step through a sample event',description:'Press History to see the newest sample. The second line alternates between the timestamp and key reminder. Use 7 and 9 to move between samples and Clear to leave the view.',pdfPage:21,sourceUrl:operation}],
 initialState,press,view,
};
