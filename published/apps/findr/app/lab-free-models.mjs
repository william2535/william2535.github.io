// Reuse the trainer meshes on the free practice board. Screw coordinates
// and conductor entry points always undergo the same transform as the body.
import {sounderCircuits,sounderPair,sounderFault,sounderPins,sounderBase,sounderFront,sounding,resistor} from './lab-sounder.mjs';
import {placeLid} from './lab-cover.mjs';
import {heatHead} from './lab-test-effects.mjs';
import {mcpPinsFor,mcpBase,mcpFront,mcpTrim,placeTrim,mcpKey,placeKey} from './lab-mcp.mjs?findr_release=pair-6';
import * as cfp from './lab-cfp.mjs';
import * as sigma from './lab-sigma.mjs';
import * as s4 from './lab-s4.mjs?findr_release=pair-6';
import * as xp from './lab-xp95.mjs?findr_release=pair-6';
import * as series from './lab-series65.mjs';
import {pointTerminal} from './lab-zone.mjs?findr_release=pair-6';
import {layout} from './lab-first-fix.mjs';
import {device,cover,devicePins,keypadPins,keypadWidth,cableSlot} from './lab-intruder-devices.mjs?findr_release=pair-12';
import {deviceLabels} from './lab-intruder-circuit.mjs?findr_release=pair-12';
import {curve} from './lab-routing.mjs';

// Once a panel is cached, gl.mesh skips its builder. Keep the complete pin
// layout with the model so remounting the same kit keeps the same pin IDs.
const alarmPins=new WeakMap();
function registerPins(pins){
 return (bank,title)=>{
  if(title==='BATT'||bank.some(p=>/^(?:AC|~)$/.test(p.label)))return;
  for(const {x,y,z,label,entry} of bank){
   // Several inputs may share one return. Keep one pick target per screw.
   if(pins.some(p=>p.point[0]===x&&p.point[1]===y))continue;
   const name=title?.match(/^ZONE \d+$/)?title+' · '+label:label;
   pins.push({id:'p'+pins.length,label:name,point:[x,y,z],entry,bank:title});
  }
 };
}

// The programming sheet can ask for the available inputs before the first
// frame. Read the same terminal banks in the same order without a GL context.
export function panelContacts(kit){
 if(alarmPins.has(kit))return alarmPins.get(kit);
 const pins=[];
 if(Array.isArray(kit.pins)&&kit.panel){
  kit.panel({box(){},cyl(){},ring(){},screw(){},text(){},tube(){}},registerPins(pins));
  if(pins.length)alarmPins.set(kit,pins);
 }
 return pins;
}

// Same yellow encapsulation and lettering as the worked CFP exercise.
function capacitor(m){
 m.box(0,0,0,21,9,6,'#d29b1c');
 m.box(0,0,6,20.7,8.6,.35,'#ffd14c');
 m.box(0,-3.4,6.4,19,.3,.03,'#bf8425');
 m.text('EOL',0,.4,6.43,4.4,'#3f3315');
}

// The standard fire/fault lids hardcode zone 1. Light each affected zone
// separately so a panel can report multiple faults and an alarm together.
function lamps(mesh,emit,mount,sigma,power,fire,faults){
 const lamp=(cfpPoint,sigmaPoint,tone,size=1)=>{
  const key='lamp-'+tone;
  mesh(key,m=>{
   const colour={green:'#22db76',red:'#ff2027',amber:'#ffac11',off:'#445459'}[tone];
   m.cyl(0,0,0,1.28,.23,colour,1,16);
   m.cyl(0,0,.23,1,.34,colour,.8,16);
   m.cyl(-.16,-.15,.57,tone==='off'?.22:.46,.05,tone==='off'?'#96a8ad':'#fff4cd',.22,12);
  });
  const [x,y]=sigma?sigmaPoint:cfpPoint,{x:u,y:v,z,scale:s}=mount;
  emit(key,u+x*s,v+y*s,z+(sigma?51.14:49.32)*s,s*(sigma?2.8:1.88)*size,{finish:tone==='off'?0:.8});
 };
 lamp([-6,44],[-102.4,-40.68],power?'green':'off');
 if(!power)return;
 if(power.booting||fire)lamp([-6,-6],[-102.4,-51.02],'red',sigma?1:1.5);
 if(power.booting||faults.length)lamp([-6,56],[-61.9,-30.34],'amber');
 if(power.booting||faults.some(sounderFault))lamp([96,56],[-61.9,-40.68],'amber');
 for(let i=0;i<8;i++){
  const x=11+17*i,u=-3.86+13.96*(i%4),v=-51.02+30.42*Math.floor(i/4);
  if(power.booting||Number(fire?.zone)===i+1)lamp([x,-6],[u,v],'red');
  if(power.booting||faults.some(f=>Number(f.zone)===i+1))lamp([x,12],[u,v+10.34],'amber');
 }
}

