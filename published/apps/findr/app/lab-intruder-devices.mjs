// Scaled training geometry. Terminal groups share a common pitch to keep
// the screws large enough for fingertip placement in the close-up view.
const pins=n=>Array.from({length:n},(_,i)=>[(i-(n-1)/2)*12,-32,17.5]);
export const devicePins={pir:pins(4),dt:pins(4),shock:pins(4),glass:pins(4),contact:pins(4),keypad:pins(4)};
export const keypadPins=id=>{
 if(id==='hkc-quantum70')return [];
 // Accenta LCD keypad, II1-0040 EU rev 2 p.1. TB1 and TB2 are separate.
 if(id==='ade-accenta-optima')return [-40,-28,-16,16,28,40].map(x=>[x,-32,17.5]);
 // The circuit stores the power pair first. Keep each cable endpoint
 // aligned with its own legend when presenting the connector to the user.
 // KEY-KP01 fig.4, bus only. EURO-LCDPZ RINS1862-5 p.20, D4 through D1.
 const order=({'scantronic-ion':[1,0,2,3],'pyronix-enforcer':[2,3,1,0]})[id];
 if(order){const row=pins(4);return order.map(i=>row[i])}
 return pins(id==='menvier-mseries'?5:4);
};
const {PI,sin,cos}=Math;
const shell='#efefed',ice='#e4ebf0',lip='#b5bfc7',white='#fcfcfa',slate='#414e5e';
const dark='#0c141c',ink='#1f2935',silver='#abb8bd',gold='#d2ab59';
const solder='#cad2ce',pcb='#12583f',trace='#278164',jade='#2e9a71';

