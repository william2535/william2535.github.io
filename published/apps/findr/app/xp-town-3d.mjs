/* Marshwick third-person: actual world-space meshes, near-plane clipping, perspective
   projection and a depth-sorted renderer. The road graph is shared with driving physics. */
const near=3.2;
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const colors=new Map();
function tinted(src,depth,light=1){
 if(src.startsWith('rgba')||src.length!==7)return src;
 let p=colors.get(src);
 if(!p){p=[parseInt(src.slice(1,3),16),parseInt(src.slice(3,5),16),parseInt(src.slice(5,7),16)];colors.set(src,p);}
 const fog=clamp((depth-150)/1230,0,.72);
 return 'rgb('+p.map((n,i)=>Math.round(clamp(n*light,0,255)*(1-fog)+[115,131,161][i]*fog)).join(',')+')';
}
function patch(x,y,w,d,z=0){return [[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]];}
function flat(x1,y1,x2,y2,z1,z2){return [[x1,y1,z1],[x2,y2,z1],[x2,y2,z2],[x1,y1,z2]];}
const treeTones=['#547e66','#426b61','#668462','#3c5b50'];
const buildingTones=[['#89766f','#645574','#a38983'],['#6995a3','#40596f','#7ba2aa'],['#a27572','#775477','#b8898b'],['#7d88a6','#505d86','#879db4']];
export function buildTownWorld({width,height,vertical,horizontal,blocks,colliders,lane,stops}){
 const base=[], ground=[], details=[], objects=[], glows=[], signs=[], pools=[], reflections=[], speckle=[];
 const rect=(set,x,y,w,d,color,z=0)=>set.push({v:patch(x,y,w,d,z),color});
 rect(base,-330,-330,width+610,height+580,'#596660');
 rect(base,1143,-30,380,1100,'#246176');rect(base,711,925,810,260,'#2c687d'); // quay and canal
 for(let y=44;y<980;y+=58)for(let x=1160;x<1440;x+=27)if(((x*7+y)%9)>3)rect(ground,x,y,12+(x%11),1.1,'#6899a4',.1);
 for(const [x,y,w,d,kind] of blocks){
  rect(ground,x,y,w,d,kind==='park'||kind==='garden'||kind==='square'?'#526f57':kind==='quay'?'#82796f':'#777d87',.1);
  rect(ground,x+2,y+2,w-4,1,'#adb2ac',.2);
  if(kind==='parking')for(let p=0;p<8;p++)rect(details,x+7+p*23,y+129,1.5,31,'#d2dcdb',.3);
 }
 for(const y of horizontal)rect(ground,22,y-42,1118,84,'#89929b',.15);
 for(const x of vertical)rect(ground,x-42,18,84,908,'#89929b',.16);
 for(const y of horizontal)rect(ground,26,y-lane/2,1112,lane,'#3d4958',.17);
 for(const x of vertical)rect(ground,x-lane/2,23,lane,900,'#3d4958',.17);
 // Asphalt aggregate varies in world space and is sampled only near the camera.
 for(const y of horizontal){const rand=seeded(y+278);for(let i=0;i<175;i++)speckle.push([32+rand()*1090,y+(rand()-.5)*(lane-4),rand()]);}
 for(const x of vertical){const rand=seeded(x+619);for(let i=0;i<145;i++)speckle.push([x+(rand()-.5)*(lane-4),30+rand()*885,rand()]);}
 // Stepped curbs separate the pavement from the darker carriageway.
 for(const y of horizontal)for(const side of [-1,1])for(let i=0;i<vertical.length-1;i++){
  const x=vertical[i]+43,w=vertical[i+1]-vertical[i]-86,a=y+side*36;
  rect(details,x,a,w,1.2,'#aeb3ae',.27);
  objects.push({v:flat(x,a+side*.58,x+w,a+side*.58,0,.48),color:'#65727c'});
 }
 for(const x of vertical)for(const side of [-1,1])for(let i=0;i<horizontal.length-1;i++){
  const y=horizontal[i]+43,d=horizontal[i+1]-horizontal[i]-86,a=x+side*36;
  rect(details,a,y,1.05,d,'#aeb3ae',.27);
 }
 // Grass ribbons and planted islands break up the starting boulevard.
 for(const x of [149,234,326,477,578,674,804,893,1002]){
  const a=horizontal[0]+48,b=horizontal[0]-50;
  rect(ground,x,a,27,7,'#657861',.19);rect(details,x,a-.5,27,1,'#8c9780',.23);
  rect(ground,x,b,19,5,'#6c8066',.18);
 }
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
 // Standalone town-front details, drawn as depth-tested world polygons.
 const shelters=[[177,151],[525,309],[825,604]];
 for(const [x,y] of shelters){
  for(const off of [0,18])box(x+off,y,.85,.85,7.6,'#8d9da4','#617580','#aabbb9');
  box(x-1,y-2,20,6,.9,'#3d6269','#485a72','#aebab4',{z:7.45});
  objects.push({v:flat(x,y+1,x+18,y+1,1.6,7.45),color:'#a9e0e6',glass:true});
  box(x+3,y+2,12,2.4,1.1,'#a7856d','#6e5c58','#c1a181',{z:1.3});
 }
 // Small raised planters soften the straight driving corridor without altering collision geometry.
 for(const [x,y,w] of [[151,149,13],[217,145,11],[325,148,17],[495,145,14],[572,147,10],[671,148,15],
  [149,42,13],[246,43,10],[336,41,15],[785,42,11],[911,42,16]]){
  box(x,y,w,8,1.22,'#c5b7a7','#898684','#776a5f');
  rect(details,x+1,y+1,w-2,6,'#50654d',1.27);
 }
 // Additional distant architecture beyond the canal, outside the playable town.
 for(let i=0;i<13;i++){
  const y=12+i*75,x=1450+(i%4)*59,h=36+(i*29)%83;
  box(x,y,32+i%3*13,34+i%4*10,h,'#617396','#4e6185','#8794af',{windows:false,trim:i%3===0});
 }


 function tree(x,y,scale=1){
  box(x-1*scale,y-1*scale,2*scale,2*scale,13*scale,'#6e665e','#514947','#8b7c6e');
  // Each crown has several overlapping shaded clusters rather than a single cone.
  for(const [dx,dy,z,r] of [[0,0,14,7],[-3,2,13,4.5],[3,1,15,5],[0,-3,17,4.4]]){
   const [a,b,h,k]=[x+dx*scale,y+dy*scale,z*scale,r*scale];
   const ring=Array.from({length:6},(_,i)=>{const p=i*Math.PI/3;return [a+Math.cos(p)*k,b+Math.sin(p)*k,h];});
   for(let i=0;i<ring.length;i++){
    objects.push({v:[ring[i],ring[(i+1)%ring.length],[a-.5*scale,b-.9*scale,h+k*.93]],color:treeTones[i%treeTones.length]});
    objects.push({v:[ring[(i+1)%ring.length],ring[i],[a,b,h-k*.63]],color:'#35564a'});
   }
  }
 }
 for(const [x,y,scale] of [[817,178,1.13],[843,210,.9],[960,188,1.13],[975,256,1],[855,259,1],[910,180,1.2],[501,450,1.1],[626,553,.9],[517,551,.85],[634,443,1.3],[169,560,1.04],[664,726,.96],[651,779,1.2],[481,795,1],[576,803,.84],[107,817,1.25],[333,807,.88],[870,240,1.12],[697,790,1],[157,153,1.14],[229,150,.98],[332,153,1.18],[503,153,.95],[678,154,1.15],[157,46,1.09],[253,47,1],[343,47,1.17],[791,47,.92],[917,47,1.13]])tree(x,y,scale);
 // A shallow waterfront balustrade; warm and cool rail highlights track the camera.
 for(let y=33;y<906;y+=53){
  box(1139.5,y,1.3,2,5.1,'#849bad','#677d8f','#ced1c1');
  if(y<870)box(1140,y,1.2,53,.7,'#c7c8bd','#879ba4','#e1cbb2',{z:4.1});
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
 for(const entity of [...objects,...signs]){
  const points=entity.v;
  const midX=points.reduce((sum,v)=>sum+v[0],0)/points.length,midY=points.reduce((sum,v)=>sum+v[1],0)/points.length;
  entity.bounds=[midX,midY,Math.max(...points.map(v=>Math.hypot(v[0]-midX,v[1]-midY)))];
 }
 return {base,ground,details,objects,glows,signs,pools,reflections,speckle};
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
const atmospheres=new WeakMap();
function cloudTexture(ctx){
 if(atmospheres.has(ctx))return atmospheres.get(ctx);
 const tex=ctx.canvas.ownerDocument?.createElement('canvas')??(typeof OffscreenCanvas==='function'?new OffscreenCanvas(448,112):null);
 if(!tex)return null;
 const W=448,H=112;tex.width=W;tex.height=H;
 const c=tex.getContext('2d');if(!c)return null;
 const rng=seeded(0x4162a6),grid=Array.from({length:7},(_,i)=>{const k=2**(i+2),m=Math.max(2,k>>2);return {k,m,a:Float32Array.from({length:k*(m+1)},rng)}});
 const curve=x=>x*x*(3-2*x);
 function noise(u,v,i){
  const {k,m,a}=grid[i],x=u*k,y=clamp(v,0,1)*m,ix=Math.floor(x),iy=Math.min(m-1,Math.floor(y)),fx=curve(x-ix),fy=curve(y-iy),first=(ix%k+k)%k,next=(first+1)%k;
  const b=a[iy*k+first]*(1-fx)+a[iy*k+next]*fx,t=a[(iy+1)*k+first]*(1-fx)+a[(iy+1)*k+next]*fx;
  return b*(1-fy)+t*fy;
 }
 const rgb=c.createImageData(W,H);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const u=i/W,v=j/H,p=((j*W+i)<<2);
  let n=0,k=.5;for(let t=0;t<6;t++){n+=noise(u,v,t)*k;k*=.51;}
  const wisps=.69+.31*Math.sin(v*27+.8*noise(u,v,2)),a=clamp((n-.42)*3.65,0,.84)*Math.pow(Math.sin(v*Math.PI),.74)*wisps;
  const h=clamp((n-.46)*3.2+.29,0,1);rgb.data[p]=Math.round(112+h*122);rgb.data[p+1]=Math.round(119+h*79);rgb.data[p+2]=Math.round(151+h*53);rgb.data[p+3]=Math.round(a*197);
 }
 c.putImageData(rgb,0,0);atmospheres.set(ctx,tex);return tex;
}
function sky(ctx,w,h,pitch,heading){
 const g=ctx.createLinearGradient(0,0,0,pitch+25);g.addColorStop(0,'#132445');g.addColorStop(.34,'#355982');g.addColorStop(.68,'#727da2');g.addColorStop(.86,'#b293a6');g.addColorStop(1,'#f2bb9e');
 ctx.fillStyle=g;ctx.fillRect(0,0,w,pitch+30);
 ctx.fillStyle='#84919b';ctx.fillRect(0,pitch,w,h-pitch);
 const haz=ctx.createLinearGradient(0,pitch-17,0,pitch+14);haz.addColorStop(0,'#d99fa800');haz.addColorStop(.44,'#d9a6a166');haz.addColorStop(1,'#adbbc300');ctx.fillStyle=haz;ctx.fillRect(0,pitch-17,w,31);
 const offset=(v)=>((v%1+1)%1)*w;
 const cloud=cloudTexture(ctx);
 if(cloud){
  const u=offset(-heading/(Math.PI*2));ctx.drawImage(cloud,u-w,pitch*.17,w,pitch*.83);ctx.drawImage(cloud,u,pitch*.17,w,pitch*.83);
 }
 for(let i=0;i<3;i++){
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
 const wrap=validWrap(model.wrap),texture=wrap&&wrapAtlas(ctx,wrap);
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
 if(!studio&&quality>.52){
  for(const [a,b,k] of world.speckle??[]){
   const da=a-x,db=b-y;if(Math.abs(da)+Math.abs(db)>160*quality)continue;
   const cp=cam([a,b,.28]);if(cp[2]<near||cp[2]>144*quality)continue;
   const [px,py]=point(cp);if(px<0||px>w||py<0||py>h)continue;
   ctx.fillStyle=k>.61?'#bdc8d229':k>.27?'#111e3133':'#e8d1ad21';
   const r=clamp(focus/cp[2]*(.075+k*.14),.44,2.1);ctx.fillRect(px,py,r,r*.65);
  }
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
  if(!studio&&quality<.8&&item.roof===undefined&&!item.n&&!item.car){const a=item.v[0];if(Math.abs(a[0]-x)+Math.abs(a[1]-y)>450)continue;}
  if(item.roof!==undefined&&eye<=item.roof)continue;
  if(item.bounds){
   const [a,b,r]=item.bounds,dx=a-x,dy=b-y,depth=dx*c+dy*s;
   if(depth+r<near||depth-r>1230||Math.abs(dy*c-dx*s)-r>(w*.5/focus)*(depth+r)+3)continue;
  }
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
  if(item.glass){ctx.save();ctx.globalAlpha=.33;polygon(ctx,v,material,'#c0dce3',.48);ctx.restore();}
  else polygon(ctx,v,material);
  if(item.vinyl&&texture){
   const cp=item.v.map(cam);
   if(cp.every(p=>p[2]>near)){
    applyVinyl(ctx,texture,cp.map(point),item.vinyl);
    // Environmental shading goes over the decal so vinyl reads as paint, not a pasted icon.
    const top=Math.min(...v.map(p=>p[1])),bottom=Math.max(...v.map(p=>p[1]));
    if(bottom-top>.8){const g=ctx.createLinearGradient(0,top,0,bottom);
     g.addColorStop(0,'#f8faff35');g.addColorStop(.31,'#deebfa05');g.addColorStop(1,'#07122468');polygon(ctx,v,g);}
   }
  }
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
const wrapCache=new Map();
const wrapKinds=new Set(['solid','two-tone','racing','geometric','gradient','carbon','camo','leopard','prism','checker','dots','flames','circuit','metal','snake']);
const alias={stripes:'racing','racing-stripes':'racing','twin-stripe':'racing','dual-tone':'two-tone',twoTone:'two-tone','oil-slick':'prism',iridescent:'prism',chrome:'metal',marble:'geometric'};
function validWrap(w){
 if(!w||!/^#[\da-f]{6}$/i.test(w.ink||'')||!/^#[\da-f]{6}$/i.test(w.accent||''))return null;
 const pattern=Object.hasOwn(alias,w.pattern)?alias[w.pattern]:w.pattern;
 return {pattern:wrapKinds.has(pattern)?pattern:'solid',ink:w.ink,accent:w.accent};
}
function seeded(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
function wrapAtlas(ctx,wrap){
 const key=wrap.pattern+wrap.ink+wrap.accent;
 if(wrapCache.has(key))return wrapCache.get(key);
 const canvas=ctx.canvas.ownerDocument?.createElement('canvas')??(typeof OffscreenCanvas==='function'?new OffscreenCanvas(384,192):null);
 if(!canvas)return null;
 const w=384,h=192;canvas.width=w;canvas.height=h;
 const c=canvas.getContext('2d');if(!c)return null;
 const {pattern,ink,accent}=wrap, rand=seeded(0x1fbca7);
 c.fillStyle=ink;c.fillRect(0,0,w,h);
 c.fillStyle=accent;
 if(pattern==='racing'){
  for(const y of [h*.445,h*.52])c.fillRect(0,y,w,h*.038);
  c.fillStyle='#faf6e8b0';for(const y of [h*.438,h*.562])c.fillRect(0,y,w,1.2);
 }else if(pattern==='two-tone'){
  c.fillRect(0,0,w,h*.52);c.fillStyle='#ecf5ff9b';c.fillRect(0,h*.52-2,w,2);
 }else if(pattern==='gradient'||pattern==='prism'||pattern==='metal'){
  const g=c.createLinearGradient(0,0,w,h);
  g.addColorStop(0,ink);g.addColorStop(.31,pattern==='metal'?'#d2ecf6':accent);
  g.addColorStop(.54,pattern==='prism'?'#af72dd':ink);
  g.addColorStop(.77,accent);g.addColorStop(1,ink);
  c.fillStyle=g;c.fillRect(0,0,w,h);
  if(pattern==='metal'){c.fillStyle='#e7f3ff4b';for(let y=0;y<h;y+=4)c.fillRect(0,y,w,1);}
 }else if(pattern==='camo'){
  for(let i=0;i<41;i++){
   const x=rand()*w,y=rand()*h,r=8+rand()*21;
   c.save();c.translate(x,y);c.rotate(rand()*7);c.scale(1.25+rand()*.8,.82);
   c.fillStyle=i%3===0?'#233134ab':i%3===1?accent:ink;
   c.beginPath();c.moveTo(-r*.89,-r*.12);c.bezierCurveTo(-r*1.05,-r*.59,-r*.22,-r*.72,r*.05,-r*.40);
   c.bezierCurveTo(r*.22,-r*.19,r*.62,-r*.72,r*.83,-r*.44);c.bezierCurveTo(r*1.16,-r*.03,r*.39,r*.32,r*.55,r*.49);
   c.bezierCurveTo(r*.71,r*.79,-r*.13,r*.85,-r*.23,r*.55);c.bezierCurveTo(-r*.35,r*.21,-r*.76,r*.6,-r*.89,-r*.12);c.closePath();c.fill();c.restore();
  }
 }else if(pattern==='geometric'||pattern==='snake'){
  for(let i=0;i<26;i++){
   const x=rand()*w,y=rand()*h,r=12+rand()*45;
   c.fillStyle=i%3===0?'#14233785':i%3===1?accent:ink;
   c.beginPath();for(let j=0;j<6;j++){const a=j*Math.PI/3+i*.41,f=r*(.52+rand()*.7),px=x+Math.cos(a)*f,py=y+Math.sin(a)*f;
    if(!j)c.moveTo(px,py);else c.lineTo(px,py);}
   c.closePath();c.fill();
  }
  if(pattern==='snake'){c.strokeStyle='#172a406f';for(let y=0;y<h;y+=13)for(let x=0;x<w;x+=16){c.beginPath();c.ellipse(x+(y%2)*8,y,8,5,0,0,Math.PI*2);c.stroke();}}
 }else if(pattern==='leopard'||pattern==='dots'){
  for(let i=0;i<160;i++){
   const x=rand()*w,y=rand()*h,r=2+rand()*6;
   c.fillStyle=accent;c.strokeStyle='#152130b2';c.lineWidth=1.8;
   c.beginPath();c.ellipse(x,y,r,r*.63,rand()*Math.PI,0,Math.PI*2);c.fill();if(pattern==='leopard')c.stroke();
  }
 }else if(pattern==='carbon'||pattern==='checker'){
  const step=pattern==='carbon'?7:22;
  for(let y=0;y<h;y+=step)for(let x=0;x<w;x+=step)if(((x+y)/step)%2===0){
   c.fillStyle=accent;c.fillRect(x,y,step,step);if(pattern==='carbon'){c.fillStyle='#101b299c';c.fillRect(x,y+step*.43,step,step*.34);}
  }
 }else if(pattern==='circuit'){
  c.strokeStyle=accent;c.lineWidth=2;
  for(let i=0;i<38;i++){
   const x=rand()*w,y=rand()*h;c.beginPath();c.moveTo(x,y);c.lineTo(x+15,y);c.lineTo(x+22,y-7);c.lineTo(x+48,y-7);c.stroke();c.beginPath();c.arc(x+48,y-7,2,0,Math.PI*2);c.stroke();
  }
 }else if(pattern==='flames'){
  c.fillStyle=accent;for(let i=0;i<9;i++){
   const y=i*h/9;c.beginPath();c.moveTo(0,y-7);c.bezierCurveTo(96,y+14,89,y-14,201,y);c.bezierCurveTo(96,y+2,130,y+21,0,y+19);c.fill();
  }
 }
 const sheen=c.createLinearGradient(0,0,w,h);
 sheen.addColorStop(0,'#d9eaff20');sheen.addColorStop(.31,'#050b1b00');sheen.addColorStop(.47,'#f1f9ff5e');sheen.addColorStop(.54,'#e5f0ff00');sheen.addColorStop(1,'#060e236a');
 c.fillStyle=sheen;c.fillRect(0,0,w,h);
 wrapCache.set(key,canvas);
 if(wrapCache.size>20)wrapCache.delete(wrapCache.keys().next().value);
 return canvas;
}
function textureTriangle(ctx,texture,p,src){
 const [x0,y0]=p[0],[x1,y1]=p[1],[x2,y2]=p[2];
 const [[s0,t0],[s1,t1],[s2,t2]]=src;
 const det=(s1-s0)*(t2-t0)-(s2-s0)*(t1-t0);
 if(Math.abs(det)<.025)return;
 const a=((x1-x0)*(t2-t0)-(x2-x0)*(t1-t0))/det,b=((y1-y0)*(t2-t0)-(y2-y0)*(t1-t0))/det;
 const c=((s1-s0)*(x2-x0)-(s2-s0)*(x1-x0))/det,d=((s1-s0)*(y2-y0)-(s2-s0)*(y1-y0))/det;
 ctx.save();ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.lineTo(x2,y2);ctx.closePath();ctx.clip();
 ctx.transform(a,b,c,d,x0-a*s0-c*t0,y0-b*s0-d*t0);ctx.drawImage(texture,0,0);ctx.restore();
}
function applyVinyl(ctx,texture,points,uv){
 if(!texture||points.length!==uv.length)return;
 const tex=uv.map(([u,v])=>[clamp(u,0,1)*texture.width,clamp(v,0,1)*texture.height]);
 for(let i=1;i<points.length-1;i++)textureTriangle(ctx,texture,[points[0],points[i],points[i+1]],[tex[0],tex[i],tex[i+1]]);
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
 const paint=validWrap(model.wrap);
 const body=(points,color,car=false,surface='')=>{
  const vinyl=surface?points.map(([x,y,z])=>{
   if(surface==='top')return [.5+x/(L*2),paint?.pattern==='two-tone'?.24+y/(H*7):.5+y/(H*2)];
   if(surface==='end')return paint?.pattern==='racing'?[z/(base+1),.5+y/(H*2)]:[.5+y/(H*2),1-z/(base+1)];
   return [.5+x/(L*2),1-z/(base+1)];
  }):null;
  out.push({v:points.map(p),color:vinyl?paint?.ink??color:color,car,vinyl});
 };
 const isSport=['gt','roadster'].includes(model.body),taper=isSport?.13:.065;
 const rings=[[-L,H*tail*.85,base-1.13],[-L*.91,H*tail,base-.69],[-L*.64,H*mid,base],[-L*.22,H*(mid-taper),base-.22],[L*.24,H*(shoulder-taper*.52),base-.23],[L*.52,H*shoulder,base-.15],[L*.87,H*nose*1.09,base-1.02],[L,H*nose*.91,base-1.63]];
 for(let i=0;i<rings.length-1;i++){
  const [x,a,z]=rings[i],[u,b,v]=rings[i+1];
  body([[x,-a,z],[u,-b,v],[u,b,v],[x,a,z]],model.ink,true,'top');
  for(const sign of [-1,1]){
   body([[x,sign*a,1.35],[u,sign*b,1.35],[u,sign*b,v],[x,sign*a,z]],sign>0?model.ink:model.surface,true,'side');
   body([[x,sign*(a+.05),1.4],[u,sign*(b+.05),1.4],[u,sign*(b+.05),2.0],[x,sign*(a+.05),2.0]],'#151e2a');
  }
 }
 const [a,b,z]=rings[0],[u,f,v]=rings.at(-1);
 body([[a,-b,1.3],[a,b,1.3],[a,b,z],[a,-b,z]],model.surface,true,'end');
 body([[a-.14,-b*.93,2.06],[a-.14,b*.93,2.06],[a-.14,b*.93,2.84],[a-.14,-b*.93,2.84]],'#202b3a');
 for(const off of [-.69,.69])body([[a-.24,b*(off-.10),1.52],[a-.24,b*(off+.10),1.52],[a-.24,b*(off+.10),1.94],[a-.24,b*(off-.10),1.94]],'#9eaaad');
 body([[u,-f,1.3],[u,f,1.3],[u,f,v],[u,-f,v]],model.ink,true,'end');
 const rx=-L*rear,fx=L*front,back=rx+L*.28,noseglass=fx-L*.22;
 const ww=H*.88,rw=H*(model.body==='van'?.86:.7);
 body([[rx,-ww,base],[back,-rw,roof],[back,rw,roof],[rx,ww,base]],'#415f78',true);
 body([[rx+.18,-ww*.91,base+.31],[rx+.18,ww*.91,base+.31],[back-.07,rw*.89,roof-.14],[back-.07,-rw*.89,roof-.14]],'#425f76',true);
 body([[fx,-ww,base],[fx,ww,base],[noseglass,rw,roof],[noseglass,-rw,roof]],'#7191a9',true);
 for(const sign of [-1,1]){
  body([[rx,sign*ww,base],[fx,sign*ww,base],[noseglass,sign*rw,roof],[back,sign*rw,roof]],'#314f66');
  const xm=(back+noseglass)*.52;
  body([[xm-L*.05,sign*(ww+.05),base+.1],[xm+L*.05,sign*(ww+.05),base+.1],[xm+L*.05,sign*(rw+.05),roof],[xm-L*.05,sign*(rw+.05),roof]],model.surface);
  body([[-L*.81,sign*(H*mid+.1),base-1],[L*.66,sign*(H*shoulder+.1),base-1],[L*.66,sign*(H*shoulder+.1),base-.67],[-L*.81,sign*(H*mid+.1),base-.67]],model.ink);
 }
 body([[back,-rw,roof],[noseglass,-rw,roof],[noseglass,rw,roof],[back,rw,roof]],model.body==='roadster'?'#2d293e':model.ink,true,model.body==='roadster'?'':'top');
 if(model.body==='pickup')body([[-L*.9,-H*.7,base+.05],[-L*.64,-H*.7,base+.05],[-L*.64,H*.7,base+.05],[-L*.9,H*.7,base+.05]],'#304052');
 for(const side of [-1,1]){
  const t1=side*b*.58,t2=side*b*.92,l1=side*f*.55,l2=side*f*.88;
  body([[a-.075,t1,z-1.7],[a-.075,t2,z-1.7],[a-.075,t2,z-.35],[a-.075,t1,z-.35]],side===1?'#f45970':'#ff7181');
  body([[u+.075,l1,v-1.37],[u+.075,l2,v-1.37],[u+.075,l2,v-.24],[u+.075,l1,v-.24]],'#fff0b3');
 }
 body([[a-.14,-b*.26,3.2],[a-.14,b*.26,3.2],[a-.14,b*.26,4.12],[a-.14,-b*.26,4.12]],'#b4c2ca');
 const glide=model.body==='van'?1.1:.48;
 body([[u+.16,-f*.49,2.6],[u+.16,f*.49,2.6],[u+.16,f*.45,3.42],[u+.16,-f*.45,3.42]],'#172330',true);
 for(let i=0;i<6;i++){
  const k=f*(-.41+i*.15);
  body([[u+.18,k,2.73],[u+.18,k+.26,2.73],[u+.18,k+.26,3.27],[u+.18,k,3.27]],'#7b94a3');
 }
 body([[a-.28,-b*.61,1.45],[a-.28,b*.61,1.45],[a-.28,b*.56,1.75],[a-.28,-b*.56,1.75]],'#667986',true);
 for(const sign of [-1,1]){
  const lateral=sign*H*.94;
  body([[L*.015,lateral,base-.73],[L*.19,lateral,base-.73],[L*.18,lateral,base-.42],[L*.02,lateral,base-.42]],'#9bafbb',true);
  const mirror=L*.27;
  body([[mirror,lateral,base+.68],[mirror+glide,lateral,base+.68],[mirror+glide,lateral+sign*1.7,base+.62],[mirror,lateral+sign*1.38,base+.62]],model.ink,true);
  body([[mirror-.13,lateral+sign*.46,base+.27],[mirror-.13,lateral+sign*1.43,base+.27],[mirror-.13,lateral+sign*1.34,base+.62],[mirror-.13,lateral+sign*.45,base+.64]],'#9cc0ce',true);
 }

 const r=model.body==='van'||model.body==='pickup'?2.7:2.37;
 for(const wheelX of [-L*.60,L*.61])for(const dir of [-1,1]){
  const outside=dir*(H*.96+.75),inside=dir*H*.73;
  const outer=[],inner=[],hub=[];
  for(let i=0;i<16;i++){
   const a=i*Math.PI/8,x=Math.cos(a)*r,z=r+Math.sin(a)*r;
   outer.push([wheelX+x,outside,z]);inner.push([wheelX+x,inside,z]);
   hub.push([wheelX+x*.59,outside+dir*.04,r+(z-r)*.59]);
  }
  for(let i=0;i<16;i++)body([inner[i],outer[i],outer[(i+1)%16],inner[(i+1)%16]],i<8?'#141d26':'#293742');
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