// The guided keypad has two fixed input names. Preserve the original
// type, spacing and window for any input chosen on a practice board.
function keypadFace(m,type,kit,state,zone,label){
 const title=zone!=null?(kit.id==='scantronic-ion'?'Z'+zone:'ZONE '+String(zone).padStart(2,'0')):'';
 cover({...m,text:(value,...args)=>{
  if(state==='normal'&&value.endsWith('Walk test'))value='Tap keypad';
  if(state==='zone1'&&/^(?:ZONE |Z)\d+$/.test(value))value=title;
  if(state==='zone1'&&value==='Movement'&&label)value=label;
  if(state==='tamper'&&value==='TAMPER TEST')value='SYSTEM FAULT';
  if(state==='tamper'&&value==='Check covers')value='Check wiring';
  m.text(value,...args);
 }},type,state,kit.id);
}

function fireScrews(kit,model){
 const pins=Object.entries(kit.loop?kit.pins:model.cfpPins).map(([id,point])=>({
  id,point,label:pointTerminal([0,id],kit)
 }));
 if(!kit.loop){
  // The two conventional cabinets both have eight zones. CFP has a gap
  // between four-way blocks. Sigma has continuous pitch across all zones.
  const {plus:[x,y,z],minus:[second]}=model.cfpPins;
  for(let i=4;i<16;i++){
   const zone=1+Math.floor(i/2),negative=i%2;
   const u=kit.activeEol?x+i*(second-x):x+25.5*Math.floor(i/4)+i%4*(second-x);
   pins.push({id:'z'+zone+(negative?'Minus':'Plus'),point:[u,y,z],label:'Z'+zone+(negative?' −':' +')});
  }
  // Match the printed sounder blocks in lab-cfp and lab-sigma. Sigma
  // places its two output pairs immediately to the left of zone one.
  for(const [i,zone] of sounderCircuits(kit).entries()){
   for(const [j,id] of sounderPair(zone).entries()){
    const u=kit.activeEol?x+(i*2+j-4)*(second-x):(i<2?37:63.5)+(i%2*2+j)*5.5;
    pins.push({id,point:[u,y,z],label:zone+(j?' −':' +')});
   }
  }
 }
 return pins.map(({point:[x,y,z],...pin})=>({...pin,point:[x,y,z],entry:[x,y+(kit.activeEol?-7.3:7.3),z+.2]}));
}

function fieldScrews(kit,call,pins=call?mcpPinsFor(kit):kit.loop?kit.devicePins:series.seriesPins){
 return Object.entries(pins).map(([id,[x,y,z]])=>{
  const r=1-2.4/Math.hypot(x,y);
  const entry=call?[x,y+8,z-2.4]:[x*r,y*r,z-2];
  return {id,label:pointTerminal([1,id],kit,call?1:0),point:[x,y,z],entry};
 });
}