export const cableSlotY=-47;
// Both loose and terminated cores use the same gap through the moulding.
// Keypads can reverse the power pair or split six screws across two banks.
export function cableSlot(points,line,count=points?.length){
 const spread=points?.length===count&&count>0;
 const x=spread?points[line][0]*Math.min(.7,15/Math.max(...points.map(p=>Math.abs(p[0])))):
  (line-(count-1)/2)*Math.min(5,30/Math.max(1,count-1));
 return [x,cableSlotY,0];
}
// Each section is [height, width, length, corner radius, colour, Y offset].
function mould(m,x,y,sections,steps=4,cap=true){
 let last;
 for(const [z,w,h,r,c,dy=0] of sections){
  const row=[];
  for(let k=0;k<4;k++){
   const u=x+(k===0||k===3?1:-1)*(w/2-r),v=y+dy+(k<2?1:-1)*(h/2-r);
   for(let j=0;j<=steps;j++){
    const a=(k+j/steps)*PI/2;
    row.push([u+r*cos(a),v+r*sin(a),z]);
   }
  }
  if(last)row.forEach((p,i)=>{
   const k=(i+1)%row.length;
   m.quad(last[i],last[k],row[k],p,c);
  });
  last=row;
 }
 if(!cap)return;
 const [z,,,,c]=sections.at(-1);
 last.forEach((p,i)=>m.tri([x,y,z],p,last[(i+1)%last.length],c));
}
function pad(m,x,y,z,w,h,d,r,c){
 mould(m,x,y,[[z,w,h,r],[z+d,w,h,r,c]],3);
}
function casing(m,face,throughSlot){
 const w=face?.w??66,h=face?112:110,r=face?.r??11;
 const section=[[0,w-7,h-7,r-2],[2,w-2,h-2,r,lip],[3,w,h,r,shell],[4,w,h,r,ice],
   [4,w-5,h-5,r-1,white],[2.6,w-5.2,h-5.2,r-1,lip]];
 // Return the inner wall through the slot to the back rim. A solid
 // face here would hide the cores when the close-up is turned over.
 if(throughSlot)section.push([2.6,39,8,3.9,lip,cableSlotY],[3,39,8,3.9,ice,cableSlotY],
   [3.25,37.4,6.6,3.2,ink,cableSlotY],[0,37.4,6.6,3.2,dark,cableSlotY],
   [0,39,8,3.9,slate,cableSlotY],[0,w-7,h-7,r-2,shell]);
 mould(m,0,0,section,6,!throughSlot);
 for(const i of [-1,1]){
  m.box(i*(w/2-1.2),0,4,2.25,h-21,8,ice);
  m.box(i*(w/2-2.4),0,4,.4,h-22,6,lip);
  m.box(i*(w/2-1.2),0,12,1.8,h-21,.38,white);
  for(const j of [-1,1]){
   const x=i*(w/2-8),y=j*(h/2-7.5);
   m.cyl(x,y,2.6,4,2.5,lip,3.8,16);
   m.cyl(x,y,5.1,3.8,.35,shell,3.65,16);
   m.cyl(x,y,5.45,2.4,.12,slate,2.4,14);
   m.screw(x,y,6.6,2.03,i*j*.55);
   m.box(i*(w/2-2.85),j*35,3,2.21,5.5,8.1,shell);
  }
  m.box(i*12,51,3,9,2.2,5.5,lip);
 }
 if(!throughSlot){
  pad(m,0,cableSlotY,2.6,39,8,.4,3.9,lip);
  pad(m,0,cableSlotY,3,37.4,6.6,.25,3.2,ink);
  m.box(0,cableSlotY,3.25,34,4.9,.04,dark);
 }
 pad(m,0,50,2.6,10,4.6,2.2,.98,slate);
 m.box(0,51.4,4.8,8.6,.72,.36,lip);
}
function terminals(m,points,labels){
 if(!points.length)return;
 if(points.length===6){
  terminals(m,points.slice(0,3),labels.slice(0,3));
  terminals(m,points.slice(3),labels.slice(3));
  return;
 }
 const w=points.length*12,cx=points.reduce((sum,p)=>sum+p[0],0)/points.length;
 m.box(cx,-29.4,6.25,w+1,21.8,8.1,'#0b382b');
 m.box(cx,-28.8,14.35,w+1,18.4,1.4,'#216b4e');
 m.box(cx,-22,15.75,w+.45,7.02,.69,'#0e4335');
 m.box(cx,-25.64,15.75,w+1,.68,1.52,'#70be8b');
 points.forEach(([x,y,z],i)=>{
  m.box(x,y,15.75,11.82,10.8,1.16,jade);
  m.box(x,y-6.96,14.36,8.35,3.05,.07,dark);
  m.box(x,y-6.06,14.45,7.12,1.07,.41,gold);
  for(const s of [-1,1]){
   m.box(x+s*5.36,y-6.88,14.34,1.1,3.15,2.83,jade);
   m.box(x+s*5.66,y,16.91,.52,10.65,.77,'#68bc90');
  }
  m.cyl(x,y,16.91,4.48,.11,'#0b372a',4.47,22);
  m.ring(x,y,17.01,3.97,4.57,.83,'#59b98a',0,2*PI,24);
  m.screw(x,y,z,3.7,.8-i*.47);
  if(x>cx-(w-12)/2)m.box(x-6,-22,16.46,.25,5.8,.14,'#74a992');
  m.text(labels[i],x,-22,16.5,['+','−','-'].includes(labels[i])?6.7:4.5,white,0,10.9);
 });
}
function chip(m,x,y,n){
 m.box(x,y,6.4,6,n*1.58,1.4,ink);
 m.box(x,y,7.8,5.68,n*1.58-.28,.25,dark);
 m.cyl(x-1.78,y-n*.79+1.04,8.05,.52,.08,slate,.51,8);
 for(let j=0;j<n;j++)for(const s of [-1,1]){
  const v=y+(j-(n-1)/2)*1.58;
  m.box(x+s*3.83,v,6.35,1.92,.73,.19,solder);
  m.box(x+s*3.31,v,6.54,.65,.54,.65,silver);
 }
}
function resistor(m,x,y,c){
 m.box(x,y,6.33,4.29,1.94,.44,solder);
 m.box(x,y,6.77,2.44,1.94,.52,c);
}
function capacitor(m,x,y){
 m.cyl(x,y,6.31,3.33,4.81,ink,3.32,18);
 m.cyl(x,y,11.12,3.21,.43,silver,3,18);
 for(const s of [-1,1])m.box(x,y,11.55,5.24,.28,.11,slate,s*.78);
}
function switchBody(m,x,y){
 m.box(x,y,6.4,7.92,5.8,1.62,ink);
 m.box(x,y,8.02,7.71,5.54,.24,silver);
 m.cyl(x,y,8.26,1.98,4.12,dark,1.7,12);
 for(const s of [-1,1])m.box(x+3.24*s,y,8.26,.64,4.1,.22,slate);
}
function board(m,face){
 const w=face?face.w-12:54,h=face?84:81;
 pad(m,0,1,4.2,w,h,1.18,2.3,'#b4a25c');
 pad(m,0,1,5.38,w,h,.9,2.3,pcb);
 const edge=w/2-3;
 for(const side of [-1,1]){
  for(let k=0;k<5;k++){
   const x=side*(4.2+k*3);
   const y=13.2+k*3.2;
   m.box(x,(y-21)/2,6.29,.42,y+21,.035,trace);
   m.box((x+side*edge)/2,y,6.29,edge-Math.abs(x),.43,.04,trace);
   m.cyl(side*edge,y,6.34,.68,.09,gold,.62,10);
   m.cyl(side*edge,y,6.43,.38,.04,dark,.36,8);
  }
  m.cyl(side*(edge-.8),37.3,6.31,2.78,.13,silver,2.78,14);
  m.screw(side*(edge-.8),37.3,7.3,1.95,.8);
 }
}
function motionBoard(m,dual,mode){
 for(const s of [-1,1]){
  chip(m,s*16.8,7,6);
  capacitor(m,s*21,-10.8);
  for(let i=0;i<5;i++)resistor(m,s*19,16+i*3.4,i%2?ink:'#dfbd7b');
 }
 // Metal can and IR window. Dual-technology boards add a microwave module.
 m.lathe(0,12,[[6.74,6.31],[6.74,7.23],[5.49,7.32],[5.49,11.02],[4.81,11.6],[0,11.61]],solder,28);
 m.box(0,12,11.62,6.6,5.32,.12,slate);
 m.box(0,12,11.74,5.92,4.73,.1,'#30273a');
 m.box(.1,10.2,11.84,5.56,.68,.06,'#60566c');
 m.text('IR',0,20.58,6.45,2.5,white);
 switchBody(m,-12,-10.8);
 m.text('TAMP',-12,-6.19,6.43,2.23,white);
 for(let i=0;i<2;i++)resistor(m,11.7,-12.8+i*3.3,'#caa864');
 m.text(mode,11.7,-6.19,6.43,2.23,white);
 if(dual){
  pad(m,0,30.1,6.36,25.5,14.34,3.13,1.16,silver);
  m.box(0,30.1,9.5,24.1,13.1,.36,'#e9e2cb');
  for(const x of [-6.32,6.32])m.box(x,30.45,9.87,8.17,8.2,.2,gold);
  m.box(0,28.5,9.87,5.62,.7,.22,gold);
  m.box(0,26.52,9.87,.69,4.29,.22,gold);
  m.text('MW',0,39.28,6.42,2.3,white);
 }else{
  chip(m,0,29,5);
  for(const s of [-1,1])for(let i=0;i<3;i++)resistor(m,s*8,26+i*3.32,ink);
  m.text('PIR',0,37.51,6.45,3.22,white);
 }
 for(const x of dual?[-3.9,3.9]:[0]){
  m.box(x,-9.52,6.4,4.92,3.2,3.4,shell);
  m.cyl(x,-9.52,9.8,1.58,1.24,x>0?'#69b7ca':'#b84237',1.3,14);
 }
}
// The two perimeter detectors share the exercise backplate and terminal
// pitch. Keep the light pipe, microphone opening and cover switch in register.
function perimeterBoard(m,glass,mode){
 // Reinforcements and fixing points on the back stay clear of the entry.
 for(const side of [-1,1]){
  m.box(25*side,0,-.55,1.94,83,.55,ice);
  for(const end of [-1,1]){
   const x=25*side,y=47.5*end;
   m.ring(x,y,-.65,2.35,4.3,.65,lip,0,2*PI,20);
   m.cyl(x,y,-.48,2.35,.48,slate,2.35,18);
   m.cyl(x,y,-.51,1.4,.13,silver,1.4,14);
  }
  m.box(3.1*side,-22,-.61,10.2,1.59,.61,lip,PI/4*side);
 }
 m.box(0,-19,-.61,1.58,12,.61,lip);
 switchBody(m,-13,-10);
 m.text('TAMP',-13,-5.1,6.43,2.1,white);
 capacitor(m,-21.5,-10.1);
 capacitor(m,21.5,-10.1);
 for(let k=0;k<2;k++)resistor(m,13,-12.2+k*3.2,k?ink:'#d5ab73');
 m.text(mode,13,-5.1,6.43,2.1,white);
 m.box(0,-14,6.39,5.4,4.2,2.08,white);
 m.lathe(0,-14,[[2,8.47],[2,11.1],[1.42,11.85],[0,11.85]],'#af2928',18);
 m.cyl(-.35,-14.4,11.86,.82,.08,'#f59077',.77,12);
 for(const sign of [-1,1]){
  chip(m,sign*17,6,5);
  for(let i=0;i<4;i++)resistor(m,sign*18,15+i*3.36,i%2?ink:'#dcb179');
  for(let i=0;i<3;i++)m.cyl(sign*6.7,4+4*i,6.39,.83,.13,solder,.83,10);
 }
 if(glass){
  // Electret capsule in a rubber cradle with a perforated metal screen.
  m.lathe(0,8,[[6.33,6.37],[6.33,8.8],[5.68,9.41],[0,9.41]],slate,28);
  m.lathe(0,8,[[5.36,9.41],[5.36,14.37],[4.82,14.95],[0,14.95]],solder,32);
  m.cyl(0,8,14.95,3.96,.16,slate,3.83,30);
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
   if(i*i+j*j<=5)m.cyl(i*1.38,8+1.38*j,15.11,.46,.09,dark,.44,8);
  }
  m.text('MIC',0,17.02,6.46,2.7,white);
  // Slotted sensitivity trimmer and the signal processor.
  const x=7.4,y=28.4;
  pad(m,x,y,6.4,9.7,9.7,3,.94,'#2462ab');
  m.cyl(x,y,9.4,3.88,1.63,shell,3.73,24);
  m.box(x,y,11.04,6.77,1.32,.09,slate,-.64);
  m.text('SENS',x,36.22,6.43,2.28,white);
  chip(m,-6.8,28.8,8);
 }else{
  // Surface-mounted accelerometer. The printed axes distinguish it
  // from the IR can, even at a steep angle in the wiring view.
  m.ring(0,8,6.4,9.4,9.73,.13,white,0,2*PI,36);
  m.box(0,8,6.38,9.52,9.52,1.1,dark);
  m.box(0,8,7.48,8.91,8.91,.41,ink);
  m.cyl(-3.1,5,7.91,.58,.1,silver,.51,8);
  m.text('XYZ',0,8.3,7.97,2.84,solder);
  m.text('MEMS',0,20.1,6.45,2.05,white);
  // Tactile setup control and five-position legend.
  const x=-7.5,y=30;
  m.box(x,y,6.41,8.31,8,2.2,ink);
  m.box(x,y,8.61,8.12,7.81,.42,silver);
  m.cyl(x,y,9.03,2.45,2.32,'#2272aa',2.29,18);
  m.text('SET',x,37.2,6.46,2.22,white);
  for(let k=0;k<5;k++){
   const u=.4+3.3*k;
   m.box(u,30,6.43,2.06,3.73,.89,solder);
   m.box(u,30,7.32,1.82,2.19,.66,'#ecce84');
   m.text(String(k+1),u,34.61,6.44,2.14,white);
  }
 }
}
function keyBoard(m,id,face){
 const {w,model}=face;
 const k=Math.min(1,(w-15)/116);
 for(const s of [-1,1]){
  if(w>112)chip(m,43*s*k,-25,10);
  chip(m,26*s,4,6);
  if(id!=='ade-accenta-optima')for(let n=0;n<6;n++)resistor(m,52*s*k,-34+n*3.18,n%3?ink:'#cfa277');
  for(const x of w>98?[29,42]:[26])capacitor(m,s*x,-10);
  for(let j=0;j<3;j++)for(let i=0;i<4;i++){
   const x=s*(9+12*i)*k,y=15+j*9;
   m.cyl(x,y,6.33,2.8,.23,gold,2.8,14);
   m.box(x,y,6.56,.55,5.7,.06,pcb);
  }
 }
 for(let i=0;i<16;i++){
  const x=(i-7.5)*2.5;
  m.box(x,-14.75,6.5,2.49,4.78,2.21,ink);
  m.box(x,-14.75,8.71,.83,.8,3.2,gold);
 }
 m.cyl(-16,-.85,6.41,8.1,6.1,dark,8,28);
 m.cyl(-16,-.85,12.51,1.94,.12,slate,1.98,18);
 m.cyl(-16,-.85,12.63,1.36,.11,dark,1.35,16);
 switchBody(m,18,-.85);
 m.text(model,.6,-1.52,6.42,3.88,white,0,15);
 m.text('KEYPAD',.6,3.29,6.42,2.63,white);
}
function radioModule(m){
 // Radio devices get an antenna and a shield in place of the terminal block.
 pad(m,0,-29,6.4,31.12,18.33,2.45,1.66,silver);
 pad(m,0,-29,8.85,30.1,17,.9,1.46,solder);
 m.text('RF',0,-29,9.85,5.8,slate);
 for(const side of [-1,1]){
  for(let k=0;k<6;k++)m.box(17*side,-36+2.9*k,6.4,2.8,1.4,.34,gold);
 }
 const antenna=[[-20,-18,7],[-20,-23,11],[-20,-36,11],[-20,-41,12],[19,-41,12],[19,-36,11]];
 m.tube(antenna,.54,'#525961',8);
}
export function device(m,type,id,labels,throughSlot=!!labels?.length){
 const key=type==='keypad',points=key?keypadPins(id):devicePins[type];
 const face=key?keypads[id]:null;
 const names=labels??(key?face.pins:id==='ade-accenta-optima'?['+','−','NC','C']:['+','−','EOL','COM']);
 casing(m,face,throughSlot);board(m,face);
 if(names.length)terminals(m,points,names);else radioModule(m);
 const mode=!names.length?'RF':names.includes('NC')?'NC':'EOL';
 if(key)keyBoard(m,id,face);
 else if(type==='shock'||type==='glass')perimeterBoard(m,type==='glass',mode);
 else if(type==='contact')contactBoard(m,mode);
 else motionBoard(m,type==='dt',mode);
}

