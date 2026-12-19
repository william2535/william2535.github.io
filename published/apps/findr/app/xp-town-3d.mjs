/* Marshwick third-person: actual world-space meshes, near-plane clipping, perspective
   projection and a depth-sorted renderer. The road graph is shared with driving physics. */
const near=3.2;
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const colors=new Map();
function tinted(src,depth,light=1){
 if(src.startsWith('rgba')||src.length!==7)return src;
 let p=colors.get(src);
 if(!p){p=[parseInt(src.slice(1,3),16),parseInt(src.slice(3,5),16),parseInt(src.slice(5,7),16)];colors.set(src,p);}
 const fog=clamp((depth-98)/1080,0,.69);
 return 'rgb('+p.map((n,i)=>Math.round(clamp(n*light,0,255)*(1-fog)+[94,104,133][i]*fog)).join(',')+')';
}
function patch(x,y,w,d,z=0){return [[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]];}
function flat(x1,y1,x2,y2,z1,z2){return [[x1,y1,z1],[x2,y2,z1],[x2,y2,z2],[x1,y1,z2]];}
const treeTones=['#547e66','#426b61','#668462','#3c5b50'];
const buildingTones=[['#89766f','#645574','#a38983'],['#6995a3','#40596f','#7ba2aa'],['#a27572','#775477','#b8898b'],['#7d88a6','#505d86','#879db4']];
export function buildTownWorld({width,height,vertical,horizontal,blocks,colliders,lane,stops}){
 const base=[], ground=[], details=[], objects=[], glows=[], signs=[], pools=[], reflections=[];
 const rect=(set,x,y,w,d,color,z=0)=>set.push({v:patch(x,y,w,d,z),color});
 rect(base,-330,-330,width+610,height+580,'#566169');
 rect(base,1143,-30,380,1100,'#246176');rect(base,711,925,810,260,'#2c687d'); // quay and canal
 for(let y=44;y<980;y+=58)for(let x=1160;x<1440;x+=27)if(((x*7+y)%9)>3)rect(ground,x,y,12+(x%11),1.1,'#6899a4',.1);
 for(const [x,y,w,d,kind] of blocks){
  rect(ground,x,y,w,d,kind==='park'||kind==='garden'||kind==='square'?'#526f57':kind==='quay'?'#82796f':'#777d87',.1);
  rect(ground,x+2,y+2,w-4,1,'#adb2ac',.2);
  if(kind==='parking')for(let p=0;p<8;p++)rect(details,x+7+p*23,y+129,1.5,31,'#d2dcdb',.3);
 }
 for(const y of horizontal)rect(ground,22,y-42,1118,84,'#89929b',.15);
 for(const x of vertical)rect(ground,x-42,18,84,908,'#89929b',.16);
 for(const y of horizontal)rect(ground,26,y-lane/2,1112,lane,'#3c4b5d',.17);
 for(const x of vertical)rect(ground,x-lane/2,23,lane,900,'#3c4b5d',.17);
 // Layer road dressing in actual world space, including staggered tarmac patches,
 // carriageway wear, drainage and concrete slab seams.
 for(const y of horizontal)for(const sign of [-1,1]){
  for(let x=33;x<1123;x+=35)if(vertical.every(a=>Math.abs(x-a)>46)){
   rect(details,x,y+sign*37,1.1,4.9,'#56677b',.23);
   rect(details,x+9,y+sign*27,6,.8,'#627485',.232);
   if(x%3===0){
    rect(details,x-3,y+sign*13,24,2.7,'#445467',.24);
    rect(details,x+4,y+sign*11,11,.55,'#728096',.245);
   }
  }
 }
 for(const x of vertical)for(const sign of [-1,1]){
  for(let y=26;y<920;y+=31)if(horizontal.every(a=>Math.abs(y-a)>47)){
   rect(details,x+sign*38,y,4.9,1.1,'#516479',.233);
   rect(details,x+sign*21,y+4,.64,10,'#596b82',.238);
   if(y%3===2)rect(details,x+sign*10,y+9,2,18,'#48596d',.24);
  }
 }
 // Subtle tyre-darkened ribbons stop at junctions.
 const spans=[...vertical,1130],rows=[...horizontal,920];
 for(const y of horizontal)for(let i=0;i<spans.length-1;i++)for(const offset of [-19,-12,12,19]){
  rect(details,spans[i]+37,y+offset,spans[i+1]-spans[i]-70,.8,'#344256',.25);
 }
 for(const x of vertical)for(let i=0;i<rows.length-1;i++)for(const offset of [-19,-12,12,19]){
  rect(details,x+offset,rows[i]+37,.8,rows[i+1]-rows[i]-70,'#344256',.25);
 }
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
 function box(x,y,w,d,h,a,b,roof,{windows=false,neon='',z=0,trim=false,facade='',banner=''}={}){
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
    if(facade){
     decals.push(border(.2,length-.2,2,3.2,'#7a8292'));
     if(h>19)decals.push(border(.25,length-.25,h*.51-.23,h*.51+.15,'#43536b'));
     for(let k=8;k<length-5;k+=17)decals.push(border(k,k+.47,3.1,h-3.1,'#535e75'));
    }
    const columns=Math.max(1,Math.floor(length/12)), pitch=length/columns, rows=Math.max(1,Math.min(5,Math.floor(h/9)));
    for(let row=0;row<rows;row++)for(let i=0;i<columns;i++){
     const s=pitch*i+pitch*.19,e=s+pitch*.57, bottom=4+row*8, top=Math.min(h-4,bottom+4.3);
     if(top<=bottom)continue;
     decals.push(border(s-.55,e+.55,bottom-.45,top+.45,'#3e4459'));
     const warm=((x+y+row*3+i*7)%8)<5;
     decals.push(border(s,e,bottom,top,warm?['#e8bc84','#ead69e','#edb0a1'][(i+row)%3]:'#526579'));
     if(pitch>12)decals.push(border(s+(e-s)*.47,s+(e-s)*.54,bottom,top,'#777584'));
     if(facade)decals.push(border(s-.78,e+.78,bottom-.48,bottom-.22,warm?'#be9e86':'#7b889a'));
    }
   }
   if(banner&&length>45&&ay===y&&by===y){
    const lo=length*.22,hi=length*.77,at=8.1;
    decals.push({...border(lo,hi,at,at+4.6,'#233d51'),label:banner,point:[ax+dx*(lo+hi)/2,ay+dy*(lo+hi)/2,z+at+2.3]});
    decals.push(border(lo,hi,at+4.5,at+4.9,neon||'#f5c694'));
   }
   objects.push({v:flat(ax,ay,bx,by,z,z+h),color:side.c,n:side.n,decals,shade:windows,top:z+h,bottom:z});
  }
  objects.push({v:patch(x,y,w,d,z+h),color:roof,roof:z+h});
 }
 colliders.forEach(([x,y,w,d],i)=>{
  const h=[26,46,38,23,17,20,28,24,18,30,27][i]??32;
  const [a,b,c]=buildingTones[i%buildingTones.length];
  box(x,y,w,d,h,a,b,c,{windows:true,facade:'lined',banner:['MOTOR CLUB','QUAY COFFEE','SIGNAL RECORDS','PARKING','MARKET','BAKERY','CORNER SHOP','OLD DEPOT','GLASSHOUSE','TOWN LIBRARY','BEACON QUAY'][i],neon:['#68e6d1','#ffb490','#a5b9ff','#f5ce9d'][i%4]});
  // Antennas, roof plant, and vents make the skyline vary instead of repeating blocks.
  if(i%3===0)box(x+w*.6,y+d*.47,1.4,1.4,8,'#8ba0b5','#5e6f88','#c1d2dc',{z:h});
  if(i%3===1)box(x+w*.24,y+d*.53,w*.21,d*.23,4.2,'#b6a29c','#726979','#c5b6b0',{z:h});
  if(i%2===0)box(x+w*.31,y+d*.29,w*.21,d*.16,4,'#6d7885','#58687d','#8796a4',{z:h});
 });
 const cityEdges=[[-56,-98], [166,-105],[355,-125],[519,-95],[711,-109],[966,-102],[1161,-95],
  [-94,170],[-120,398],[-125,715],[-93,875],[125,999],[314,1004],[462,998],[633,1004],[1334,315],[1338,660]];
 cityEdges.forEach(([x,y],i)=>{
  const w=52+i%3*13,d=46+i%4*7,h=35+(i*23)%64;
  box(x,y,w,d,h,'#61708c','#56647f','#76849e',{windows:true});
  if(i%2===0)box(x+w*.28,y+d*.2,w*.41,d*.34,12+i%4*3,'#6d7f98','#4d5e7b','#8b97b0',{z:h,trim:true});
  if(i%4===1)box(x+w*.36,y+d*.32,1.8,1.8,13,'#8ba1bd','#677e9b','#cfd4e4',{z:h,trim:true});
 });
 // Additional distant architecture beyond the canal, outside the playable town.
 for(let i=0;i<13;i++){
  const y=12+i*75,x=1450+(i%4)*59,h=36+(i*29)%83;
  box(x,y,32+i%3*13,34+i%4*10,h,'#617396','#4e6185','#8794af',{windows:false,trim:i%3===0});
 }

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
  const long=dx<0?1:-1;
  box(a,b-1,a>0?4.4:3.6,2,1.7,'#8798ac','#657c94','#acbad2',{z:19.9});
  glows.push([a+2.5,b,20.3]);pools.push([a+long*18,b+long*16]);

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
 // World-space wet patches, grouped along the lit road edges.
 for(const y of horizontal)for(let x=71;x<1120;x+=55)if(vertical.every(a=>Math.abs(x-a)>46))reflections.push([x,y-23,0,(x+y)%3]);
 for(const x of vertical)for(let y=72;y<915;y+=61)if(horizontal.every(a=>Math.abs(y-a)>49))reflections.push([x+24,y,1,(x+y)%3]);
 return {base,ground,details,objects,glows,signs,pools,reflections};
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
function sky(ctx,w,h,pitch,heading){
 const g=ctx.createLinearGradient(0,0,0,pitch+25);g.addColorStop(0,'#0f2248');g.addColorStop(.37,'#314b78');g.addColorStop(.70,'#676b94');g.addColorStop(.87,'#9d7d98');g.addColorStop(1,'#edaf91');
 ctx.fillStyle=g;ctx.fillRect(0,0,w,pitch+30);
 ctx.fillStyle='#8393a4';ctx.fillRect(0,pitch,w,h-pitch);
 const haz=ctx.createLinearGradient(0,pitch-17,0,pitch+14);haz.addColorStop(0,'#d99fa800');haz.addColorStop(.44,'#d9a6a166');haz.addColorStop(1,'#adbbc300');ctx.fillStyle=haz;ctx.fillRect(0,pitch-17,w,31);
 const offset=(v)=>((v%1+1)%1)*w;
 for(let i=0;i<4;i++){
  const cloudX=offset(.17+i*.27-heading*.073),cloudY=pitch*(.44+i*.092),r=Math.min(w*.47,420),hr=3+i*3;
  ctx.save();ctx.translate(cloudX,cloudY);ctx.scale(1,hr/r);
  const mist=ctx.createRadialGradient(0,0,0,0,0,r);
  mist.addColorStop(0,i%2?'#e9aaa676':'#aeb7d649');mist.addColorStop(.58,'#d9a5b026');mist.addColorStop(1,'#caa9bb00');
  ctx.fillStyle=mist;ctx.fillRect(-r,-r,r*2,r*2);ctx.restore();
 }
 const moonX=offset(.76-heading*.12),moonY=Math.max(13,pitch*.24),r=Math.min(w,h)*.023;
 const halo=ctx.createRadialGradient(moonX,moonY,r*.62,moonX,moonY,r*4);
 halo.addColorStop(0,'#ffe3b887');halo.addColorStop(1,'#ffe3b800');ctx.fillStyle=halo;ctx.fillRect(moonX-r*4,moonY-r*4,r*8,r*8);
 ctx.beginPath();ctx.arc(moonX,moonY,r,0,Math.PI*2);ctx.fillStyle='#fff1cf';ctx.fill();
 for(let i=0;i<19;i++){const x=(i*113.67)%w,y=3+((i*37)%105)*Math.min(1,(pitch*.55)/105);ctx.fillStyle=i%4?'#c6d7f889':'#ecf4ffb8';ctx.fillRect(x,y,i%5===0?1.4:.8,i%5===0?1.4:.8);}
}
function drawScene(ctx,w,h,car,model,world,camera,{reducedMotion=false,studio=false,quality=1}={}){
 const {x,y,eye,heading}=camera,c=Math.cos(heading),s=Math.sin(heading);
 const focus=Math.min(Math.max(w,h*.88)*(studio?.88:.83),h*(studio?1.1:1.02)),horizon=h*(studio?.29:.40);
 const cam=p=>[(p[1]-y)*c-(p[0]-x)*s,p[2]-eye,(p[0]-x)*c+(p[1]-y)*s];
 const point=p=>[w*.5+p[0]*focus/p[2],horizon-p[1]*focus/p[2]];
 function face(poly){return clip(poly.map(cam)).map(point);}
 function drawnWorld(item){
  const cp=item.v.map(cam);
  if(cp.every(p=>p[2]<near)||cp.every(p=>p[2]>1230))return;
  const edge=(w*.5+4)/focus;
  if(cp.every(p=>p[0]<-edge*p[2])||cp.every(p=>p[0]>edge*p[2]))return;
  const dep=cp.reduce((a,b)=>a+Math.max(b[2],near),0)/cp.length,v=clip(cp).map(point);
  if(v.length<3||v.every(p=>p[0]<-4)||v.every(p=>p[0]>w+4)||v.every(p=>p[1]>h+4))return;
  return {item,dep,v};
 }
 if(studio){
  const shade=ctx.createRadialGradient(w*.5,h*.43,0,w*.5,h*.48,Math.max(w,h)*.69);
  shade.addColorStop(0,'#344768');shade.addColorStop(.52,'#151c30');shade.addColorStop(1,'#070911');ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);
 }else sky(ctx,w,h,horizon,heading);
 for(const group of [world.base,world.ground,world.details])for(const item of group){
  if(group===world.details&&!studio){const p=item.v[0];if(Math.abs(p[0]-x)+Math.abs(p[1]-y)>520*quality)continue;}
  const q=drawnWorld(item);if(q)polygon(ctx,q.v,item.raw?item.color:tinted(item.color,q.dep));
 }
 if(!studio){
  const colours=['#4adacd37','#e494702d','#82a8fb36'];
  for(const [a,b,dir,tone] of world.reflections??[]){
   const q=cam([a,b,.3]);if(q[2]<12||q[2]>180*quality)continue;
   for(let i=0;i<3;i++){
    const f=dir?patch(a-3-i,b+i*4,5+i*2,11+i*4,.31):patch(a+i*5,b-4-i,11+i*4,6+i*2,.31);
    polygon(ctx,face(f),colours[tone]);
   }
  }
 }else{
  // Reflected strip lighting is clipped to the studio floor, not stuck to the viewport.
  for(const [i,col] of ['#a7eaff33','#9ecaee24','#fff0cc35'].entries()){
   const q=face(patch(-29+i*21,-39,7+i*2,77,.14));polygon(ctx,q,col);
  }
 }
 // Streetlights and headlamps paint on the road in perspective, rather than on the HUD.
 for(const [a,b] of world.pools??[]){
  const pp=cam([a,b,.35]);if(pp[2]<21||pp[2]>220)continue;
  const [u,v]=point(pp),r=clamp(focus/pp[2]*25,5,110);
  if(u+r<0||u-r>w||v-r*.36>h)continue;
  ctx.save();ctx.translate(u,v);ctx.scale(1,.30);
  const pool=ctx.createRadialGradient(0,0,0,0,0,r);
  pool.addColorStop(0,'#ffd99f32');pool.addColorStop(.45,'#f5c28622');pool.addColorStop(1,'#e7ab7500');
  ctx.fillStyle=pool;ctx.fillRect(-r,-r,r*2,r*2);ctx.restore();
 }
 // A real ground-space light cone follows the nose and then foreshortens.
 const c1=Math.cos(car.heading),s1=Math.sin(car.heading);
 const inFront=(forward,lateral,z=.41)=>[car.x+c1*forward-s1*lateral,car.y+s1*forward+c1*lateral,z];
 if(!studio){
  const start=point(cam(inFront(18,0))),end=point(cam(inFront(141,0)));
  if(start.every(Number.isFinite)&&end.every(Number.isFinite)){
   const beam=ctx.createLinearGradient(start[0],start[1],end[0],end[1]);
   beam.addColorStop(0,'#ffebb54c');beam.addColorStop(.40,'#ffdea124');beam.addColorStop(1,'#ffdfa200');
   for(const offset of [-3.6,3.6]){
    const light=face([inFront(14,offset-1.8),inFront(150,offset-13),inFront(150,offset+13),inFront(14,offset+1.8)]);
    if(light.length)polygon(ctx,light,beam);
   }
  }
  const brake=face([inFront(-model.l/2,-model.w*.55),inFront(-model.l*.99,-model.w*.77),inFront(-model.l*.99,model.w*.77),inFront(-model.l/2,model.w*.55)]);
  if(brake.length)polygon(ctx,brake,'#f2526531');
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
  let material=item.raw?item.color:tinted(item.color,dep);
  if((item.shade||item.car)&&dep<390){
   const top=Math.min(...v.map(p=>p[1])),bottom=Math.max(...v.map(p=>p[1]));
   if(bottom-top>1){
    const g=ctx.createLinearGradient(0,top,0,bottom);
    g.addColorStop(0,tinted(item.color,dep,item.car?1.41:1.14));
    if(item.car){g.addColorStop(.19,tinted(item.color,dep,1.16));g.addColorStop(.23,tinted(item.color,dep,1.31));}
    g.addColorStop(.34,tinted(item.color,dep,1.02));
    g.addColorStop(1,tinted(item.color,dep,item.car?.71:.78));material=g;
   }
  }
  polygon(ctx,v,material);
  if(item.decals&&dep<410*quality)for(const detail of item.decals){const p=face(detail.v);polygon(ctx,p,tinted(detail.color,dep));if(detail.label&&dep<150)paintLabel(detail,dep);}
  if(item.label&&dep<147)paintLabel(item,dep);
 }
 function paintLabel(item,dep){
   const pp=cam(item.point);
   if(pp[2]>near){const [px,py]=point(pp);ctx.fillStyle='#fff2d8';ctx.font='720 '+clamp(72/Math.sqrt(dep),4,13)+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(item.label,px,py);}
 }
 // Lamp cores stay on their meshed posts. Faint screen glow does not cover the road.
 if(!reducedMotion)for(const g of world.glows){
  const p=cam(g);if(p[2]<14||p[2]>255)continue;const [a,b]=point(p);
  const r=clamp(focus/p[2]*1.8,1.4,11);const v=ctx.createRadialGradient(a,b,1,a,b,r);
  v.addColorStop(0,'#fce2aca8');v.addColorStop(1,'#fce2ac00');ctx.fillStyle=v;ctx.fillRect(a-r,b-r,r*2,r*2);
 }
 const vignette=ctx.createRadialGradient(w*.5,h*.51,Math.min(w,h)*.23,w*.5,h*.5,Math.max(w,h)*.72);
 vignette.addColorStop(0,'#07112000');vignette.addColorStop(.72,'#0913280d');vignette.addColorStop(1,'#08112767');
 ctx.fillStyle=vignette;ctx.fillRect(0,0,w,h);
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
 const body=(points,color,car=false)=>out.push({v:points.map(p),color,car});
 const rings=[[-L,H*tail,base-.72],[-L*.64,H*mid,base],[L*.5,H*shoulder,base-.15],[L,H*nose,base-1.55]];
 for(let i=0;i<rings.length-1;i++){
  const [x,a,z]=rings[i],[u,b,v]=rings[i+1];
  body([[x,-a,z],[u,-b,v],[u,b,v],[x,a,z]],model.ink,true);
  for(const sign of [-1,1]){
   body([[x,sign*a,1.35],[u,sign*b,1.35],[u,sign*b,v],[x,sign*a,z]],sign>0?model.ink:model.surface,true);
   body([[x,sign*(a+.05),1.4],[u,sign*(b+.05),1.4],[u,sign*(b+.05),2.0],[x,sign*(a+.05),2.0]],'#151e2a');
  }
 }
 const [a,b,z]=rings[0],[u,f,v]=rings.at(-1);
 body([[a,-b,1.3],[a,b,1.3],[a,b,z],[a,-b,z]],model.surface,true);
 body([[a-.14,-b*.93,2.06],[a-.14,b*.93,2.06],[a-.14,b*.93,2.84],[a-.14,-b*.93,2.84]],'#202b3a');
 for(const off of [-.69,.69])body([[a-.24,b*(off-.10),1.52],[a-.24,b*(off+.10),1.52],[a-.24,b*(off+.10),1.94],[a-.24,b*(off-.10),1.94]],'#9eaaad');
 body([[u,-f,1.3],[u,f,1.3],[u,f,v],[u,-f,v]],model.ink,true);
 const rx=-L*rear,fx=L*front,back=rx+L*.28,noseglass=fx-L*.22;
 const ww=H*.88,rw=H*(model.body==='van'?.86:.7);
 body([[rx,-ww,base],[back,-rw,roof],[back,rw,roof],[rx,ww,base]],'#385a75',true);
 body([[fx,-ww,base],[fx,ww,base],[noseglass,rw,roof],[noseglass,-rw,roof]],'#7191a9',true);
 for(const sign of [-1,1]){
  body([[rx,sign*ww,base],[fx,sign*ww,base],[noseglass,sign*rw,roof],[back,sign*rw,roof]],'#314f66');
  const xm=(back+noseglass)*.52;
  body([[xm-L*.05,sign*(ww+.05),base+.1],[xm+L*.05,sign*(ww+.05),base+.1],[xm+L*.05,sign*(rw+.05),roof],[xm-L*.05,sign*(rw+.05),roof]],model.surface);
  body([[-L*.81,sign*(H*mid+.1),base-1],[L*.66,sign*(H*shoulder+.1),base-1],[L*.66,sign*(H*shoulder+.1),base-.67],[-L*.81,sign*(H*mid+.1),base-.67]],model.ink);
 }
 body([[back,-rw,roof],[noseglass,-rw,roof],[noseglass,rw,roof],[back,rw,roof]],model.body==='roadster'?'#2d293e':model.ink,true);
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
  body(outer,'#18202a');body(hub,'#8f9eac',true);
  for(let spoke=0;spoke<6;spoke++){
   const q=spoke*Math.PI/3,f=q+.22, rr=r*.53,b=outside+dir*.065;
   body([[wheelX,b,r],[wheelX+Math.cos(q)*rr,b,r+Math.sin(q)*rr],[wheelX+Math.cos(f)*rr,b,r+Math.sin(f)*rr]],'#3a4c5d');
  }
 }
 return out;
}
const cameraGap=(w,h)=>w/h<.72?64:52;
export function drawTownChase(ctx,w,h,car,model,world,{follow,reducedMotion=false,canPlace=()=>true,reset=false,quality=1}={}){
 const state=follow??{},moving=!!(car.speed&&car.drifting);
 const desiredYaw=car.heading+(moving?Math.atan2(Math.sin((car.travel??car.heading)-car.heading),Math.cos((car.travel??car.heading)-car.heading))*.36:0);
 if(!Number.isFinite(state.yaw)||reset||reducedMotion)state.yaw=desiredYaw;
 else state.yaw+=Math.atan2(Math.sin(desiredYaw-state.yaw),Math.cos(desiredYaw-state.yaw))*.12;
 let distance=cameraGap(w,h)+(reducedMotion?0:Math.abs(car.speed)*.065);
 const c=Math.cos(state.yaw),s=Math.sin(state.yaw);
 while(distance>31&&!canPlace(car.x-c*distance,car.y-s*distance,3))distance-=5;
 const x=car.x-c*distance,y=car.y-s*distance,eye=distance*.31+8;
 drawScene(ctx,w,h,car,model,world,{x,y,eye,heading:state.yaw},{reducedMotion,quality});
}
export function buildShowroomWorld(){
 const studio={base:[{v:patch(-180,-180,360,360),color:'#161b27',raw:true}],details:[],ground:[],objects:[],signs:[],glows:[]};
 const floor=(x,y,w,d,colour,z=.05)=>studio.details.push({v:patch(x,y,w,d,z),color:colour,raw:true});
 for(let n=-125;n<=125;n+=13){floor(-128,n,256,.22,'#75849d4d');floor(n,-128,.22,256,'#75849d4d');}
 for(let i=0;i<40;i++){
  const a=i*Math.PI/20,b=(i+1)*Math.PI/20,at=(angle,r,z)=>[Math.cos(angle)*r,Math.sin(angle)*r,z];
  studio.ground.push({v:[[0,0,.11],at(a,29,.11),at(b,29,.11)],color:i%2?'#293248':'#2b354a',raw:true});
  for(const [r,width,colour] of [[28.9,.65,'#e1af64'],[30.3,.16,'#89704e'],[34.9,.2,'#607b99']]){
   studio.details.push({v:[at(a,r,.13),at(a,r+width,.13),at(b,r+width,.13),at(b,r,.13)],color:colour,raw:true});
  }
 }
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6,x=Math.cos(a)*72,y=Math.sin(a)*72,dx=-Math.sin(a),dy=Math.cos(a),pillar=(off,h)=>[x+dx*off,y+dy*off,h];
  studio.objects.push({v:[pillar(-1.2,0),pillar(1.2,0),pillar(1.2,34),pillar(-1.2,34)],color:'#27334a',raw:true});
  studio.objects.push({v:[pillar(-.34,6),pillar(.34,6),pillar(.34,31),pillar(-.34,31)],color:i%3===0?'#ffd596':'#9fdfff',raw:true});
 }
 return studio;
}
export function drawShowroomCar(ctx,w,h,model,world,angle){
 const d=Math.max(32,Math.min(56,Math.sqrt(w/h)*42)),c=Math.cos(angle),s=Math.sin(angle);
 drawScene(ctx,w,h,{x:0,y:0,heading:0,speed:0},model,world,{x:c*d,y:s*d,eye:d*.36,heading:angle+Math.PI},{studio:true,reducedMotion:true});
}
