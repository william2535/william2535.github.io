// The physical box, base and head share one board position and device ID.
// Changing a head therefore leaves the glands and the landed cores alone.
import {screwPoints} from './lab-galv.mjs';
import {findItem,mount,removeItem} from './lab-free-board.mjs?findr_release=pair-12';
import {addressable,addressLimit,zoneCount,cleanText,addresses,dualSensor,beaconModel} from './lab-program.mjs?findr_release=pair-6';

function marks(board,old){
 if(!old||old.type==='panel')return board;
 const holes=[...(board.holes||[])];
 for(const [u,v] of screwPoints(old.box,old.turn)){
  const x=old.x+u,y=old.y+v;
  if(!holes.some(([a,b])=>Math.hypot(a-x,b-y)<1))holes.push([x,y]);
 }
 return {...board,holes};
}
export function removeFitting(board,id){
 return marks(removeItem(board,id),findItem(board,id));
}
export function installFitting(board,part,grid){
 const old=findItem(board,part.id);
 if(part.type==='smoke'&&old?.type!=='smoke'){
  if(old?.type!=='box'||part.head!==false||part.x!==old.x||part.y!==old.y||
    part.box!==old.box||part.turn!==old.turn)return null;
 }
 const next=mount(board,part,grid);
 if(!next)return null;
 return old&&(old.x!==part.x||old.y!==part.y||old.turn!==part.turn||old.box!==part.box)?marks(next,old):next;
}
export function fitHead(board,id,sensor,kit){
 const o=findItem(board,id);
 if(o?.type!=='smoke'||o.head!==false)return null;
 if(sensor===undefined)sensor=dualSensor(o)?'multi':'smoke';
 const part={...o,sensor,head:true,open:false};
 if(sensor==='multi'){
  if(!dualSensor(o)&&!kit?.gent)return null;
  part.beacon=kit?.gent?beaconModel(kit):o.beacon;
 }else if(['smoke','heat'].includes(sensor)){
  if(dualSensor(o))delete part.beacon;
 }else return null;
 return {...board,objects:board.objects.map(p=>p===o?part:p)};
}
export function nameFitting(board,o,kit,values,report){
 const patch={label:cleanText(values.label)};
 if(kit.loop&&addressable(o)){
  const address=Number(values.address),zone=Number(values.zone);
  if(!Number.isInteger(zone)||zone<1||zone>zoneCount(kit))throw Error('Choose zone 1–'+zoneCount(kit)+'.');
  if(!Number.isInteger(address)||address<1||address>addressLimit)throw Error('Choose address 1–'+addressLimit+'.');
  const circuit=report.zones.find(z=>z.devices.includes(o.id));
  Object.assign(patch,{address,zone});
  if(o.beacon==='45681-330')patch.beaconAddress=Number(values.beaconAddress??o.beaconAddress);
  const ids=addresses({...o,...patch});
  if(ids.some(n=>!Number.isInteger(n)||n<1||n>addressLimit))throw Error('Use addresses 1–'+addressLimit+'.');
  if(new Set(ids).size!==ids.length||board.objects.some(p=>addressable(p)&&p!==o&&
   (!circuit||circuit.devices.includes(p.id))&&addresses(p).some(n=>ids.includes(n)&&!addresses(o).includes(n))))
   throw Error('That address is already in use.');
 }
 return {...board,objects:board.objects.map(p=>p===o?{...o,...patch}:p)};
}
export function fixingMarks(gl,put,board){
 if(!board.holes?.length)return;
 gl.mesh('practice/fixing-hole',m=>{
  m.cyl(0,0,.06,3.15,.13,'#cf955c',2.7,18);
  m.cyl(-.14,.16,.19,2.53,.1,'#734126',2.38,16);
  m.cyl(.12,-.18,.29,1.98,.12,'#372216',1.8,15);
  m.cyl(.14,-.46,.41,1.48,.08,'#190e09',1.32,14);
 });
 for(const [x,y] of board.holes)put('practice/fixing-hole',x,y);
}