// Cylindrical lens: each band has a different number of collecting facets.
// Step heights vary over both axes so the prisms catch light on rotation.
function lens(m,dual){
 const y0=dual?-2:-8,y1=36;
 const profile=(p,t,d=0)=>{
  const w=dual?27:28.1;
  const x=p*(w-1.6*t*t);
  return [x,y0+(y1-y0)*t+2.3*p*p*(1-2*t),46.1-.8*t*t-.014*x*x+d];
 };
 const rows=dual?4:3;
 for(let r=0;r<rows;r++){
  const count=[8,7,6,4][r];
  for(let j=0;j<count;j++){
   const pos=(p,t,d)=>profile(2*(j+p)/count-1,(r+t)/rows,d);
   const bright=dual?'#bddeec':'#dfe9ed',mid=dual?'#a6cbdc':'#cfdadf';
   const edge=dual?'#7295aa':'#a0b3bf';
   const pane=(a,b,c,d,z,Z,col)=>m.quad(pos(a,c,z),pos(b,c,Z),pos(b,d,Z),pos(a,d,z),col);
   pane(0,.06,0,1,0,.27,edge);
   pane(.06,.5,0,1,.27,.58,(r+j)%2?mid:bright);
   pane(.5,.95,0,1,.58,.12,(r+j)%2?bright:mid);
   pane(.95,1,0,1,.12,0,mid);
   for(let k=0;k<4;k++){
    const a=k*.25,b=(k+1)*.25;
    pane(a,b,.93,1,.63,.63,edge);
    pane(a,b,.05,.09,.63,.63,white);
   }
  }
 }
 // Dark return around all four edges of the window.
 for(const s of [-1,1])for(let j=0;j<24;j++){
  const t=j/24,T=(j+1)/24,e=s===1?1:0;
  for(const [a,b] of [[[s,t],[s,T]],[[2*t-1,e],[2*T-1,e]]]){
   m.quad(profile(...a),profile(...b),profile(...b,-5),profile(...a,-5),slate);
  }
 }
}
function detector(m,dual,status){
 const shade=dual?ice:shell,tripped=status==='zone1'||status==='zone2';
 mould(m,0,0,[[3.8,66,110,11],[12.45,66,110,11,shell],[12.99,65,109,10.6,lip],
   [13.8,65,109,10.6,slate],[14.44,66,110,11,white],[22,65,109,11,shade]],7);
 // Sweep the tapered top and bottom into the curved fascia.
 let last;
 for(const [y,w,z] of [[-54,21,22],[-52,27.6,28],[-48,30.9,33.5],[-44,32.4,36],[-38,32.5,38],
  [-26,32.5,40],[-12,32.4,42],[12,32.2,42.8],[32,31.6,41.8],[40,30.9,39.6],[46,29.6,36],
  [50,27.5,31],[53,23.2,25],[54,21,22]]){
  const row=[];
  for(let k=-16;k<=16;k++){
   const u=k/16,x=w*u;
   row.push([x,y,z-(z-21.7)*(.731*u*u+.269*u**8)]);
  }
  if(last)for(let j=0;j<row.length-1;j++)m.quad(last[j],last[j+1],row[j+1],row[j],shade);
  last=row;
 }
 lens(m,dual);
 const body=dual?ink:lip,w=dual?26:17;
 pad(m,0,-19,35,w,7.2,6.92,3.55,body);
 pad(m,0,-19,41.93,w-2,5.6,.27,2.72,dark);
 for(const x of dual?[-5.8,5.8]:[0]){
  const lit=tripped||dual&&status===(x>0?'mw':'pir');
  const c=lit?(x>0?'#44beff':'#ff2c1f'):(x>0?'#314f61':'#782e2d');
  pad(m,x,-19,42.21,dual?10:13,4.5,.37,2.14,c);
  pad(m,x,-19.6,42.59,dual?7:9,1.41,.12,.69,lit?'#fffbbf':'#aa8584');
 }
 m.text(dual?'DT':'PIR',0,-33,39.63,5.09,slate,0,14);
 if(dual)for(const s of [-1,1])for(let k=0;k<3;k++){
  const point=(d,v)=>{
   const u=(17+d)/32.5,y=-35+3*k+v,top=38+(y+38)/6;
   return [s*u*32.5,y,top-(top-21.7)*(.731*u*u+.269*u**8)+.19];
  };
  m.quad(point(-2,0),point(2,0),point(2,1),point(-2,1),'#8b979e');
 }
}

