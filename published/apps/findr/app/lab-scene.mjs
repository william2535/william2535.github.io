import * as cfp from './lab-cfp.mjs';
import * as sigma from './lab-sigma.mjs';
import * as s4 from './lab-s4.mjs';
import * as xp from './lab-xp95.mjs';
import * as series from './lab-series65.mjs';
import {view3D} from './lab-gl.mjs';
import {tester,projectCup} from './lab-smoke.mjs';
import {pairId,pointsFor,cfpKit,linkEnds} from './lab-zone.mjs';
// This exercise uses the brown and blue detector pair. Keep fire LEDs independent.
export const leads=[
 {name:'Brown',mesh:'#ac6535',index:'#ce8b57'},
 {name:'Blue',mesh:'#169be9',index:'#40baff'}
];
const colours=leads.map(lead=>lead.mesh);
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
function curve(control,steps=32){
 const [a,b,c,d]=control;
 return Array.from({length:steps+1},(_,j)=>{
  const t=j/steps,s=1-t;
  return a.map((x,k)=>x*s*s*s+3*s*s*t*b[k]+3*s*t*t*c[k]+t*t*t*d[k]);
 });
}
function capacitor(m){
 m.box(0,0,0,21,9,6,'#d29b1c');
 m.box(0,0,6,20.7,8.6,.35,'#ffd14c');
 m.box(0,-3.4,6.4,19,.3,.03,'#bf8425');
 m.text('EOL',0,.4,6.43,4.4,'#3f3315');
}
// Sigma CP terminals face up. Keep full-size leads off the control plate
// as shown in Man-1078 §6. In portrait they pass behind that plate.
function sigmaFeed(a,b,line,full,vertical){
 const [u,v,z]=a, [x,y]=b;
 const join=(start,...segs)=>segs.reduce((p,[c,d,end])=>
  [...p,...curve([p.at(-1),c,d,end],16).slice(1)],[start]);
 if(full){
  if(vertical){
   const side=line?9:-20;
   const guide=line?clamp(x+37,-58,70):clamp(x-14,-79,-29);
   return join(a,[[u,v-16,25],[u+side,v-20,6],[u+side,v-11,6]],
    [[u+side,v+6,6],[guide,v+43,6],[guide,v+72,7]],
    [[guide,-22,11],[guide,-21,26],[guide,-5,26]],
    [[guide,11,26],[x+(line?40:-11),y-(line?24:21),27],b]);
  }
  const edge=u+(line?115:119), rail=line?-56:-67;
  return join(a,[[u,v-7,21],[u+5,rail,25],[u+18,rail,25]],
   [[u+41,rail,25],[edge-23,rail,25],[edge,rail,25]],
   [[edge+28,rail,25],[x-(line?52:14),y-(line?48:42),22],b]);
 }
 if(vertical){
  const side=line?57:-56;
  return join(a,[[u,v-25,z+4],[side,v-26,z+1],[side,v,30]],
   [[side,v+27,23],[side,-6,24],[side,line?46:16,24]],
   [[side,line?87:31,24],[x+(line?31:-17),y+(line?5:-9),22],b]);
 }
 const rail=v-(line?17:27);
 return join(a,[[u,v-12,z+1],[u+6,rail,z+3],[u+20,rail,z+2]],
  [[u+56,rail,z],[x-(line?40:17),y-(line?76:20),23],b]);
}
function makeLead(m,a,b,line,muted=false,full=false,first=false,vertical=false,topEntry=false){
 const ink=muted?'#495963':colours[line];
 const span=b[0]-a[0];
 const r=full?1.95:1.42;
 let path;
 if(first&&topEntry)path=sigmaFeed(a,b,line,full,vertical);
 else if(full){
  const rail=line?60:-59;
  if(first){
   const [u,v]=a;
   if(vertical){
    const x=line?b[0]-67:b[0]-4;
    const y=line?b[1]+8:b[1]-44;
    path=[...curve([a,[line?u+31:u-15,v+(line?107:61),32],[x,line?-20:-52,31],[x,-10,30]],20),
     ...curve([[x,-10,30],[x,y+8,24],[b[0]-21,y,23],b],22).slice(1)];
   }else{
    const y=line?77:-84;
    const via=[u+(line?24:16),v+(line?86:26),33];
    path=[...curve([a,[u,v+18,23],[via[0]-14,via[1]+3,34],via],18),
     ...curve([via,[via[0]+55,via[1]-4,32],[b[0]-96,y,27],[b[0]-(line?75:54),y,24]],18).slice(1),
     ...curve([[b[0]-(line?75:54),y,24],[b[0]-(line?50:13),y,24],[b[0]-(line?35:5),rail,19],b],14).slice(1)];
   }
  }else{
   const p=a[0]+(b[0]-a[0])*.5;
   path=curve([a,[p-30,rail*(line?.88:.21),22],[p+30,rail*(line?.88:.22),21],b]);
  }
 }else if(first){
  const [x,y,z]=a;
  const via=[x+(line?22:19),y+(line?19:31),z+4];
  if(vertical){
   const side=line?58:-55;
   path=[...curve([a,[x,y+23,z+4],[side,0,28],[side,26,23]],17),
    ...curve([[side,26,23],[side,b[1]+21,21],[b[0]+(line?16:-18),b[1]+(line?11:-6),20],b],19).slice(1)];
  }else{

   path=[...curve([a,[x,y+(line?17:24),z+2],[via[0]-14,via[1],z+4],via],10),
    ...curve([via,[via[0]+(line?47:52),via[1],z+(line?0:9)],[b[0]-(line?27:44),b[1]+(line?13:-11),line?25:48],b],27).slice(1)];
  }
 }else if(vertical){
  const x=line?58:-56;
  path=curve([a,[x,a[1]+16,30],[x,b[1]+(line?10:-29),31],b]);
 }else{
  path=curve([a,[a[0]+Math.abs(span)*.34,a[1]+(line?6:-17),33],[b[0]-Math.abs(span)*.29,b[1]+(line?16:6),30],b]);
 }
 // Keep the exposed tip short even on the longer bends in the overview.
 for(const [i,j] of [[path.length-1,path.length-2],[0,1]]){
  const start=path[i],end=path[j],d=Math.hypot(...start.map((v,k)=>v-end[k]));
  if(d>2.1)path.splice(Math.max(i,j),0,start.map((v,k)=>v+(end[k]-v)*1.8/d));
 }
 m.tube(path.slice(1,-1),r,ink,14);
 for(const j of [0,path.length-2])m.tube(path.slice(j,j+2),r*.76,'#d49450',12);
}
export function makeScene(canvas,kit=cfpKit){
 const loop=kit.loop,topEntry=kit.activeEol;
 const tailX=loop?kit.exitX||49:94;
 const {base,head}=kit.sen?{base:s4.senBase,head:s4.senHead}:kit.gent?s4:loop?xp:series;
 const seriesPins=loop?kit.devicePins:series.seriesPins;
 const {panel,lid,cfpPins,eol=capacitor,blockView,eolColours}=loop?kit:topEntry?sigma:cfp;
 const pins=i=>i?seriesPins:loop?kit.pins:cfpPins;
 function wirePoint(p,locations,full=false){
  const [i,k]=p,[x,y,z]=pins(i)[k],obj=locations.get(i);
  if(!i)return [obj.x+x*obj.scale,obj.y+(y+(topEntry?-7.3:7.3))*obj.scale,obj.z+(z+.2)*obj.scale];
  const d=Math.hypot(x,y),q=2.4;
  return [obj.x+x*(1-q/d),obj.y+y*(1-q/d),full&&kit.gent?19:full?13:z-2];
 }
 const gl=view3D(canvas);
 gl.mesh('base',base);gl.mesh('panel',panel);gl.mesh('head',head);gl.mesh('active',m=>head(m,true));
 for(const key of ['normal','fire','fault'])gl.mesh(key,m=>lid(m,key));
 gl.mesh('end',eol);
 gl.mesh('plinth',m=>{
  m.box(0,0,-.3,92,98,2,'#395264');
  m.box(0,0,1.7,91,97,.8,'#0e1822');
 });
 function render(state){
  const {zone,mode,leg,focus,view,animation,showAll,blink}=state;
  const {count}=zone;
  const preview=mode==='setup',study=mode==='study',fitting=mode==='heads',test=mode==='test';
  const full=showAll||study||preview||test||fitting;
  const returning=loop&&leg===count;
  const cap=mode==='eol'&&!full;
  const items=[],loc=new Map(),targets=[],tags=[];
  const put=(key,x,y,z=0,scale=1,more={})=>{const item={key,x,y,z,scale,...more};items.push(item);return item};
  const addBase=(i,x,y)=>{
   if(loop&&!kit.gent)gl.mesh('address'+i,m=>base(m,i));
   loc.set(i,put(loop&&!kit.gent?'address'+i:'base',x,y));
  };
  let width,height,cx=0,cy=-4;
  const vertical=canvas.clientHeight>canvas.clientWidth*.96;
  if(full){
   const dx=126;
   const rack=dx*count;
   const total=208+rack;
   const px=vertical?0:102-total/2;
   const py=vertical?-81:0;
   const closed=preview||test;
   loc.set(0,put('panel',px,py,0,.5));
   if(closed)put(zone.fire?'fire':zone.removed&&blink?'fault':'normal',px,py,0,.5);
   for(let i=1;i<=count;i++)addBase(i,vertical?(i-(count+1)*.5)*dx:(208-total/2)+(i-.5)*dx,vertical?72:0);
   width=vertical?Math.max(282,rack+7):total+12;height=vertical?(topEntry?353:322):(topEntry?215:196);
   if(test&&state.inspection==='panel'){
    width=loop&&!kit.xfp?179:248;height=topEntry?184:164;cx=px;cy=py-9;
   }else if(fitting&&animation?.kind==='head'&&animation.close){
    const o=loc.get(animation.i);const f=animation.close;
    cx=(o.x+8)*f;cy+=f*(o.y-22);width+=(226-width)*f;height+=(174-height)*f;
   }
   if(loop&&!preview&&state.inspection!=='panel'){
    const f=1-(fitting?animation?.close||0:0);
    height+=f*(vertical?85:45);width+=f*(vertical?86:5);cy+=f*(vertical?12:4);
   }
  }else if(cap){
   addBase(count,0,0);width=150;height=126;cy=-4;
  }else{
   const x=vertical?0:kit.gent?-70:-66,y=vertical?(kit.gent?-68:-62):0;
   width=vertical?kit.gent?145:133:kit.gent?278:261;height=vertical?(kit.gent?299:loop?281:245):(kit.gent?163:loop?150:126);
   if(leg===0||returning){
    const frame=blockView||{scale:2.72,x:68,y:66,z:-54,clip:[-84.2,-83.3,-51.8,-48.9]};
    const {scale,clip}=frame;
    put('plinth',x,y);
    loc.set(0,put('panel',x+frame.x*scale,y+frame.y*scale,frame.z,scale,{clip}));
   }else addBase(leg,x,y);
   addBase(returning?count:leg+1,-x,-y);
  }
  function routed(a,b,line,first){
   const dim=focus>=0&&line!==focus;
   const key='wire/'+JSON.stringify([a,b,line,dim,full,first,vertical]);
   gl.mesh(key,m=>makeLead(m,a,b,line,dim,full,first,vertical,topEntry));put(key,0,0,0,1,{finish:dim?.04:.17});
  }
  if(!preview){
   for(let j=0;j<zone.links.length;j++){
    if(!full&&j!==leg)continue;
    for(const line of [0,1]){
     const basePair=linkEnds(kit,count,j,line);if(j&&line)basePair[0][1]='com2';
     const ref=zone.links[j][line]||(study?basePair:null);
     if(!ref)continue;
     let [a,b]=ref.map(p=>wirePoint(p,loc,full));
     if(loop&&j===count){
      if(!full){routed(b,a,line,true);continue}
      const last=loc.get(count),panel=loc.get(0);
      const dim=focus>=0&&line!==focus;
      if(zone.heads.has(count)&&zone.removed!==count&&!(animation?.kind==='head'&&animation.i===count&&animation.t<.55))a=[last.x+12+line*9,last.y+38,6];
      if(test)b=[panel.x-35+line*10,panel.y+48,5];
      const key='return/'+JSON.stringify([a,b,vertical,line,dim]);
      gl.mesh(key,m=>{
       const bottom=last.y+85+line*10,via=vertical?panel.x+Math.max(125,count*63)+line*8:panel.x+12+line*17;
       const left=[via,bottom,16],right=[last.x-(vertical?10:40),bottom,16];
       const path=vertical?[...curve([a,[a[0],bottom+16,19],[via,bottom+14,18],[via,last.y+36,16]],24),
         ...curve([[via,last.y+36,16],[via,panel.y+39,16],[via,panel.y+14,27],b],28).slice(1)]:
        [...curve([a,[a[0]+16,bottom,14],[right[0]+23,bottom,15],right],16),
         ...curve([right,[right[0]-30,bottom,16],[via+30,bottom,16],left],16).slice(1),
         ...curve([left,[via-51,bottom,20],[b[0],b[1]+34,40],b],16).slice(1)];
       m.tube(path,1.9,dim?'#495963':colours[line],12);
      });put(key,0,0);continue;
     }
     if(full&&(fitting||test)){
      // Only replace a lead end by its entry point once its terminal is covered.
      const covered=k=>k===0?test:
        zone.heads.has(k)&&zone.removed!==k&&!(animation?.kind==='head'&&animation.i===k&&animation.t<.55);
      const left=loc.get(j),right=loc.get(j+1);
      const both=covered(j)&&covered(j+1);
      if(covered(j))a=!j&&vertical?[left.x-(line?13:26),left.y+(topEntry?74:51),3]:
        [left.x+(j?42:tailX),left.y+(line?9:-8),5];
      if(covered(j+1))b=!j&&vertical?[right.x+(line?9:-4),right.y-40,4]:
        [right.x-42,right.y+(line?9:-8),5];
      if(both){
       const key='tail/'+JSON.stringify([a,b,line]);
       const mid=(a[0]+b[0])/2;
       gl.mesh(key,m=>m.tube(curve([a,[mid,a[1],4],[mid,b[1],4],b]),2.1,colours[line],12));
       put(key,0,0);
       continue;
      }
     }
     routed(a,b,line,!j&&(!test));
    }
   }
  }
  // Leads already landed on the left base remain visible at the next step.
  if(!full&&leg>0){
   const src=loc.get(leg);
   for(const line of [0,1]){
    const ref=zone.links[leg-1][line];if(!ref)continue;
    const b=wirePoint(ref[1],loc);
    const a=[src.x+(returning?1:-1)*(vertical?79:109),src.y+(line?39:-12),7];
    const dim=focus>=0&&line!==focus;
    const key='feed/'+JSON.stringify([b,a,line,dim]);
    gl.mesh(key,m=>m.tube(curve([a,[a[0]+(returning?-31:31),a[1]+(line?4:0),24],[b[0]-22,b[1]+(line?16:-7),24],b]),1.34,dim?'#495963':colours[line],12));
    put(key,0,0);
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
   put(key,o.x,o.y,lift);put('end',x,y,5+lift);
  }
  if(full&&(preview||test||fitting)){
   for(let i=1;i<=count;i++){
    const {x,y}=loc.get(i),anim=animation?.kind==='head'&&animation.i===i;
    if(preview||zone.heads.has(i)&&zone.removed!==i||anim){
     const t=anim?animation.t:1;
     const lift=clamp(1-t/.7,0,1),turn=clamp(1-(t-.64)/.36,0,1);
     put(zone.fire===i?'active':'head',x+lift*45,y-lift*18,lift*66,1,{angle:-.53*turn});
    }
   }
  }
  const close=animation?.close||0;
  let yaw=view.yaw,pitch=view.pitch+close*(fitting?.18:0),tool;
  const smoking=animation?.kind==='smoke';
  if(smoking){
   // Swing under the simulated ceiling to keep the selected head, cup
   // and shaft in shot. Retreat before returning to the whole circuit.
   const {x,y}=loc.get(animation.i);
   cx+=(x-12-cx)*close;cy+=(y+166-cy)*close;
   width+=(188-width)*close;height+=(269-height)*close;
   yaw+=(-.17-yaw)*close;pitch+=(-1.03-pitch)*close;
   if(animation.lift){
    gl.mesh('tester',tester);
    tool=put('tester',x,y,420*(1-animation.lift));
   }
  }
  const result=gl.draw(items,{width:width/view.zoom,height:height/view.zoom,x:cx+view.dx,y:cy+view.dy,yaw,pitch});
  if(!result)return;
  const {project,scale}=result;
  for(const [i,o] of loc){
   if(!full){
    for(const [key,[x,y,z]] of Object.entries(pins(i))){
     const [u,v]=project([o.x+x*o.scale,o.y+y*o.scale,o.z+z*o.scale]);
     const p=[i,key];
     targets.push({id:pairId(p),p,x:u,y:v,r:clamp(scale*(i?4.25:6),8,28)});
    }
   }else if(state.inspection!=='panel'&&(!fitting||!animation||animation.close<.18||animation.i===i)){
    if(smoking&&animation.i!==i)continue;
    const [x,y]=project([o.x,o.y,i?20:12]);
    const [tx,ty]=project([o.x,o.y+(i?kit.gent?70:63:topEntry?91:76),0]);
    const title=i?'Base '+i:kit.short;
    tags.push({i,x,y,tx,ty:smoking?ty+(22-ty)*close:ty,title,r:scale*(i?46:61)});
   }
  }
  return {targets,tags,scale,cup:tool&&projectCup(project,scale,tool,kit.gent)};
 }
 return {render,dispose:gl.dispose};
}
