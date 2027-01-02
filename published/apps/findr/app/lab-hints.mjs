// Hints and the powered cabinet read the same installation. Never infer
// electrical success from the number of ends that happen to be attached.
import {coreNames} from './lab-intruder-circuit.mjs?findr_release=pair-12';
import {endId} from './lab-cores.mjs?findr_release=pair-12';
import {findItem} from './lab-free-board.mjs?findr_release=pair-12';
import {inspect,partName} from './lab-free-controls.mjs?findr_release=pair-13';
import {pointTerminal} from './lab-zone.mjs?findr_release=pair-13';
import {loopPath} from './lab-hint-loop.mjs?findr_release=pair-12';
import {intruderPath} from './lab-hint-intruder.mjs?findr_release=pair-13';
import {radialPath} from './lab-hint-radial.mjs?findr_release=pair-13';
export {autoSounder,autoSounderFitted} from './lab-hint-radial.mjs?findr_release=pair-13';

export function wireGuide(board,kit,alarm,pins=[]){
 const report=inspect(board,kit,alarm,pins);
 const ends=new Map(),steps=[],labels=new Map(pins.map(p=>[p.owner+':'+p.id,p.label]));
 const numbers=new Map(board.runs.map((run,i)=>[run.id,i+1]));
 const colours=alarm?coreNames:['Brown','Blue'];
 function advise(run,side,line,targets,role,sounder=false){
  const owner=Number((side?run.b:run.a).split(':')[0]);
  const o=findItem(board,owner);
  if(!o||line>=run.count)return;
  const id=endId({run:run.id,side,line});
  const pin=targets[0],actual=run.stripped?run.ends[side+':'+line]:null;
  const label=k=>labels.get(owner+':'+k)||(!alarm&&pointTerminal([o.type==='panel'?0:1,k],kit,['mcp','sounder'].includes(o.type)?1:0))||
   k.replace(/^sc([1-4])(Plus|Minus)$/,(_,n,sign)=>(kit.activeEol?'S':'SC')+n+(sign==='Plus'?' +':' −'));
  const status=!actual?'loose':pin&&!targets.includes(actual)?'wrong':'pending';
  const advice={id,owner,line,run:run.id,side,targets,role,sounder,pin,actual,status,
   blocked:!alarm&&!kit.loop&&!pin,
   colour:colours[line],number:numbers.get(run.id),part:partName(o)+' '+owner,
   stripped:!!run.stripped,label:pin?label(pin):'',current:actual?label(actual):''};
  ends.set(id,advice);
  if(pin)steps.push(advice);
 }
 const route=kit.loop?loopPath(board,kit,advise):{paths:[],message:alarm?
  intruderPath(board,kit,pins,report,advise):radialPath(board,kit,report,advise)};
 const pending=steps.filter(e=>e.status==='wrong'||e.status==='loose');
 const ready=!pending.length&&report.ok&&(report.tests.length>0||!!report.outputs?.some(c=>c.ok&&c.devices.length))&&!route.blocked&&!route.cable;
 if(ready)for(const end of steps)if(end.status==='pending')end.status='correct';
 const next=pending[0]?.id;
 const reason=report.faults[0];
 const message=ready?(kit.loop?'Loop complete · Return checked':'Circuit checked')+' · Ready for power':
  route.message||(reason?.code==='head'?'Fit a head to Base '+reason.id+'.':reason?.message)||'Check the cable route.';
 return {ends,steps,pending,ready,next,message,route};
}

// Keep a selected wire in view even when other cables still need attention.
export function hintEnd(guide,chosen,owner,run){
 if(chosen)return guide.ends.get(chosen.id);
 // An ambiguous radial or full output bank needs its own route message,
 // even when the same panel has a detector zone still waiting for cores.
 const start=guide.ends.get(endId({run,line:0,side:0}));
 if(start?.blocked)return start;
 const list=guide.pending;
 return list.find(e=>e.owner===owner&&e.run===run)||
  list.find(e=>e.run===run&&e.sounder)||list.find(e=>e.owner===owner)||list.find(e=>e.run===run)||list[0];
}

export function hintText(e){
 if(!e.stripped&&e.sounder)return 'Strip cable '+e.number+' for this sounder circuit.';
 if(!e.stripped)return 'Strip cable '+e.number+' to expose the cores.';
 if(e.status==='wrong'&&e.current===e.label)return e.part+' · Move '+e.colour+' to the free '+e.label+' screw.';
 return e.part+' · '+e.colour+' '+(e.status==='wrong'?e.current+' → ':'→ ')+e.label;
}