function contactBoard(m,status){
 const open=status==='zone1'||status==='zone2';
 mould(m,0,0,[[3.8,66,110,11],[12.45,66,110,11,shell],[13.8,65,109,10.6,slate],[14.44,66,110,11,white],[22,65,109,11,ice]],7);
 pad(m,-18,4,22,30,40,4,4,slate); pad(m,-18,4,26,26,36,.6,3.4,white);
 pad(m,18,4,22,22,31,4,3,slate); pad(m,18,4,26,18,27,.6,2.4,white);
 m.box(-18,4,27,12,15,1.2,ink);m.box(18,4,27,9,12,1.2,ink);
 m.cyl(-18,4,28,4.8,.9,open?'#ff4b30':'#3bcf85',4.6,18);
 m.cyl(18,4,28,4.8,.9,open?'#ff4b30':'#3bcf85',4.6,18);
 m.box(0,4,28,Math.max(3,Math.abs(open?11:3)),1.8,1.2,open?'#ffdc36':slate);
 m.text('REED',-18,-18,27.8,3.8,slate);m.text('MAG',18,-18,27.8,3.8,slate);
 m.text(open?'OPEN':'CLOSED',0,-34,27.8,4.1,open?'#ef463c':'#187d52');
 m.cyl(0,39,22,3.22,.14,lip,3.09,24);m.screw(0,39,23,2.06,.38);
}
function contactCover(m,status){
 const open=status==='zone1'||status==='zone2';
 mould(m,0,0,[[12.42,61,105,9],[13.17,66,110,11,shell],[14.91,66,110,11,white],[22.2,65,109,11,ice]],8);
 // The simulated magnet is a separate raised moulding. Show the actual
 // displacement until it is restored, instead of flashing a sensor LED.
 const magnet=open?23:14;
 pad(m,-14,4,22.3,23,41,2,4,lip);pad(m,-14,4,24.3,21,39,1,3.5,white);
 pad(m,magnet,4,22.3,16,32,2,3,lip);pad(m,magnet,4,24.3,14,30,1,2.5,white);
 m.box(-3,4,22.8,open?9:3,1.25,.5,open?'#ffdc36':slate);
 m.text(open?'OPEN':'CLOSED',0,33,22.3,4.5,open?'#b15316':'#187d52');
 m.text('CONTACT',0,-34,22.3,4.1,slate);
}

