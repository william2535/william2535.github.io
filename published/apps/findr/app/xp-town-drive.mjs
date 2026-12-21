const qualityModes=new Set(['smooth','auto','detail']);
 export function garageQuality(){try{const saved=localStorage.getItem('findr-motor-quality');return qualityModes.has(saved)?saved:'auto';}catch{return 'auto';}}
 export function setGarageQuality(value){if(qualityModes.has(value))try{localStorage.setItem('findr-motor-quality',value);}catch{}}
 const pixelRatio=(w,h,device,mode,high=false)=>Math.min(high?Math.max(1.5,Math.min(3,device)):mode==='smooth'?1:1.65,Math.sqrt((high?3500000:2200000)/Math.max(1,w*h)));
import {buildTownWorld,drawTownChase,buildShowroomWorld,drawShowroomCar} from './xp-town-3d.mjs?findr_release=prius-split-tailgate';
const cars=[
 ['fiat-500','Fiat 500',850,'Compact city hatchback','A tiny footprint with easy steering.','#f3cd63','#714b15',24,14,106,104,2.6,'hatch',[36,42,79,61]],
 ['ford-focus','Ford Focus',1050,'Everyday hatchback','A steady all-rounder with clean turn-in.','#6ce0c5','#21558a',29,15,121,94,2.4,'estate',[52,53,68,72]],
 ['toyota-prius','Toyota Prius',1150,'Hybrid liftback','A planted everyday car with smooth acceleration.','#d3f4ed','#356972',31,15,118,93,2.18,'prius',[48,51,63,80]],
 ['lambo-huracan','Lamborghini Huracán',2150,'Mid-engine supercar','Sharp direction changes and quick off the line.','#bb99ff','#48266f',27,17,175,149,2.97,'roadster',[96,95,86,83]],
 ['ferrari-488','Ferrari 488',2250,'Twin-turbo supercar','A fast, balanced choice for sweeping corners.','#ff7764','#75263c',29,17,168,145,2.88,'gt',[93,92,89,88]],
 ['mercedes-g-class','Mercedes-Benz G-Class',1850,'Boxy G-Wagon','Tall and stable, with extra grip at the verge.','#e8eaf0','#32546e',33,19,115,87,1.9,'van',[47,55,49,95]],
 ['ridge-pickup','Ridge Pickup',1500,'Short-bed pickup','An original utility truck that likes the verge.','#ff994c','#86432d',34,18,112,84,2.05,'pickup',[45,48,53,87]],
];
export const GARAGE_ITEMS=Object.freeze(cars.map(([id,name,cost,kind,note,ink,surface,l,w,max,acc,turn,body,[speed,acceleration,handling,grip]])=>Object.freeze({
 id,slot:'garage',name,cost,description:kind+'. '+note,kind,note,ink,surface,pattern:'garage',l,w,max,acc,turn,body,
 stats:Object.freeze({speed,acceleration,handling,grip}),
})));
const catalogue=Object.freeze(Object.fromEntries(GARAGE_ITEMS.map(x=>[x.id,x])));
const carOf=id=>Object.hasOwn(catalogue,id)?catalogue[id]:null;
const templates={
 hatch:'M7 5h26q6 1 8 6v6q-2 5-8 6H7q-3-1-3-5V10q0-4 3-5Z',
 estate:'M5 5h31l6 4v10l-6 4H5q-2-1-2-4V9q0-3 2-4Z',
 gt:'m5 7 8-5h18l10 6 2 6-2 6-10 6H13l-8-5-3-7z',
 van:'M4 4h31q7 1 7 6v8q0 5-7 6H4q-2 0-2-3V7q0-3 2-3Z',
 roadster:'m6 6 9-3h14l10 4 3 6-3 8-10 4H15l-9-3-3-8z',
 prius:'M5 6q12-5 24-3l10 4 3 7-3 7-10 4Q17 29 5 22L2 18v-8z',
 pickup:'M3 4h31l7 4 2 6-2 6-7 4H3q-1-1-1-3V7q0-2 1-3Z',
};
const insets={
 hatch:'<path d="m12 8 12-1 5 4v6l-5 4-12-1z" fill="#263e57"/><path d="M20 8v12m10-9v6" stroke="#b5dfef" opacity=".7"/>',
 estate:'<path d="M7 8h20l5 3v6l-5 3H7z" fill="#263e57"/><path d="M12 8v12m14-12v12" stroke="#b5dfef" opacity=".7"/>',
 gt:'<path d="m13 9 13-3 7 5v6l-7 5-13-3z" fill="#263e57"/><path d="M31 6h9m-9 16h9M17 2v4m0 16v4" stroke="#fff7b9" opacity=".85"/>',
 van:'<path d="M5 7h22v14H5z" fill="#e7eaf3" opacity=".8"/><path d="M12 14h8m-4-4v8" stroke="#2b6865"/><path d="m29 8 7 1 2 2v6l-2 2-7 1z" fill="#263e57"/>',
 roadster:'<path d="m13 8 12-2 7 4v8l-7 4-12-2z" fill="#182032"/><rect x="16" y="9" width="6" height="4" rx="1" fill="#b7c7d9"/><rect x="16" y="15" width="6" height="4" rx="1" fill="#b7c7d9"/><path d="m28 7 3 5v4l-3 5" stroke="#b5dfef"/>',
 prius:'<path d="m10 8 15-2 8 4v8l-8 4-15-2z" fill="#1b414a"/><path d="M11 8v12m18-13 4 4v6l-4 4M4 13h4m-4 2h4" stroke="#bbe7ed"/><path d="M34 7l6 4m-6 10 6-4" stroke="#e5f4ed"/>',
 pickup:'<path d="M5 7h14v14H5z" fill="#26323e"/><path d="M8 7v14m4-14v14m4-14v14" stroke="#748394"/><path d="m23 7 7 2 2 3v4l-2 3-7 2z" fill="#263e57"/>',
};
export function renderTownCar(id){
 const c=carOf(id);if(!c)return '';
 return `<svg viewBox="0 0 45 28" aria-hidden="true" class="town-car-glyph"><g fill="#111822"><rect x="8" y="2" width="8" height="5" rx="2"/><rect x="28" y="2" width="8" height="5" rx="2"/><rect x="8" y="21" width="8" height="5" rx="2"/><rect x="28" y="21" width="8" height="5" rx="2"/></g><path d="${templates[c.body]}" fill="${c.ink}" stroke="${c.surface}" stroke-width="1.4"/>${insets[c.body]}<path d="M40 10v2m0 4v2" stroke="#fff8d0" stroke-width="2"/><path d="M4 10v2m0 4v2" stroke="#fc5469" stroke-width="2"/></svg>`;
}
export const renderGarageArt=renderTownCar;
const dashMph=speed=>Math.round(Math.abs(speed)*.39);
const vergeFactor=c=>.36+c.stats.grip/300;
export function garageDrivingSpecs(id){
 const c=carOf(id);if(!c)return null;
 return {top:dashMph(c.max),launch:dashMph(Math.min(c.max,c.acc*.5)),verge:Math.round(100*vergeFactor(c))};
}
export function renderGarageView(id,owned){
 const c=carOf(id);if(!c)return '';
 const specs=garageDrivingSpecs(id);
 return `<section class="town-showroom" data-garage-showroom="${c.id}" aria-label="${c.name} inspection">
 <div class="town-showroom__head"><div><small>${c.kind}</small><h3>${c.name}</h3></div><span>${owned?'Owned':'Locked'}</span></div>
 <figure class="town-showroom__bay" style="--garage-ink:${c.ink};--garage-panel:${c.surface}">${renderGarageArt(c.id)}<figcaption>TOP VIEW · ${c.kind}</figcaption></figure>
 
 <dl class="town-showroom__stats" aria-label="Marshwick driving specs">
 <div><dt>Top speed</dt><dd data-drive-spec="top">${specs.top} mph</dd></div>
 <div><dt>Launch</dt><dd data-drive-spec="launch">${specs.launch} mph</dd></div>
 <div><dt>Verge speed</dt><dd data-drive-spec="verge">${specs.verge}%</dd></div>
 </dl>
 <details class="town-showroom__more"><summary>Driving notes</summary><p>${c.note}</p><p class="town-showroom__small">Marshwick only. Launch is speed after 0.5 s from rest. Verge speed is the share of top speed you keep off the road.</p>
 </details>
 <button class="findr-shop__back" type="button" data-shop-back>Back to shop</button></section>`;
}
export function renderTownDrive(id){
 const c=carOf(id);if(!c)return '';
 return `<section class="town-drive" data-shop-drive-scene="${c.id}" aria-label="Marshwick solo town drive" tabindex="-1">
 <header class="town-drive__top"><div><small>FINDR MOTOR CLUB · SOLO TOWN DRIVE</small><h3>Marshwick</h3></div><div class="town-drive__car">${renderTownCar(c.id)}<span>${c.name}</span></div><button type="button" class="town-drive__back" data-shop-back>Back to shop</button></header>
 <div class="town-drive__stage">
 <canvas data-town-map aria-label="3D chase-camera view. Use arrow keys or on-screen controls. The small map shows your position." role="img"></canvas>
 <div class="town-drive__hud"><span data-town-speed aria-label="Speed">0</span><small>MPH</small><b data-town-location>Motor Club</b></div>
 <canvas class="town-drive__mini" data-town-mini aria-hidden="true" width="156" height="114"></canvas>
 <div class="town-drive__cover" data-town-cover><div><small>THE TOWN IS YOURS</small><strong data-town-cover-title>Ready to drive?</strong><p>Explore the quay, night market and Town Square in 3D. No timer or traffic.</p><button type="button" data-town-action="start">Start driving</button></div></div>
 </div>
 <div class="town-drive__foot">
 <div class="town-drive__keys" aria-label="Steering"><button type="button" data-town-ctrl="left" aria-label="Steer left">‹</button><button type="button" data-town-ctrl="right" aria-label="Steer right">›</button></div>
 <div class="town-drive__tools"><button type="button" data-town-action="pause">Pause</button><button type="button" data-town-action="reset">Reset car</button><small data-town-status role="status">Arrows or WASD · Hold Space to drift</small></div>
 <div class="town-drive__keys" aria-label="Pedals"><button type="button" data-town-ctrl="handbrake" aria-label="Hold handbrake to drift">Drift</button><button type="button" data-town-ctrl="brake" aria-label="Brake or reverse">Brake</button><button type="button" data-town-ctrl="go" aria-label="Accelerate">Go ↑</button></div>
 </div></section>`;
}
const W=1280,H=980;
const vertical=[84,406,742,1072], horizontal=[95,355,640,884], lane=72;
const starting={x:142,y:95,heading:0,speed:0};
const blocks=[
 [145,154,200,141,'trade'],[462,151,217,140,'shops'],[803,152,211,139,'park'],
 [145,409,202,172,'parking'],[465,416,208,160,'square'],[801,411,209,174,'market'],
 [144,698,202,126,'depot'],[462,701,224,121,'garden'],[802,700,204,124,'quay'],
];
const stops=[
 ['Motor Club',145,101],['Signal Row',514,96],['East Park',935,95],['Library Corner',407,337],
 ['Town Square',550,355],['Night Market',933,354],['Old Depot',225,640],['Glasshouse Walk',548,640],['Beacon Quay',945,639],
 ['Canal Road',927,883],['Riverside',1073,758],['Foundry Road',84,760],
];
const colliders=[
 [169,170,151,91],[490,171,55,75],[573,176,80,68],
 [201,432,126,59],[825,434,42,39],[891,442,64,32],[939,512,41,49],
 [167,710,153,68],[477,726,35,66],[535,725,70,59],[979,711,30,66],
];
const nearest=(x,y)=>{
 let d=Infinity,name='Marshwick streets';
 for(const [label,a,b] of stops){const n=Math.hypot(x-a,y-b);if(n<d&&n<148){d=n;name=label;}}
 return name;
};
const water=(x,y)=>x>1144||(y>924&&x>711);
export function townPassable(x,y,r=6){
 if(x<18+r||y<18+r||x>W-14-r||y>H-14-r||water(x+r,y+r))return false;
 return !colliders.some(([a,b,w,h])=>x+r>a&&x-r<a+w&&y+r>b&&y-r<b+h);
}
const isRoad=(x,y)=>vertical.some(a=>Math.abs(a-x)<lane/2+8)||horizontal.some(a=>Math.abs(a-y)<lane/2+8);
export function stepTownCar(state,input,dt,id){
 const c=carOf(id);if(!c)return state;
 const {x,y,heading,speed}=state, off=!isRoad(x,y);
 const limit=c.max*(off?vergeFactor(c):1);
 const control=Number(!!input.go)-Number(!!input.brake);
 const drifts=!!input.handbrake&&Math.abs(speed)>17;
 const drag=input.handbrake?(drifts?42:150):control&&Math.sign(control)!==Math.sign(speed)&&Math.abs(speed)>1?c.acc*1.8:0;
 const step=Math.min(.06,Math.max(0,dt));
 let v=drag?Math.sign(speed)*Math.max(0,Math.abs(speed)-drag*step):speed+control*c.acc*step;
 if(!control&&!drag)v*=Math.pow(.56,step);
 if(Math.abs(v)<.25)v=0;
 v=Math.max(-limit*.38,Math.min(limit,v));
 const steer=Number(!!input.right)-Number(!!input.left);
 const a=heading+steer*c.turn*step*Math.sign(v)*Math.min(1,Math.abs(v)/36)*(drifts?1.37:1);
 const previous=state.travel??heading,bend=Math.atan2(Math.sin(a-previous),Math.cos(a-previous));
 const travel=previous+bend*(1-Math.exp(-step*(drifts?1.55+c.stats.grip/110:11)));
 const dx=Math.cos(travel)*v*step,dy=Math.sin(travel)*v*step,r=Math.max(7,c.w*.5);
 let nx=x,ny=y;
 if(townPassable(x+dx,y+dy,r)){nx+=dx;ny+=dy;}
 else if(townPassable(x+dx,y,r)&&!townPassable(x,y+dy,r)){nx+=dx;v*=.27;}
 else if(townPassable(x,y+dy,r)&&!townPassable(x+dx,y,r)){ny+=dy;v*=.27;}
 else v=0;
 return {x:nx,y:ny,heading:a,travel,speed:v,drifting:drifts&&Math.abs(Math.sin(a-travel))>.18};
}
const fill=(ctx,c,x,y,w,h)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
const line=(ctx,c,w,path)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();path(ctx);ctx.stroke();};
const circle=(ctx,c,x,y,r)=>{ctx.beginPath();ctx.fillStyle=c;ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();};
function text(ctx,t,x,y,colour='#c1cbd8',size=12){
 ctx.fillStyle=colour;ctx.font='700 '+size+'px system-ui';ctx.textAlign='center';ctx.fillText(t,x,y);
}
function townArt(ctx){
 fill(ctx,'#212a39',0,0,W,H);
 fill(ctx,'#0b293a',1140,0,140,H);fill(ctx,'#11334a',710,925,570,55);
 for(let i=0;i<42;i++){const x=1155+(i%5)*23,y=21+i*22;fill(ctx,i%2?'#1e4d61':'#306477',x,y,12+(i%3)*4,1);}
 for(const [x,y,w,h,kind] of blocks){
  fill(ctx,'#0d1522',x+3,y+3,w,h);fill(ctx,'#3c4752',x,y,w,h);
  fill(ctx,['park','garden','square'].includes(kind)?'#263b37':kind==='quay'?'#434143':'#434654',x+5,y+5,w-10,h-10);
 }
 for(const y of horizontal){fill(ctx,'#58616c',20,y-42,1118,84);fill(ctx,'#242b38',26,y-36,1108,72);}
 for(const x of vertical){fill(ctx,'#58616c',x-42,20,84,903);fill(ctx,'#242b38',x-36,26,72,899);}
 for(const y of horizontal)fill(ctx,'#242b38',26,y-36,1108,72);
 for(const x of vertical)for(let y=37;y<924;y+=23)if(horizontal.every(yy=>Math.abs(y-yy)>54))fill(ctx,'#8d7948',x-1,y,2,12);
 for(const y of horizontal)for(let x=33;x<1120;x+=25)if(vertical.every(xx=>Math.abs(x-xx)>55))fill(ctx,'#8d7948',x,y-1,13,2);
 for(const x of vertical)for(const y of horizontal)for(let i=0;i<6;i++){
  fill(ctx,'#777b89',x-29+i*10,y-44,4,11);fill(ctx,'#777b89',x+34,y-29+i*10,11,4);
 }
 const colors=['#565477','#66798d','#8e626b','#566d88','#7b536f','#66556b'];
 colliders.forEach(([x,y,w,h],i)=>{
  fill(ctx,'#1c2434',x+6,y+7,w,h);fill(ctx,colors[i%colors.length],x,y,w,h);
  fill(ctx,'#a3a4b6',x+3,y+3,w-6,2);
  fill(ctx,'#29354b',x+8,y+10,w/3,11);fill(ctx,'#364969',x+w/2,y+10,w/3,11);
  for(let j=10;j<w-5;j+=15)fill(ctx,i%2?'#e2b479':'#78c6d4',x+j,y+h-8,7,3);
 });
 const shrubs=[[817,178],[843,210],[960,188],[975,256],[855,259],[910,180],[501,450],[626,553],[517,551],[634,443],[169,560],[664,726],[651,779],[481,795],[576,803],[107,817],[333,807]];
 shrubs.forEach(([x,y],i)=>{circle(ctx,'#162b2a',x+3,y+4,12);circle(ctx,i%3?'#427467':'#598777',x,y,10+i%3);circle(ctx,'#81a680',x-2,y-4,4);});
 circle(ctx,'#344f62',562,493,42);circle(ctx,'#8bafbf',562,493,36);circle(ctx,'#3b718c',562,493,30);circle(ctx,'#9abbc8',562,493,12);
 for(let i=0;i<6;i++)fill(ctx,'#92969a',752+i*26,908,2,16);
 fill(ctx,'#986a5a',782,918,179,9);fill(ctx,'#aa856d',1142,535,8,225);
 const points=[[178,288,'MOTOR CLUB','#ffe597'],[569,284,'SIGNAL ROW','#a7d8fa'],[906,282,'EAST PARK','#b8edc6'],[554,565,'TOWN SQUARE','#b1d6f3'],[900,570,'NIGHT MARKET','#ffbfb7'],[246,814,'OLD DEPOT','#d8c7ff'],[563,815,'GLASSHOUSE','#c8e7b7'],[906,817,'BEACON QUAY','#b1d6f3']];
 for(const [x,y,label,c] of points){fill(ctx,'#111826',x-47,y-13,94,20);text(ctx,label,x,y+1,c,10);}
 for(const x of vertical)for(const y of horizontal)for(const [dx,dy] of [[-46,-51],[48,49]]){
  circle(ctx,'#dba65530',x+dx,y+dy,13);circle(ctx,'#edbb7390',x+dx,y+dy,4);
 }
 line(ctx,'#86a4b5',2,p=>{p.moveTo(1143,10);p.lineTo(1143,925);p.lineTo(712,925);});
}
const keyNames={ArrowUp:'go',w:'go',ArrowDown:'brake',s:'brake',ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right',' ':'handbrake'};
const world3d=buildTownWorld({width:W,height:H,vertical,horizontal,blocks,colliders,lane,stops});
const showroom3d=buildShowroomWorld();
export async function makeGarageStill(doc,id,wrap){
 const base=carOf(id);if(!base)return null;
 const model=wrap?.pattern?{...base,wrap}:base,canvas=doc.createElement('canvas');
 canvas.width=3840;canvas.height=2160;
 const context=canvas.getContext('2d',{alpha:false});if(!context)return null;
 drawShowroomCar(context,canvas.width,canvas.height,model,showroom3d,2.61);
 return new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
}
export function mountGarageShowcase(element,id,{wrap=null,graphics=garageQuality()}={}){
 const base=carOf(id);
 let model=base&&wrap?.pattern?{...base,wrap}:base;
 if(!element||!model)return ()=>{};
 const doc=element.ownerDocument,win=doc.defaultView;
 const existing=element.matches?.('canvas')?element:element.querySelector?.('[data-garage-showcase-canvas]');
 const canvas=existing||doc.createElement('canvas'),context=canvas.getContext('2d');
 if(!context)return ()=>{};
 if(!existing)element.append(canvas);
 canvas.dataset.garageShowcaseCanvas='';canvas.classList.add('garage-3d-canvas');
 canvas.setAttribute('role','img');
 canvas.setAttribute('aria-label',model.name+' in a 3D showroom. Drag or use the left and right arrow keys to rotate.');
 canvas.tabIndex=0;
 const motion=win.matchMedia('(prefers-reduced-motion: reduce)');
 let w=0,h=0,dpr=1,angle=2.61,grab=null,frame=0,previous=0,dead=false,interacted=false,resizeFrame=0,inView=false,viewportFrame=0;
 function draw(){if(dead||w<2||h<2)return;context.setTransform(dpr,0,0,dpr,0,0);drawShowroomCar(context,w,h,model,showroom3d,angle);}
 function tick(t){if(dead||!inView||interacted||motion.matches||doc.hidden||!canvas.isConnected){frame=0;return;}if(previous)angle+=(t-previous)*.00024;previous=t;draw();frame=win.requestAnimationFrame(tick);}
 function start(){if(!dead&&inView&&!interacted&&!motion.matches&&!doc.hidden&&!frame&&canvas.isConnected){previous=0;frame=win.requestAnimationFrame(tick);}}
 function stop(){win.cancelAnimationFrame(frame);frame=0;}
 const resize=()=>{const box=canvas.getBoundingClientRect();w=box.width;h=box.height;dpr=pixelRatio(w,h,win.devicePixelRatio||1,graphics,graphics!=='smooth');if(w<2||h<2)return;const pw=Math.round(w*dpr),ph=Math.round(h*dpr);if(canvas.width!==pw)canvas.width=pw;if(canvas.height!==ph)canvas.height=ph;draw();};
 // Safari can report stale intersection entries just after restoring a scroll
 // position. Read the actual rectangle on mount and coalesce subsequent
 // scroll/resize/observer notifications into one position check per frame.
 const viewport=()=>{
  viewportFrame=0;
  if(dead)return;
  const b=canvas.getBoundingClientRect(),vw=win.innerWidth,vh=win.innerHeight;
  inView=b.width>1&&b.height>1&&b.right>0&&b.bottom>0&&b.left<vw&&b.top<vh;
  if(inView)start();else stop();
 };
 const queueViewport=()=>{if(!dead&&!viewportFrame)viewportFrame=win.requestAnimationFrame(viewport);};
 const observer=new win.ResizeObserver(()=>{
  win.cancelAnimationFrame(resizeFrame);resizeFrame=win.requestAnimationFrame(()=>{resize();queueViewport();});
 });
 observer.observe(canvas);
 const intersection=win.IntersectionObserver?new win.IntersectionObserver(queueViewport):null;
 intersection?.observe(canvas);
 doc.addEventListener('scroll',queueViewport,{capture:true,passive:true});
 win.addEventListener('resize',queueViewport,{passive:true});
 const down=e=>{if(e.button!==0)return;stop();interacted=true;grab={id:e.pointerId,x:e.clientX};canvas.setPointerCapture?.(e.pointerId);};
 const move=e=>{if(grab?.id!==e.pointerId)return;angle+=(e.clientX-grab.x)*.012;grab.x=e.clientX;draw();};
 const up=e=>{if(grab?.id===e.pointerId)grab=null;};
 const keyboard=e=>{if(!['ArrowLeft','ArrowRight','Home'].includes(e.key))return;e.preventDefault();interacted=true;stop();angle=e.key==='Home'?2.61:angle+(e.key==='ArrowLeft'?-.17:.17);draw();};
 const preference=()=>{if(motion.matches){stop();draw();}else start();};
 const visibility=()=>{if(doc.hidden)stop();else queueViewport();};
 const handlers=[[canvas,'pointerdown',down],[canvas,'pointermove',move],[canvas,'pointerup',up],[canvas,'pointercancel',up],[canvas,'lostpointercapture',up],[canvas,'keydown',keyboard],[motion,'change',preference],[doc,'visibilitychange',visibility]];
 handlers.forEach(([target,event,handler])=>target.addEventListener(event,handler));
 resize();viewport();
 const dispose=()=>{if(dead)return;dead=true;stop();win.cancelAnimationFrame(resizeFrame);observer.disconnect();intersection?.disconnect();win.cancelAnimationFrame(viewportFrame);doc.removeEventListener('scroll',queueViewport,true);win.removeEventListener('resize',queueViewport);handlers.forEach(([target,event,handler])=>target.removeEventListener(event,handler));if(!existing)canvas.remove();};
 // Keep the angle, focus and animation loop while sampling finishes.
 dispose.setWrap=next=>{
  if(dead)return;
  model=next?.pattern?{...base,wrap:next}:base;
  draw();
 };
 return dispose;
}
export function mountTownDrive(element,id,{wrap=null,graphics=garageQuality()}={}){
 const base=carOf(id),c=base&&wrap?.pattern?{...base,wrap}:base,el=element?.matches?.('[data-shop-drive-scene]')?element:element?.querySelector?.('[data-shop-drive-scene]');
 if(!c||!el)return ()=>{};
 const win=el.ownerDocument.defaultView,doc=el.ownerDocument,main=el.querySelector('[data-town-map]'),mini=el.querySelector('[data-town-mini]');
 const ctx=main.getContext('2d'),mapctx=mini.getContext('2d');if(!ctx||!mapctx)return ()=>{};
 const art=doc.createElement('canvas');art.width=W;art.height=H;townArt(art.getContext('2d'));
 const cover=el.querySelector('[data-town-cover]'),coverTitle=el.querySelector('[data-town-cover-title]'),startBtn=el.querySelector('[data-town-action=start]'),pauseBtn=el.querySelector('[data-town-action=pause]');
 const speed=el.querySelector('[data-town-speed]'),location=el.querySelector('[data-town-location]'),status=el.querySelector('[data-town-status]');
 const keys=new Map(),touch=new Map(),offs=[];
 const motion=win.matchMedia('(prefers-reduced-motion: reduce)');
 let car={...starting},active=false,started=false,raf=0,prev=0,w=640,h=420,dpr=1,dead=false,resizeFrame=0,quality=1,slow=0,fast=0;
 let braking=false,wheelTravel=0;
 const follow={};
 const listen=(target,name,cb,opts)=>{target.addEventListener(name,cb,opts);offs.push(()=>target.removeEventListener(name,cb,opts))};
 function wakeDrive(){
  if(active&&!dead&&!raf)raf=win.requestAnimationFrame(tick);
 }
 function updateControls(wake=true){
  const activeKeys=[...keys.values(),...touch.values()];
  for(const b of el.querySelectorAll('[data-town-ctrl]'))b.toggleAttribute('data-held',activeKeys.includes(b.dataset.townCtrl));
  if(wake&&activeKeys.length)wakeDrive();
  return Object.fromEntries(activeKeys.map(x=>[x,true]));
 }
 function size(){
  if(dead)return;
  const box=main.getBoundingClientRect();w=Math.max(1,box.width);h=Math.max(1,box.height);dpr=pixelRatio(w,h,win.devicePixelRatio||1,graphics,graphics==='detail')*quality;
  main.dataset.townScale=dpr.toFixed(2);
  const pw=Math.round(w*dpr),ph=Math.round(h*dpr);if(main.width!==pw)main.width=pw;if(main.height!==ph)main.height=ph;draw();
 }
 function draw(){
  if(dead)return;
  ctx.setTransform(dpr,0,0,dpr,0,0);
  drawTownChase(ctx,w,h,{...car,wheelTravel},c,world3d,{follow,reducedMotion:motion.matches,canPlace:townPassable,quality,braking});
  mapctx.drawImage(art,0,0,mini.width,mini.height);
  circle(mapctx,'#0d1522',car.x/W*mini.width,car.y/H*mini.height,5);circle(mapctx,c.ink,car.x/W*mini.width,car.y/H*mini.height,3.6);
  const mph=String(dashMph(car.speed)),place=nearest(car.x,car.y);
  if(speed.textContent!==mph)speed.textContent=mph;
  el.toggleAttribute('data-town-drifting',!!car.drifting);
  if(location.textContent!==place)location.textContent=place;
 }
 function tick(t){
  raf=0;
  if(!active||dead)return;
  if(prev){
   const ms=t-prev;
   const input=updateControls(false),before=car.speed;
   const next=stepTownCar(car,input,ms/1000,c.id);
   wheelTravel+=Math.sign(next.speed)*Math.hypot(next.x-car.x,next.y-car.y);
   car=next;
   braking=!!(input.brake&&!input.go&&!input.handbrake&&before>1&&car.speed>=0&&car.speed<before);
   if(ms>29&&ms<120){slow++;fast=0;}else if(ms<20){fast++;slow=Math.max(0,slow-2);}
   if(slow>=18&&quality>.72){quality=Math.max(.72,quality-.14);slow=0;size();}
   else if(fast>=150&&quality<1){quality=Math.min(1,quality+.07);fast=0;size();}
  }
  prev=t;draw();
  // A stopped car still settles the chase camera. Once the view is still,
  // let controls, resize or a motion preference change refresh the canvas.
  const headingGap=car.heading-follow.yaw;
  if(!car.speed&&!car.drifting&&!braking&&!keys.size&&!touch.size&&
     Math.abs(Math.atan2(Math.sin(headingGap),Math.cos(headingGap)))<.0003){prev=0;return;}
  wakeDrive();
 }
 function setActive(next){
  if(dead)return;
  const wasBraking=braking;
  braking=false;active=next;prev=0;win.cancelAnimationFrame(raf);raf=0;keys.clear();touch.clear();updateControls();cover.hidden=next;
  if(wasBraking&&!next)draw();
  pauseBtn.disabled=!next;
  if(next){started=true;status.textContent='Arrows or WASD · Hold Space to drift';el.focus({preventScroll:true});wakeDrive();}
  else {coverTitle.textContent=started?'Drive paused':'Ready to drive?';startBtn.textContent=started?'Resume drive':'Start driving';status.textContent=started?'Paused. Your spot is saved until you leave.':'Ready · no XP spent on the drive';}
 }
 function pressKey(event){
  if(!el.isConnected||!active||!el.contains(doc.activeElement))return;
  const name=keyNames[event.key]??keyNames[event.key.toLowerCase()];
  if(!name)return;
  if(event.key===' '&&doc.activeElement?.matches('button'))return;
  event.preventDefault();
  keys.set(event.code||event.key,name);
  updateControls();
 }
 listen(el,'keydown',pressKey);
 // Focus can move between keydown and keyup. Release only keys held by the drive.
 listen(win,'keyup',event=>{if(keys.delete(event.code||event.key))updateControls()},true);
 listen(el,'blur',event=>{
  if(keys.size&&!el.contains(event.relatedTarget)){keys.clear();updateControls();}
 },true);
 const controlSurface=el.querySelector('.town-drive__foot');
 // iOS long press must remain a game input, not start text selection or a touch callout.
 for(const eventName of ['contextmenu','selectstart','dragstart'])listen(controlSurface,eventName,e=>e.preventDefault());
 const releaseGlobal=e=>{if(touch.delete(e.pointerId))updateControls()};
 listen(win,'pointerup',releaseGlobal,true);listen(win,'pointercancel',releaseGlobal,true);
 listen(win,'blur',()=>{keys.clear();touch.clear();updateControls()});
 listen(doc,'visibilitychange',()=>{if(doc.hidden&&active)setActive(false)});
 listen(motion,'change',draw);
 listen(el,'click',e=>{
  const action=e.target.closest('[data-town-action]')?.dataset.townAction;
  if(action==='start')setActive(true);
  if(action==='pause'){setActive(false);startBtn.focus();}
  if(action==='reset'){braking=false;wheelTravel=0;keys.clear();touch.clear();car={...starting};follow.yaw=car.heading;updateControls();draw();status.textContent='Car returned to Motor Club.';}
 });
 for(const b of el.querySelectorAll('[data-town-ctrl]')){
  listen(b,'pointerdown',e=>{if(!active)return;e.preventDefault();try{b.setPointerCapture?.(e.pointerId)}catch{}touch.set(e.pointerId,b.dataset.townCtrl);updateControls();});
  const release=e=>{touch.delete(e.pointerId);updateControls();};
  for(const name of ['pointerup','pointercancel','lostpointercapture'])listen(b,name,release);
  listen(b,'keydown',e=>{if(active&&(e.key===' '||e.key==='Enter')){e.preventDefault();keys.set(e.code||e.key,b.dataset.townCtrl);updateControls();}});
  listen(b,'keyup',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();keys.delete(e.code||e.key);updateControls();}});
 }
 const ro=new win.ResizeObserver(()=>{win.cancelAnimationFrame(resizeFrame);resizeFrame=win.requestAnimationFrame(size);});ro.observe(main);size();setActive(false);startBtn.focus({preventScroll:true});
 return ()=>{if(dead)return;dead=true;active=false;win.cancelAnimationFrame(raf);win.cancelAnimationFrame(resizeFrame);ro.disconnect();offs.forEach(fn=>fn());keys.clear();touch.clear();};
}
