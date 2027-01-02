import {holdScale,rectBoard} from './lab-gestures.mjs';
import {boxScene} from './lab-boxes.mjs';
import {mountedRun,smooth} from './lab-sheath.mjs';
import {alarmLayout} from './lab-alarm-layout.mjs';
import {addAlarmCable,alarmOutlet,alarmPeer,twistPath} from './lab-alarm-cable.mjs?findr_release=pair-10';
import {looseCore,isSeated} from './lab-cores.mjs?findr_release=pair-10';
import {view3D} from './lab-gl.mjs?findr_release=pair-4';
import {placeLid} from './lab-cover.mjs';
import {device,cover,devicePins,keypadPins,keypadWidth,actionPin,cableSlot} from './lab-intruder-devices.mjs?findr_release=pair-10';
import {deviceLabels,leads,colours} from './lab-intruder-circuit.mjs?findr_release=pair-10';

const world=(o,[x,y,z])=>{
 const a=o.angle||0,c=Math.cos(a),s=Math.sin(a);
 return [o.x+(x*c-y*s)*o.scale,o.y+(y*c+x*s)*o.scale,o.z+o.scale*z];
};
function bezier(p,q,r,s,steps=26){
 return Array.from({length:steps+1},(_,i)=>{
  const t=i/steps,u=1-t;
  return p.map((v,k)=>v*u**3+3*q[k]*t*u*u+3*r[k]*t*t*u+s[k]*t**3);
 });
}
const mid=(a,b)=>a.map((v,i)=>(v+b[i])*.5);
const join=(path,section)=>path.push(...section.slice(1));
// Leave each clamp and each aperture on its own centre. Only the free
// span of each completed pair can be twisted together.
function bundle(path,peer,k,amount,radius){
 if(!peer||!amount)return path;
 const centre=path.map((p,i)=>mid(p,peer[i]));
 const cut=Math.min(8,Math.floor(centre.length*.22));
 const core=centre.slice(cut,-cut);
 const direction=i=>path[i].map((v,n)=>(v-peer[i][n])*(k%2?-1:1));
 const twist=twistPath(core,k,amount,radius,[direction(cut),direction(path.length-cut-1)]);
 if(twist===core)return path;
 const branch=(p,i)=>{
  const w=smooth(Math.min(i,path.length-1-i),0,cut),end=i<cut?0:-1;
  return p.map((v,n)=>v+(centre[i][n]-v+twist.at(end)[n]-core.at(end)[n])*w);
 };
 return [...path.slice(0,cut).map(branch),...twist,
  ...path.slice(-cut).map((p,i)=>branch(p,path.length-cut+i))];
}
// The magnified panel is a bare strip. Run off its lower edge, then
// behind the device and straight through the slot before fanning out.
// Space the cores in terminal order, including reversed and split banks.
function stripPath({a,i,slot,edge,rail}){
 const [x,y,h]=a,[u,v,z]=slot;
 const start=[x,y+2,h];
 const rear=z-7-2.7*i;
 const path=[start,[x,edge+1.7,h+1]];
 const arc=(p,q,r)=>path.push(...bezier(path.at(-1),p,q,r,14).slice(1));
 if(rail!=null){
  const turn=Math.min(15,(u-x)*.4);
  arc([x,rail,h+1],[x,rail,rear],[x+turn,rail,rear]);
  path.push([u-turn,rail,rear]);
  arc([u-turn*.4,rail,rear],[u,rail-turn*.4,rear],[u,rail-turn,rear]);
  path.push([u,v+7,rear]);
  arc([u,v+2,rear],[u,v,rear+1],[u,v,z-2]);
 }else{
  const bend=edge+Math.min(10,(v-edge)*.45+1);
  const turn=Math.min(10,Math.abs(u-x)*.35)*Math.sign(u-x);
  arc([x,bend,h+1],[x,bend,rear],[x+turn,bend,rear]);
  arc([x+turn*2,bend,rear],[u,v,rear],[u,v,z-2]);
 }
 return path;
}
function pairWire(m,wire,peer,amount){
 const {a,b,i,slot}=wire,[u,v,z]=slot;
 const path=bundle(stripPath(wire),peer&&stripPath(peer),i,amount,1.24);
 const start=path[0],end=[b[0],b[1]-2,b[2]];
 path.push([u,v,z+5]);
 const lift=z+12+Math.abs(u-b[0])*.32;
 join(path,bezier(path.at(-1),[u,v,lift],[b[0],v,lift],end,14));
 m.tube([a,start],.89,'#c78848',10);
 m.tube(path,1.24,leads[i],12);
 m.tube([end,b],.89,'#c78848',10);
}