function perimeterCover(m,glass,status){
 const on=status==='zone1'||status==='zone2';
 // The first lip meets the edges of the shared backplate. Leave the
 // inside hollow so the board is visible under a tilted, detached lid.
 mould(m,0,0,[[12.42,61,105,9],[12.42,66,110,11,lip],[13.17,66,110,11,shell],
  [13.45,65.6,109.6,10.7,slate],[14.31,65.6,109.6,10.7,lip],
  [14.91,66,110,11,white],[20.1,65,109,10.8,ice],
  [21.83,62.9,106.9,10.4,shell],[22.44,60.5,104.5,9.7,glass?white:lip]],8);
 // A moulded spring post closes the board switch when the cover is seated.
 m.cyl(-13,-10,12.39,1.86,9.24,shell,2.65,14);
 const top=glass?22.44:26.3;
 if(glass){
  // Concentric sound ports over the capsule. The openings sit below
  // rounded, individually moulded ribs and connect across four bridges.
  const y=8;
  m.lathe(0,y,[[18.64,top],[18.19,23.07],[17.67,23.26],[0,23.26]],lip,64);
  m.cyl(0,y,23.26,17.24,.18,slate,17.21,64);
  m.cyl(0,y,23.44,16.99,.12,dark,16.97,64);
  for(const r of [5.2,9.5,13.8,18.1]){
   const start=r===5.2?0:r-2.74;
   m.lathe(0,y,[[start,23.56],[r,23.56],[r-.25,24.57],[r-.85,25.07],
    [start&&start+.51,25.07],[start,24.41],[start,23.56]],shell,56);
  }
  for(const angle of [PI/4,-PI/4])m.box(0,y,23.57,34.1,2.23,1.51,shell,angle);
  m.ring(0,y,25.08,1.73,2.24,.09,lip,0,2*PI,24);
  m.cyl(0,y,25.08,1.74,.13,slate,1.68,22);
  for(const x of [-18,18])for(let i=0;i<3;i++){
   pad(m,x,32+i*3.1,top,8.1,1.52,.17,.75,lip);
   pad(m,x,31.78+i*3.1,top+.17,7.5,1.04,.09,.51,slate);
  }
 }else{
  // The shock unit has a narrow raised centre and full-length side rails.
  mould(m,0,0,[[22.44,48,103,8],[22.84,46.8,101.8,7.64,slate],
   [24.9,44,100,7.3,ice],[25.88,42.2,98,7.21,white],[top,39.9,95.8,6.9,shell]],8);
  for(const s of [-1,1]){
   pad(m,s*27.2,0,22.44,2.8,83.2,.49,1.36,ice);
   for(let i=0;i<5;i++)pad(m,s*27.2,24+3.2*i,22.93,3.6,1.34,.28,.65,white);
  }
  // Shallow embossed impact waveform.
  for(let i=-3;i<=3;i++){
   const h=[24,13,6,3][Math.abs(i)];
   pad(m,i*3.82,10,top,2.38,h,.43,1.14,lip);
   pad(m,i*3.82,9.8,top+.43,1.99,h-.35,.18,.97,white);
  }
 }
 m.text(glass?'GLASS':'SHOCK',0,-31,top+.06,4.43,slate,0,27);
 pad(m,0,-14,top,14.81,5.62,.38,2.77,lip);
 pad(m,0,-14,top+.38,13.27,4.53,.39,2.2,dark);
 pad(m,0,-14,top+.77,11.63,3.44,.3,1.67,on?'#ff3618':'#862f2b');
 pad(m,0,-14.42,top+1.07,8.75,1.11,.12,.54,on?'#fff3bb':'#bb7772');
 // Flush locking screw and witness mark.
 m.cyl(0,39,top,3.22,.14,lip,3.09,24);
 m.cyl(0,39,top+.14,2.65,.12,slate,2.58,22);
 m.screw(0,39,top+1.01,2.06,.38);
}

