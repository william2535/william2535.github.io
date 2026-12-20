// Original body meshes in game units. Body, greenhouse and wheels are separately
// tessellated and shared by the orbit camera, chase camera and still exporter.
const bodies={
 hatch:{skin:[[.75,4.65],[.89,5.46],[.98,6.02],[.97,6.39],[.91,6.37],[.91,6.15],[.96,5.80],[.90,5.31],[.66,4.19]],glass:[[-.79,.75,6.1],[-.68,.72,8.7],[-.43,.68,10.45],[-.12,.67,10.87],[.10,.66,10.57],[.29,.69,9.38],[.49,.76,6.03]],wheel:[-.59,.58,2.24],style:'round',doors:1},
 estate:{skin:[[.83,4.31],[.95,4.92],[.99,5.56],[.96,5.79],[.94,5.76],[.95,5.67],[.99,5.58],[.94,4.92],[.70,3.89]],glass:[[-.82,.80,5.62],[-.66,.76,7.21],[-.48,.73,9.44],[-.18,.70,9.88],[.10,.69,9.72],[.33,.72,8.38],[.58,.80,5.55]],wheel:[-.62,.62,2.38],style:'swept',doors:2},
 prius:{skin:[[.79,4.38],[.91,5.03],[.96,5.50],[.95,5.57],[.94,5.48],[.95,5.35],[1,5.14],[.93,4.52],[.62,3.59]],glass:[[-.91,.77,5.08],[-.67,.74,6.74],[-.34,.73,8.80],[-.08,.70,9.75],[.13,.70,9.74],[.36,.72,8.44],[.67,.76,5.15]],wheel:[-.63,.64,2.28],style:'split',doors:2},
 roadster:{skin:[[.74,3.68],[.91,4.48],[1,5.15],[.96,5.08],[.91,4.82],[.91,4.43],[1,4.38],[.93,3.83],[.68,2.88]],glass:[[-.68,.73,4.93],[-.48,.69,5.63],[-.26,.62,7.20],[-.07,.60,7.62],[.12,.59,7.53],[.32,.66,6.66],[.55,.76,4.44]],wheel:[-.61,.61,2.44],style:'wedge',doors:1},
 gt:{skin:[[.70,3.80],[.87,4.38],[.99,5.19],[.99,5.45],[.89,5.01],[.87,4.75],[1,4.67],[.92,4.12],[.66,3.17]],glass:[[-.68,.75,5.26],[-.52,.70,6.16],[-.25,.63,7.86],[-.05,.61,8.31],[.14,.61,8.22],[.35,.68,7.01],[.59,.76,4.64]],wheel:[-.64,.61,2.49],style:'twin',doors:1},
 van:{skin:[[.85,6.36],[.97,7.00],[.99,7.22],[.98,7.25],[.98,7.29],[.98,7.31],[.99,7.30],[.96,6.93],[.81,6.32]],glass:[[-.83,.83,7.10],[-.79,.81,10.92],[-.71,.79,12.83],[-.46,.79,13.32],[-.05,.79,13.36],[.25,.78,13.10],[.44,.82,7.3]],wheel:[-.63,.60,2.76],style:'round',doors:2},
 pickup:{skin:[[.87,4.75],[.96,5.72],[.99,6.45],[.98,6.67],[.97,6.84],[.97,7.05],[.99,7.02],[.97,6.67],[.84,5.84]],glass:[[-.47,.83,6.60],[-.42,.80,9.50],[-.32,.75,11.57],[-.11,.74,12.00],[.13,.73,11.89],[.31,.75,10.76],[.54,.84,7.06]],wheel:[-.64,.60,2.70],style:'stack',doors:2}
};
const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
const lerp=(a,b,t)=>a+(b-a)*t;
function smooth(a,b,c,d,t){
 const m=(c-a)*.46,n=(d-b)*.46,t2=t*t,t3=t2*t;
 return (2*t3-3*t2+1)*b+(t3-2*t2+t)*m+(-2*t3+3*t2)*c+(t3-t2)*n;
}
function sampled(nodes,u,col){
 const base=clamp(u,0,1)*(nodes.length-1),i=Math.min(nodes.length-2,Math.floor(base)),j=base-i;
 return smooth(nodes[Math.max(i-1,0)][col],nodes[i][col],nodes[i+1][col],nodes[Math.min(i+2,nodes.length-1)][col],j);
}
function glassAt(data,x,l,h){
 const g=data.glass,k=clamp(x/l,g[0][0],g.at(-1)[0]);
 let i=0;while(i<g.length-2&&g[i+1][0]<k)i++;
 const t=(k-g[i][0])/(g[i+1][0]-g[i][0]),a=g[Math.max(0,i-1)],b=g[i],c=g[i+1],d=g[Math.min(g.length-1,i+2)];
 return [h*clamp(smooth(a[1],b[1],c[1],d[1],t),.50,.88),smooth(a[2],b[2],c[2],d[2],t)];
}
function norm(a,b,c){
 const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2],p=y*w-z*v,q=z*u-x*w,r=x*v-y*u;
 const l=Math.hypot(p,q,r);
 return l>.0001?[p/l,q/l,r/l]:null;
}
const cache=new Map();
export function makeCarMesh(model,detail=true){
 const key=[model.body,model.l,model.w,detail].join(':');
 if(cache.has(key))return cache.get(key);
 const d=bodies[model.body]??bodies.hatch,L=model.l*.5,H=model.w*.5;
 const [rear,front,rad]=d.wheel,rims=[rear*L,front*L],archR=rad+(.32+(detail?.04:0));
 const pickup=d.style==='stack',mesh=[],nbody=detail?(pickup?22:18):10;
 const put=(points,material,direction,uv='')=>{
  let n=norm(points[0],points[1],points[2]);if(!n)return;
  if(n[0]*direction[0]+n[1]*direction[1]+n[2]*direction[2]<0)n=n.map(v=>-v);
  mesh.push({points,material,n,uv});
 };
 const belt=x=>sampled(d.skin,(x/L+1)*.5,1);
 const wide=x=>H*sampled(d.skin,(x/L+1)*.5,0);
 const lower=1.04;
 const arch=x=>{
  let height=lower;
  for(const f of rims){const dx=x-f;if(Math.abs(dx)<archR)height=Math.max(height,rad+Math.sqrt(Math.max(0,archR*archR-dx*dx)));}
  return Math.min(height,belt(x)-.22);
 };
 const side=(x,sgn,v,gap=0)=>{
  const b=belt(x),r=arch(x),w=wide(x);
  const z=lerp(r,b,v), bulge=(.915+.102*Math.sin(v*Math.PI)-.11*v*v);
  return [x,sgn*(w*bulge+gap),z];
 };
 const deck=(x,f)=>{
  const e=side(x,1,1),z=belt(x);
  return [x,e[1]*f,z+(.52+(d.style==='wedge'?.19:0))*(1-f*f)];
 };
 const g=d.glass,start=g[0][0]*L,end=g.at(-1)[0]*L;
 const bedBack=-.89*L,bedFront=start-.045*L,bedHeight=4.38;
 const innerWidth=x=>side(x,1,1)[1]-(.42+.38*Math.pow(Math.max(0,(-x/L-.73)/.22),2));
 const rail=(x,sign)=>[x,sign*innerWidth(x),belt(x)+.16];
 const liner=(x,sign)=>[x,sign*(innerWidth(x)-.32),bedHeight];
 const outerRail=(x,sign)=>[x,side(x,sign,1)[1],belt(x)];
 const cuts=new Set([start,end,...(pickup?[bedBack,bedFront]:[]),...Array.from({length:nbody+1},(_,i)=>L*(i*2/nbody-1))]);
 for(const f of rims)for(const offset of (detail?[-1.04,-.96,-.62,0,.62,.96,1.04]:[-1.025,-.78,0,.78,1.025]))if(Math.abs(f+offset*archR)<L)cuts.add(f+offset*archR);
 const xs=[...cuts].sort((a,b)=>a-b);
 const span=detail?[0,.35,.69,1]:[0,.49,1],wideBands=detail?[-1,-.65,0,.65,1]:[-1,-.52,.52,1];
 for(let j=0;j<xs.length-1;j++){
  const a=xs[j],b=xs[j+1];
  if(pickup&&a>=bedBack-.00001&&b<=bedFront+.00001){
   for(const sign of [-1,1]){
    put([outerRail(a,sign),outerRail(b,sign),rail(b,sign),rail(a,sign)],'paint',[0,0,1],'top');
    put([rail(a,sign),rail(b,sign),liner(b,sign),liner(a,sign)],'liner',[0,-sign,0]);
   }
  }else if(a<start-.00001||b>end+.00001)for(let k=0;k<wideBands.length-1;k++){
   const x=wideBands[k],y=wideBands[k+1];
   put([deck(a,x),deck(b,x),deck(b,y),deck(a,y)],'paint',[0,0,1],'top');
  }
  for(const s of [-1,1])for(let k=0;k<span.length-1;k++){
   const o=span[k],p=span[k+1];
   put([side(a,s,o),side(b,s,o),side(b,s,p),side(a,s,p)],'paint',[0,s,0],'side');
  }
 }
 for(const s of [-1,1]){
  const x=s*L,z=belt(x),w=wide(x)*.82,cityNose=d===bodies.hatch&&s===1,splitHatch=d.style==='split'&&s===-1;
  // Rounded bumper caps taper in at the splitter and deck.
  const cap=(f,v)=>pickup
   ?[x+.38*s*Math.sin(Math.PI*v)*(1-Math.pow(Math.abs(f),3)),f*side(x,1,v)[1],lerp(1.05,z,v)+.52*Math.pow(v,3)*(1-f*f)]
   :splitHatch?[
    x-.10*Math.sin(Math.PI*v)*(1-f*f)-.45*Math.max(0,1-Math.abs(v-.94)/.06)*(1-.24*f*f),
    f*side(x,1,v)[1],lerp(1.05,z,v)+.52*Math.pow(v,3)*(1-f*f)
   ]
   :cityNose?[x+.35*(1-f*f)*Math.sin(Math.PI*v),w*f*(.86+.13*Math.sin(v*Math.PI*.92)),lerp(1.05,z,v)+.43*v*(1-f*f)]
   :[x+s*.18*(1-f*f)*Math.sin(Math.PI*v),w*f*lerp(.84,.98,v),lerp(1.05,z,v)+.34*v*(1-f*f)];
  const capBands=pickup?wideBands:splitHatch?[-1,-.64,0,.64,1]:[-1,-.68,0,.68,1];
  // The Prius rear glass and the raised dark bridge are tessellated into the
  // bumper cap itself. No overlapping decals or geometry above the tailgate.
  const capRise=pickup?[0,.35,.69,1]:splitHatch?[0,.23,.72,.88,.94,.974,1]:[0,.23,.64,1];
  for(let i=0;i<capBands.length-1;i++)for(let j=0;j<capRise.length-1;j++){
   const [a,b]=capBands.slice(i,i+2),[u,v]=capRise.slice(j,j+2);
   const middle=Math.max(Math.abs(a),Math.abs(b))<=.64;
   const glass=splitHatch&&middle&&u===.72,bridge=splitHatch&&u>=.88&&u<.974;
   const mat=u===0?'splitter':glass?'windscreen':bridge?'roofblack':'paint';
   put([cap(a,u),cap(b,u),cap(b,v),cap(a,v)],mat,[s,0,0],mat==='paint'?'end':'');
  }
  // Model-specific lights are shaped surfaces, not a rectangular sticker.
  for(const t of [-1,1]){
   if(pickup){
    const lens=(f,v,offset)=>{const p=cap(t*f,v);return [p[0]+s*offset,p[1],p[2]];};
    const shell=s===1?[[.49,.62],[.91,.68],[.96,.83],[.59,.79]]:[[.64,.45],[.89,.46],[.94,.87],[.72,.87]];
    const light=s===1?[[.55,.66],[.89,.71],[.92,.79],[.61,.76]]:[[.68,.51],[.86,.52],[.90,.81],[.74,.82]];
    put(shell.map(([f,v])=>lens(f,v,.38)),'grille',[s,0,0]);
    put(light.map(([f,v])=>lens(f,v,.41)),s===1?'head':'tail',[s,0,0]);
    if(s===1)put([[.57,.70],[.90,.75],[.91,.78],[.59,.73]].map(([f,v])=>lens(f,v,.44)),'chrome',[s,0,0]);
    continue;
   }
   const f=t*.69, dir=t, x1=x+s*.30,z0=z-(s===1?.64:.76);
   if(d.style==='wedge'&&s===-1){
    // The wedge gets a smoked housing and a forked rear light signature.
    const base=t*w*.58, h=z-.75;
    const panel=(shape,depth,material)=>put(shape.map(([u,v])=>[x+s*depth,base+t*u,h+v]),material,[s,0,0]);
    panel([[-1.40,-.24],[.36,-.33],[1.51,-.04],[1.60,.49],[1.11,.65],[-1.04,.30]],.193,'grille');
    panel([[-1.20,.025],[.15,.09],[1.30,.485],[1.36,.31],[.47,.01],[1.30,.02],[1.26,-.17],[.20,-.15],[-1.20,-.13]],.239,'tail');
    continue;
   }
   if(d.style==='twin'&&s===-1){
    // Two round, inset rear lenses distinguish the GT at chase distance.
    // Keep the stack within the bumper silhouette, just outside the cap.
    const y=f*w,zLens=z0-.03,segments=detail?18:12;
    const disc=(radius,depth)=>Array.from({length:segments},(_,i)=>{
     const a=i*2*Math.PI/segments;
     return [x+s*depth,y+radius*Math.cos(a),zLens+radius*Math.sin(a)];
    });
    put(disc(.88,.190),'vent',[s,0,0]);
    put(disc(.72,.222),'tail',[s,0,0]);
    put(disc(.38,.249),'vent',[s,0,0]);
    if(detail)put(disc(.18,.268),'chrome',[s,0,0]);
    continue;
   }
   if(cityNose){
    // Ovoid headlights sit proud of the rounded nose, with small separate lower lamps.
    const lens=(f,v,rx,ry,material,depth)=>{
     const points=Array.from({length:detail?14:10},(_,i)=>{
      const a=i*2*Math.PI/(detail?14:10),p=cap(t*(f+Math.cos(a)*rx),v+Math.sin(a)*ry);
      return [p[0]+depth,p[1],p[2]];
     });
     put(points,material,[1,0,0]);
    };
    lens(.62,.81,.19,.142,'chrome',.23);
    lens(.62,.81,.151,.112,'head',.26);
    lens(.74,.43,.092,.080,'grille',.23);
    lens(.74,.43,.055,.048,'head',.27);
    continue;
   }
   if(d.style==='round'){
    const pts=[];for(let i=0;i<12;i++){const k=i*Math.PI/6;pts.push([x1,f*w+Math.cos(k)*.79,z0+Math.sin(k)*.70]);}
    put(pts,'chrome',[s,0,0]);
    put(pts.map(p=>[p[0]+s*.02,lerp(f*w,p[1],.76),lerp(z0,p[2],.77)]),s===1?'head':'tail',[s,0,0]);
   }else{
    const shape=[[f*w-dir*1.37,z0-.06],[f*w-dir*.86,z0-.31],[f*w+dir*1.58,z0+.22],[f*w+dir*1.38,z0+.72],[f*w-dir*.43,z0+.31]];
    put(shape.map(([y,z1])=>[x1,y,z1]),'chrome',[s,0,0]);
    put(shape.map(([y,z1])=>[x1+s*.02,lerp(f*w,y,.89),lerp(z0+.12,z1,.76)]),s===1?'head':'tail',[s,0,0]);
   }
  }
  if(cityNose){
   // Rounded low intake and a thin bright accent midway up the body-colour nose.
   const panel=(shape,depth,material)=>put(shape.map(([f,v])=>{const p=cap(f,v);return [p[0]+depth,p[1],p[2]];}),material,[1,0,0]);
   const mouth=[[-.63,.29],[-.51,.23],[.51,.23],[.63,.29],[.58,.42],[.40,.46],[-.40,.46],[-.58,.42]];
   panel(mouth,.23,'chrome');
   panel(mouth.map(([f,v])=>[f*.91,lerp(.34,v,.81)]),.27,'grille');
   panel([[-.34,.614],[-.13,.639],[.13,.639],[.34,.614],[.26,.603],[-.26,.603]],.235,'chrome');
   if(detail)for(const v of [.30,.35,.40])panel([[-.43,v],[.43,v],[.43,v+.012],[-.43,v+.012]],.285,'bedrib');
   continue;
  }
  const width=w*(pickup?.56:d.style==='round'?.30:.55),zL=pickup&&s===1?1.87:s===1?1.92:2.08,zH=s===1?Math.min(z-.85,zL+(pickup?2.42:1)):zL+.63;
  put([[x+s*(pickup?.44:.23),-width,zL],[x+s*(pickup?.44:.23),width,zL],[x+s*(pickup?.44:.23),width*.90,zH],[x+s*(pickup?.44:.23),-width*.90,zH]],s===1?'grille':'plate',[s,0,0]);
  if(pickup&&s===1){
   const surround=[[-.54,.27],[.54,.27],[.51,.78],[-.51,.78]].map(([f,v])=>{const p=cap(f,v);return [x+.46,p[1],p[2]];});
   put(surround,'chrome',[s,0,0]);
   put(surround.map(([X,y,z])=>[X+.025,y*.92,lerp(2.92,z,.85)]),'grille',[s,0,0]);
   for(const v of [.43,.54,.65]){
    const z0=cap(0,v)[2];
    put([[x+.495,-width*.83,z0],[x+.495,width*.83,z0],[x+.495,width*.83,z0+.08],[x+.495,-width*.83,z0+.08]],'bedrib',[s,0,0]);
   }
  }
  if(!pickup&&s===1&&detail)for(let i=1;i<4;i++){
   const z1=lerp(zL,zH,i/4);put([[x+(pickup?.47:.25),-width*.83,z1],[x+(pickup?.47:.25),width*.83,z1],[x+(pickup?.47:.25),width*.83,z1+.065],[x+(pickup?.47:.25),-width*.83,z1+.065]],'chrome',[1,0,0]);
  }
 }
 // Greenhouse section follows an independent curved spline. A/B/C pillars
 // are meshed breaks in the side glass rather than painted on top.
 const pillars=d.doors===1?[.18,.72,.88]:[.16,.42,.72,.88];
 const roofDiv=detail?(pickup?20:14):9;
 const cutsRoof=new Set([0,1,...Array.from({length:roofDiv-1},(_,i)=>(i+1)/roofDiv)]);
 for(const v of pillars){cutsRoof.add(v-.013);cutsRoof.add(v+.013);}
 const roofX=[...cutsRoof].sort((a,b)=>a-b);
 const aRoof=(x,f)=>{
  const [w,h]=glassAt(d,x,L,H),at=(x-start)/(end-start),mix=clamp(Math.min(at,1-at)/.13,0,1),base=deck(x,f);
  return [x,lerp(base[1],w*f,mix),lerp(base[2],h-(.32+(d.style==='round'?.17:0))*f*f,mix)];
 };
 const sideGlass=(x,s,t)=>{
  const e=aRoof(x,s),bottom=side(x,s,1);
  return [x,lerp(bottom[1],e[1],t),lerp(bottom[2],e[2],t)];
 };
 const roofBands=detail?[-1,-.72,-.36,0,.36,.72,1]:[-1,-.62,0,.62,1];
 for(let i=0;i<roofX.length-1;i++){
  const a=roofX[i],b=roofX[i+1],k=(a+b)*.5,x=lerp(start,end,a),y=lerp(start,end,b);
  const endGlass=k<.23||k>.74, roofMat=endGlass?'windscreen':model.body==='roadster'?'roofblack':'paint';
  for(let j=0;j<roofBands.length-1;j++){const l=roofBands[j],m=roofBands[j+1];put([aRoof(x,l),aRoof(y,l),aRoof(y,m),aRoof(x,m)],roofMat,[0,0,1],roofMat==='paint'?'top':'');}
  for(const s of [-1,1]){
   const pillar=pillars.some(p=>Math.abs(k-p)<.015)||k<.10||k>.93;
   put([sideGlass(x,s,0),sideGlass(y,s,0),sideGlass(y,s,1),sideGlass(x,s,1)],pillar?'pillar':'sideglass',[0,s,0]);
   if(!pillar&&detail)put([sideGlass(x,s,.03),sideGlass(y,s,.03),sideGlass(y,s,.09),sideGlass(x,s,.09)],'chrome',[0,s,0]);
  }
 }
 // Side trim follows the body rather than hovering on the original flat plane.
 for(const sign of [-1,1]){
  const line=(a,b,v,h0,h1,kind)=>put([side(a,sign,v,.07),side(b,sign,v,.07),side(b,sign,v+h1,.07),side(a,sign,v+h0,.07)],kind,[0,sign,0]);
  for(const axle of rims){
   const edge=(a,r)=>{const x=axle+Math.cos(a)*r,mid=sign*(wide(x)*.92+.105);return [x,mid,rad+Math.sin(a)*r];};
   const segments=detail?11:7;
   for(let i=0;i<segments;i++){
    const a=i*Math.PI/segments,b=(i+1)*Math.PI/segments;
    const p=[edge(a,archR),edge(b,archR),edge(b,archR+.14),edge(a,archR+.14)];
    if(p.every(x=>x[2]<=belt(x[0]))){put(p,'arch',[0,sign,0]);}
   }
  }
  for(const u of (d.doors===1?[.21]:[-.35,.24])){
   const x=u*L;line(x-.61,x+.55,.78,.075,.070,'chrome');
   if(detail)line(x-.78,x+.69,.76,.12,.12,'splitter');
  }
  if(d.style==='wedge'||d.style==='twin')line(-L*.54,-L*.22,.29,.42,.17,'vent');
  const xm=L*.35,y0=sign*H*.92,ym=y0+sign*1.48,z=belt(xm)+.76;
  put([[xm-.57,y0,z],[xm+.62,y0,z],[xm+.51,ym,z+.12],[xm-.40,ym,z+.17]],'paint',[0,0,1],'side');
  put([[xm-.62,y0,z-.36],[xm-.48,ym,z-.24],[xm-.40,ym,z+.17],[xm-.57,y0,z]],'mirror',[-1,sign,0]);
 }
 if(pickup){
  const a=bedBack,b=bedFront;
  put([liner(a,-1),liner(b,-1),liner(b,1),liner(a,1)],'liner',[0,0,1]);
  for(const [x,dir] of [[a,1],[b,-1]]){
   put([liner(x,-1),liner(x,1),rail(x,1),rail(x,-1)],'liner',[dir,0,0]);
   for(const sign of [-1,1]){
    const end=deck(x,sign);
    put([rail(x,sign),deck(x,0),deck(x,sign*innerWidth(x)/end[1])],'paint',[0,0,1],'top');
   }
  }
  if(detail)for(let i=-4;i<=4;i++){
   const f=i*.18;
   const rib=(x,u,z)=>[x,(f+u)*(innerWidth(x)-.34),bedHeight+z];
   put([rib(a,.018,.08),rib(b,.018,.08),rib(b,-.018,.08),rib(a,-.018,.08)],'bedrib',[0,0,1]);
  }
 }
 const n=detail?24:14,spokes=d.style==='twin'||d.style==='wedge'?5:d.style==='round'?7:6;
 for(const x of rims)for(const s of [-1,1]){
  const inset=s*H*.66,edge=s*(H*.99),out=edge+s*.08;
  const ring=(a,ratio,y)=>[x+Math.cos(a)*rad*ratio,y,rad+Math.sin(a)*rad*ratio];
  for(let i=0;i<n;i++){
   const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n,axis=[Math.cos((a+b)*.5),0,Math.sin((a+b)*.5)];
   put([ring(a,.97,inset),ring(b,.97,inset),ring(b,1,edge),ring(a,1,edge)],i%3===0?'tread':'rubber',axis);
   if(detail){put([ring(a,1,edge),ring(b,1,edge),ring(b,.74,out),ring(a,.74,out)],'sidewall',[0,s,0]);}
  }
  const circle=(ratio,y)=>Array.from({length:n},(_,i)=>ring(i*2*Math.PI/n,ratio,y));
  put(circle(detail?.75:1,out),'rubber',[0,s,0]);
  put(circle(.72,out+s*.035),'chrome',[0,s,0]);
  put(circle(.63,out+s*.064),'vent',[0,s,0]);
  put(circle(.48,out+s*.078),'rotor',[0,s,0]);
  if(detail)put([ring(.22,.46,out+s*.084),ring(.74,.49,out+s*.084),ring(.79,.37,out+s*.084),ring(.11,.38,out+s*.084)],'calliper',[0,s,0]);
  for(let i=0;i<spokes;i++){
   const a=i*2*Math.PI/spokes,j=out+s*.097;
   const before=mesh.length;
   put([ring(a-.13,.19,j),ring(a+.14,.19,j),ring(a+.13,.66,j),ring(a-.03,.66,j)],'chrome',[0,s,0]);
   if(mesh.length>before)mesh.at(-1).spoke=[x,rad];
  }
  put(circle(.19,out+s*.11),'chrome',[0,s,0]);
  put(circle(.08,out+s*.12),'vent',[0,s,0]);
 }
 if(pickup){
  const groups=new Map(),surface=f=>f.material==='paint'&&f.uv?f.uv:f.material==='windscreen'?'glass':'';
  const keyAt=(g,p)=>g+':'+p.map(v=>Math.round(v*10000)).join(',');
  for(const f of mesh){
   const g=surface(f);if(!g)continue;
   for(const p of f.points){
    const k=keyAt(g,p);const a=groups.get(k)??[];a.push(f.n);groups.set(k,a);
   }
  }
  for(const f of mesh){
   const g=surface(f);if(!g)continue;
   const n=[0,0,0];
   for(const p of f.points){
    const neighbors=groups.get(keyAt(g,p)).filter(v=>v[0]*f.n[0]+v[1]*f.n[1]+v[2]*f.n[2]>.78);
    for(const v of neighbors)for(let i=0;i<3;i++)n[i]+=v[i]/neighbors.length;
   }
   const mag=Math.hypot(...n)||1;f.shadeNormal=n.map(v=>v/mag);
  }
 }
 cache.set(key,mesh);
 if(cache.size>18)cache.delete(cache.keys().next().value);
 return mesh;
}
