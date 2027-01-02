import {fixingMarks} from './lab-fitting.mjs';
import {view3D} from './lab-gl.mjs';
import {testView,testerLayer} from './lab-test-effects.mjs';
import {freeModels} from './lab-free-models.mjs';
import {outlets,direction,dims,used,findItem,touches} from './lab-free-board.mjs';
import {addGalv,addGland,screwPoints} from './lab-galv.mjs';
import {driverFrame,driverProgress,driverScale} from './lab-driver.mjs';
import {addSheath,mountedRun,smooth} from './lab-sheath.mjs';
import {addAlarmCable,alarmOutlet} from './lab-alarm-cable.mjs';
import {leads} from './lab-intruder-circuit.mjs';
import {looseCore,endId} from './lab-cores.mjs';
import {curve} from './lab-routing.mjs';
import {snipsFrame} from './lab-snips.mjs';

const pair=['#ad6331','#1396e8'];
// Only adjust the temporary render camera when the work would otherwise
// leave the stage. Interpolate about the fitting, preserving yaw and pitch.
export function fittingView(canvas,view,box,t){
 const {clientWidth:w,clientHeight:h}=canvas;
 if(!w||!h||!box||t<=0||t>=1)return view;
 const scale=Math.min(w/view.width,h/view.height);
 const fit=Math.min(scale,w/222,h/192,3.25);
 const {yaw=0,pitch=0,dx=0,dy=0}=view;
 const x=box.x*Math.cos(yaw)+12*Math.sin(yaw);
 const y=box.y*Math.cos(pitch)+Math.sin(pitch)*(box.x*Math.sin(yaw)-12*Math.cos(yaw));
 const u=w/2+dx+scale*x,v=h/2+dy+scale*y;
 // Leave room for the support glove on the left and the full grip to
 // the right of the second screw, even on short landscape viewports.
 const hand=driverScale(fit,{width:w,height:h});
 const a=Math.max(Math.min(w*.38,210*hand),Math.min(w-Math.min(w*.51,310*hand+19*fit),u));
 const b=Math.max(Math.min(h*.27,116*hand),Math.min(h-Math.min(h*.56,218*hand+19*fit),v));
 if(fit===scale&&a===u&&b===v)return view;
 const p=smooth(t,0,.115)*(1-smooth(t,.885,1));
 const ratio=(fit/scale)**p;
 return {...view,width:view.width/ratio,height:view.height/ratio,
  dx:u+(a-u)*p-w/2-scale*ratio*x,dy:v+(b-v)*p-h/2-scale*ratio*y};
}