// The recognition cues and key order match the individual FINDR faces
// in practice.mjs and keypad-faces-more.mjs. The LCD shows bench state.
const ivory='#ecece1',blue='#31528d',charcoal='#17202c';
const grid=(x,y,dx,dy,rows)=>rows.flatMap((s,i)=>s.split(' ').map((name,j)=>[name,x+j*dx,y+i*dy])).filter(([s])=>s!=='_');
export const keypadWidth=id=>keypads[id].w;
const keypads={
 'galaxy-dimension':{
  model:'Mk7',pins:['+','−','A','B'],w:80,r:6,body:ivory,window:[0,-34,60,20,'#b9cbae','#163026'],button:[12.3,12.3,6.05,'#c0d9df',ink],
  enter:'ent',keys:grid(-23,-8,15.4,14.45,['1 2 3 A▷','4 5 6 B◁','7 8 9 ent','* 0 # esc'])
 },
 'texecom-premier-elite':{
  model:'LCDLP',pins:['+','−','T','R'],w:116,r:7,body:shell,window:[-4,-34,75,19,blue,white],button:[16.8,10.1,4.97,ice,ink],
  enter:'Yes',keys:grid(-40,-3,20,13.5,['1 2 3 Omit Reset','4 5 6 Chime ▲','7 8 9 Part ▼','Yes 0 No Area Menu'])
 },
 'scantronic-ion':{
  model:'KEY-KP01',pins:['+12V','0V','A','B'],w:91,r:12,body:ice,window:[0,-36,64,16,'#8ebfce',ink],button:[11.8,8.58,1.75,'#e3e5f6',slate],
  enter:'✓',keys:[...grid(-29,5,14.5,11.1,['A Unset 1 2 3','B _ 4 5 6','C PA 7 8 9','D PA * 0 #']),
    ...grid(-1,-10.5,14,0,['× ✓ ≡'])]
 },
 'orisec-cp':{
  model:'MK-700',pins:['+12V','0V','C','D'],w:140,r:3.7,body:'#cbd2d6',window:[-2,-33,103,23,'#172ac6','#edf0ff'],button:[16.5,11.44,1.15,'#acc3c7','#203939'],
  enter:'Enter',keys:[...grid(-55,-2,19,14.4,['1 2 3','4 5 6','7 8 9','Enter 0 Clear']),
   ...grid(6,-2,0,14.4,['Arm','Part','Area','Omit']),['♪ ?',32,41.2],['Back',54,41.2]]
 },
 'menvier-mseries':{
  model:'MKP3',w:116,r:6,body:ivory,window:[6,-34,66,18,'#c2d78e','#14361e'],button:[14.75,9.83,1.12,'#eff1e7',ink],
  pins:['A','B','C','D','E'],enter:'ENT',
  keys:grid(-15,-5.75,17.3,12.92,['▲ 1 2 3','Toggle 4 5 6','▼ 7 8 9','# ENT 0 ESC'])
 },
 'pyronix-enforcer':{
  model:'EURO LCD',pins:['D2+','D1−','D3','D4'],w:140,r:5,body:shell,window:[5,-29,76,18,'#244078',white],button:[15.05,10.5,1.5,'#eeeeda',ink],
  enter:'YES',keys:grid(-36,-6,18,12.69,['1 2 3 A Police','4 5 6 B Fire','7 8 9 C ◀','NO 0 YES D ▶'])
 },
 'ade-accenta-optima':{
  model:'8EP417A',pins:['+13V','0V','SOUND','TAMP','TAMP','COMMS'],w:110,r:7,body:'#f3eee8',window:[-6,-34,65,18,'#bbc9ad','#1d301f'],button:[12.7,12.7,6.31,'#d49b9d','#382531'],
  enter:'SET',keys:[...grid(-32,-8,16,14.3,['1 2 3 CHIME','4 5 6 OMIT','7 8 9 PROG','▲ 0 RESET SET']),['PA',36,-8],['PA',36,34.9]]
 },
 'risco-lightsys2':{
  model:'RP432KP',pins:['RED','BLK','YEL','GRN'],w:89,r:8,body:white,window:[0,-36,59,15,'#156b98',white],button:[19.3,8.05,2.1,ice,slate],
  enter:'OK',keys:grid(-23,-10,23,9.96,['PA ▲ PA','Part ▼ Full','1 2 3','4 5 6','7 8 9','Menu 0 OK'])
 },
 'hkc-quantum70':{
  model:'RF-RKP',pins:[],w:140,r:8,body:shell,window:[-22,-35,65,15,'#b8c6ab',ink],button:[12.65,8.4,4.14,charcoal,white],
  enter:'YES',keys:[...grid(-49,-8,17,14.83,['1 2 3','4 5 6','7 8 9','* 0 #']),
   ['QUIT',5,-5],['YES',5,14],['NO',5,33]]
 }
};
export const actionLabel=id=>keypads[id].enter;
export function actionPin(id){
 const [,x,y]=keypads[id].keys.find(([s])=>s===actionLabel(id));
 return [x,y,28];
}
const letters=['','','abc','def','ghi','jkl','mno','pqrs','tuv','wxyz'];
function keyCap(m,x,y,w,h,r,c,fg,s,secondary='',alpha=false){
 const rim=c===charcoal?dark:'#75828c';
 mould(m,x,y,[[24,w+1,h+1,r+.48],[25.04,w+1,h+1,r+.48,rim],
  [25.52,w,h,r,c],[27.38,w-.4,h-.4,r-.2,c],[27.99,w-1.58,h-1.5,Math.max(.3,r-.81),c]],r>4?5:2);
 const size=s.length>1?Math.min(4.68,h*.49):h*.666;
 if(s==='◀'||s==='▶'){
  const q=s==='◀'?-1:1,size=h*.227;
  m.tri([x-size*q,y-size,28.05],[x+size*q,y,28.05],[x-size*q,y+size,28.05],fg);
  return;
 }
 if(alpha&&letters[s]){
  m.text(s,x-w*.24,y+.2,28,size,fg);
  m.text(letters[s],x+w*.15,y+.73,28,2.7,fg,0,w*.43);
  return;
 }
 if(secondary)m.text(secondary,x,y-2.36,28,2.96,lip,0,w-2);
 m.text(s,x,y+(secondary?2.38:.18),28,secondary?3.8:size,fg,0,w-2.4);
}
function arrows(m,x,y,q,green){
 const tone=green?'#b4d554':'#b5cdd0';
 if(green){
  pad(m,x,y,23.36,21.2,20.5,1.89,5.9,'#809749');
  pad(m,x,y,25.26,7,7,.77,1.1,'#d8ed86');
 }
 for(const [i,s] of ['▶','▼','◀','▲'].entries()){
  const a=i*PI/2,X=x+q*cos(a),Y=y+q*sin(a);
  if(green)keyCap(m,X,Y,6.5,6.2,1.22,tone,slate,s);
  else{
   // MK-700 uses four individual diamond caps with upright chevrons.
   m.box(X,Y,23.37,11.35,11.35,1.8,'#7a9297',PI/4);
   m.box(X,Y,25.17,10.43,10.43,2.4,tone,PI/4);
   const tip=(u,v)=>[X+cos(a)*u-sin(a)*v,Y+sin(a)*u+cos(a)*v,27.61];
   m.tube([tip(-1.5,-2.72),tip(1.4,0),tip(-1.5,2.72)],.68,ink,6);
  }
 }
}

