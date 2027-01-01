import {panel,lid,cfpPins} from './lab-cfp.mjs';
import {base,head,seriesPins} from './lab-series65.mjs';
import {view3D} from './lab-gl.mjs?renderer=2';
import {pairId,pointsFor,group} from './lab-zone.mjs';
// This exercise uses the brown and blue detector pair. Keep fire LEDs independent.
export const leads=[
 {name:'Brown',mesh:'#ac6535',index:'#ce8b57'},
 {name:'Blue',mesh:'#169be9',index:'#40baff'}
];
const colours=leads.map(lead=>lead.mesh);
const pins=i=>i?seriesPins:cfpPins;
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
function makeLead(m,a,b,line,muted=false,full=false,first=false,vertical=false){
 const ink=muted?'#495963':colours[line];
 const span=b[0]-a[0];
 const r=full?1.95:1.42;
 let path;
 if(full){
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
 m.tube(path.slice(1,-1),r,ink,14);
 for(const j of [0,path.length-2])m.tube(path.slice(j,j+2),r*.76,'#d49450',12);
}
function wirePoint(p,locations,full=false){
 const [i,k]=p,[x,y,z]=pins(i)[k],obj=locations.get(i);
 if(!i)return [obj.x+x*obj.scale,obj.y+(y+7.3)*obj.scale,obj.z+(z+.2)*obj.scale];
 const d=Math.hypot(x,y),q=2.4;
 return [obj.x+x*(1-q/d),obj.y+y*(1-q/d),full?13:z-2];
}
export function makeScene(canvas){
 const gl=view3D(canvas);
 gl.mesh('base',base);gl.mesh('panel',panel);gl.mesh('head',head);gl.mesh('active',m=>head(m,true));
 for(const key of ['normal','fire','fault'])gl.mesh(key,m=>lid(m,key));
 gl.mesh('capacitor',capacitor);
 gl.mesh('plinth',m=>{
  m.box(0,0,-.3,92,98,2,'#395264');
  m.box(0,0,1.7,91,97,.8,'#0e1822');
 });
 function render(state){
  const {zone,mode,leg,focus,view,animation,showAll,blink}=state;
  const {count}=zone;
  const preview=mode==='setup',study=mode==='study',fitting=mode==='heads',test=mode==='test';
  const full=showAll||study||preview||test||fitting;
  const cap=mode==='eol'&&!full;
  const items=[],loc=new Map(),targets=[],tags=[];
  const put=(key,x,y,z=0,scale=1,more={})=>{const item={key,x,y,z,scale,...more};items.push(item);return item};
  const addBase=(i,x,y)=>{
   loc.set(i,put('base',x,y));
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
   width=vertical?Math.max(282,rack+7):total+12;height=vertical?322:196;
   if(test&&state.inspection==='panel'){
    width=248;height=164;cx=px;cy=py-9;
   }else if(fitting&&animation?.kind==='head'&&animation.close){
    const o=loc.get(animation.i);const f=animation.close;
    cx=(o.x+8)*f;cy+=f*(o.y-22);width+=(226-width)*f;height+=(174-height)*f;
   }
  }else if(cap){
   addBase(count,0,0);width=150;height=126;cy=-4;
  }else{
   const x=vertical?0:-66,y=vertical?-62:0;
   width=vertical?133:261;height=vertical?245:126;
   if(leg===0){
    const scale=2.72;
    put('plinth',x,y);
    loc.set(0,put('panel',x+68*scale,y+66*scale,-54,scale,{clip:[-84.2,-83.3,-51.8,-48.9]}));
   }else addBase(leg,x,y);
   addBase(leg+1,-x,-y);
  }
  function routed(a,b,line,first){
   const dim=focus>=0&&line!==focus;
   const key='wire/'+JSON.stringify([a,b,line,dim,full,first,vertical]);
   gl.mesh(key,m=>makeLead(m,a,b,line,dim,full,first,vertical));put(key,0,0,0,1,{finish:dim?.04:.17});
  }
  if(!preview){
   for(let j=0;j<count;j++){
    if(!full&&j!==leg)continue;
    for(const line of [0,1]){
     const basePair=pointsFor(j,line);if(j&&line)basePair[0][1]='com2';
     const ref=zone.links[j][line]||(study?basePair:null);
     if(!ref)continue;
     let [a,b]=ref.map(p=>wirePoint(p,loc,full));
     if(full&&(fitting||test)){
      // Only replace a lead end by its entry point once its terminal is covered.
      const covered=k=>k===0?test:
        zone.heads.has(k)&&zone.removed!==k&&!(animation?.i===k&&animation.t<.55);
      const left=loc.get(j),right=loc.get(j+1);
      const both=covered(j)&&covered(j+1);
      if(covered(j))a=!j&&vertical?[left.x-(line?13:26),left.y+51,3]:
        [left.x+(j?42:94),left.y+(line?9:-8),5];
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
    const a=[src.x-(vertical?79:109),src.y+(line?39:-12),7];
    const dim=focus>=0&&line!==focus;
    const key='feed/'+JSON.stringify([b,a,line,dim]);
    gl.mesh(key,m=>m.tube(curve([a,[a[0]+31,a[1]+(line?4:0),24],[b[0]-22,b[1]+(line?16:-7),24],b]),1.34,dim?'#495963':colours[line],12));
    put(key,0,0);
   }
  }
  if((cap||full)&&(zone.eol||study)&&!preview){
   const o=loc.get(count),x=o.x-4,y=o.y+12;
   const legs=zone.eol||[[count,'out'],[count,'com2']];
   const lift=animation?.kind==='cap'?24*(1-animation.t):0;
   const key='eol/'+JSON.stringify(legs);
   gl.mesh(key,m=>{
    for(const [idx,[,k]] of legs.entries()){
     const [u,v]=seriesPins[k],d=Math.hypot(u,v);
     const a=[idx?6:-14,15,8],b=[u*(1-2.6/d),v*(1-2.6/d),13.5];
     m.tube(curve([a,[a[0]+(idx?7:-7),a[1]+3,7],[b[0]*.85,b[1]*.88,11],b]),.72,'#babfc6',10);
    }
   });
   put(key,o.x,o.y,lift);put('capacitor',x,y,5+lift);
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
  const {project,scale}=gl.draw(items,{width:width/view.zoom,height:height/view.zoom,x:cx+view.dx,y:cy+view.dy,yaw:view.yaw,pitch:view.pitch+close*(fitting?.18:0)});
  for(const [i,o] of loc){
   if(!full){
    for(const [key,[x,y,z]] of Object.entries(pins(i))){
     const [u,v]=project([o.x+x*o.scale,o.y+y*o.scale,o.z+z*o.scale]);
     const p=[i,key];
     targets.push({id:pairId(p),p,x:u,y:v,r:clamp(scale*(i?4.25:6),8,28)});
    }
   }else if(state.inspection!=='panel'&&(!fitting||!animation||animation.close<.18||animation.i===i)){
    const [x,y]=project([o.x,o.y,i?20:12]);
    const [tx,ty]=project([o.x,o.y+(i?63:76),0]);
    const title=i?'Base '+i:'CFP Standard';
    tags.push({i,x,y,tx,ty,title,r:scale*(i?46:61)});
   }
  }
  return {targets,tags,scale};
 }
 return {render,dispose:gl.dispose};
}