export function freeModels(gl,kit,alarm){
 const prefix='practice/'+(kit.id||kit.short)+'/';
 const mesh=(key,build)=>gl.mesh(prefix+key,build);
 const cabinet=alarm||kit.loop?kit:kit.activeEol?sigma:cfp;
 const detector=kit.sen?{base:s4.senBase,head:s4.senHead}:kit.gent?s4:kit.loop?xp:series;
 const scale=alarm?260/kit.width:.5;
 // The larger XFP fascia overhangs its cabinet. Its glands are fixed to
 // the smaller metal wall, so measure from the back box for this model.
 const bodySize=alarm?{w:kit.width*scale,h:kit.height*scale}:
  kit.id==='xfp32'?{w:351*scale,h:214*scale}:layout(kit,1,false).devices[0];
 // Black trainer cabinets are display miniatures. On a free board keep
 // their proportions but scale the back box, lid, lamps and screws together.
 const ratio=alarm?1:kit.id?.startsWith('gent-vigilon')?3.75:
  kit.gent?3:kit.loop&&!kit.xfp?3.5:1.85;
 const face={w:bodySize.w*ratio,h:bodySize.h*ratio};
 const smoke=kit.gent?118:100;
 const sizes={
  panel:{w:face.w,h:face.h},smoke:{w:smoke,h:smoke},mcp:{w:96,h:96},sounder:{w:100,h:100},
  beacon:kit.gent?{w:118,h:118}:{w:115,h:115},
  pir:{w:66,h:110},dt:{w:66,h:110},shock:{w:66,h:110},glass:{w:66,h:110},contact:{w:66,h:110},
  keypad:{w:alarm?keypadWidth(kit.id):140,h:112},
  box:{w:70,h:70}
 };
 const dimensions=type=>({...sizes[type]});
 const panelScale=item=>scale*(item.w||face.w)/bodySize.w;
 // The gland centre is 10 mm off the wood. Leave a channel under the
 // cabinet and between the steel box rim and each intruder backplate.
 const cabinetZ=alarm?14:0,plateZ=alarm?30:22;
 const fieldPins=type=>type==='keypad'?keypadPins(kit.id):devicePins[type];
 function cableEntry(o,leg,line,count,runs=1){
  if(!alarm)return;
  if(o.type==='box')return [o.x+(line-(count-1)/2)*4,o.y+(leg-(runs-1)/2)*5,22];
  if(o.type==='panel'){
   const [x,y]=kit.cableEntry(leg,line,count,runs),s=panelScale(o);
   return [o.x+x*s,o.y+y*s,cabinetZ];
  }
  const points=o.wireless?[]:fieldPins(o.type);
  if(!points?.length)return;
  // Share the slot along its long axis. Stacking rows here would push
  // a twisted pair into the lip of a loaded three-way box.
  const [x,y]=runs===1?cableSlot(points,line,count):cableSlot(null,line+leg*count,count*runs);
  return [o.x+x,o.y+y,plateZ];
 }
 // Project the live controls onto the front of the fitted lid. The
 // backplate, standoffs and keypad must use the same mounting datum.
 function facePlane(item){
  const {x,y,w,h,type}=item;
  if(type==='keypad')return {x,y,w,h,z:plateZ+24};
  if(type!=='panel'||alarm)return;
  const s=panelScale(item);
  // XFP 32 has the wider overhanging face, independent of gland spacing.
  const depth=kit.gent&&kit.id!=='gent-nano'?50.5:48;
  return {x,y,w:kit.id==='xfp32'?376*s:w,h:kit.id==='xfp32'?235*s:h,z:depth*s};
 }
 const pins=alarm?(alarmPins.get(kit)??[]):fireScrews(kit,cabinet);
 const register=registerPins(pins);
 mesh('panel',m=>cabinet.panel(m,alarm&&!pins.length?register:undefined));
 if(alarm){
  if(pins.length)alarmPins.set(kit,pins);
  else register(kit.pins.flat());
 }

 function draw(put,item,power,singlePanel,animation){
  const {type,ghost=false,lift=0}=item;
  const keying=animation?.kind==='key',call=type==='mcp';
  const beacon=type==='smoke'&&kit.loop&&!!item.beacon;
  const apolloBase=beacon&&!kit.gent;
  const flash=beacon&&power?.flash!==false&&sounding(power,item.id);
  // Returning the operating element releases the call point. The
  // panel may still be latched until the user operates its own Reset.
  const lit=type==='sounder'?sounding(power,item.id):call&&power&&Object.hasOwn(power,'operated')?
   (keying?animation.t<.6:power.operated===item.id):
   !power?.booting&&power?.alarmId===item.id;
  if(type==='box')return [];
  const panel=type==='panel',s=panel?panelScale(item):1;
  const x=item.x+14*lift,y=item.y-25*lift,z=(panel?cabinetZ:plateZ)+65*lift+(apolloBase?xp.beaconLift:0);
  const open=item.cover??(item.open?1:0),{w,h}=panel&&item.w?item:sizes[beacon?'beacon':type];
  const emit=(key,x,y,z,scale,props={})=>{
   put(prefix+key,x,y,z,scale,{...props,ghost});
   return {x,y,z,scale,...props};
  };
  if(alarm){
   const key=panel?'cabinet-post':'backplate-post';
   const d=panel?cabinetZ:plateZ-21.5;
   mesh(key,m=>{
    m.ring(0,0,0,1.9,4.2,d,'#b0b9c2',0,2*Math.PI,20);
    for(const u of [0,d-.69])m.ring(0,0,u,1.9,4.9,.69,'#7a858e',0,2*Math.PI,20);
   });
   if(panel){
    for(const a of [-1,1])for(const b of [-1,1])emit(key,x+a*(w/2-10),y+b*(h/2-10),z-d,1);
   }else{
    // The two tapped lugs rotate with the casting.
    const a=(item.turn||0)*Math.PI/2+(item.box==='u'?0:Math.PI/4);
    for(const r of [-25.4,25.4])emit(key,x+r*Math.cos(a),y+r*Math.sin(a),z-d,1);
   }
  }
  let body=type,front=type+(lit?'-active':'-normal'),points,fire,faults;
  if(panel){
   points=pins;
   const zones=power?.zones?.filter(zone=>zone.id===item.id)||[];
   fire=zones.find(zone=>zone.devices.includes(power.alarmId));
   const outputs=power?.outputs?.filter(c=>c.id===item.id)||[];
   faults=power?.faults?.filter(f=>singlePanel||f.id===item.id||zones.some(zone=>zone.devices.includes(f.id))||outputs.some(c=>c.devices.includes(f.id)))||[];
   const state=kit.loop&&!power?.booting?(fire?'fire':faults.length?'fault':'normal'):'normal';
   const zone=state==='fire'?power.tests?.find(t=>t.id===power.alarmId)?.zone:null;
   front='panel-'+state+(zone?'-z'+zone:'');
   mesh(front,m=>cabinet.lid(m,state,zone));
  }else if(alarm){
   const pad=type==='keypad',labels=item.wireless?[]:deviceLabels(kit,pad?2:0,type);
   const positions=item.wireless?[]:fieldPins(type);
   const panel=power?.keypads?.[item.id];
   const trip=pad&&power?.zones?.find(z=>z.devices.includes(power.alarmId)&&(panel===z.id||!power.keypads));
   const zone=trip?.zone,label=trip?.name||'';
   let state=type==='contact'?(item.contactOpen?'zone1':'normal'):power?.lights?.get(item.id)?.state||'off';
   if(pad&&power&&!power.booting&&(!power.keypads||panel!=null)&&!power.faults.some(f=>f.id===item.id)){
    const issue=power.faults.some(f=>singlePanel||f.panel===panel||f.id===panel||power.zones.some(z=>z.id===panel&&z.devices.includes(f.id)));
    state=zone!=null?'zone1':issue?'tamper':'normal';
   }
   front=type+'-'+state+(pad&&zone!=null?'-'+zone+'-'+label:'');
   if(item.wireless)body+='-rf';
   mesh(body,m=>device(m,type,kit.id,labels));
   mesh(front,m=>pad?keypadFace(m,type,kit,state,zone,label):cover(m,type,state,kit.id));
   points=positions.map(([x,y,z],i)=>({
    id:'d'+i,label:labels[i],point:[x,y,z],entry:[x,y-7.1,z-3]
   }));
  }else if(type==='sounder'){
   mesh(body,sounderBase);
   mesh(front,m=>sounderFront(m,lit));
   points=sounderPins;
  }else if(type==='mcp'){
   mesh(body,m=>mcpBase(m,kit));
   mesh(front,m=>mcpFront(m,kit,lit));
   if(kit.gent||!kit.loop)mesh('mcp-trim',m=>mcpTrim(m,kit));
   points=fieldScrews(kit,true);
  }else{
   const address=kit.loop&&!kit.gent&&Number.isInteger(item.address)&&item.address>0&&item.address<=126?item.address:0;
   if(apolloBase){
    // Share the expensive moulding and lens across all loop addresses.
    body='beacon-base';
    mesh(body,xp.beaconBase);
    const av=Number.isInteger(item.beaconAddress)&&item.beaconAddress>0&&item.beaconAddress<=126?item.beaconAddress:0;
    const card='beacon-card-'+address,dil='beacon-dil-'+av,lens='beacon-lens-'+flash;
    mesh(card,m=>xp.addressCard(m,address));
    mesh(dil,m=>xp.beaconSwitches(m,av));
    mesh(lens,m=>xp.beaconLens(m,flash));
    emit(card,x,y,z,s);emit(dil,x,y,z,s);
    emit(lens,x,y,z,s,{finish:flash?.86:.08});
   }else{
    body+=beacon?'-strobe':'-'+address;
    mesh(body,m=>beacon?s4.base(m):detector.base(m,address));
   }
   if(beacon&&kit.gent){
    front='strobe-head';
    mesh(front,m=>s4.strobeHead(m,kit.sen));
   }else{
    const heat=item.sensor==='heat';
    if(heat)front+='-heat';
    mesh(front,m=>heat?heatHead(m,kit.gent,lit):detector.head(m,lit));
   }
   points=fieldScrews(kit,false,apolloBase?xp.beaconPins:undefined);
  }
  const mount=emit(body,x,y,z,s);
  const lid=placeLid(emit,front,mount,w/s,h/s,open);
  if(beacon&&kit.gent&&lid){
   const lens='strobe-lens-'+(flash?'flash':lit?'alarm':'idle');
   mesh(lens,m=>s4.strobeLens(m,lit,flash));
   emit(lens,lid.x,lid.y,lid.z,lid.scale,{angle:lid.angle,tilt:lid.tilt,finish:flash?.94:.08});
  }
  if(call&&lid){
   placeTrim(emit,lid,kit,keying?animation.t:0);
   if(keying){
    mesh('mcp-key',m=>mcpKey(m,kit));
    placeKey(emit,lid,kit,animation.t);
   }
  }
  if(panel&&!alarm&&!kit.loop&&lid&&open===0)lamps(mesh,emit,lid,kit.activeEol,power,fire,faults);
  if(open>.5&&!alarm&&!kit.loop){
   for(const part of item.eols??[item.eol]){
    if(!part)continue;
    const legs=[part.a,part.b].map(id=>points.find(p=>p.id===id)?.entry);
    if(!legs.every(Boolean))continue;
    // Work in local coordinates so moving a fitted base reuses the same
    // leads. The panel scale leaves room for adjacent zone pairs.
    const active=part.kind==='active',key=active?'lcmu':part.kind==='resistor'?'resistor':'capacitor';
    const [a,b]=legs;
    const dir=panel&&kit.activeEol?-1:1;
    const u=panel?(a[0]+b[0])/2:-4,v=panel?a[1]+dir*10:type==='sounder'?18:12,t=panel?33:5;
    const k=panel?.42:1;
    mesh(key,active?sigma.eol:key==='resistor'?resistor:capacitor);
    emit(key,x+u*s,y+v*s,z+t*s,s*k);
    const wires='eol/'+[type,key,part.a,part.b].join('/');
    mesh(wires,m=>legs.forEach((end,i)=>{
     const side=i?1:-1;
     const start=[u+side*(active?13:10)*k,v+(active?3:0)*k,t+3*k];
     const elbow=[start[0]+side*6*k,start[1]+2*k,start[2]+k];
     const entry=[end[0]*.86,end[1]*.86,end[2]+1];
     if(panel){entry[0]=end[0];entry[1]=end[1]+dir*4}
     m.tube(curve([start,elbow,entry,end]),panel?.41:.72,active?sigma.eolColours[i]:'#babfc6',10);
    }));
    emit(wires,x,y,z,s);
   }
  }
  const world=([u,v,t])=>[x+u*s,y+v*s,z+t*s];
  return points.map(({id,label,point,entry})=>{
   const [x,y,z]=world(point);
   return {id,label,x,y,z,entry:world(entry)};
  });
 }
 return {dimensions,draw,facePlane,cableEntry};
}