function display(m,id,status){
 const {window:[x,y,w,h,bg,fg],enter}=keypads[id];
 const asleep=status==='off';
 const zones=({'scantronic-ion':['Z0','Z1'],'galaxy-dimension':['1001','1002'],
   'pyronix-enforcer':['33','34']})[id]||['01','02'];
 const zone=(id==='scantronic-ion'?'':'ZONE ')+zones[status.endsWith('2')?1:0];
 const tamper=id==='ade-accenta-optima'?['TAMPER LOOP','Open']:[zone,'TAMPER'];
 const lines=({normal:['SYSTEM READY',enter+'   Walk test'],walk:['WALK TEST','Check zones'],
  zone1:[zone,'Movement'],zone2:[zone,'Movement'],tamper:['TAMPER TEST','Check covers'],
  tamper1:tamper,tamper2:tamper,pass:['TEST PASSED','Both zones']})[status];
 pad(m,x,y,24,w+2,h+2,1.02,1.15,slate);
 m.box(x,y,25.02,w,h,.42,asleep?'#4d5b5c':bg);
 m.box(x,y-h*.5+.23,25.44,w,.46,.09,ink);
 if(!asleep&&lines){
  m.text(lines[0],x,y-h*.203,25.48,h*.366,fg,0,w*.93);
  m.text(lines[1],x,y+h*.227,25.48,h*.325,fg,0,w*.93);
 }
}
function keypad(m,id,status){
 const {w,r,body,button,keys}=keypads[id];
 const on=status!=='off',fault=status.startsWith('tamper')&&status!=='tamper';
 const led=(x,y,c)=>m.cyl(x,y,24.69,1.32,.42,on&&c?c:'#525e68',1.13,12);
 const line=(x,y,W,c=lip)=>m.box(x,y,23.36,W,.58,.14,c);
 const hinge=(x,y,W)=>{
  line(x,y,W,slate);
  for(const s of [-1,1])m.box(x+s*(W*.5-7),y,23.4,9,1.46,1.21,silver);
 };
 const badge=(name,x,y,width,c=slate,height=4.3)=>m.text(name,x,y,24.81,height,c,0,width);
 mould(m,0,0,[[3.6,w,112,r],[12.45,w,112,r,body],[13,w-1,111,r-.5,lip],
   [13.75,w-1,111,r-.5,slate],[14.26,w,112,r,white],[19.52,w-.42,111.7,r,body],
   [22.4,w-3,109,r,body],[23.35,w-6,106,r,body]],7);
 switch(id){
  case 'galaxy-dimension':
   pad(m,0,-34,23.35,65,25,1.4,1.4,'#b2b7ac');
   line(0,-18.5,72);line(0,43,73);
   pad(m,-25,47.7,23.36,8,2.6,1.26,.52,'#88927a');
   led(-25,47.7,'#71c266');badge('Honeywell',16,47.2,27);
   break;
  case 'texecom-premier-elite':
   pad(m,0,-31,23.35,99,37,1.36,5.4,charcoal);
   badge('PROX',-34,-18.1,13,ice,2.62);badge('Texecom',8,-18.1,29,white,5.16);
   for(let i=0;i<3;i++)led(41,-41+7*i,[jade,fault?'#ff3939':null,!fault&&'#5ae188'][i]);
   line(0,-11,106);hinge(0,47,108);
   break;
  case 'scantronic-ion':
   pad(m,0,-36,23.35,72,24,1.36,2.37,'#465968');
   arrows(m,-23,-10.9,7.21,true);badge('EATON',0,47.23,20,slate);
   break;
  case 'orisec-cp':
   for(let i=-52;i<=51;i+=2.4)m.box(0,i,23.355,132,.32,.024,'#bfc7cc');
   pad(m,0,-33,23.4,129,34,.59,2.9,'#828e97');
   pad(m,0,-33,23.99,127,32,.87,2.32,'#10141a');
   m.text('N))',56,-33,24.9,4.2,'#36a4ed',0,10);
   m.cyl(-59,-33,24.9,1.34,.18,'#252b33');
   pad(m,0,-12,23.4,12.7,2.95,.91,.7,'#8299a7');
   pad(m,0,-12,24.31,11.4,2.13,.42,.52,on?'#79dbff':slate);
   arrows(m,43,12.4,13,false);
   break;
  case 'menvier-mseries':
   pad(m,11,-34,23.35,82,25,1.36,7.7,'#39443b');
   led(46,-39,'#84ef7a');led(46,-29,fault?'#ff4739':null);
   pad(m,11,13.57,23.35,72,53,1.1,1.7,'#354139');
   badge('M',-39,18,11,'#8e998c',12.5);badge('MENVIER',-39,27,21,slate,3.52);
   line(0,-17,105);hinge(0,42,108);badge('M SERIES',-33,47,26);badge('MKP3',37,47,20);
   break;
  case 'pyronix-enforcer':
   // Additional wired keypad. Keep the panel's integral keypad distinct.
   pad(m,0,-33,23.35,116,34,1.36,1.7,dark);
   for(let i=0;i<5;i++)led(5+(i-2)*15,-44,i===4?'#80e1ef':i===0&&fault?'#ff4422':null);
   badge('N))',-45,-31,12,'#d6f6fc');
   pad(m,0,13,23.35,102,51,1.21,2.25,'#acbacc');
   hinge(0,40,100);badge('PYRONIX',0,46,30);
   break;
  case 'ade-accenta-optima':
   pad(m,0,-34,23.35,93,28,1.36,3.9,'#d59b9c');
   led(34,-39,'#79e16f');led(34,-29,'#ffc45e');
   hinge(0,43,100);badge('Accenta / Optima',-22,48,40);badge('ADE',34,48,15);
   break;
  case 'risco-lightsys2':
   badge('RISCO',0,-47.4,24);
   for(let i=0;i<5;i++)led((i-2)*8,-22.5,i===1?'#4bda67':null);
   line(0,-16.5,76);hinge(0,46,78);
   break;
  case 'hkc-quantum70':
   // RF-RKP remote, with separate status panel and grille.
   pad(m,-22,-35,23.35,70,20,1.34,1.88,lip);
   pad(m,43,0,23.35,33,84,1.19,5.38,'#c3d1cf');
   for(const [i,label] of ['Power','Fault','Alarm'].entries()){
    const y=-34+i*7.2;
    led(33,y,[jade,fault?'#ec4335':null,status.startsWith('zone')?'#e24935':null][i]);
    badge(label,45,y,15,'#40637d',3.7);
   }
   for(let i=0;i<4;i++)for(let j=0;j<4;j++)m.cyl(46+i*2.8,24+j*2.8,24.6,.74,.16,slate,.74,8);
   badge('HKC',35,32,13,'#476474',4.2);
   m.box(20,0,23.36,.69,98,.44,silver);
   for(const s of [-1,1])pad(m,-63,31*s,23.36,5.6,11,2.47,1.17,lip);
   break;
 }
 display(m,id,status);
 for(const [s,x,y] of keys){
  let [width,height,radius,c,fg]=button;
  let secondary='';
  if(id==='menvier-mseries'){
   if(s==='ENT')fg='#12834d';
   if(s==='ESC'||s==='Toggle')fg='#bd2d2e';
  }
  if(id==='hkc-quantum70'&&x===5){
   width=13.71;height=15.2;secondary=({YES:'REC',NO:'LIGHT',QUIT:'PLAY'})[s];
  }
  if(id==='risco-lightsys2'){
   if(s==='OK'){c='#36996b';fg=white}
   if(s==='Full'){c='#bf5e64';fg=white}
  }
  if(id==='orisec-cp'){
   if(x===6)width=22.5;
   if(x>20)width=19.4;
   const text={Enter:'Enter ✓',Clear:'Clear ×',Back:'Back ←'}[s]||s;
   keyCap(m,x,y,width,height,radius,c,fg,text,'',true);
  }else keyCap(m,x,y,width,height,radius,c,fg,s,secondary);
 }
}
export function cover(m,type,status='off',id){
 if(type==='keypad')keypad(m,id,status);
 else if(type==='shock'||type==='glass')perimeterCover(m,type==='glass',status);
 else if(type==='contact')contactCover(m,status);
 else detector(m,type==='dt',status);
}
