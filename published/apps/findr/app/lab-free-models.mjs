// Reuse the trainer meshes on the free practice board. Screw coordinates
// and conductor entry points always undergo the same transform as the body.
import {placeLid} from './lab-cover.mjs';
import {mcpPinsFor,mcpBase,mcpFront,mcpTrim,placeTrim} from './lab-mcp.mjs';
import * as cfp from './lab-cfp.mjs';
import * as sigma from './lab-sigma.mjs';
import * as s4 from './lab-s4.mjs';
import * as xp from './lab-xp95.mjs';
import * as series from './lab-series65.mjs';
import {pointTerminal} from './lab-zone.mjs';
import {layout} from './lab-first-fix.mjs';
import {device,cover,devicePins,keypadPins,keypadWidth} from './lab-intruder-devices.mjs';
import {deviceLabels} from './lab-intruder-circuit.mjs';

// Once a panel is cached, gl.mesh skips its builder. Keep the complete pin
// layout with the model so remounting the same kit keeps the same pin IDs.
const alarmPins=new WeakMap();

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
 }
 return pins.map(({point:[x,y,z],...pin})=>({...pin,point:[x,y,z],entry:[x,y+(kit.activeEol?-7.3:7.3),z+.2]}));
}

function fieldScrews(kit,call){
 const pins=call?mcpPinsFor(kit):kit.loop?kit.devicePins:series.seriesPins;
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
 const face=alarm?{w:kit.width*scale,h:kit.height*scale}:
  kit.id==='xfp32'?{w:351*scale,h:214*scale}:layout(kit,1,false).devices[0];
 const smoke=kit.gent?118:100;
 const sizes={
  panel:{w:face.w,h:face.h},smoke:{w:smoke,h:smoke},mcp:{w:96,h:96},
  pir:{w:66,h:110},dt:{w:66,h:110},keypad:{w:alarm?keypadWidth(kit.id):140,h:112},
  box:{w:70,h:70}
 };
 const dimensions=type=>({...sizes[type]});
 const pins=alarm?(alarmPins.get(kit)??[]):fireScrews(kit,cabinet);
 const register=(bank,title)=>{
  if(title==='BATT'||bank.some(p=>/^(?:AC|~)$/.test(p.label)))return;
  for(const {x,y,z,label,entry} of bank){
   // Several inputs may share one return. Keep one pick target per screw.
   if(pins.some(p=>p.point[0]===x&&p.point[1]===y))continue;
   const name=title?.match(/^ZONE \d+$/)?title+' · '+label:label;
   pins.push({id:'p'+pins.length,label:name,point:[x,y,z],entry});
  }
 };
 mesh('panel',m=>cabinet.panel(m,alarm&&!pins.length?register:undefined));
 if(alarm){
  if(pins.length)alarmPins.set(kit,pins);
  else register(kit.pins.flat());
 }

 function draw(put,item){
  const {type,ghost=false,lit=false,lift=0}=item;
  if(type==='box')return [];
  const panel=type==='panel',s=panel?scale:1;
  const x=item.x+14*lift,y=item.y-25*lift,z=(panel?0:22)+65*lift;
  const open=item.cover??(item.open?1:0),{w,h}=sizes[type];
  const emit=(key,x,y,z,scale,props={})=>{
   put(prefix+key,x,y,z,scale,{...props,ghost});
   return {x,y,z,scale,...props};
  };
  let body=type,front=type+(lit?'-active':'-normal'),points;
  if(panel){
   points=pins;
   mesh(front,m=>cabinet.lid(m,lit&&!alarm?'fire':'normal'));
  }else if(alarm){
   const pad=type==='keypad',labels=deviceLabels(kit,pad?2:0);
   const positions=pad?keypadPins(kit.id):devicePins[type];
   mesh(body,m=>device(m,type,kit.id,labels));
   mesh(front,m=>cover(m,type,lit?'zone1':pad?'normal':'off',kit.id));
   points=positions.map(([x,y,z],i)=>({
    id:'d'+i,label:labels[i],point:[x,y,z],entry:[x,y-7.1,z-3]
   }));
  }else if(type==='mcp'){
   mesh(body,m=>mcpBase(m,kit));
   mesh(front,m=>mcpFront(m,kit,lit));
   if(kit.gent||!kit.loop)mesh('mcp-trim',m=>mcpTrim(m,kit));
   points=fieldScrews(kit,true);
  }else{
   const address=kit.loop&&!kit.gent&&Number.isInteger(item.address)&&item.address>0&&item.address<=126?item.address:0;
   body+='-'+address;
   mesh(body,m=>detector.base(m,address));
   mesh(front,m=>detector.head(m,lit));
   points=fieldScrews(kit,false);
  }
  const mount=emit(body,x,y,z,s);
  const lid=placeLid(emit,front,mount,w/s,h/s,open);
  if(type==='mcp'&&lid)placeTrim(emit,lid,kit);
  const world=([u,v,t])=>[x+u*s,y+v*s,z+t*s];
  return points.map(({id,label,point,entry})=>{
   const [x,y,z]=world(point);
   return {id,label,x,y,z,entry:world(entry)};
  });
 }
 return {dimensions,draw};
}
