import {isSeated,looseCore} from './lab-cores.mjs?findr_release=pair-10';
import {holdScale,rectBoard} from './lab-gestures.mjs';
import {boxScene} from './lab-boxes.mjs';
import {placeLid} from './lab-cover.mjs';
import {mcpPinsFor,mcpBase,mcpFront,mcpKey,placeKey,mcpTrim,placeTrim} from './lab-mcp.mjs?findr_release=pair-6';
import * as cfp from './lab-cfp.mjs';
import * as sigma from './lab-sigma.mjs';
import * as s4 from './lab-s4.mjs?findr_release=pair-6';
import * as xp from './lab-xp95.mjs?findr_release=pair-6';
import * as series from './lab-series65.mjs';
import {curve} from './lab-routing.mjs';
import {layout} from './lab-first-fix.mjs';
import {guides} from './lab-fixings.mjs';
import {addSheath,mountedRun,smooth,fireEntryDepth} from './lab-sheath.mjs';
import {frontLead,rearLead,rearSpan,quickPairPath} from './lab-dress.mjs?findr_release=pair-3';
import {view3D} from './lab-gl.mjs?findr_release=pair-4';
import {canvas3D} from './lab-canvas.mjs?findr_release=pair-4';
import {tester,projectCup,smokeLayer} from './lab-smoke.mjs';
import {pairId,cfpKit,linkEnds} from './lab-zone.mjs?findr_release=pair-6';
// This exercise uses the brown and blue detector pair. Keep fire LEDs independent.
export const leads=[
 {name:'Brown',mesh:'#ac6535',index:'#ce8b57'},
 {name:'Blue',mesh:'#169be9',index:'#40baff'}
];
const colours=leads.map(lead=>lead.mesh);
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
function capacitor(m){
 m.box(0,0,0,21,9,6,'#d29b1c');
 m.box(0,0,6,20.7,8.6,.35,'#ffd14c');
 m.box(0,-3.4,6.4,19,.3,.03,'#bf8425');
 m.text('EOL',0,.4,6.43,4.4,'#3f3315');
}
export function makeScene(canvas,kit=cfpKit){
 const loop=kit.loop,topEntry=kit.activeEol;
 const {base,head}=kit.sen?{base:s4.senBase,head:s4.senHead}:kit.gent?s4:loop?xp:series;
 const seriesPins=loop?kit.devicePins:series.seriesPins;
 const {panel,lid,cfpPins,eol=capacitor,blockView,eolColours}=loop?kit:topEntry?sigma:cfp;
 const callPins=mcpPinsFor(kit);
 const terminals=loop?kit.pins:cfpPins;
 const bank=blockView||{scale:2.72,x:68,y:66,z:-54,clip:[-84.2,-83.3,-51.8,-48.9]};
 // Size screw outlines by terminal pitch to keep adjacent rings separate.
 const pinX=Object.values(terminals).map(([x])=>x).sort((a,b)=>a-b);
 const radius=.41*Math.min(...pinX.slice(1).map((x,i)=>x-pinX[i]));
 function wirePoint(p,locations,full=false){
  const [i,k]=p,[x,y,z]=(i?seriesPins:terminals)[k],obj=locations.get(i);
  if(!i)return [obj.x+x*obj.scale,obj.y+(y+(topEntry?-7.3:7.3))*obj.scale,obj.z+(z+.2)*obj.scale];
  const d=Math.hypot(x,y),q=2.4;
  return [obj.x+x*(1-q/d),obj.y+y*(1-q/d),full?(kit.gent?19:13):obj.z+z-2];
 }
 const gl=view3D(canvas);
 gl.mesh('mcp-base',m=>mcpBase(m,kit));
 gl.mesh('mcp-ready',m=>mcpFront(m,kit,false));
 gl.mesh('mcp-active',m=>mcpFront(m,kit,true));
 gl.mesh('mcp-trim',m=>mcpTrim(m,kit));
 gl.mesh('mcp-key',m=>mcpKey(m,kit));
 gl.mesh('base',base);gl.mesh('panel',panel);gl.mesh('head',head);gl.mesh('active',m=>head(m,true));
 for(const key of ['normal','fire','fault'])gl.mesh(key,m=>lid(m,key));
 gl.mesh('end',eol);
 gl.mesh('entry',m=>{
  m.cyl(0,0,0,8.7,2.3,'#29313a',8.1,28);
  m.ring(0,0,2.3,6.9,8.1,.74,'#59616a',0,Math.PI*2,28);
 });
 gl.mesh('plinth',m=>{
  m.box(0,0,-.3,92,98,2,'#395264');
  m.box(0,0,1.7,91,97,.8,'#0e1822');
 });
 // Looking straight down the pole hides the inside of the cup. Show a
 // simultaneous side view, leaving the camera and detector in place.
 let scope;
 function sideView(tool,alarm,t,project){
  if(!tool){scope?.box.remove();return}
  const stage=canvas.parentElement;
  if(!scope){
   const box=document.createElement('div'),side=document.createElement('canvas');
   box.className='lsmokedetail';box.append(side);
   side.setAttribute('aria-label','Smoke tester side view');
   const mini=canvas3D(side);
   mini.mesh('head',head);mini.mesh('active',m=>head(m,true));mini.mesh('tester',tester);
   scope={box,mini,fog:smokeLayer(box,kit.gent)};
  }
  const {box,mini,fog}=scope;
  if(!box.isConnected)stage.append(box);
  box.style[project([tool.x,tool.y])[0]>canvas.clientWidth/2?'left':'right']='9px';
  box.style[project([tool.x,tool.y])[0]>canvas.clientWidth/2?'right':'left']='auto';
  const pole={key:'tester',x:0,y:0,z:tool.z};
  const cam=mini.draw([{key:alarm?'active':'head',x:0,y:0,z:0},pole],
    {x:0,y:162,width:164,height:228,pitch:-1.03,yaw:-.17});
  if(cam)fog(projectCup(cam.project,cam.scale,pole,kit.gent),t,alarm);
 }
 function render(state){
  const {zone,mode,leg,focus,view,animation,showAll,blink}=state;
  const {count}=zone;
  const proposal=state.wood&&mode==='place'?state.preview:null;
  const devices=proposal?.devices||state.devices;
  const mcp=proposal?devices.indexOf('mcp')+1:zone.mcp;
  const ghostAt=i=>!!proposal&&(i?devices[i-1]!==state.devices[i-1]:!proposal.i);
  const drop=i=>animation?.kind==='mount'&&animation.i===i?1-smooth(animation.t,0,.78):0;
  const preview=mode==='setup',placing=mode==='place',study=mode==='study'||mode==='detail',fitting=mode==='heads',test=mode==='test';
  const open=state.lidOpen??(preview||test?0:1);
  const closed=open<.5;
  const full=state.wood||showAll||!['wire','eol','detail'].includes(mode);
  const example=preview||study;
  const fixed=state.wood&&!state.resume&&state.job;
  // A Quick Wire circuit on timber is the learner's current circuit.
  // Use the same panel scale, points and connected sections as on black.
  const projected=state.wood&&!fixed&&!example&&!placing;
  const draw=mode==='fix';
  // Share one layout from kit selection through the live exercise. A short
  // landscape viewport has more room beside the cabinet than below it.
  const diagram=!state.wood&&full;
  const verticalLayout=state.wood?!state.landscape:diagram||canvas.clientHeight>canvas.clientWidth*.68;
  let board=fixed?.board||layout(kit,count,verticalLayout,mcp,diagram||projected);
  if(diagram&&canvas.clientWidth>canvas.clientHeight){
   const across=layout(kit,count,false,mcp,true);
   const fit=b=>Math.min(canvas.clientWidth/b.width,canvas.clientHeight/b.height);
   if(fit(across)>fit(board))board=across;
  }
  const paths=example||!fixed?board.legs.map(l=>l.path):fixed?.paths||[];
  const section=['wire','detail'].includes(mode)&&state.wood?leg:state.selectedRun;
  const tagsVisible=state.inspection!=='panel';
  const returning=loop&&leg===count;
  const cap=mode==='eol'&&!full;
  const items=[],loc=new Map(),targets=[],tags=[],loose=[],allPorts=[];
  loose.drag=state.coreDrag;
  let ghost=false;
  const put=(key,x,y,z=0,scale=1,more={})=>{const item={key,x,y,z,scale,ghost,...more};items.push(item);return item};
  const galv=full&&fixed?.boxes;
  const bare=galv&&mode==='boxes';
  const raised=galv&&!bare?22:0;
  const detailFocus=galv?boxScene(gl,put,state):null;
  const addBase=(i,x,y)=>{
   const fitting=mode==='bases'&&animation?.kind==='base'&&animation.i===i;
   if(bare){loc.set(i,{x,y,z:0,scale:1});return}
   if(placing&&!devices[i-1]){loc.set(i,{x,y});return}
   ghost=ghostAt(i)||mode==='bases'&&!galv.list.find(p=>p.id===i)?.mounted&&!fitting;
   if(i!==mcp&&loop&&!kit.gent)gl.mesh('address'+i,m=>base(m,i));
   const lift=fitting?1-smooth(animation.t,0,.84):drop(i);
   const key=i===mcp?'mcp-base':loop&&!kit.gent?'address'+i:'base';
   loc.set(i,put(key,x+lift*14,y-lift*32,raised+lift*65,1,{angle:fitting?-.21*lift:0}));
   ghost=false;
  };
  let terminalBox,width,height,cx=0,cy=-4;
  const pairLayout=!full&&mode==='wire'?state.pairLayout:null;
  const vertical=pairLayout?.vertical??(canvas.clientHeight>canvas.clientWidth*.96);
  const rim=i=>!i?(vertical?49:46):i===mcp?47:kit.gent?57.5:50;
  if(full){
   const {x:px,y:py,w,h,scale=.5}=board.devices[0];
   if(placing&&!state.panel&&!ghostAt(0))loc.set(0,{x:px,y:py});
   else{
    ghost=ghostAt(0);
    const lift=drop(0);
    loc.set(0,put('panel',px+lift*14,py-lift*31,lift*62,scale));
    placeLid(put,zone.fire?'fire':zone.removed&&blink?'fault':'normal',loc.get(0),w/scale,h/scale,ghost?0:open);
    ghost=false;
   }
   for(let i=1;i<=count;i++)addBase(i,board.devices[i].x,board.devices[i].y);
   const space=state.wood?1.1:1;
   const sheet=state.wood?rectBoard(board,state):board;
   width=sheet.width*space;height=sheet.height*space;cy=diagram?0:-5;
   if(!state.wood&&state.inspection==='panel'){
    width=w*1.12;height=h*1.13;cx=px;cy=py;
   }else if(!state.wood&&fitting&&animation?.kind==='head'&&animation.close){
    const o=loc.get(animation.i);const f=animation.close;
    cx=(o.x+8)*f;cy+=f*(o.y-22);width+=(226-width)*f;height+=(174-height)*f;
   }
  }else if(cap){
   addBase(count,0,0);width=150;height=126;cy=-4;
  }else{
   width=vertical?151:332;height=vertical?332:153;
   // Keep the existing scale. At the midpoint the centres are exactly
   // 186 units apart, even after turning the pair or changing the lens.
   const first=returning?0:leg,second=returning?count:leg+1;
   const contact=rim(first)+rim(second);
   let half=93;
   if(pairLayout){
    const t=(pairLayout.spacing-50)/50;
    if(t<0){
     const near=(contact-6)/2;
     half+=(93-near)*t;
    }else if(t>0){
     const fit=Math.min(canvas.clientWidth/width,canvas.clientHeight/height);
     const beyond=(vertical?canvas.clientHeight:canvas.clientWidth)/(2*(fit||1))+20;
     half+=(beyond-93)*t;
    }
   }
   const x=vertical?0:-half,y=vertical?-half:0;
   if(vertical&&pairLayout){
    // Leave the lower screw above the magnifier at the default spacing
    // on short phones. Keep the same origin right through a pinch.
    const scale=Math.min(canvas.clientWidth/width,canvas.clientHeight/height);
    const lower=kit.gent?47.4:loop?43:40.5;
    const limit=first&&loop&&!kit.gent&&first!==mcp?5:13;
    cy=clamp(93+lower+(48-canvas.clientHeight/2)/(scale||1),cy,limit);
   }
   if(leg===0||returning){
    const {scale,clip}=bank;
    terminalBox=put('plinth',x,y);
    loc.set(0,put('panel',x+bank.x*scale,y+bank.y*scale,bank.z,scale,{clip}));
   }else addBase(leg,x,y);
   addBase(second,-x,-y);
   // Ease the second object forwards before the projected rims meet.
   // Allow extra clearance for the address tab and the zoomed panel.
   const tab=vertical&&loop&&!kit.gent&&second!==mcp?16:0;
   const clearance=contact+tab+(first?0:12);
   loc.get(second).z=(first?27:52)*smooth(clearance+14-2*half,0,14);
  }
  const covered=i=>i===0?closed:preview?(state.covers.get(i)||0)<.5:mode!=='progress'&&zone.fitted(i)&&
    !(animation?.kind==='head'&&animation.i===i&&animation.t<.55);
  function cable(path,line,j,tip=false){
   const dim=focus>=0&&line!==focus||diagram&&study&&section>=0&&j!==section;
   const r=tip?1.55:1.96;
   const shape=JSON.stringify([path[0],path.at(-1),line,dim,r,vertical,tip,j,mcp]);
   const key='wire/'+shape;
   gl.mesh(key,m=>{
    if(tip)m.tube(path.slice(0,2),r*.74,'#d49450',10);
    m.tube(tip?path.slice(1):path,r,dim?'#495963':colours[line],12);
   });
   put(key,0,0,0,1,{finish:dim?.04:.17});
  }
  function endpoint(p,reverse){
   const [i,k]=p;
   const box=loc.get(i),call=i!==0&&i===mcp;
   let pin;
   if(call){
    const [x,y,z]=callPins[k];
    pin=[box.x+x,box.y+y+7,z-2+(full?0:box.z)];
   }else pin=wirePoint(p,loc,full);
   return {pin,box:!full&&i===0?terminalBox:box,panel:!i,call,reverse};
  }
  function attach(p,line,entry,reverse,j){
   const i=p[0];
   if(full&&covered(i))return;
   const path=frontLead({...endpoint(p,reverse),entry,line,top:topEntry,wide:kit.gent,full});
   if(galv)for(const q of path)q[2]+=i?6+16*clamp((q[2]-4)/8,0,1):6*clamp((18-q[2])/14,0,1);
   cable(path.reverse(),line,j,true);
  }
  function quickWire(ref,line,j,path){
   const ends=ref.map((p,k)=>endpoint(p,!!k));
   if(!full){
    const [a,b]=ends;
    const dim=focus>=0&&line!==focus;
    const signature=JSON.stringify([a.pin,b.pin,dim,vertical,mcp,j]);
    const key='quick-core/'+line;
    gl.replaceMesh(key,m=>{
     const points=quickPairPath(a,b,vertical,line,kit);
     m.tube(points.slice(1,-1),1.5,dim?'#495963':colours[line],12);
     for(const tip of [points.slice(0,2),points.slice(-2)])m.tube(tip,1.04,'#d49450',10);
    },signature);
    put(key,0,0,0,1,{finish:dim?.04:.17});
    return;
   }
   ends.forEach((end,k)=>{
    if(end.panel)return attach(ref[k],line,path.at(k?-1:0),!!k,j);
    end.path=rearLead({...end,line,kit,full:true});
    end.covered=covered(ref[k][0]);
    if(!end.covered)cable([...end.path].reverse(),line,j,true);
   });
   cable(rearSpan(path,line,ends),line,j);
  }
  if(!cap&&!placing){
   for(let j=0;j<zone.links.length;j++){
    if(!full&&j!==leg)continue;
    const start=j,end=j===count?0:j+1;
    const path=paths[j];
    if(!path||projected&&!zone.links[j].some(Boolean))continue;
    const active=section===j;
    // The drawn centreline ends on the case perimeter. Keep the jacket
    // intact through that entry and fan the pair out inside the enclosure.
    const depth=galv?39:fireEntryDepth;
    const route=state.wood?mountedRun(path,depth):path;
    if(state.wood)addSheath(gl,put,route,{
     mounted:true,depth,glands:!!galv,
     selected:state.hints&&full&&active&&tagsVisible,
     dim:state.hints&&full&&section>=0&&!active,
     clips:example?guides(path):fixed?state.mounts?.clips[j]:[],
     strip:!full||!fixed||example||fixed?.stripped[j]?1:animation?.kind==='strip'&&animation.i===j?smooth(animation.t,.24,.72):0
    });
    if(full&&fixed&&!fixed.stripped[j])continue;
    for(const line of [0,1]){
     const pair=linkEnds(kit,count,j,line,mcp);
     if(j&&line)pair[0][1]='com2';
     const ref=zone.links[j][line]||(example?pair:null);
     // Only the reference supplies example pairs. An unfinished run on
     // the black board has no wire until the learner joins both ends.
     if(!state.wood){
      if(ref)quickWire(ref,line,j,path);
     }else if(ref){
      attach(ref[0],line,route[0],false,j);
      attach(ref[1],line,route.at(-1),true,j);
     }else if(!projected){
      // Before termination show the prepared ends inside the two boxes.
      for(const reverse of [false,true]){
       const i=reverse?end:start;
       if(full&&covered(i))continue;
       const [x,y]=route.at(reverse?-1:0),[a,b]=route.at(reverse?-2:1);
       const dx=Math.sign(x-a),dy=Math.sign(y-b);
       const lane=(line?4.3:-4.3)*(reverse?-1:1);
       const tip=(d,z)=>[x+dx*d-dy*lane,y+dy*d+dx*lane,z];
       const side=Number(reverse),seated=isSeated(fixed,j,line,side);
       if(seated){attach(seated,line,[x,y],reverse,j);continue}
       if(galv){
        looseCore(gl,put,loose,{run:j,line,side,origin:tip(-2,10),object:loc.get(i),panel:!i,count:2,color:colours[line]});
        continue;
       }
       const h=i===0&&full?24:18+raised;
       cable([tip(8,h),tip(5,h),...curve([tip(4,h),tip(0,h),tip(0,galv?14:9),tip(0,galv?10:4)],8)],line,j,true);
      }
     }
    }
   }
   if(draw&&fixed?.draft){
    const path=fixed.preview(state.cursor);
    if(path)addSheath(gl,put,path,{preview:true});
   }
  }
  if(!loop&&(cap||full)&&(zone.eol||study)&&!preview){
   const o=loc.get(count),x=o.x-4,y=o.y+12;
   const legs=zone.eol||[[count,'out'],[count,'com2']];
   const lift=animation?.kind==='cap'?24*(1-animation.t):0;
   const key='eol/'+JSON.stringify(legs);
   gl.mesh(key,m=>{
    for(const [idx,[,k]] of legs.entries()){
     const [u,v]=seriesPins[k],d=Math.hypot(u,v);
     const a=[idx?6:-14,15,8],b=[u*(1-2.6/d),v*(1-2.6/d),13.5];
     m.tube(curve([a,[a[0]+(idx?7:-7),a[1]+3,7],[b[0]*.85,b[1]*.88,11],b]),.72,eolColours?.[idx]||'#babfc6',10);
    }
   });
   put(key,o.x,o.y,raised+lift);put('end',x,y,raised+5+lift);
  }
  if(full&&(preview||test||fitting||placing)){
   for(let i=1;i<=count;i++){
    const {x,y}=loc.get(i),anim=animation?.kind==='head'&&animation.i===i;
    ghost=ghostAt(i)||!!(fixed&&fitting&&!zone.heads.has(i)&&!anim);
    const off=!ghost&&(preview||placing)?state.covers.get(i)||0:0;
    if(off>=1)continue;
    if(preview||placing||ghost||zone.fitted(i)||anim){
     const t=anim?animation.t:1;
     const lift=clamp(1-t/.7,0,1),turn=clamp(1-(t-.64)/.36,0,1);
     if(placing&&!devices[i-1])continue;
     if(i===mcp){
      const keyed=animation?.kind==='key';
      const pressed=animation?.kind==='press';
      const active=zone.operated&&(!keyed||animation.t<.60)&&(!pressed||animation.t>=.38);
      const front=off?placeLid(put,'mcp-ready',loc.get(i),96,96,off):put(active?'mcp-active':'mcp-ready',x+lift*15,y-lift*18,raised+lift*65+drop(i)*65,1,{angle:-.08*lift});
      placeTrim(put,front,kit,keyed?animation.t:0);
      if(keyed)placeKey(put,loc.get(i),kit,animation.t);
      continue;
     }
     if(off){
      const face=placeLid(put,'head',loc.get(i),105,105,off);
      face.angle-=.53*Math.max(0,1-off*3);
      continue;
     }
     put(zone.fire===i?'active':'head',x+lift*45,y-lift*18,raised+lift*66+drop(i)*65,1,{angle:-.53*turn});
    }
   }
  }
  ghost=false;
  const close=state.wood?0:animation?.close||0;
  let yaw=view.yaw,pitch=view.pitch+close*(fitting?.18:0),tool;
  const smoking=animation?.kind==='smoke';
  if(animation?.kind==='key'||animation?.kind==='press'){
   const {x,y}=loc.get(mcp),keyed=animation.kind==='key';
   cx+=(x-cx)*close;cy+=(y+(keyed?(kit.loop?-7:12):-4)-cy)*close;
   width+=((keyed&&kit.loop?142:157)-width)*close;height+=((keyed?(kit.loop?144:170):152)-height)*close;
   yaw+=(-.16-yaw)*close;pitch+=((keyed?.55:.22)-pitch)*close;
  }
  if(smoking){
   // Swing under the simulated ceiling to keep the selected head, cup
   // and shaft in shot. Retreat before returning to the whole circuit.
   const {x,y}=loc.get(animation.i);
   cx+=(x-12-cx)*close;cy+=(y+166-cy)*close;
   width+=(188-width)*close;height+=(269-height)*close;
   yaw+=(-.17-yaw)*close;pitch+=(-1.03-pitch)*close;
   if(animation.lift){
    gl.mesh('tester',tester);
    tool=put('tester',x,y,raised+420*(1-animation.lift));
   }
  }
  if(animation?.kind==='zoom'){
   const a=animation.t,f=a*a*(3-2*a);
   width*=1-.56*f;height*=1-.56*f;
   cx+=(animation.x-cx)*f;cy+=(animation.y-cy)*f;
  }
  if(state.wood)holdScale(view,canvas,width,height);
  const visible=!state.wood&&state.inspection==='panel'?items.filter(o=>['panel','normal','fault','fire'].includes(o.key)):items;
  const slab=full?(state.wood?rectBoard(board,state):{width:board.width,height:board.height,x:0,y:0}):
   {width:vertical?214:386,height:vertical?386:222,x:0,y:0};
  const result=gl.draw(visible,{board:slab,width:width/view.zoom,height:height/view.zoom,x:cx,y:cy,dx:view.dx,dy:view.dy,yaw,pitch,allowTilt:smoking});
  if(!result)return;
  const {project,scale}=result;
  const side=state.wood&&tool&&Math.abs(Math.cos(pitch)*Math.cos(yaw))>.84;
  sideView(side?{...tool,z:tool.z-raised}:null,!!zone.fire,animation?.t,project);
  const facing=smoking||Math.cos(yaw)*Math.cos(pitch)>.16;
  const frames={},terminalsView={};
  const free=galv&&!showAll&&['wire','terminate','strip'].includes(mode);
  const working=state.wood&&!showAll&&['wire','eol','detail'].includes(mode);
  if(facing&&!detailFocus&&animation?.kind!=='zoom')for(const [i,o] of loc){
   const active=!working||(mode==='eol'?i===count:i===leg||i===(returning?0:leg+1));
   if(!full||working||free){
    if(!active&&!free)continue;
    if(mode==='detail'&&!working)continue;
    const cluster=[];
    for(const [key,[x,y,z]] of Object.entries(!i?terminals:i===mcp?callPins:seriesPins)){
     const [u,v]=project([o.x+x*o.scale,o.y+y*o.scale,o.z+z*o.scale]);
     const p=[i,key];
     cluster.push([u,v]);
     const r=scale*(i?4.25:radius*o.scale);
     const pin={id:pairId(p),p,x:u,y:v,r:full?clamp(r,1.2,29):clamp(r,8,28)};
     if(free&&!covered(i))allPorts.push(pin);
     if(mode!=='detail'&&(!full||working&&active))targets.push(pin);
    }
    if((free||working)&&!i){
     // Use the kit's own close-up bounds (including the printed legends)
     // solely as a camera target. Nothing is clipped off the wooden board.
     const [l,t,r,b]=bank.clip;
     const [x,y]=project([o.x+(l+r)*o.scale/2,o.y+(t+b)*o.scale/2,o.z+30*o.scale]);
     const k=scale*o.scale;
     terminalsView[0]={x,y,width:(r-l)*k,height:(b-t)*k,fit:.88};
    }else if((free||working)&&cluster.length){
     const xs=cluster.map(p=>p[0]),ys=cluster.map(p=>p[1]);
     const l=Math.min(...xs),r=Math.max(...xs),a=Math.min(...ys),b=Math.max(...ys);
     const pad=scale*18;
     terminalsView[i]={x:(l+r)/2,y:(a+b)/2,width:r-l+pad,height:b-a+pad};
    }
   }else if(state.inspection!=='panel'&&(!fitting||!animation||animation.close<.18||animation.i===i)){
    if(smoking&&animation.i!==i||['key','press'].includes(animation?.kind))continue;
    const [x,y]=project([o.x,o.y,i?raised+(i===mcp?26:20):12]);
    const box=board.devices[i];
    let [tx,ty]=project([o.x,o.y+(i?box.h/2+23:-box.h/2-21),0]);
    // Labels have a fixed screen size. On short screens alternate them
    // above/below the row and leave the padlock clear of the panel name.
    if(diagram&&!animation&&view.zoom<=1&&!view.dx&&!view.dy&&Math.abs(yaw)<.1&&Math.abs(pitch)<.36){
     const room=canvas.clientWidth>760?40:34;
     const spacing=count>1?scale*(board.devices[2].x-board.devices[1].x):Infinity;
     if(i){
      const above=i%2===0&&spacing<2*room;
      tx=clamp(tx,room,canvas.clientWidth-room);
      ty=y+(above?-1:1)*(box.h*scale/2+Math.max(16,23*scale));
     }else if(ty<46)tx=Math.max(tx,Math.min(105,canvas.clientWidth/2));
     ty=clamp(ty,14,canvas.clientHeight-14);
    }
    const title=i?'Base '+i:kit.short;
    tags.push({i,x,y,tx,ghost:ghostAt(i),ty:smoking?ty+(22-ty)*close:ty,title,r:scale*(i?46:61),w:box.w*scale,h:box.h*scale});
   }
  }
  const runs=full&&tagsVisible&&facing?paths.map(path=>path?.map(([x,y])=>project([x,y,4]))):[];
  if(state.wood)board.devices.forEach(({x,y,w,h},i)=>{
   const [u,v]=project([x,y,i?raised+20:12]);
   frames[i]={x:u,y:v,width:w*scale,height:h*scale};
   if(!i)frames[i].fit=.9;
  });
  return {targets,tags,loose,allPorts,scale,board,project,runs,facing,frames,terminals:terminalsView,focus:detailFocus,cup:tool&&!side&&projectCup(project,scale,tool,kit.gent)};
 }
 return {render,dispose(){scope?.box.remove();scope?.mini.dispose();gl.dispose()}};
}
