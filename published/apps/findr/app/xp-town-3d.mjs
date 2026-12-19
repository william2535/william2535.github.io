/* Marshwick first person: actual world-space meshes, near-plane clipping, perspective
   projection and a depth-sorted renderer. The road graph is shared with driving physics. */
const near=3.2;
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const colors=new Map();
function tinted(src,depth,light=1){
 if(src.startsWith('rgba')||src.length!==7)return src;
 let p=colors.get(src);
 if(!p){p=[parseInt(src.slice(1,3),16),parseInt(src.slice(3,5),16),parseInt(src.slice(5,7),16)];colors.set(src,p);}
 const fog=clamp((depth-85)/965,0,.73);
 return 'rgb('+p.map((n,i)=>Math.round(clamp(n*light,0,255)*(1-fog)+[104,116,145][i]*fog)).join(',')+')';
}
function patch(x,y,w,d,z=0){return [[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]];}
function flat(x1,y1,x2,y2,z1,z2){return [[x1,y1,z1],[x2,y2,z1],[x2,y2,z2],[x1,y1,z2]];}
const treeTones=['#507963','#557e70','#617955','#426a55'];
const buildingTones=[['#89766f','#645574','#a38983'],['#6995a3','#40596f','#7ba2aa'],['#a27572','#775477','#b8898b'],['#7d88a6','#505d86','#879db4']];
export function buildTownWorld({width,height,vertical,horizontal,blocks,colliders,lane,stops}){
 const base=[], ground=[], details=[], objects=[], glows=[], signs=[];
 const rect=(set,x,y,w,d,color,z=0)=>set.push({v:patch(x,y,w,d,z),color});
 rect(base,-330,-330,width+610,height+580,'#646d73');
 rect(base,1143,-30,380,1100,'#246176');rect(base,711,925,810,260,'#2c687d'); // quay and canal
 for(let y=44;y<980;y+=58)for(let x=1160;x<1440;x+=27)if(((x*7+y)%9)>3)rect(ground,x,y,12+(x%11),1.1,'#6899a4',.1);
 for(const [x,y,w,d,kind] of blocks){
  rect(ground,x,y,w,d,kind==='park'||kind==='garden'||kind==='square'?'#526f57':kind==='quay'?'#82796f':'#777d87',.1);
  rect(ground,x+2,y+2,w-4,1,'#adb2ac',.2);
  if(kind==='parking')for(let p=0;p<8;p++)rect(details,x+7+p*23,y+129,1.5,31,'#d2dcdb',.3);
 }
 for(const y of horizontal)rect(ground,22,y-42,1118,84,'#a0a0a0',.15);
 for(const x of vertical)rect(ground,x-42,18,84,908,'#a0a0a0',.16);
 for(const y of horizontal)rect(ground,26,y-lane/2,1112,lane,'#515b6a',.17);
 for(const x of vertical)rect(ground,x-lane/2,23,lane,900,'#515b6a',.17);
 for(const y of horizontal)for(let x=35;x<1124;x+=25)if(vertical.every(xx=>Math.abs(x-xx)>54)){
  rect(details,x,y-1,14,1.8,'#eac978',.23);
  rect(details,x,y-33,24,.64,'#aec0c5',.23);rect(details,x,y+33,24,.64,'#aec0c5',.23);
 }
 for(const x of vertical)for(let y=36;y<921;y+=24)if(horizontal.every(yy=>Math.abs(y-yy)>53)){
  rect(details,x-1,y,2,13,'#dfbe72',.24);
  rect(details,x-33,y,.7,23,'#9eaaae',.24);rect(details,x+33,y,.7,23,'#9eaaae',.24);
 }
 for(const x of vertical)for(const y of horizontal)for(let i=0;i<7;i++){
  rect(details,x-28+i*8,y-43,4,12,'#c6ced5',.25);
  rect(details,x+33,y-28+i*8,12,4,'#c6ced5',.25);
 }
 rect(details,1140,5,5,922,'#b3c4c6',.3);rect(details,712,923,430,6,'#acb9bb',.26);
 function box(x,y,w,d,h,a,b,roof,{windows=false,neon='',z=0,trim=false}={}){
  const sides=[
   {a:[x,y],b:[x+w,y],c:a,n:[0,-1]},
   {a:[x+w,y],b:[x+w,y+d],c:b,n:[1,0]},
   {a:[x+w,y+d],b:[x,y+d],c:a,n:[0,1]},
   {a:[x,y+d],b:[x,y],c:b,n:[-1,0]},
  ];
  for(const side of sides){
   const [ax,ay]=side.a,[bx,by]=side.b, [nx,ny]=side.n;
   const length=Math.hypot(bx-ax,by-ay), dx=(bx-ax)/length, dy=(by-ay)/length;
   const border=(s,e,lo,hi,color)=>({v:flat(ax+dx*s,ay+dy*s,ax+dx*e,ay+dy*e,z+lo,z+hi),color});
   const decals=[];
   if(trim||windows){decals.push(border(.25,length-.25,h-3,h-1,neon||'#c3b6b3'));decals.push(border(.25,length-.25,1,2,'#50596b'));}
   if(windows){
    const columns=Math.max(1,Math.floor(length/12)), pitch=length/columns, rows=Math.max(1,Math.min(5,Math.floor(h/9)));
    for(let row=0;row<rows;row++)for(let i=0;i<columns;i++){
     const s=pitch*i+pitch*.19,e=s+pitch*.57, bottom=4+row*8, top=Math.min(h-4,bottom+4.3);
     if(top<=bottom)continue;
     decals.push(border(s-.55,e+.55,bottom-.45,top+.45,'#3e4459'));
     const warm=((x+y+row*3+i*7)%8)<5;
     decals.push(border(s,e,bottom,top,warm?['#e8bc84','#ead69e','#edb0a1'][(i+row)%3]:'#526579'));
     if(pitch>12)decals.push(border(s+(e-s)*.47,s+(e-s)*.54,bottom,top,'#777584'));
    }
   }
   objects.push({v:flat(ax,ay,bx,by,z,z+h),color:side.c,n:side.n,decals});
  }
  objects.push({v:patch(x,y,w,d,z+h),color:roof,roof:z+h});
 }
 colliders.forEach(([x,y,w,d],i)=>{
  const h=[26,46,38,23,17,20,28,24,18,30,27][i]??32;
  const [a,b,c]=buildingTones[i%buildingTones.length];
  box(x,y,w,d,h,a,b,c,{windows:true,neon:['#75dfdf','#ecaa90','#96aafb','#e3b685'][i%4]});
  if(i%2===0)box(x+w*.31,y+d*.29,w*.21,d*.16,4,'#6d7885','#58687d','#8796a4',{z:h});
 });
 const cityEdges=[[-56,-98], [166,-105],[355,-125],[519,-95],[711,-109],[966,-102],[1161,-95],
  [-94,170],[-120,398],[-125,715],[-93,875],[125,999],[314,1004],[462,998],[633,1004],[1334,315],[1338,660]];
 cityEdges.forEach(([x,y],i)=>box(x,y,52+i%3*13,46+i%4*7,35+(i*23)%64,'#61708c','#56647f','#76849e',{windows:true}));
 for(const [x,y] of [[817,178],[843,210],[960,188],[975,256],[855,259],[910,180],[501,450],[626,553],[517,551],[634,443],[169,560],[664,726],[651,779],[481,795],[576,803],[107,817],[333,807],[870,240],[697,790]]){
  box(x-1.2,y-1.2,2.4,2.4,13,'#716157','#62524c','#77635a');
  const r=7,h=12+(x%5),z=7;
  const ring=Array.from({length:7},(_,i)=>{const k=i*Math.PI*2/7;return [x+Math.cos(k)*r,y+Math.sin(k)*r,z+3];});
  for(let i=0;i<ring.length;i++)objects.push({v:[ring[i],ring[(i+1)%ring.length],[x,y,z+h]],color:treeTones[i%treeTones.length]});
 }
 const lampA='#fbd7a7', lampB='#eed2b0';
 for(const x of vertical)for(const y of horizontal)for(const [dx,dy] of [[-47,-50],[48,47]]){
  const a=x+dx,b=y+dy;
  box(a-.6,b-.6,1.2,1.2,20,'#8292a6','#5e6f85','#a6b1c5');
  box(a-1.5,b-1.5,3,3,1.1,lampA,lampB,'#ffe8ab',{z:19.7});
  glows.push([a,b,20.3]);
 }
 // Named placards sit at their actual stops, not in the HUD.
 for(const [label,x,y] of stops){
  const d=7.2,b=y+46,z=5.9,v=flat(x-d,b,x+d,b,z,z+4.1);
  box(x-.47,b-.47,.94,.94,6.6,'#637d8c','#527988','#89a9af');
  signs.push({v,color:'#3f6574',label,point:[x,b,z+2.08]});
 }
 // Square fountain.
 for(let i=0;i<20;i++){
  const p=i*Math.PI/10,q=(i+1)*Math.PI/10,cx=562,cy=493;
  objects.push({v:[[cx+Math.cos(p)*25,cy+Math.sin(p)*25,0],[cx+Math.cos(q)*25,cy+Math.sin(q)*25,0],[cx+Math.cos(q)*25,cy+Math.sin(q)*25,2.5],[cx+Math.cos(p)*25,cy+Math.sin(p)*25,2.5]],color:'#7e96aa'});
  objects.push({v:[[cx,cy,2.55],[cx+Math.cos(p)*25,cy+Math.sin(p)*25,2.55],[cx+Math.cos(q)*25,cy+Math.sin(q)*25,2.55]],color:'#557d93'});
 }
 return {base,ground,details,objects,signs,glows};
}
function clip(points){
 let last=points.at(-1),out=[];
 for(const now of points){
  const a=last[2]>=near,b=now[2]>=near;
  if(a!==b){const t=(near-last[2])/(now[2]-last[2]);out.push([last[0]+(now[0]-last[0])*t,last[1]+(now[1]-last[1])*t,near]);}
  if(b)out.push(now);
  last=now;
 }
 return out;
}
function polygon(ctx,points,fill,stroke='',width=1){
 if(points.length<3)return;
 ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);
 for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);
 ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill();}
 if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
}
function sky(ctx,w,h,pitch){
 const g=ctx.createLinearGradient(0,0,0,pitch+25);g.addColorStop(0,'#142f57');g.addColorStop(.68,'#52658c');g.addColorStop(1,'#b08791');
 ctx.fillStyle=g;ctx.fillRect(0,0,w,pitch+30);
 ctx.fillStyle='#8393a4';ctx.fillRect(0,pitch,w,h-pitch);
 const haz=ctx.createLinearGradient(0,pitch-17,0,pitch+14);haz.addColorStop(0,'#d99fa800');haz.addColorStop(.44,'#d9a6a166');haz.addColorStop(1,'#adbbc300');ctx.fillStyle=haz;ctx.fillRect(0,pitch-17,w,31);
 const moonX=w*.76,moonY=Math.max(13,pitch*.24);ctx.beginPath();ctx.arc(moonX,moonY,Math.min(w,h)*.035,0,Math.PI*2);ctx.fillStyle='#fff1cbb2';ctx.fill();
 for(let i=0;i<19;i++){const x=(i*113.67)%w,y=3+((i*37)%105)*Math.min(1,(pitch*.55)/105);ctx.fillStyle=i%4?'#c6d7f889':'#ecf4ffb8';ctx.fillRect(x,y,i%5===0?1.4:.8,i%5===0?1.4:.8);}
}
function drawScene(ctx,w,h,car,model,world,camera,{reducedMotion=false,studio=false}={}){
 const {x,y,eye,heading}=camera,c=Math.cos(heading),s=Math.sin(heading);
 const focus=Math.min(Math.max(w,h*.88)*(studio?.88:.83),h*(studio?1.1:1.02)),horizon=h*(studio?.29:.40);
 const cam=p=>[(p[1]-y)*c-(p[0]-x)*s,p[2]-eye,(p[0]-x)*c+(p[1]-y)*s];
 const point=p=>[w*.5+p[0]*focus/p[2],horizon-p[1]*focus/p[2]];
 function face(poly){return clip(poly.map(cam)).map(point);}
 function drawnWorld(item){
  const cp=item.v.map(cam);
  if(cp.every(p=>p[2]<near)||cp.every(p=>p[2]>1230))return;
  const dep=cp.reduce((a,b)=>a+Math.max(b[2],near),0)/cp.length,v=clip(cp).map(point);
  if(v.length<3||v.every(p=>p[0]<-4)||v.every(p=>p[0]>w+4)||v.every(p=>p[1]>h+4))return;
  return {item,dep,v};
 }
 if(studio){
  const shade=ctx.createLinearGradient(0,0,0,h);shade.addColorStop(0,'#151c33');shade.addColorStop(.56,'#354865');shade.addColorStop(1,'#111a2b');ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);
 }else sky(ctx,w,h,horizon);
 for(const group of [world.base,world.ground,world.details])for(const item of group){
  const q=drawnWorld(item);if(q)polygon(ctx,q.v,tinted(item.color,q.dep));
 }
 // A real ground-space light cone follows the nose and then foreshortens.
 const c1=Math.cos(car.heading),s1=Math.sin(car.heading);
 const inFront=(forward,lateral,z=.41)=>[car.x+c1*forward-s1*lateral,car.y+s1*forward+c1*lateral,z];
 if(!studio){
  const light=face([inFront(13,-4),inFront(110,-25),inFront(110,20),inFront(13,4)]);
  if(light.length)polygon(ctx,light,'rgba(255,238,185,0.10)');
 }
 const shadows=Array.from({length:16},(_,i)=>{const a=i*Math.PI/8;return inFront(Math.cos(a)*model.l*.65,Math.sin(a)*model.w*.73,.45);});
 polygon(ctx,face(shadows),'rgba(18,25,35,0.34)');
 if(car.drifting&&!studio&&!reducedMotion){
  const hx=Math.cos(car.travel??car.heading),hy=Math.sin(car.travel??car.heading);
  for(let t=1;t<=7;t++){const pp=cam([car.x-hx*t*4+(t%2?hy:-hy)*3,car.y-hy*t*4+(t%2?-hx:hx)*3,1+t*.34]);if(pp[2]<near)continue;const [u,v]=point(pp),a=clamp(focus/pp[2]*(.7+t*.13),2,18);const smoke=ctx.createRadialGradient(u,v,0,u,v,a);smoke.addColorStop(0,'rgba(202,221,227,'+(0.15-t*.011)+')');smoke.addColorStop(1,'rgba(202,221,227,0)');ctx.fillStyle=smoke;ctx.fillRect(u-a,v-a,2*a,2*a);}
 }
 const objects=[];
 for(const item of [...world.objects,...world.signs,...carSolid(car,model)]){
  if(item.roof!==undefined&&eye<=item.roof)continue;
  if(item.n){const [nx,ny]=item.n,p=item.v[0];if((x-p[0])*nx+(y-p[1])*ny<=.02)continue;}
  const q=drawnWorld(item);if(q)objects.push(q);
 }
 for(const {item,dep,v} of objects.sort((a,b)=>b.dep-a.dep)){
  polygon(ctx,v,tinted(item.color,dep));
  if(item.decals&&dep<410)for(const detail of item.decals){const p=face(detail.v);polygon(ctx,p,tinted(detail.color,dep));}
  if(item.label&&dep<147){
   const pp=cam(item.point);
   if(pp[2]>near){const [px,py]=point(pp);ctx.fillStyle='#e4f4f2';ctx.font='700 '+clamp(76/Math.sqrt(dep),5,14)+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(item.label,px,py);}
  }
 }
 // Lamp cores stay on their meshed posts. Faint screen glow does not cover the road.
 if(!reducedMotion)for(const g of world.glows){
  const p=cam(g);if(p[2]<14||p[2]>255)continue;const [a,b]=point(p);
  const r=clamp(focus/p[2]*1.5,1.2,8);const v=ctx.createRadialGradient(a,b,1,a,b,r);
  v.addColorStop(0,'#fce2ac80');v.addColorStop(1,'#fce2ac00');ctx.fillStyle=v;ctx.fillRect(a-r,b-r,r*2,r*2);
 }

}
const hullShapes={
 hatch:[.84,.97,.94,.74,.42,.43,6.4,10.7],
 estate:[.92,1,.94,.83,.52,.52,5.8,10],
 prius:[.91,1,.97,.66,.51,.35,5.4,9.8],
 roadster:[.80,1,.99,.70,.42,.36,4.8,7.4],
 gt:[.87,1,.98,.74,.40,.34,4.9,8.1],
 van:[1,1,1,.92,.65,.34,7.3,13.5],
 pickup:[.96,1,1,.9,.61,.42,7.2,12.2],
};
function carSolid(state,model){
 const [tail,mid,shoulder,nose,rear,front,base,roof]=hullShapes[model.body]??hullShapes.hatch;
 const L=model.l*.5,H=model.w*.5,c=Math.cos(state.heading),s=Math.sin(state.heading);
 const out=[];
 const p=([a,b,z])=>[state.x+c*a-s*b,state.y+s*a+c*b,z];
 const body=(points,color)=>out.push({v:points.map(p),color});
 const rings=[[-L,H*tail,base-.72],[-L*.64,H*mid,base],[L*.5,H*shoulder,base-.15],[L,H*nose,base-1.55]];
 for(let i=0;i<rings.length-1;i++){
  const [x,a,z]=rings[i],[u,b,v]=rings[i+1];
  body([[x,-a,z],[u,-b,v],[u,b,v],[x,a,z]],model.ink);
  for(const sign of [-1,1]){
   body([[x,sign*a,1.35],[u,sign*b,1.35],[u,sign*b,v],[x,sign*a,z]],sign>0?model.ink:model.surface);
   body([[x,sign*(a+.05),1.4],[u,sign*(b+.05),1.4],[u,sign*(b+.05),2.0],[x,sign*(a+.05),2.0]],'#151e2a');
  }
 }
 const [a,b,z]=rings[0],[u,f,v]=rings.at(-1);
 body([[a,-b,1.3],[a,b,1.3],[a,b,z],[a,-b,z]],model.surface);
 body([[u,-f,1.3],[u,f,1.3],[u,f,v],[u,-f,v]],model.ink);
 const rx=-L*rear,fx=L*front,back=rx+L*.28,noseglass=fx-L*.22;
 const ww=H*.88,rw=H*(model.body==='van'?.86:.7);
 body([[rx,-ww,base],[back,-rw,roof],[back,rw,roof],[rx,ww,base]],'#344d65');
 body([[fx,-ww,base],[fx,ww,base],[noseglass,rw,roof],[noseglass,-rw,roof]],'#668397');
 for(const sign of [-1,1]){
  body([[rx,sign*ww,base],[fx,sign*ww,base],[noseglass,sign*rw,roof],[back,sign*rw,roof]],'#314f66');
  const xm=(back+noseglass)*.52;
  body([[xm-L*.05,sign*(ww+.05),base+.1],[xm+L*.05,sign*(ww+.05),base+.1],[xm+L*.05,sign*(rw+.05),roof],[xm-L*.05,sign*(rw+.05),roof]],model.surface);
  body([[-L*.81,sign*(H*mid+.1),base-1],[L*.66,sign*(H*shoulder+.1),base-1],[L*.66,sign*(H*shoulder+.1),base-.67],[-L*.81,sign*(H*mid+.1),base-.67]],model.ink);
 }
 body([[back,-rw,roof],[noseglass,-rw,roof],[noseglass,rw,roof],[back,rw,roof]],model.body==='roadster'?'#2d293e':model.ink);
 if(model.body==='pickup')body([[-L*.9,-H*.7,base+.05],[-L*.64,-H*.7,base+.05],[-L*.64,H*.7,base+.05],[-L*.9,H*.7,base+.05]],'#304052');
 for(const side of [-1,1]){
  const t1=side*b*.58,t2=side*b*.92,l1=side*f*.55,l2=side*f*.88;
  body([[a-.075,t1,z-1.7],[a-.075,t2,z-1.7],[a-.075,t2,z-.35],[a-.075,t1,z-.35]],side===1?'#f45970':'#ff7181');
  body([[u+.075,l1,v-1.37],[u+.075,l2,v-1.37],[u+.075,l2,v-.24],[u+.075,l1,v-.24]],'#fff0b3');
 }
 body([[a-.14,-b*.26,3.2],[a-.14,b*.26,3.2],[a-.14,b*.26,4.12],[a-.14,-b*.26,4.12]],'#b4c2ca');
 const r=model.body==='van'||model.body==='pickup'?2.7:2.37;
 for(const wheelX of [-L*.60,L*.61])for(const dir of [-1,1]){
  const outside=dir*(H*.96+.75),inside=dir*H*.73;
  const outer=[],inner=[],hub=[];
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6,x=Math.cos(a)*r,z=r+Math.sin(a)*r;
   outer.push([wheelX+x,outside,z]);inner.push([wheelX+x,inside,z]);
   hub.push([wheelX+x*.59,outside+dir*.04,r+(z-r)*.59]);
  }
  for(let i=0;i<12;i++)body([inner[i],outer[i],outer[(i+1)%12],inner[(i+1)%12]],i<6?'#131c28':'#202a39');
  body(outer,'#18202a');body(hub,'#8595a6');
 }
 return out;
}
const cameraGap=(w,h)=>w/h<.72?64:52;
export function drawTownChase(ctx,w,h,car,model,world,{follow,reducedMotion=false,canPlace=()=>true,reset=false}={}){
 const state=follow??{},moving=!!(car.speed&&car.drifting);
 const desiredYaw=car.heading+(moving?Math.atan2(Math.sin((car.travel??car.heading)-car.heading),Math.cos((car.travel??car.heading)-car.heading))*.36:0);
 if(!Number.isFinite(state.yaw)||reset||reducedMotion)state.yaw=desiredYaw;
 else state.yaw+=Math.atan2(Math.sin(desiredYaw-state.yaw),Math.cos(desiredYaw-state.yaw))*.12;
 let distance=cameraGap(w,h)+(reducedMotion?0:Math.abs(car.speed)*.065);
 const c=Math.cos(state.yaw),s=Math.sin(state.yaw);
 while(distance>31&&!canPlace(car.x-c*distance,car.y-s*distance,3))distance-=5;
 const x=car.x-c*distance,y=car.y-s*distance,eye=distance*.31+8;
 drawScene(ctx,w,h,car,model,world,{x,y,eye,heading:state.yaw},{reducedMotion});
}
export function buildShowroomWorld(){
 const studio={base:[{v:patch(-260,-260,520,520),color:'#485a70'}],details:[],ground:[],objects:[],signs:[],glows:[]};
 for(let x=-135;x<=135;x+=18){
  studio.details.push({v:patch(-140,x,280,.45,.05),color:'#677c90'},{v:patch(x,-140,.45,280,.05),color:'#677c90'});
 }
 for(let i=0;i<48;i++){
  const a=i*Math.PI/24,b=(i+1)*Math.PI/24;
  studio.ground.push({v:[[0,0,.11],[Math.cos(a)*37,Math.sin(a)*37,.11],[Math.cos(b)*37,Math.sin(b)*37,.11]],color:'#687889'});
  studio.details.push({v:[[Math.cos(a)*37,Math.sin(a)*37,.13],[Math.cos(a)*37.8,Math.sin(a)*37.8,.13],[Math.cos(b)*37.8,Math.sin(b)*37.8,.13],[Math.cos(b)*37,Math.sin(b)*37,.13]],color:'#bac8da'});
 }
 return studio;
}
export function drawShowroomCar(ctx,w,h,model,world,angle){
 const d=Math.max(32,Math.min(56,Math.sqrt(w/h)*42)),c=Math.cos(angle),s=Math.sin(angle);
 drawScene(ctx,w,h,{x:0,y:0,heading:0,speed:0},model,world,{x:c*d,y:s*d,eye:d*.36,heading:angle+Math.PI},{studio:true,reducedMotion:true});
}
