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