// Axis-aligned screen bounds of the projected geometry, in CSS pixels.
function frame(points,pad=0){
 const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
 const a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...ys),d=Math.max(...ys);
 return {x:(a+b)/2,y:(c+d)/2,width:b-a+pad*2,height:d-c+pad*2};
}
function bounds(project,object,w,h,depth){
 const points=[];
 for(const dx of [-w/2,w/2])for(const dy of [-h/2,h/2])for(const dz of [0,depth]){
  points.push(project([object.x+dx,object.y+dy,object.z+dz]));
 }
 return frame(points);
}
export function makeSecurityScene(canvas,kit){
 const gl=view3D(canvas),id=kit.id;
 gl.mesh('board',kit.panel);gl.mesh('lid',m=>kit.lid(m,'normal'));
 const pinsFor=type=>type==='keypad'?keypadPins(id):devicePins[type];
 // Keep the three runs separated as they leave the cabinet. Place a
 // keypad fed from the left of the PCB on the left of the detectors.
 const centre=pins=>pins.length?pins.reduce((x,p)=>x+p.x,0)/pins.length:Infinity;
 const diagramOrder=centre(kit.pins[2])<centre(kit.pins[0])?[2,0,1]:[0,1,2];
 const allPins=kit.pins.flat(),below=new Map();
 for(const pin of allPins){
  if(pin.entry[0]!==pin.x)continue;
  const lower=allPins.find(p=>p.y>pin.y&&p.entry[0]===p.x&&pin.x>=p.extent.start&&pin.x<=p.extent.end);
  if(lower)below.set(pin,lower.extent);
 }
 function render({z,rig,view,study,overview,inspection,pairLayout,animation,lidOpen=z.stage==='wire'?1:0,detectorOpen=[]}){
  const {stage,leg,links}=z;
  const preview=rig?.wood&&stage==='setup'&&!rig.active&&!inspection?rig.preview:null;
  const devices=study?study.devices:preview&&preview.i>=0?z.devices.map((d,i)=>i===preview.i?preview.type:d):z.devices;
  const wood=rig?.wood,work=rig?.active;
  const add=(key,x,y,z=0,scale=1,more={})=>put(key,x,y,scale,{z,...more});
  const colors=i=>leads.slice(0,kit.pins[i].length);
  const amount=(leg,k)=>{
   const peer=alarmPeer(k);
   return !study&&peer!=null&&links[leg].includes(k)&&links[leg].includes(peer)?z.twists?.[leg]||0:0;
  };
  const slot=(obj,dp,k)=>world(obj,cableSlot(dp,k));
  // A flat route behind the two castings. Carry the bundle clear of the
  // back wall before turning, then enter the device normal to its plate.
  function rear(a,b,k,i){
   const [x,y,z]=a,[u,v,h]=b;
   const depth=Math.min(z,h)-12-3.4*k-2*i;
   const start=[x,y,z-3],end=[u,v,h-3];
   const down=bezier(start,[x,y,depth],[x,y,depth],[x,y+10,depth],9);
   const up=[u,v-10,depth],gap=(up[1]-down.at(-1)[1])*.45;
   join(down,bezier(down.at(-1),[x,y+10+gap,depth],[u,v-10-gap,depth],up));
   join(down,bezier(up,[u,v,depth],[u,v,depth],end,9));
   return down;
  }
  function through(route,entry,scale){
   const [x,y,z]=entry;
   route.push([x,y,z+7*scale]);
   return route;
  }
  function panelTail(path,pb,i,k){
   const pin=kit.pins[i][k],side=Math.sign(pin.entry[0]-pin.x);
   const entry=world(pb,pin.entry),s=pb.scale;
   if(kit.pins[i].filter(p=>p===pin).length>1)entry[side?1:0]+=(k===1?-1:1)*s;
   const [x,y]=path.at(-1),[u,v,h]=entry;
   const lower=below.get(pin),right=u>pb.x;
   const lift=pb.z+(33+.6*k+(lower?i*1.45:0))*s;
   const offset=side?side*(8+1.7*k)*s:0;
   const start=[x,y,lift];
   join(path,bezier(path.at(-1),[x,y,pb.z+15*s],[x,y,lift-3*s],start,9));
   if(lower){
    // The i-on has two stacked banks. Go around the lower strip instead of
    // obscuring either row of terminals.
    const rail=pb.x+((right?lower.end:lower.start)+(right?1:-1)*(8+(2*i+k)*2.4))*s;
    const gap=(2.5+(k%2)*1.85)*s;
    const corner=[rail,v+gap+13*s,lift],bend=[u+Math.sign(rail-u)*5*s,v+gap,lift];
    join(path,bezier(start,[x,y-6*s,lift],[rail,y-6*s,lift],corner,13));
    const notch=[rail,v+gap,lift];
    join(path,bezier(corner,notch,notch,bend,10));
    join(path,bezier(bend,[u,v+gap,h+4*s],[u,v+2*s,h],entry,12));
   }else{
    const bend=[u+offset,v+(side?0:(8+k*1.8)*s),lift];
    const notch=side?[bend[0],y,lift]:[x,bend[1],lift];
    join(path,bezier(start,notch,notch,bend,14));
    join(path,bezier(bend,[...bend.slice(0,2),h+3*s],
     [u+side*4*s,v+(side?0:4*s),h+.6*s],entry,12));
   }
   return path;
  }
  function deviceTail(path,obj,dp,k){
   const eye=path.at(-1),[x,y]=eye;
   const point=world(obj,[dp[k][0],-39.1,14.5]);
   const [u,v,h]=point;
   join(path,bezier(eye,[x,y,h+2*obj.scale],[u,v-6*obj.scale,h+obj.scale],point,16));
   return path;
  }
  function land(m,path,color,radius){
   m.tube(path.slice(0,-2),radius,color,12);
   m.tube(path.slice(-3),radius*.66,'#d48d4f',10);
  }
  function fullLead(pb,obj,i,k,traced=false,muted=false){
   const dp=pinsFor(devices[i]),entry=j=>world(pb,kit.cableEntry(i,j));
   // A close-up of just one end must retain the installed cores. Carry
   // the other end out of frame behind the cabinet or keypad.
   const route=j=>{
    const a=pb&&entry(j),b=obj&&slot(obj,dp,j);
    const offset=i<2?(i?72:-72):0;
    return rear(a||[b[0]+offset,-height,-4],b||[a[0],height,-4],j,i);
   };
   const twist=amount(i,k),radius=Math.min(traced?2:muted?.81:1.32,1.42*(pb?.scale??1),1.6*(obj?.scale??1));
   const key='diagram/'+[i,k];
   gl.replaceMesh(key,m=>{
    const color=traced?colours[k]:muted?'#39404b':leads[k];
    const path=bundle(route(k),twist&&route(alarmPeer(k)),k,twist,radius);
    if(pb){
     const panel=through([path[0]],entry(k),pb.scale);
     land(m,panelTail(panel,pb,i,k),color,radius);
    }
    if(obj){
     through(path,slot(obj,dp,k),obj.scale);
     land(m,deviceTail(path,obj,dp,k),color,radius);
    }else m.tube(path,radius,color,12);
   },JSON.stringify([pb,obj,devices[i],traced,!!muted,twist,height]));
   put(key,0,0,1,{finish:.19});
  }
  // The jacket enters a wall box or the clear space under the cabinet.
  // Do not lift a core until it reaches the punched hole in its own plate.
  function feeder(from,entry){
   const [x,y,z]=from,[u,v,h]=entry;
   const end=[u,v,h-2];
   return bezier(from,[x,y,z],[u,v,Math.min(z,h-4)],end,18);
  }
  function freeOutlet(path,pins,obj,k){
   const gap=k-(pins.length-1)/2,side=gap<0?-1:1;
   const span=Math.max(...pins.map(p=>Math.abs(p[0])))+8+Math.abs(gap)*2.6;
   const shoulder=world(obj,[side*span,-12,19+Math.abs(gap)*1.6]);
   const [x,y]=path.at(-1),[rail,v,h]=shoulder;
   join(path,bezier(path.at(-1),[x,y-4,h+1],[rail,y-5,h+4],[rail,y+11,h]));
   path.push([rail,v,h]);
   return shoulder;
  }
  const items=[],ports=[],allPorts=[],loose=[],spares=[],targets=[],anchors=[];
  loose.drag=rig?.coreDrag;
  let ghost=false;
  function put(key,x=0,y=0,scale=1,props={}){
   const part={key,x,y,z:0,scale,ghost,...props};items.push(part);return part;
  }
  function boardPorts(panel,device,run,index,selected){
   const pins=kit.pins[index],dp=pinsFor(devices[index]);
   const seen=new Set();
   function register(side,i,point,radius){
    allPorts.push({run,side,i,point,radius});
    if(selected)ports.push({side,i,point,radius});
   }
   for(const [i,pin] of pins.entries()){
    const {pitch,start,end}=pin.extent;
    const vertical=pin.entry[0]!==pin.x;
    if(devices[index]==='contact'&&i<2)continue;
    if(pins.indexOf(pin,devices[index]==='contact'?2:0)===i){
     const point=world(panel,[pin.x,pin.y,pin.z]);
     register('p',i,point,.42*pitch*panel.scale);
    }
    register('d',i,world(device,dp[i]),4.7*device.scale);
    // Spare screws should still respond in the real, uncropped bank.
    if(!selected||seen.has(pin.extent))continue;
    seen.add(pin.extent);
    for(let n=start;n<=end+.01;n+=pitch){
     if(pins.some(q=>q.extent===pin.extent&&Math.abs((vertical?q.y:q.x)-n)<.01))continue;
     spares.push(world(panel,vertical?[pin.x,n,pin.z]:[n,pin.y,pin.z]));
    }
   }
  }
  function cabinet(x=0,y=0,scale=1){
   const drop=animation?.kind==='mount'&&animation.i===-1?1-animation.t:0;
   const body=put('board',x,y-drop*24,scale,{z:(wood?14:0)+drop*78});
   const place=(key,x,y,z,scale,props)=>put(key,x,y,scale,{z,...props});
   placeLid(place,'lid',body,kit.width,kit.height,ghost?0:lidOpen);
   return body;
  }
  function fit(i,x,y,sc,opened=false,rise=0){
   const t=devices[i],radio=!kit.pins[i].length,key=t+(radio?'-rf':'-slot');
   const a=animation?.i===i?animation:null;
   const mounting=install?.kind==='base'&&install.i===i+1;
   const dz=mounting?1-smooth(install.t):a?.kind==='mount'?1-a.t:0;
   const obj={x,y,z:rise,scale:sc};
   if(!t)return obj;
   const status=t==='contact'?(z.contactOpen(i)?'zone1':'normal'):i===2?z.lcd:z.lcd==='off'?'off':rig?.indicators?
    rig.indicators[i]||'normal':(z.stage==='walk'&&z.last===i||z.alarm===i)?'zone1':'normal';
   const props={z:rise+dz*65,angle:dz*.26};
   if(mounting||wood&&a?.kind==='mount'){
    // A small lateral approach keeps the seating motion visible head-on.
    y-=dz*25;
    Object.assign(obj,{y},props);
   }
   if(!radio||i<2){
    gl.mesh(key,m=>device(m,t,id,radio?[]:deviceLabels(kit,i,t),!radio));
    put(key,x,y,sc,props);
   }
   if(!opened||a?.kind==='cover'){
    const face=t+':'+status;
    gl.mesh(face,m=>cover(m,t,status,id));
    if(setup&&!work&&!ghost&&detectorOpen[i]){
     // Use the cabinet's lift and tilt, carrying the detached face
     // outwards so the selected device is uncovered first.
     const side=portrait&&!i?1:-1;
     const place=(key,u,v,z,k,rot)=>put(key,x+(u-x)*side,v,k,
      {z,angle:side*rot.angle,tilt:side*rot.tilt});
     placeLid(place,face,obj,i===2?140:66,110,detectorOpen[i]);
     return obj;
    }
    const away=a?.kind==='cover'?(opened?a.t:1-a.t):0;
    if(away<1)put(face,x+(i?1:-1)*away*88,y+12*away,sc*(1-away*.75),
     {z:props.z+away*68,angle:props.angle+away*.5});
   }
   return obj;
  }
  let width,height,cy=0,slab,focus,keypad,panel;
  const runs=[];
  const portrait=wood?!rig.landscape:canvas.clientHeight>canvas.clientWidth*.91;
  const setup=stage==='setup',wiring=stage==='wire',rf=wiring&&!kit.pins[leg].length;
  const install=rig?.animation;
  const frames={},terminals={};
  if(!wood&&(study||overview)){
   // Both views use the same hardware. The example reads the schedule
   // directly. The learner's view can draw only cores they have landed.
   const ps=Math.min(314/kit.width,(portrait?260:208)/kit.height),ph=kit.height*ps;
   const sizes=[66,66,keypadWidth(id)],sc=314/(sizes[0]+sizes[1]+sizes[2]+32);
   const gap=portrait?56:38;
   width=336;height=9+ph+gap+112*sc+34;
   const top=-height/2+9,pb=cabinet(0,top+ph/2,ps);
   const row=top+ph+gap+56*sc;
   if(inspection==='panel'){
    panel=pb;
    width=kit.width*ps+16;height=ph+20;cy=pb.y;
   }
   let edge=-157;
   for(const i of diagramOrder){
    const pins=kit.pins[i],w=sizes[i]*sc,x=edge+w/2;
    edge+=w+16*sc;
    const obj=fit(i,x,row,sc,!!pins.length);
    if(!inspection)targets.push({i,obj,box:{w,h:112*sc}});
    if(!pins.length)continue;
    for(const k of pins.keys()){
     if(!study&&!links[i].includes(k))continue;
     const muted=study&&study.section>=0&&(study.section!==i||study.core>=0&&study.core!==k);
     const traced=study?.section===i&&study.core===k;
     fullLead(pb,obj,i,k,traced,muted);
    }
   }
  }else if(!wood&&inspection==='panel'){
   width=kit.width*1.14;height=kit.height*1.14;cy=-7;
   panel=cabinet();
   for(const [i,pins] of kit.pins.entries())if(pins.length)for(const k of links[i])fullLead(panel,null,i,k);
   slab={width:kit.width+144,height:kit.height+144};
  }else if(wood){
   const board=rig.job?.board||alarmLayout(kit,portrait);
   const {devices:boxes,legs}=board;
   slab=rectBoard(board,rig);
   width=slab.width*1.09;height=slab.height*1.09;
   const pos=boxes[0],placing=setup&&!work;
   const galv=!placing&&rig.job?.boxes;
   if(galv)focus=boxScene(gl,add,rig);
   ghost=preview?.i===-1;
   const pb=placing&&!rig.panel&&!ghost?{...pos,z:0}:cabinet(pos.x,pos.y,pos.scale);
   ghost=false;
   targets.push({i:-1,obj:pb,box:pos});
   const objs=boxes.slice(1).map((box,i)=>{
    const {x,y,scale}=box;
    const open=(work||wiring)&&kit.pins[i].length>0||z.open===i;
    const wired=galv&&!!kit.pins[i].length;
    const casting=wired&&work&&!galv.list.find(p=>p.id===i+1)?.mounted&&
     !(install?.kind==='base'&&install.i===i+1);
    ghost=preview?.i===i||!!(casting&&rig.mode==='bases');
    const o=(placing&&i===2&&!rig.keypad||casting)&&!ghost?{...box,z:0}:fit(i,x,y,scale,open,wired?22:!placing&&kit.pins[i].length?12:0);
    ghost=false;
    targets.push({i,obj:o,box,casting});
    if(i===leg&&rf&&!work&&!z.wired(i))anchors.push({action:'enrol',point:world(o,[0,0,28]),r:40});
    if(i===2&&!placing&&!wiring&&!work&&!inspection)keypad=o;
    if(i===2&&stage==='ready'&&!overview&&!z.alarmMode)anchors.push({action:'next',point:world(o,actionPin(id)),r:13});
    return o;
   });
   if(!placing){
    const accessible=work?['strip','terminate','wire'].includes(rig.mode):wiring;
    for(const [j,l] of legs.entries()){
     // A circuit finished in black mode can still have a paused drawing.
     // Keep its routes intact and fill in missing runs only for the test view.
     const i=l.device,path=rig.job?.paths[j]??(work?null:l.path);
     if(accessible)boardPorts(pb,objs[i],j,i,wiring&&!work&&!overview&&i===leg);
     runs.push(path);
     if(!path)continue;
     const prepared=!work||rig.job.stripped[j];
     const cutting=install?.kind==='strip'&&install.i===j;
     const palette=colors(i);
     const depth=galv?39:8,route=mountedRun(path,depth);
     addAlarmCable(gl,add,route,{mounted:true,depth,glands:!!galv,colors:palette,clips:rig.mounts?.clips[j],
      selected:rig.hints&&work&&j===rig.selectedRun,dim:rig.hints&&work&&j!==rig.selectedRun,strip:prepared?1:cutting?smooth(install.t,.24,.72):0});
     if(!prepared)continue;
     const start=(k,reverse=false)=>{
      const p=alarmOutlet(route,k,palette,reverse);
      if(galv)p[2]=10;
      return p;
     };
     const dp=pinsFor(devices[i]);
     for(const [k,color] of palette.entries()){
      const twist=amount(i,k);
      for(const side of [0,1]){
       const seated=links[i].includes(k)||!!rig.job&&isSeated(rig.job,j,k,side);
       if(!seated&&!rig.job?.stripped[j])continue;
       const obj=side?objs[i]:pb;
       const hole=n=>side?slot(obj,dp,n):world(pb,kit.cableEntry(i,n));
       const feed=n=>feeder(start(n,!!side),hole(n));
       const radius=side?1.05:Math.min(1.05,pb.scale*1.55);
       const path=bundle(feed(k),twist&&feed(alarmPeer(k)),k,twist,radius);
       through(path,hole(k),obj.scale);
       let origin=path.at(-1);
       if(seated){
        if(side)deviceTail(path,obj,dp,k);
        else panelTail(path,pb,i,k);
       }else if(side)origin=freeOutlet(path,dp,obj,k);
       const key='wire/'+[i,k,side];
       gl.replaceMesh(key,m=>{
        if(seated)land(m,path,color,radius);
        else m.tube(path,radius,color,10);
       },JSON.stringify([path[0],obj,!!seated,twist,devices[i]]));
       put(key,0,0,1,{finish:.18});
       if(!seated)looseCore(gl,add,loose,{run:j,line:k,side,origin,color,
        object:obj,count:palette.length,projected:false,alarm:true});
      }
     }
    }
    if(rig.mode==='fix'&&rig.job?.draft){
     const path=rig.job.preview(rig.cursor);
     if(path)addAlarmCable(gl,add,path,{preview:true,colors:colors(legs[rig.job.draft.index].device)});
    }
   }
  }else if(wiring&&!overview&&!rf){
   // Magnify the actual panel PCB. Split distant AUX and zone blocks into
   // two crops. The screws are never rearranged within a terminal bank.
   const pins=kit.pins[leg],t=devices[leg];
   const dp=pinsFor(t),at=kit.pins[leg];
   const bounds=p=>[Math.min(...p),Math.max(...p)];
   const [left,right]=bounds(pins.map(p=>p.x)),[up,down]=bounds(pins.map(p=>p.y));
   const split=leg!==2&&(right-left>33||down-up>32||(down>up&&right>left));
   const groups=split?[pins.slice(0,2),pins.slice(2)]:[pins];

   width=leg===2?151:122;height=194;cy=0;
   slab={width:235,height:270};
   const crops=groups.map((group,j)=>{
    const vertical=group[0].entry[0]!==group[0].x;
    let [l,r]=bounds(group.map(p=>p.x)),[u,d]=bounds(group.map(p=>p.y));
    const angle=vertical?-Math.PI/2:0;
    const {pitch,start,end}=group[0].extent;
    if(end-start+pitch<=(split?21:32)){
     if(vertical){u=start;d=end}else{l=start;r=end}
    }
    const pad=pitch*.5;
    const lo=vertical?u:l,hi=vertical?d:r;
    // Keep whole screws and their markings. Hide a bank heading if the
    // close-up shows only part of the printed strip.
    const margin=lo>start+.01||hi<end-.01?6.64:11.3;
    const clip=vertical?[l-9,u-pad,l+margin,d+pad]:[l-pad,u-margin,r+pad,d+9];
    const scale=Math.min(2.64,(split?53:102)/((vertical?d-u:r-l)+pad*2));
    const zoom={x:0,y:0,z:0,angle,scale};
    const [xx,yy,zz]=world(zoom,[(l+r)/2,(u+d)/2,30]);
    return {group,vertical,l,u,lo,hi,pitch,angle,clip,scale,xx,yy,zz,
     mid:split?j*58-29:0,half:(hi-lo+pitch)*scale/2};
   });
   let px=0,py=-52,dx=0,dy=42,rise=0;
   if(pairLayout){
    const vertical=pairLayout.vertical;
    const spacing=Math.max(0,Math.min(100,pairLayout.spacing??50))/50;
    // Measure the printed strips including unused screws, keeping split
    // groups together. At halfway the original vertical framing is exact.
    const left=Math.min(...crops.map(c=>c.mid-c.half)),right=Math.max(...crops.map(c=>c.mid+c.half));
    const deviceWidth=leg===2?keypadWidth(id):66;
    const gap=vertical?94-(leg===2?56:55)-Math.max(...crops.map(c=>9*c.scale)):32;
    if(!vertical){
     width=right-left+gap+deviceWidth+16;height=148;
     px=8-width/2-left;dx=width/2-8-deviceWidth/2;
    }
    // Work at 1× so manual zoom and orbit never move the endpoints
    // relative to the equipment. Permit travel past either canvas edge.
    const w=canvas.clientWidth||width,h=canvas.clientHeight||height;
    const span=(vertical?h:w)/Math.min(w/width,h/height);
    const offscreen=span*.56+(vertical?56-dy:Math.max(px+right,deviceWidth/2-dx));
    const overlap=vertical?4:2;
    const shift=(spacing-1)*(spacing<=1?(gap+overlap)/2:offscreen);
    // The last few millimetres overlap in projection. Lift the case
    // clear of the strip so the two parts never pass through one another.
    rise=38*smooth(12-gap-2*shift,0,9);
    if(vertical){py-=shift;dy+=shift}
    else{
     px-=shift;dx+=shift;py=dy=0;
    }
   }
   const deviceObj=fit(leg,dx,dy,1,true,rise);
   const across=pairLayout?.vertical===false;
   const bottom=py+Math.max(...crops.map(c=>9*c.scale));
   const wires=[];
   for(const [j,crop] of crops.entries()){
    const {group,vertical,l,u,lo,hi,pitch,angle,clip,scale,xx,yy,zz,mid}=crop;
    const board=put('board',px+mid-xx,py-yy,scale,{angle,clip,z:18-zz});
    for(let n=lo;n<=hi+.01;n+=pitch){
     if(!group.some(p=>Math.abs((vertical?p.y:p.x)-n)<.01)){
      spares.push(world(board,vertical?[l,n,30]:[n,u,30]));
     }
    }
    for(const [index,pin] of group.entries()){
     const i=(split?2*j:0)+index;
     const a=world(board,[pin.x,pin.y,pin.z]),b=world(deviceObj,dp[i]);
     if(t==='contact'&&i<2)continue;
     if((t==='contact'?at.indexOf(pin,2):at.indexOf(pin))===i)ports.push({point:a,side:'p',i});
     ports.push({point:b,side:'d',i});
     if(links[leg].includes(i)){
      const c=world(board,pin.entry);
      if(at.filter(p=>p.x===pin.x&&p.y===pin.y).length>1)c[0]+=i===1?-1.3:1.3;
      const end=world(deviceObj,[dp[i][0],-39.1,14.5]);
      const eye=slot(deviceObj,dp,i),edge=py+9*scale;
      // In side view nest the horizontal runs in order of the printed
      // screws, even on banks that share a COM or reverse the power pair.
      const axis=vertical?'y':'x';
      const rank=i-index+group.filter((p,j)=>p[axis]<pin[axis]||p===pin&&j<index).length;
      const rail=across?bottom+10+3.5*(pins.length-rank):null;
      wires[i]={a:c,b:end,slot:eye,i,edge,rail};
     }
    }
   }
   wires.forEach((wire,i)=>{
    const twist=amount(leg,i),peer=twist&&wires[alarmPeer(i)],key='pair-wire/'+i;
    gl.replaceMesh(key,m=>pairWire(m,wire,peer,twist),JSON.stringify([wire,peer,twist]));
    put(key,0,0,1,{finish:.19});
   });
  }else if(!setup&&!wiring&&!overview){
   // A newly closed cabinet is already testable. Keep both sensors
   // beside the powered keypad before and during the walk test.
   const positions=portrait?[[ -53,72],[53,72],[0,-76]]:[[-126,0],[126,0],[0,0]];
   width=portrait?229:358;height=portrait?310:175;
   for(const [i,[x,y]] of positions.entries()){
    const obj=fit(i,x,y,i===2&&portrait?1.13:1,z.open===i);
    if(i===2)keypad=obj;
    if(i<2)targets.push({i,obj});
    if(kit.pins[i].length)for(const k of links[i])fullLead(null,obj,i,k);
   }
  }else{
   const panelScale=Math.min(300/kit.width,260/kit.height);
   const ph=kit.height*panelScale,pw=panelScale*kit.width;
   const sx=portrait?0:-154,sy=portrait?-78:0;
   const pb=cabinet(sx,sy,panelScale);
   const dx=portrait?0:pw/2+18,dy=portrait?sy+ph/2+101:0;
   const pos=portrait?[[-117,dy],[-26,dy],[94,dy]]:[[dx-50,-79],[dx+49,-79],[dx,81]];
   width=portrait?360:pw+292;height=portrait?ph+239:359;
   const cx=portrait?0:(sx-pw/2+dx+85)/2;
   cy=portrait?sy+84:0;
   for(const [i,[x,y]] of pos.entries()){
    const obj=fit(i,x,y,1,wiring&&kit.pins[i].length>0&&!z.wired(i));
    targets.push({i,obj});
    if(i===leg&&rf&&!overview&&!z.wired(leg))anchors.push({action:'enrol',point:world(obj,[0,0,28]),r:40});
    if(!kit.pins[i].length||setup)continue;
    for(const k of links[i])fullLead(pb,obj,i,k);
   }
   view.cx=cx;
  }
  const x=!wood&&!study&&!overview&&(setup||rf)&&inspection!=='panel'?view.cx||0:0;
  if(wood)holdScale(view,canvas,width,height);
  const cam={board:slab,width:width/view.zoom,height:height/view.zoom,x,y:cy,dx:view.dx,dy:view.dy,yaw:view.yaw,pitch:view.pitch};
  const result=gl.draw(items,cam);if(!result)return;
  const {project,scale}=result;
  const pos=point=>{const [x,y]=project(point);return {x,y}};
  const facing=Math.cos(view.yaw)*Math.cos(view.pitch)>.16&&!install;
  // Orthographic projection keeps the two vertical edges parallel. Retain
  // the height difference between corners as well, so the live keys follow
  // the plastic shell during a simultaneous turn and tilt.
  let pad;
  if(keypad&&facing){
   const corner=sign=>project(world(keypad,[sign*(keypadWidth(id)/2+.4),sign*56.4,24]));
   const [l,t]=corner(-1),[r,b]=corner(1);
   const h=112.8*scale*keypad.scale*Math.cos(view.pitch);
   pad={u:(l+r)/2,v:(t+b)/2,w:r-l,h,shear:b-t-h};
  }
  if(wood){
   for(const {i,obj,box,casting} of targets){
    const depth=casting?22:(i<0?46:i===2?26:34)*obj.scale;
    frames[i]=bounds(project,obj,casting?122:box.w,casting?122:box.h,depth);
    if(i<0)frames[i].fit=.9;
   }
   for(const side of ['p','d']){
    const screws=ports.filter(p=>p.side===side);
    if(!screws.length)continue;
    if(side==='d'){
     terminals[leg]=frame(screws.map(p=>project(p.point)),15*scale);
     continue;
    }
    // Include the printed legend and the entry face but leave more of the
    // viewport for the screws. A long strip may have the AUX pair at one
    // end and the detector input at the other. Keep the overall bounds
    // for pair view and allow each bank to be magnified independently.
    const k=targets[0].obj.scale*scale;
    const pins=kit.pins[leg];
    const bankFrame=(row,name)=>{
     const rect=frame(row.map(p=>project(p.point)));
     const vertical=row.some(({i})=>pins[i].entry[0]!==pins[i].x);
     rect.width+=k*(vertical?24:10);
     rect.height+=k*(vertical?10:24);
     return {...rect,fit:.88,name};
    };
    const rect=terminals[-1]=bankFrame(screws,'Panel');
    if(leg!==2&&Math.max(rect.width,rect.height)>60*k){
     rect.banks=[bankFrame(screws.filter(p=>p.i<2),'Power'),bankFrame(screws.filter(p=>p.i>=2),'Zone')];
    }
   }
  }
  const port=({point,radius,...p})=>({...p,...pos(point),r:radius&&radius*scale});
  return {scale,portrait,facing,project,focus,pad,frames,terminals,
   panel:panel&&facing?bounds(project,panel,kit.width*panel.scale,kit.height*panel.scale,46*panel.scale):null,
   runs:runs.map(path=>path?.map(([x,y])=>project([x,y,4]))),spares:spares.map(pos),
   ports:ports.map(port),allPorts:allPorts.map(port),loose,
   targets:focus?[]:targets.map(({i,obj:o,box})=>({i,...pos(world(o,[0,0,17])),
    tag:pos(box?[o.x,o.y+(i<0?-1:1)*(box.h/2+22),o.z]:world(o,[0,71,0])),
    size:scale*o.scale,w:box?.w*scale,h:box?.h*scale})),
   anchors:anchors.map(({point,r,action})=>({action,...pos(point),r:scale*r}))};
 }
 return {render,diagramOrder,dispose:gl.dispose};
}
