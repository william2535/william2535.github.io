// The physical box, base and head share one board position and device ID.
// Changing a head therefore leaves the glands and the landed cores alone.
import {screwPoints} from './lab-galv.mjs';
import {findItem,mount,removeItem} from './lab-free-board.mjs';
import {addressable,addressLimit,zoneCount,cleanText} from './lab-program.mjs';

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
export function fitHead(board,id,sensor='smoke'){
 const o=findItem(board,id);
 if(o?.type!=='smoke'||o.head!==false||!['smoke','heat'].includes(sensor))return null;
 return {...board,objects:board.objects.map(p=>p===o?{...o,sensor,head:true,open:false}:p)};
}
export function nameFitting(board,o,kit,values,report){
 const patch={label:cleanText(values.label)};
 if(kit.loop&&addressable(o)){
  const address=Number(values.address),zone=Number(values.zone);
  if(!Number.isInteger(zone)||zone<1||zone>zoneCount(kit))throw Error('Choose zone 1–'+zoneCount(kit)+'.');
  if(!Number.isInteger(address)||address<1||address>addressLimit)throw Error('Choose address 1–'+addressLimit+'.');
  const circuit=report.zones.find(z=>z.devices.includes(o.id));
  if(address!==+o.address&&board.objects.some(p=>addressable(p)&&p!==o&&+p.address===address&&
    (!circuit||circuit.devices.includes(p.id))))throw Error('That address is already in use.');
  Object.assign(patch,{address,zone});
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
