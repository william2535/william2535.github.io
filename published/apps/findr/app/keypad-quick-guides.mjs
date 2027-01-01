import {checkedKeypad} from './main-menu-paths.mjs?findr_release=0.47.102';
import {practiceAccessChoices} from './practice-access.mjs';
import {hintKeyLabel} from './emulator-hints.mjs?findr_release=0.47.103';

// Premier Elite programming is available in the emulator without changing the reference catalogue.
const eliteProgramming = new Set([
  'util-date', 'um-date', 'util-time', 'um-time',
  'global-text-7', 'zone-attrib2', 'global-timers-18', 'zone-areas',
  'util-print', 'um-print', 'arm-counts', 'arm-activity',
  'util-soak', 'area-time-arm', 'area-time-arm-1', 'area-time-arm-2',
  'global-control-timers', 'um-timers', 'global-holidays', 'um-holidays',
  'users-7', 'um-users-7', 'um-override', 'um-chime',
  'arm-chime', 'zone-chime', 'util-location', 'global-text-4',
  'util-volumes', 'um-volumes', 'keypad-volume', 'expander-volume',
  'control-a-on-time', 'control-a-on-days', 'control-a-off-time', 'control-a-off-days',
  'control-b-on-time', 'control-b-on-days', 'control-b-off-time', 'control-b-off-days',
  'um-timer-a-on-time', 'um-timer-a-on-days', 'um-timer-a-off-time', 'um-timer-a-off-days',
  'um-timer-b-on-time', 'um-timer-b-on-days', 'um-timer-b-off-time', 'um-timer-b-off-days',
  'util-volumes-1', 'util-volumes-2', 'util-volumes-3', 'um-volumes-1',
  'um-volumes-2', 'um-volumes-3',
]);
export function checkedEmulatorKey(modelId, nodeId){
  return checkedKeypad(modelId,nodeId) || (modelId==='texecom-premier-elite' && eliteProgramming.has(nodeId));
}

// Only follow real submenu edges. A choice leading to a conditional branch
// would require writing a setting first. Keep those in the full reference.
const browsable=new Set(['menu','walk','log','zones','walk-results']);
function searchable(model,node){
  return !node.hintRouteUnverified && !['reference','selection'].includes(node.kind) &&
    node.mode!=='info' && !node.displayLines?.includes('Not available') &&
    (browsable.has(node.mode)||checkedEmulatorKey(model.id,node.id));
}
function topic(node){
  if(node.mode==='walk')return [0,'Walk test','walktest walking test detector pir sensor zones inputs'];
  if(node.mode==='log'&&!/access|mandatory|chime|memory|alarm/i.test(node.label))return [1,'Event log','history view read events logs faults'];
  if(node.mode==='zones')return [2,'Zone status','display view inputs detector sensor open'];
  if(/^(time and date|date and time|clock)$/i.test(node.label))return [3,'Clock','time date'];
  if(/battery|volts|voltage|batt status/i.test(node.label))return [4,'','power supply battery voltage'];
  if(/wireless|radio|rf zone/i.test(node.label))return [5,'','signal wireless radio rf'];
  if(node.mode==='log')return [6,'','history log events'];
  return [7,'',''];
}
const clean=s=>s.replace(/\?$/,'').trim();

export function keypadQuickGuides(model,activeRoot,run){
  const out=[],featured=new Set();
  for(const role of practiceAccessChoices(model.roots)){
    const disabled=!!activeRoot&&role.id!==activeRoot;
    const visited=new Set();
    function visit(id,parents){
      const node=model.nodes[id];
      if(!node||visited.has(id))return;
      visited.add(id);
      const label=clean(node.label);
      if(searchable(model,node)){
        const [priority,task,terms]=topic(node);
        const title=task==='Event log'&&/^(event|lcd|display log|view log|all events|panel log)$/i.test(label)?task:
          task&&!label.toLowerCase().includes(task.toLowerCase())?task+' · '+label:label;
        const path=parents.slice(-2).join(' › ');
        const detail=[role.label,path,disabled?'Exit this role on the keypad first.':node.guideStep].filter(Boolean).join(' · ');
        const words=[terms,label,role.label,...parents,node.code,node.address,...(Array.isArray(node.aliases)?node.aliases:[])];
        const first=!disabled&&priority<6&&!featured.has(priority);
        if(first)featured.add(priority);
        out.push({title,detail,keywords:words.filter(v=>v!=null).join(' '),disabled,
          rank:(disabled?30:first?0:10)+priority,
          run:()=>{if(!disabled)run(role,id,title);}});
      }
      // Optional hardware changes the available reports. Guide to the live
      // report menu, without injecting a different demo module or keypad.
      if(node.sequenceFor||node.selectorRecordIds?.length===0)return;
      for(const child of node.children)visit(child,[...parents,label]);
    }
    for(const id of model.rootById[role.id].nodeIds)visit(id,[]);
  }
  return out.sort((a,b)=>a.rank-b.rank);
}

// Practice codes remain ordinary keypad input. A mistyped digit lights the
// physical clear key. No role changes until practiceAccessKey accepts Enter.
export function keypadAccessHint(model,gate,role,targetId,targetLabel){
  const correct=role.code.startsWith(gate.digits);
  const completedSteps=correct?gate.digits.length:0;
  const nextKey=correct?role.code[completedSteps]||'enter':'back';
  return {access:role,targetId,targetLabel,status:'active',rootLabel:role.label,
    nextKey,nextLabel:hintKeyLabel(model,nextKey),completedSteps,totalSteps:role.code.length+1,
    message:correct?'FINDR practice code '+role.code+' · '+role.label+'. Enter it on this keypad to begin.':
      'That digit doesn’t match the fictional code for this guide. Clear the entry and try again.'};
}