// Bring the pair through the back of the base and curl it out to the
// clamps. Keep the centre clear for the end-of-line component.
function detectorLead(m,origin,pin,device,line,color){
 const {x,y}=device,u=pin.x-x,v=pin.y-y,r=Math.hypot(u,v);
 const dx=u/r,dy=v/r,side=Math.sign(u)||1;
 const at=(d,z)=>[pin.x-dx*d,pin.y-dy*d,pin.z+z];
 const [a,b]=origin,h=pin.z+4+line*2.6;
 const entry=[x+side*(line?20:17),y+v*.25,h];
 const start=curve([origin,[a,b,h-6],[entry[0]-side*7,entry[1]-7*dy,h],entry],14);
 const end=curve([entry,[entry[0]+side*7,entry[1]+7*dy,h],at(12,1.5),at(7,-1.1)],14);
 const lead=[...start,...end.slice(1)];
 m.tube(lead,1.53,color,14);
 // A narrow reflection follows the insulation over the bend. The exposed
 // copper disappears beneath the pressure plate instead of crossing the head.
 m.tube(lead.slice(7,-1).map(([u,v,z])=>[u-.46,v-.38,z+1.31]),.17,line?'#60bff3':'#ce8856',6);
 m.tube([lead.at(-1),at(4.6,-2.5),at(2.7,-3.4)],.81,'#d58143',12);
 m.tube([at(6.9,-.42),at(4.55,-1.78),at(3.5,-2.45)],.13,'#ffcf88',6);
}
export function freeScene(canvas,kit,alarm){
 const gl=view3D(canvas),models=freeModels(gl,kit,alarm);
 let chamber;
 const jacket=alarm?addAlarmCable:addSheath;
 function render(s,activeRun){
  const {board:b,tool,preview,view,animation:a,power}=s;
  const sheet=dims(b),items=[],pins=[],allPins=[],ports=[],loose=[],landed=[],seen=[],paths=[];
  const put=(key,x,y,z=0,scale=1,extra={})=>items.push({key,x,y,z,scale,...extra});
  fixingMarks(gl,put,b);
  const drive=a?.kind==='drive';
  let driver;
  const exposed=new Set();
  const singlePanel=power&&b.objects.filter(o=>o.type==='panel').length===1;
  function object(o,ghost=false){
   const active=a?.id===o.id;
   const bare=o.type==='smoke'&&o.head===false;
   // Wiring a different detector should leave the other fitted heads
   // in place. Still collect all their pins for the circuit checker.
   const wiring=tool==='wire'&&(o.type!=='smoke'||s.selected===o.id||
    s.drag?.owner===o.id||activeRun&&touches(activeRun,o.id));
   const opening=bare||!power&&(wiring||o.open);
   const moving=active&&(a.kind==='head'||a.kind==='cover'&&!bare);
   const cover=moving?(opening?smooth(a.t):1-smooth(a.t)):Number(!!opening);
   const p=outlets(o);
   if(!ghost){ports.push(...p);seen.push(o)}
   if(o.type==='panel'){
    for(const socket of p){
     if(!used(b,socket.key)&&tool!=='cable')continue;
     const {dir,x,y,key}=socket,[dx,dy]=direction[dir];
     addGland(gl,(k,x,y,z,v,props)=>put(k,x,y,z,v,{...props,ghost:!used(b,key)}),{dir,x:x-dx*26,y:y-dy*26});
    }
   }else{
    const placing=active&&drive;
    const t=placing?a.t*2:0,half=t>=1,phase=t-Number(half);
    const lift=placing?1-smooth(a.t,0,.1):0;
    const turns=placing?[half?1:driverProgress(phase),half?driverProgress(phase):0]:[1,1];
    const x=o.x+lift*14,y=o.y-lift*23;
    const existing=ghost&&findItem(b,o.id);
    const tint=ghost&&(!existing||existing.x!==x||existing.y!==y||existing.box!==o.box||existing.turn!==o.turn);
    addGalv(gl,(k,u,v,z,r,props)=>put(k,u,v,z+52*lift,r,{...props,ghost:tint}),{x,y,type:o.box,turn:o.turn,drive:turns});
    if(placing){
     const screws=screwPoints(o.box,o.turn,turns).map(([u,v,z])=>[x+u,y+v,z+52*lift]);
     driver={point:screws[Number(half)],other:screws[Number(!half)],centre:[x,y,22+52*lift],phase,box:o};
     return;
    }
   }
   const lift=active&&(a.kind==='mount'||a.kind==='base')?1-smooth(a.t,0,.8):0;
   const screws=models.draw(put,{...o,ghost,cover,lift},power,singlePanel,active?a:null);
   if(!ghost){
    const contacts=screws.map(pin=>({...pin,owner:o.id}));
    allPins.push(...contacts);
    if(cover>.5||o.type==='box'){exposed.add(o.id);pins.push(...contacts)}
   }
  }
  for(const o of b.objects)if(o.id!==preview?.id)object(o);
  if(preview)object(preview,true);
  const ends=new Map(ports.map(p=>[p.key,p]));
  const locations=new Map();
  for(const r of b.runs)for(const key of [r.a,r.b]){
   const socket=ends.get(key);
   if(!socket)continue;
   if(!locations.has(socket.owner))locations.set(socket.owner,[]);
   locations.get(socket.owner).push(key);
  }
  loose.drag=s.drag;
  for(const [i,r] of b.runs.entries()){
   paths.push(r.path);
   const colors=alarm?leads.slice(0,r.count):pair;
   const path=mountedRun(r.path,39);
   const stripping=a?.kind==='strip'&&a.i===i;
   jacket(gl,put,path,{colors,mounted:true,glands:true,depth:39,clips:r.clips,
    strip:r.stripped?1:stripping?smooth(a.t,.24,.8):0,selected:s.hints&&r.id===s.selected});
   if(!r.stripped)continue;
   for(const side of [0,1]){
    const key=side?r.b:r.a,port=ends.get(key);
    if(!port)continue;
    const o=findItem(b,port.owner),panel=o.type==='panel';
    if(!exposed.has(o.id))continue;
    const siblings=locations.get(o.id);
    const lane=siblings.indexOf(key)-(siblings.length-1)/2;
    for(const [line,color] of colors.entries()){
     const [x,y]=path.at(side?-1:0),[dx,dy]=direction[port.dir];
     const offset=(line?4.3:-4.3)*(side?-1:1);
     const origin=alarm?alarmOutlet(path,line,colors,!!side):
      [x+dx*2+dy*offset,y+dy*2-dx*offset];
     origin[2]=10;
     const pin=pins.find(q=>q.owner===o.id&&q.id===r.ends[side+':'+line]);
     if(pin){
      const core={run:r.id,line,side};
      landed.push({...core,id:endId(core),owner:o.id,color,label:pin.label});
      const [u,v,z]=pin.entry??[pin.x,pin.y,pin.z];
      const h=Math.max(46,z+10)+line*1.2;
      const detector=o.type==='smoke';
      const id='land/'+JSON.stringify([origin,pin.entry,h,color,detector]);
      gl.mesh(id,m=>{
       if(detector)return detectorLead(m,origin,pin,o,line,color);
       const [x,y]=origin;
       const bend=curve([origin,[x,y,h],[x,v+18,h],[u,v+(v<y?7:-7),z+6]],18);
       m.tube(bend,alarm?1.05:1.45,color,10);
       m.tube([bend.at(-1),[u,v,z],[pin.x,pin.y,pin.z-1]],alarm?.68:.92,'#df9555',10);
      });
      put(id,0,0,0,1,{finish:.15});
      continue;
     }
     const spacing=alarm?11:15;
     looseCore(gl,put,loose,{run:r.id,line,side,color,origin,alarm,panel,object:{...o,z:panel?0:22},count:r.count,
      tipX:(panel?port.x:o.x+lane*(colors.length*spacing+8))+(line-(colors.length-1)/2)*spacing,
      tipY:(panel?port.y+40:o.y+o.h/2+14)+line*2+(panel?lane*8:0)});
    }
   }
  }
  const line=s.route?.preview();
  if(line?.length>1)jacket(gl,put,line,{preview:true});
  const original={...view,grid:!!s.grid,width:sheet.width*1.08/view.zoom,height:sheet.height*1.08/view.zoom,board:sheet,x:0,y:0};
  const target=a&&power&&!alarm&&findItem(b,a.id);
  const cam=driver?fittingView(canvas,original,driver.box,a.t):testView(canvas,original,target,a,gl,items);
  const camera=gl.draw(items,cam);
  if(cam.cup&&!chamber)chamber=testerLayer(canvas,kit);
  chamber?.(camera,camera&&cam.cup,a,power?.alarmId===a?.id);
  if(!camera)return;
  const {scale,project}=camera;
  const runs=paths.map(path=>path.map(([x,y])=>project([x,y,4])));
  const pos=p=>{const [u,v]=project([p.x,p.y,p.z??10]);return {...p,u,v}};
  const geo={scale,project,runs,landed,allPins,ports:ports.map(pos),pins:pins.map(pos),loose:loose.map(c=>{
   const [u,v]=project(c.tip);return {...c,u,v,owner:ends.get(c.side?b.runs.find(r=>r.id===c.run).b:b.runs.find(r=>r.id===c.run).a).owner};
  }),objects:seen.map(pos),effect:''};
  if(driver){
   const [x,y,z]=driver.centre;
   const rim=Array.from({length:40},(_,i)=>{
    const angle=i*Math.PI/20;
    return project([x+35*Math.cos(angle),y+35*Math.sin(angle),z]);
   });
   const viewport={width:canvas.clientWidth,height:canvas.clientHeight};
   geo.effect=driverFrame(...project(driver.point),driver.phase,1,{time:a.t,centre:project(driver.centre),
    other:project(driver.other),rim,viewport,scale});
  }
  if(strippingActive(a)){
   // Extend to the gland in board space, before the camera foreshortens
   // the cable. Both fire and intruder jackets enter at the same height.
   const path=mountedRun(paths[a.i],39);
   if(path.length>1)geo.stripEnds=[path[0],path.at(-1)].map(([x,y])=>project([x,y,10]));
   geo.effect=snipsFrame({wood:true,alarm,animation:a,cores:i=>b.runs[i].count,job:{boxes:true}},geo,canvas);
  }
  return geo;
 }
 return {render,dimensions:models.dimensions,dispose(){chamber?.();gl.dispose()}};
}
function strippingActive(a){return a?.kind==='strip'}
