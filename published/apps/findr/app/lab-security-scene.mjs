import {boxScene} from './lab-boxes.mjs';
import {mountedRun} from './lab-sheath.mjs';
import {alarmLayout} from './lab-alarm-layout.mjs';
import {addAlarmCable,alarmOutlet,alarmStripDetail} from './lab-alarm-cable.mjs';
import {view3D} from './lab-gl.mjs';
import {placeLid} from './lab-cover.mjs';
import {device,cover,devicePins,keypadPins,actionPin} from './lab-intruder-devices.mjs';
import {deviceLabels,leads} from './lab-intruder-circuit.mjs';

const world=(o,[x,y,z])=>{
 const a=o.angle||0,c=Math.cos(a),s=Math.sin(a);
 return [o.x+(x*c-y*s)*o.scale,o.y+(y*c+x*s)*o.scale,o.z+o.scale*z];
};
function bezier(p,q,r,s){
 return Array.from({length:27},(_,i)=>{
  const t=i/26,u=1-t;
  return p.map((v,k)=>v*u**3+3*q[k]*t*u*u+3*r[k]*t*t*u+s[k]*t**3);
 });
}
function wire(m,a,b,i,full){
 const delta=b[1]-a[1],lift=full?48:15;
 const path=bezier(a,[a[0],a[1]+delta*.42,lift+i*.5],[b[0],b[1]-delta*.38,lift+i*.5],b);
 if(!full){
  for(const j of [0,25])m.tube(path.slice(j,j+2),.89,'#c78848',10);
  m.tube(path.slice(1,-1),1.24,leads[i],12);
 }else m.tube(path,1.18,leads[i],9);
}
export function makeSecurityScene(canvas,kit){
 const gl=view3D(canvas),id=kit.id;
 gl.mesh('board',kit.panel);gl.mesh('lid',m=>kit.lid(m,'normal'));
 const pinsFor=type=>type==='keypad'?keypadPins(id):devicePins[type];
 function render({z,rig,view,overview,inspection,animation,lidOpen=z.stage==='wire'?1:0,detectorOpen=[]}){
  const {stage,leg,devices,links}=z;
  const wood=rig?.wood,work=rig?.active;
  const add=(key,x,y,z=0,scale=1,more={})=>put(key,x,y,scale,{z,...more});
  const colors=i=>leads.slice(0,kit.pins[i].length);
  // Lay individual cores over the enclosure rim, then fan out towards
  // the real screw entries. The appliance end always enters from above.
  function tail(from,pin,k,appliance=false,close=false){
   const key='tail/'+JSON.stringify([from,pin,k,appliance,close]);
   gl.mesh(key,m=>{
    const [x,y,z]=from,[u,v,h]=pin,d=appliance?1:-1;
    const lift=(close?19:appliance?Math.max(18,h+4):29)+k*.65;
    const rim=[x,y+d*(close?3:appliance?5:10),lift];
    const path=bezier(from,[x,y+d*2,z+3],[x,y,lift],rim);
    const span=bezier(rim,[x,y+(v-y)*.68,lift],[u,v-d*(close?4:10),h+6],pin);
    m.tube(path.concat(span.slice(1,-2)),close?.96:1.1,leads[k],10);
    m.tube(span.slice(-3),.75,'#d48d4f',9);
   });
   put(key,0,0,1,{finish:.18});
  }
  const items=[],ports=[],spares=[],targets=[],anchors=[];
  function put(key,x=0,y=0,scale=1,props={}){
   const part={key,x,y,z:0,scale,...props};items.push(part);return part;
  }
  function cabinet(x=0,y=0,scale=1){
   const drop=animation?.kind==='mount'&&animation.i===-1?1-animation.t:0;
   const body=put('board',x,y-drop*24,scale,{z:drop*78});
   const place=(key,x,y,z,scale,props)=>put(key,x,y,scale,{z,...props});
   placeLid(place,'lid',body,kit.width,kit.height,lidOpen);
   return body;
  }
  function lead(a,b,i,full=false){
   const key='lead'+JSON.stringify([a,b,i,full]);
   gl.mesh(key,m=>wire(m,a,b,i,full));put(key,0,0,1,{finish:.19});
  }
  function fit(i,x,y,sc,opened=false,rise=0){
   const t=devices[i],radio=!kit.pins[i].length,key=t+(radio?'-rf':'-back');
   const a=animation?.i===i?animation:null;
   const dz=a?.kind==='mount'?1-a.t:0;
   const obj={x,y,z:rise,scale:sc};
   if(!t)return obj;
   const status=i===2?z.lcd:z.lcd==='off'?'off':z.stage==='walk'&&z.last===i?'zone1':'normal';
   const props={z:rise+dz*65,angle:dz*.26};
   if(!radio||i<2){
    gl.mesh(key,m=>device(m,t,id,radio?[]:deviceLabels(kit,i)));
    put(key,x,y,sc,props);
   }
   if(!opened||a?.kind==='cover'){
    const face=t+':'+status;
    gl.mesh(face,m=>cover(m,t,status,id));
    if(setup&&!work&&detectorOpen[i]){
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
  let width,height,cy=0,slab,focus;
  const runs=[];
  const portrait=canvas.clientHeight>canvas.clientWidth*.91;
  const setup=stage==='setup',wiring=stage==='wire',rf=wiring&&!kit.pins[leg].length;
  const fitted=wood&&(work||setup||overview||rf||!wiring);
  const install=rig?.animation;
  if(install?.kind==='strip'){
   alarmStripDetail(gl,add,install.t,colors(rig.job.board.legs[install.i].device));
   const detail=gl.draw(items,{width:200,height:108,x:0,y:0,pitch:.24,yaw:0,board:{width:392,height:420}});
   return detail&&{...detail,ports:[],spares:[],targets:[],anchors:[],runs:[],portrait,facing:false};
  }
  if(inspection==='panel'){
   width=kit.width*1.14;height=kit.height*1.14;cy=-7;
   cabinet();
   slab={width:kit.width+144,height:kit.height+144};
  }else if(fitted){
   const board=rig.job?.board||alarmLayout(kit,portrait);
   const {devices:boxes,legs}=board;
   slab={width:board.width,height:board.height,x:0,y:0};
   width=board.width*1.09;height=board.height*1.09;
   const pos=boxes[0],placing=setup&&!work;
   const galv=!placing&&rig.job?.boxes;
   if(galv)focus=boxScene(gl,add,rig);
   const bare=galv&&work&&rig.mode!=='terminate';
   const pb=placing&&!rig.panel?{...pos,z:0}:cabinet(pos.x,pos.y,pos.scale);
   if(placing)targets.push({i:-1,obj:pb,box:pos});
   const objs=boxes.slice(1).map((box,i)=>{
    const {x,y,scale}=box;
    const open=(work||wiring)&&kit.pins[i].length>0||z.open===i;
    const wired=galv&&!!kit.pins[i].length;
    const o=(placing&&i===2&&!rig.keypad||bare&&wired)?{...box,z:0}:fit(i,x,y,scale,open,wired?22:0);
    targets.push({i,obj:o,box});
    if(i===leg&&rf&&!work&&!z.wired(i))anchors.push({action:'enrol',point:world(o,[0,0,28]),r:40});
    if(i===2&&stage==='ready'&&!overview)anchors.push({action:'next',point:world(o,actionPin(id)),r:13});
    return o;
   });
   if(!placing){
    for(const [j,l] of legs.entries()){
     // A circuit finished in black mode can still have a paused drawing.
     // Keep its routes intact and fill in missing runs only for the test view.
     const i=l.device,path=rig.job?.paths[j]??(work?null:l.path);
     runs.push(path);
     if(!path)continue;
     const prepared=!work||rig.job.stripped[j];
     const palette=colors(i);
     const depth=galv?39:8,route=mountedRun(path,depth);
     addAlarmCable(gl,add,route,{mounted:true,depth,glands:!!galv,colors:palette,clips:rig.mounts?.clips[j],
      selected:work&&j===rig.selectedRun,dim:work&&j!==rig.selectedRun,strip:prepared?1:0});
     if(!prepared)continue;
     const outlet=(k,reverse=false)=>{
      const p=alarmOutlet(route,k,palette,reverse);
      if(galv)p[2]=10;
      return p;
     };
     for(const k of links[i]){
      const pin=kit.pins[i][k];
      if(lidOpen>.5)tail(outlet(k),world(pb,pin.entry),k);
      if(work||wiring||z.open===i){
       const xy=pinsFor(devices[i])[k];
       tail(outlet(k,true),world(objs[i],[xy[0],-39.1,14.5]),k,true);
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
   const deviceObj=fit(leg,0,42,1,true);
   width=leg===2?151:122;height=194;cy=0;
   slab={width:235,height:270};
   const cable=mountedRun([[0,-36],[0,-13]]),palette=colors(leg);
   if(wood)addAlarmCable(gl,add,cable,{mounted:true,colors:palette,strip:1});
   for(const [j,group] of groups.entries()){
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
    const board=put('board',(split?j*58-29:0)-xx,-52-yy,scale,{angle,clip,z:18-zz});
    for(let n=lo;n<=hi+.01;n+=pitch){
     if(!group.some(p=>Math.abs((vertical?p.y:p.x)-n)<.01)){
      spares.push(world(board,vertical?[l,n,30]:[n,u,30]));
     }
    }
    for(const [index,pin] of group.entries()){
     const i=(split?2*j:0)+index;
     const a=world(board,[pin.x,pin.y,pin.z]),b=world(deviceObj,dp[i]);
     if(at.indexOf(pin)===i)ports.push({point:a,side:'p',i});
     ports.push({point:b,side:'d',i});
     if(links[leg].includes(i)){
      const c=world(board,pin.entry);
      if(at.filter(p=>p.x===pin.x&&p.y===pin.y).length>1)c[0]+=i===1?-1.3:1.3;
      const end=world(deviceObj,[dp[i][0],-39.1,14.5]);
      if(wood){
       tail(alarmOutlet(cable,i,palette),c,i,false,true);
       tail(alarmOutlet(cable,i,palette,true),end,i,true,true);
      }else lead(c,end,i);
     }
    }
   }
  }else if(!overview&&stage==='ready'){
   fit(2,0,0,1);width=162;height=143;cy=-6;
   anchors.push({action:'next',point:actionPin(id),r:8.5});
  }else if(!setup&&!wiring&&!overview){
   const positions=portrait?[[ -53,72],[53,72],[0,-76]]:[[-126,0],[126,0],[0,0]];
   width=portrait?229:358;height=portrait?310:175;
   for(const [i,[x,y]] of positions.entries()){
    const obj=fit(i,x,y,i===2&&portrait?1.13:1,z.open===i);
    if(i<2){
     targets.push({i,obj});
     if(kit.pins[i].length){
      for(const k of links[i]){
       const p=pinsFor(devices[i])[k];
       const end=z.open===i?world(obj,[p[0],-39.5,14.5]):[x+p[0]*.32,y-47,4];
       const a=[x+(i?72:-72)+p[0]*.28,y-185,2];
       lead(a,end,k,true);
      }
     }
    }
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
    for(const k of links[i]){
     const a=kit.pins[i][k],d=pinsFor(devices[i])[k];
     // Keep just two sets of lead meshes, regardless of animation length.
     const start=lidOpen>.34?world(pb,a.entry):[sx+(i-1)*pw*.27+k*4,sy+ph/2-10,4];
     const end=z.wired(i)?world(obj,[d[0]*.35,-50,4]):world(obj,[d[0],-39.5,14.5]);
     if(portrait)lead(start,end,k,true);
     else{
      const key='run'+JSON.stringify([start,end,k]);
      gl.mesh(key,m=>{
       const rail=sx+pw/2+16+(k+5*i)*3;
       const mid=[rail,(start[1]+end[1])/2-23,8];
       const path=bezier(start,[start[0],start[1]+30,43],[rail,start[1]+63,46],mid);
       const bundle=bezier(mid,[rail,y-109,4],[end[0],y-89,8],end);
       m.tube(path.concat(bundle.slice(1)),1.25,leads[k],9);
      });put(key);
     }
    }
   }
   view.cx=cx;
  }
  let x=!wood&&(setup||overview||rf)&&inspection!=='panel'?view.cx||0:0;
  if(install?.kind==='zoom'){
   const f=install.t**2*(3-2*install.t);
   width*=1-.56*f;height*=1-.56*f;
   x+=f*(rig.zoomPoint.x-x);cy+=f*(rig.zoomPoint.y-cy);
  }
  if(focus)({width,height,x,y:cy}=focus);
  const cam={board:slab,width:width/view.zoom,height:height/view.zoom,x,y:cy,dx:view.dx,dy:view.dy,yaw:view.yaw,pitch:view.pitch};
  const result=gl.draw(items,cam);if(!result)return;
  const {project,scale}=result;
  const pos=point=>{const [x,y]=project(point);return {x,y}};
  const facing=Math.cos(view.yaw)*Math.cos(view.pitch)>.16&&!install;
  return {scale,portrait,facing,project,focus,runs:runs.map(path=>path?.map(([x,y])=>project([x,y,4]))),spares:spares.map(pos),
   ports:ports.map(({point,...p})=>({...p,...pos(point)})),
   targets:focus?[]:targets.map(({i,obj:o,box})=>({i,...pos(world(o,[0,0,17])),
    tag:pos(box?[o.x,o.y+(i<0?-1:1)*(box.h/2+22),0]:world(o,[0,71,0])),
    size:scale*o.scale,w:box?.w*scale,h:box?.h*scale})),
   anchors:anchors.map(({point,r,action})=>({action,...pos(point),r:scale*r}))};
 }
 return {render,dispose:gl.dispose};
}
