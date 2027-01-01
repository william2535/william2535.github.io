import {placeLid} from './lab-cover.mjs';
import {mcpPinsFor,mcpBase,mcpFront,mcpTail,mcpKey,placeKey,mcpTrim,placeTrim} from './lab-mcp.mjs';
import * as cfp from './lab-cfp.mjs';
import * as sigma from './lab-sigma.mjs';
import * as s4 from './lab-s4.mjs';
import * as xp from './lab-xp95.mjs';
import * as series from './lab-series65.mjs';
import {curve,run,tail,panelLead} from './lab-routing.mjs';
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
 function wirePoint(p,locations,full=false){
  const [i,k]=p,[x,y,z]=(i?seriesPins:terminals)[k],obj=locations.get(i);
  if(!i)return [obj.x+x*obj.scale,obj.y+(y+(topEntry?-7.3:7.3))*obj.scale,obj.z+(z+.2)*obj.scale];
  const d=Math.hypot(x,y),q=2.4;
  return [obj.x+x*(1-q/d),obj.y+y*(1-q/d),full&&kit.gent?19:full?13:z-2];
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
 function render(state){
  const {zone,mode,leg,focus,view,animation,showAll,blink}=state;
  const {count,mcp}=zone;
  const preview=mode==='setup',study=mode==='study',fitting=mode==='heads',test=mode==='test';
  const open=state.lidOpen??(preview||test?0:1);
  const closed=open<.5;
  const full=showAll||study||preview||test||fitting;
  const returning=loop&&leg===count;
  const cap=mode==='eol'&&!full;
  const items=[],loc=new Map(),targets=[],tags=[];
  const put=(key,x,y,z=0,scale=1,more={})=>{const item={key,x,y,z,scale,...more};items.push(item);return item};
  const addBase=(i,x,y)=>{
   if(preview&&!state.devices[i-1]){loc.set(i,{x,y});return}
   if(i===mcp){loc.set(i,put('mcp-base',x,y));return}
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
   loc.set(0,put('panel',px,py,0,.5));
   const w=loop&&!kit.xfp?(kit.gent?190:220):380,h=topEntry?305:235;
   placeLid(put,zone.fire?'fire':zone.removed&&blink?'fault':'normal',loc.get(0),w,h,open);
   for(let i=1;i<=count;i++)addBase(i,vertical?(i-(count+1)*.5)*dx:(208-total/2)+(i-.5)*dx,vertical?72:0);
   width=vertical?Math.max(282,rack+7):total+12;height=vertical?(topEntry?353:322):(topEntry?215:196);
   if(state.inspection==='panel'){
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
  const covered=i=>i===0?closed:zone.heads.has(i)&&zone.removed!==i&&
    !(animation?.kind==='head'&&animation.i===i&&animation.t<.55);
  function cable(path,line,tip=false){
   const dim=focus>=0&&line!==focus;
   const r=tip?(full?1.55:1.4):(full?1.96:1.65);
   const key='wire/'+JSON.stringify([path[0],path.at(-1),line,dim,r,vertical,tip]);
   gl.mesh(key,m=>{
    if(tip)m.tube(path.slice(0,2),r*.74,'#d49450',10);
    m.tube(tip?path.slice(1):path,r,dim?'#495963':colours[line],12);
   });
   put(key,0,0,0,1,{finish:dim?.04:.17});
  }
  function land(p,line){
   const i=p[0];
   if(full&&covered(i))return;
   cable(i&&i===mcp?mcpTail(loc.get(i),p[1],kit):tail(wirePoint(p,loc,full),loc.get(i),!i,topEntry,full),line,true);
  }
  if(!preview){
   for(const [i,o] of loc)if(i&&i!==mcp&&(!full||!covered(i))&&
    (study||zone.links[i-1].some(Boolean)||zone.links[i]?.some(Boolean)))put('entry',o.x,o.y);
   for(let j=0;j<zone.links.length;j++){
    if(!full&&j!==leg)continue;
    for(const line of [0,1]){
     const pair=linkEnds(kit,count,j,line,mcp);
     if(j&&line)pair[0][1]='com2';
     const ref=zone.links[j][line]||(study?pair:null);
     if(!ref)continue;
     const [a,b]=ref.map(p=>loc.get(p[0]));
     if(!full&&(!j||j===count)){
      // The return view keeps the panel on the same side as the feed.
      const [panel,base]=j?[ref[1],ref[0]]:ref;
      const start=wirePoint(panel,loc);
      const other=terminals[j?(line?'backPlus':'backMinus'):(line?'plus':'minus')];
      const left=terminals[panel[1]][0]<other[0];
      cable(panelLead(start,loc.get(base[0]),left,vertical,topEntry),line,true);
      land(base,line);
      continue;
     }
     cable(run(a,b,line,{vertical,full,first:j===0,back:j===count,count}),line);
     for(const p of ref)land(p,line);
    }
   }
  }
  // Show the incoming pair from the previous station in a close-up.
  if(!full&&leg>0){
   const o=loc.get(leg),d=returning?1:-1;
   const from={x:o.x+(vertical?0:d*117),y:o.y+(vertical?d*116:0)};
   for(const line of [0,1]){
    const ref=zone.links[leg-1][line];if(!ref)continue;
    cable(run(from,o,line,{vertical}),line);
    land(ref[1],line);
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
     if(preview&&!state.devices[i-1])continue;
     if(i===mcp){
      const keyed=animation?.kind==='key';
      const pressed=animation?.kind==='press';
      const active=zone.operated&&(!keyed||animation.t<.60)&&(!pressed||animation.t>=.38);
      const front=put(active?'mcp-active':'mcp-ready',x+lift*15,y-lift*18,lift*65,1,{angle:-.08*lift});
      placeTrim(put,front,kit,keyed?animation.t:0);
      if(keyed)placeKey(put,loc.get(i),kit,animation.t);
      continue;
     }
     put(zone.fire===i?'active':'head',x+lift*45,y-lift*18,lift*66,1,{angle:-.53*turn});
    }
   }
  }
  const close=animation?.close||0;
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
    tool=put('tester',x,y,420*(1-animation.lift));
   }
  }
  const visible=state.inspection==='panel'?items.filter(o=>['panel','normal','fault','fire'].includes(o.key)):items;
  const result=gl.draw(visible,{width:width/view.zoom,height:height/view.zoom,x:cx+view.dx,y:cy+view.dy,yaw,pitch});
  if(!result)return;
  const {project,scale}=result;
  for(const [i,o] of loc){
   if(!full){
    for(const [key,[x,y,z]] of Object.entries(!i?terminals:i===mcp?callPins:seriesPins)){
     const [u,v]=project([o.x+x*o.scale,o.y+y*o.scale,o.z+z*o.scale]);
     const p=[i,key];
     targets.push({id:pairId(p),p,x:u,y:v,r:clamp(scale*(i?4.25:6),8,28)});
    }
   }else if(state.inspection!=='panel'&&(!fitting||!animation||animation.close<.18||animation.i===i)){
    if(smoking&&animation.i!==i||['key','press'].includes(animation?.kind))continue;
    const [x,y]=project([o.x,o.y,i?i===mcp?26:20:12]);
    const [tx,ty]=project([o.x,o.y+(i?kit.gent?70:63:topEntry?91:76),0]);
    const title=i?'Base '+i:kit.short;
    tags.push({i,x,y,tx,ty:smoking?ty+(22-ty)*close:ty,title,r:scale*(i?46:61)});
   }
  }
  return {targets,tags,scale,cup:tool&&projectCup(project,scale,tool,kit.gent)};
 }
 return {render,dispose:gl.dispose};
}
