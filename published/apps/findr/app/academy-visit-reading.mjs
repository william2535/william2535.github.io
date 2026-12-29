import {checkSimulation,simulationView} from './training-simulator.mjs?findr_release=0.47.78';

// Read the selected display, never a course answer or an unrelated fixture
// record. The same lines feed the text summary and the optional narrator.
export function visitReading(task,panel){
 const view=simulationView(task,panel);
 const lines=new Set();
 const add=line=>{if(typeof line==='string'&&line.trim())lines.add(line.trim());};
 const id=task.simulator.id;
 add(view.title);
 view.lines.forEach(add);
 add(view.current);
 if(id==='eaton-cf3000'){
  if(view.selected?.zone!=null)add('Zone '+view.selected.zone);
  if(panel.screen==='log'){
   add('Filter · '+panel.filter);
   add(panel.newest?'Newest first':'Oldest first');
  }
 }
 if(id==='kentec-taktis-view-devices'&&panel.screen==='info')add('Page '+(panel.infoPage+1));
 if(id==='c-tec-cast-zfp-service'&&view.level!=null)add('Access Level '+view.level);
 if((id==='main:ctec-cfp'||id==='main:kentec-sigma-cp')&&!panel.lampTest){
  const active=view.indicators.filter(l=>l.active).map(l=>l.label);
  if(active.length)add('Lights on · '+active.join(', '));
 }
 // These facts summarise a completed exercise. Keep them off earlier screens.
 if(checkSimulation(task,panel)){
  if(id==='main:texecom-premier-elite'&&panel.mode==='zones'){
   const zone=view.original?.zone;
   if(zone&&zone.address===panel.zoneAddress){
    // The keypad alternates the name and resistance on the second line.
    if(!view.lines.some(l=>l.includes(zone.name)))add(zone.name);
    if(zone.reading&&!view.lines.some(l=>l.includes(zone.reading)))add('Resistance · '+zone.reading);
   }
  }
  if(id==='c-tec-cast-zfp-service'){
   if(panel.testCompleted&&panel.trialSeen)add('Trial observed · Zone '+panel.targetZone);
   if(panel.screen==='device-data'&&panel.hasSpare)add(panel.deviceNotice);
  }
  if(id==='gent-vigilon-service'&&panel.courseMode==='walk'){
   const event=panel.panel.history.find(r=>r.test&&r.device===panel.targetDevice&&r.zone===panel.targetZone);
   if(event)add('Test event · '+event.device+' · '+event.message);
  }
  if(id==='mxpro5-service'||id==='gent-sentri-one-service'){
   if(panel.serviceResponded)add('Test response observed');
   if(panel.serviceCheckedRestored)add('End of test checked');
  }
 }
 return [...lines];
}
