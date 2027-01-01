// Display-scale open and closed panels for the two-conductor loop exercise.
// Dimensions, colours, card cage and LCD status are illustrative. The active
// blocks have enlarged spacing. Power hardware and screen paths are omitted.
//
// Classic: 4188-856 issue 7 p.28 (4/6-loop section, terminal card P3).
// Plus: 4188-1100 issue 4 pp.15,27–28,42 (4/6 loop, not Compact Plus).
// SenTRI ONE: 4188-979 issue 2 pp.14,19–20,47 (SEN-700 / SEN-715).
// For both Vigilon panels P3 is the terminal card's quick-release block.
// Loop 1 is its right-hand half. Only the SenTRI uses PP1/PP2 screws.
// In the trainer API plus/minus mean L1/0V and backPlus/backMinus mean
// L2/0V. The two 0V points are separate physical connections. DRN is not 0V.
const {PI}=Math;
const ink='#16202a',voidColour='#0d151c',alloy='#b1b9be',steel='#83909b';
const mask='#25694b',track='#358660',silk='#f2f4ee',white='#ffffff';
const spring='#eee8da',edge='#c3bcaa',slate='#434a52',red='#d02935';
const pale='#c9d4e1',onyx='#33343a',silver='#b4c0c9';
const Y=-79,Z=34;
const classicX=45,senX=11;
const vigOffsets=[-10.2,-3.4,3.4,10.2],senOffsets=[-16.6,-10.4,-4.2,4.2,10.4,16.6];

function plate(m,x,y,z,w,h,d,c,r=2){
  m.box(x,y,z,w-2*r,h,d,c);
  for(const i of [-1,1]){
    m.box(x+i*(w-r)/2,y,z,r,h-2*r,d,c);
    for(const j of [-1,1]){
      const a=(i>0?(j>0?0:3):(j>0?1:2))*PI/2;
      m.ring(x+i*(w/2-r),y+j*(h/2-r),z,.001,r,d,c,a,a+PI/2,5);
    }
  }
}
function screwBoss(m,x,y,z,r){
  m.cyl(x,y,z,r,.65,steel,r*.94,18);
  m.cyl(x,y,z+.65,r*.83,.32,alloy,r*.83,18);
  m.screw(x,y,z+1.68,r*.63,.54);
}
function shell(m,sen,trim){
  plate(m,0,0,0,188,232,2.2,sen?alloy:steel);
  m.box(0,0,2.2,185,229,.51,'#c4c8cb');
  for(const s of [-1,1]){
    m.box(s*92.56,0,2.2,2.88,229,37.8,trim);
    m.box(0,s*114.55,2.2,188,2.9,37.8,trim);
    m.box(s*90.25,0,38.84,1.74,226.2,1.16,steel);
    m.box(0,s*112.3,38.84,180,1.64,1.16,steel);
    if(sen){
      m.box(s*39,-100,2.71,44,16,.34,steel);
      m.box(s*39,-100,3.05,42.5,14.5,.35,alloy);
      m.cyl(s*69,79,2.71,8.17,.26,steel,8.17,18);
      m.cyl(s*69,79,2.97,6.99,.23,alloy,6.99,18);
      m.box(s*69,79,3.2,9.4,2.8,.11,ink,-s*.78);
      m.cyl(s*47,109,2.71,3.88,36,steel,3.58,16);
    }else{
      m.box(-91,s*58,4,5,21,36.26,ink);
      m.box(-88,s*58,34,2.45,17,6.41,steel);
      m.box(s*80,-31,2.71,14,96,7.62,alloy);
    }
  }
  if(sen){
    m.ring(0,-100,2.71,7.1,8.23,.42,steel,0,2*PI,18);
    m.cyl(0,-98,2.71,3.09,.17,ink,3.09,14);
    m.box(0,-101,2.71,3.6,5.6,.19,ink);
    for(let i=-2;i<=2;i++)m.box(i*30,106,2.71,1.13,14,9,steel);
  }else{
    for(let j=0;j<2;j++)for(let i=0;i<10-j;i++){
      const x=-76.5+i*17+j*8.5,y=-106+j*12.25;
      m.ring(x,y,2.71,5.45,6.04,.41,steel,0,2*PI,16);
      m.cyl(x,y,2.71,5.45,.28,alloy,5.39,16);
      m.box(x,y+5.47,3.05,1.27,.95,.21,alloy);
    }
    screwBoss(m,-42,81,2.71,5.82);
  }
}
function aperture(m,x,y,z,w){
  m.box(x,y,z,w,w*.8,.14,edge);
  m.box(x,y,z+.14,w-.53,w*.8-.48,.12,voidColour);
  m.box(x,y-1.1,z+.26,w-1.11,.69,.11,'#bd9c61');
  m.box(x,y+1.23,z+.26,w-1.04,.41,.15,steel);
}
// The spring tabs sit above the lead entrances, not over screw heads.
function vigBlock(m){
  const cx=classicX;
  m.box(cx,Y-3.25,21,28.4,26.4,.34,mask);
  // Raise the key to the same plane as the connector to keep all
  // four identifiers legible when tilting the practice view.
  m.box(cx,Y-10.31,21.34,27.2,12.14,11.43,mask);
  m.box(cx,Y-13.15,32.77,27.2,5.86,.21,'#164c37');
  m.text('P3   LOOP 1',cx,Y-13,33.04,3.63,silk,0,24.6);
  m.box(cx,Y+3.42,21.34,27.2,15.2,10.47,edge);
  m.box(cx,Y+3.42,31.81,27.2,15.15,.76,spring);
  m.box(cx,Y+4.33,32.57,27.2,.48,.36,edge);
  m.box(cx,Y+10.64,32.57,27.2,.8,1.06,spring);
  vigOffsets.forEach((offset,j)=>{
    const x=cx+offset;
    m.text(['L1','0V','L2','0V'][j],x,Y-7.04,32.9,3.09,silk,0,6.1);
    if(j)m.box(x-3.4,Y+3.46,32.57,.19,14.46,.43,edge);
    m.box(x,Y,32.57,5.18,7.37,.11,'#777668');
    m.box(x,Y,32.68,4.76,6.9,.14,'#434039');
    m.box(x,Y+.23,32.82,3.98,6.03,.86,edge);
    m.box(x,Y-.16,33.68,3.89,5.09,.32,silk);
    for(let n=-1;n<=1;n++)m.box(x,Y+n*.83-.25,Z,2.8,.24,.1,edge);
    m.box(x,Y+3.53,32.82,1.27,1,.52,steel);
    aperture(m,x,Y+7.3,32.57,5.29);
  });
}
function spareSpring(m,x,y,n,pitch,name){
  m.box(x,y,21,n*pitch,9.2,5.62,edge);
  m.box(x,y,26.62,n*pitch,8.91,.59,spring);
  for(let i=0;i<n;i++){
    const u=x+pitch*(i-(n-1)/2);
    m.box(u,y-1.69,27.21,pitch*.72,4.38,.09,steel);
    m.box(u,y-1.88,27.3,pitch*.6,3.69,.61,silk);
    m.box(u,y+2.71,27.21,pitch*.64,2.23,.09,slate);
  }
  m.text(name,x,y-7.55,21.13,2.43,silk,0,n*pitch-1);
}
function vigInterior(m,plus){
  shell(m,false,plus?onyx:'#46525e');
  m.box(-29,1,10.33,95,91,5.4,steel);
  m.box(-29,1,15.73,94,90,1.52,alloy);
  m.box(-73,-10,10.33,20,124,2.51,mask);
  for(let j=0;j<8;j++){
    const y=-37+j*10.4;
    m.box(-73,y,12.84,15.31,5.3,3.4,ink);
    m.box(-73,y,16.24,14.1,3.4,.37,edge);
    for(let k=0;k<8;k++)m.box(-79+k*1.69,y,16.61,.5,2.72,.28,steel);
    m.box(-9,y,17.25,36,5.55,.52,steel);
    m.box(-9,y,17.77,34,4.41,.32,ink);
    m.box(-9,y+1.02,18.09,31,.47,.15,steel);
  }
  for(const y of [-37,-16.2]){
    m.box(-45,y,17.26,67,5.17,14.22,mask);
    m.box(-45,y,31.48,67,1.63,.84,'#b59f64');
    m.box(-77,y,21,3.66,8.22,12.7,spring);
  }
  m.box(56,-6,10.33,60,88,19.42,steel);
  m.box(56,-27,29.75,60,46,.69,'#9b685d');
  m.box(56,-45.4,30.44,60,.51,.09,'#774b44');
  m.box(56,57,6,59,35,12,steel);
  m.box(56,56,18,54,27,.49,alloy);
  for(const y of [-26,13])screwBoss(m,56,y,30.45,2.42);
  m.box(0,-71.13,15.75,169,51.3,3.94,steel);
  m.box(0,-71.13,19.69,169,51.3,1.31,mask);
  for(const x of [-80,80])for(const y of [-93,-50])screwBoss(m,x,y,21,2.5);
  [4,3,2].forEach((n,i)=>spareSpring(m,-30+i*23.9,Y,4,5.48,'LOOP '+n));
  for(const [x,n,id] of [[-63,4,5],[-45,3,6],[-20,8,4],[10,6,7],[36,6,8],[59,4,12]]){
    spareSpring(m,x,-55.8,n,4.03,'P'+id);
  }
  vigBlock(m);
}
function senBlock(m){
  const cx=senX;
  m.box(cx,Y-3.25,21,40.28,26.63,.32,mask);
  for(const side of [-1,1]){
    const x=cx+side*10.4;
    m.box(x,Y-10.34,21.32,18.6,12.07,11.54,mask);
    m.box(x,Y-13.11,32.86,18.6,6.04,.24,'#154d38');
    m.text(side<0?'PP1':'PP2',x,Y-13,33.15,3.7,silk,0,16.6);
    m.box(x,Y+3.35,21.32,18.6,15.31,10.89,'#186747');
    m.box(x,Y+3.35,32.21,18.6,15.31,.74,'#25825a');
    m.box(x,Y+4.21,32.95,18.6,.71,1.3,'#48a779');
    m.box(x,Y+10.67,32.95,18.6,.69,.89,'#55ad80');
  }
  senOffsets.forEach((offset,j)=>{
    const x=cx+offset;
    m.text(['L1','0V','DRN','L2','0V','DRN'][j],x,Y-7.03,32.97,2.91,silk,0,5.88);
    m.cyl(x,Y,32.95,2.73,.12,'#0c3428',2.73,18);
    m.ring(x,Y,33.07,2.4,2.77,1.22,'#449b73',0,2*PI,20);
    m.screw(x,Y,Z,2.16,(j%2?-.53:.87)+j*.05);
    for(const side of [-1,1])m.box(x+side*2.93,Y+3.47,32.95,.33,14.77,1.02,'#329469');
    aperture(m,x,Y+7.3,32.95,4.97);
  });
}
function senSpare(m,x,n,id){
  const step=3.94;
  m.box(x,Y+2.4,21,n*step,10.6,7.39,'#1d744f');
  for(let j=0;j<n;j++){
    const u=x+(j-(n-1)/2)*step;
    m.cyl(u,Y,28.39,1.73,.12,'#0b3828',1.7,12);
    m.cyl(u,Y,28.51,1.42,.41,alloy,1.27,12);
    m.box(u,Y,28.92,2.2,.32,.1,ink,-.76);
    m.box(u,Y+5.42,28.39,2.66,2.64,.23,ink);
  }
  m.text('PP'+id,x,Y-6.17,21.12,2.54,silk);
}
function senInterior(m){
  shell(m,true,steel);
  m.box(0,-16,11.7,176,150,7.91,steel);
  m.box(0,-16,19.61,175,160,1.39,mask);
  for(const [x,n,id] of [[-77,4,10],[-60,4,4],[-43,4,5],[-28,3,8],[-16,3,9],[46,5,3],[63,3,6],[76,3,7]]){
    senSpare(m,x,n,id);
  }
  senBlock(m);
  for(const x of [-83,83]){
    for(const y of [-92,59])screwBoss(m,x,y,21,2.42);
    m.box(x,-4,21,5.48,108,12.21,alloy);
    m.box(x,-4,33.21,4.57,106,.63,steel);
  }
  for(const x of [7,24,57,72]){
    m.box(x,-61,21,6.1,10,7.61,ink);
    m.box(x,-61,28.61,5.64,9.72,.51,slate);
  }
  for(let i=0;i<14;i++){
    const x=-69+i*4.43;
    m.box(x,-61.39,21,.36,10.42,.12,track);
    m.box(x,-61,21.12,2.98,4.85,.68,steel);
    m.box(x,-61,21.8,2.86,3.63,.61,i%3?ink:'#c4a46e');
  }
  // The central user interface stays in place with the outer cover removed.
  plate(m,0,-5.6,26.4,156,105,7.76,steel);
  plate(m,0,-5.6,34.16,152,102,1.83,silver);
  for(const side of [-1,1])screwBoss(m,side*70,-30,36,1.96);
  senFace(m,36,'normal');
}
function lamp(m,x,y,z,state,label,r=1.21){
  const glow=label==='Fire'?'#fc192e':label==='Power'?'#62fe7b':'#ffb30c';
  const on=label==='Power'||label.toLowerCase()===state;
  m.cyl(x,y,z,r,.16,voidColour,r,12);
  m.cyl(x,y,z+.16,r*.84,.36,on?glow:'#35434a',r*.73,12);
  m.cyl(x-.21,y-.24,z+.52,r*.31,.08,on?'#fffbc5':'#69737a',r*.25,8);
}
function lcd(m,x,y,z,state,name,colour,w,h,zone){
  m.box(x,y,z,w+2,h+2,.24,ink);
  m.box(x,y,z+.24,w,h,.2,colour);
  m.box(x,y-h/2+.44,z+.44,w,.88,.08,'#5f864e');
  const fg=state==='fire'?'#682222':'#213823';
  m.text(name+'  /  TRAINER',x,y-h*.2,z+.52,3.48,ink,0,w-3);
  m.text((zone?'ZONE '+zone:'LOOP 1')+'   '+state.toUpperCase(),x,y+h*.18,z+.52,4.58,fg,0,w-3);
}
function senFace(m,z,state,zone){
  plate(m,0,-9,z,119.2,92,.86,ink);
  plate(m,0,-9,z+.86,116.46,90.26,.41,'#747e84');
  const h=z+1.27;
  lcd(m,0,-35,h,state,'SenTRI ONE','#a4ca51',76,22,zone);
  for(const x of [-30,-11.6,0,11.6,30]){
    plate(m,x,-12.7,h,Math.abs(x)===30?11.74:7.11,4.29,.89,ink,.8);
    m.text(x===0?'↻':Math.abs(x)===30?'│':x<0?'−':'+',x,-17.61,h+.22,3.81,silk);
    m.box(x,-13.16,h+.89,.51,1.54,.08,steel);
  }
  const names=['Cancel buzzer','Reset','Sound alarms','Silence alarms'];
  [-32,-17,17,32].forEach((x,i)=>{
    plate(m,x,-2.71,h,7.32,4.09,.81,ink,.74);
    m.box(x,-3.06,h+.81,.58,1.78,.07,silk);
    m.text(names[i],x,-7.88,h+.12,1.98,silk,0,14);
  });
  const labels=['Disablement','Test','Delay','Verify','System fault','Power fault','Sounder fault','Sounder disable'];
  for(let i=0;i<24;i++){
    const x=-46+23*(i%4),y=6+Math.floor(i/4)*4.48;
    lamp(m,x,y,h,state,'',.95);
    m.text(labels[i]||'Zone '+(i-7),x+9.9,y,h+.16,1.99,silk,0,16.56);
  }
  ['Fault','Power','Fire'].forEach((label,i)=>{
    const x=(i-1)*25;
    m.text(label.toUpperCase(),x,33.19,h+.1,2.48,silk);
    m.box(x,39.41,h,6.19,3.27,.22,ink);
    lamp(m,x,39.41,h+.22,state,label,1.52);
  });
}
function vigFace(m,z,plus,state,zone){
  const y=-67;
  plate(m,0,y,z,121.1,51,.34,plus?red:ink);
  m.box(0,y,z+.34,119.4,49.3,.43,plus?'#383942':'#53616e');
  const h=z+.77;
  lcd(m,0,y+3.31,h,state,plus?'Vigilon Plus':'Vigilon',plus?'#93bf53':'#b6dcce',66,19.2,zone);
  for(let i=0;i<32;i++){
    const x=(i%16-7.5)*6.24,v=y-20.31+Math.floor(i/16)*5.31;
    m.cyl(x-1.71,v,h,.71,.16,zone===i+1?'#ff2530':'#412837',.66,8);
    m.text(i+1,x+.66,v,h+.21,2.1,plus?'#bebbc2':'#f0ccd3');
  }
  const left=['Fault','Power fault','System fault','Delay','Test','Disablement'];
  const right=['Fire','Verify','Sounder','Routing active','Fault / dis','Power'];
  for(let j=0;j<6;j++)for(const side of [-1,1]){
    const v=y-8.11+j*5.51,s=(side<0?left:right)[j];
    lamp(m,side*55.8,v,h,state,s,1.43);
    m.text(s,side*44.04,v,h+.17,2.28,silk,0,16.76);
  }
  for(const side of [-1,1]){
    m.text(side<0?'Previous':'Next',side*9.01,y+18,h+.17,2.24,silk);
    m.cyl(side*9.01,y+29.2,z,3.36,.77,steel,3.28,20);
    m.cyl(side*9.01,y+29.2,z+.77,3.11,.88,plus?alloy:pale,2.81,20);
  }
}
function bevel(m,y,z,w,h,d,c){
  const v=(a,b,f)=>[a*(w/2-8*f),y+b*(h/2-6*f),z+d*(1-f)];
  for(const k of [-1,1]){
    m.quad(v(-1,k,0),v(1,k,0),v(1,k,1),v(-1,k,1),c);
    m.quad(v(k,-1,0),v(k,1,0),v(k,1,1),v(k,-1,1),c);
  }
}
function cover(m,sen,plus,state,zone){
  const colour=sen?silver:plus?onyx:pale;
  plate(m,0,0,40,188.5,233,4.43,plus?'#212228':steel,4.2);
  plate(m,0,0,44.43,187.21,232,2.24,colour,4.11);
  const z=46.67,y=sen?-6.17:-64.72;
  const w=sen?134:140,h=sen?111:72;
  // Form a recessed aperture in the raised outer skin.
  const top=y-h/2,bottom=y+h/2;
  for(const s of [-1,1])m.box(s*(92.5+w/2)/2,0,z,92.5-w/2,227,3.82,colour);
  m.box(0,(top-113.5)/2,z,w,113.5+top,3.82,colour);
  m.box(0,(bottom+113.5)/2,z,w,113.5-bottom,3.82,colour);
  bevel(m,y,z,w,h,3.82,colour);
  if(sen){
    senFace(m,z,state,zone);
    for(const s of [-1,1])screwBoss(m,s*46,107,50.49,4.31);
    m.box(0,103,50.49,55,10.71,.22,ink);
    m.box(0,107.63,50.71,55,1.58,.1,red);
    m.text('SenTRI',-9,102.31,50.81,6.36,white,0,27);
    m.text('one',9,101.65,50.81,4.19,white);
    for(let j=0;j<4;j++)m.cyl(16+j*2.29,101.53,50.8,.83,.1,j?silk:red,.81,8);
  }else{
    vigFace(m,z,plus,state,zone);
    const keyY=plus?-7:-4;
    if(plus){
      for(const side of [-1,1])m.box(0,keyY+side*13,50.49,183,.53,.14,'#19191c');
      m.text('Honeywell',58,92,50.62,4.21,silk);
      m.text('G E N T',63,96.1,50.62,2.29,silk);
    }else{
      plate(m,0,71,50.49,157,62,.49,alloy);
      plate(m,0,70.5,50.98,156,61,.53,pale);
      m.box(52,92,51.51,47,9.98,.15,'#16334a');
      m.box(52,96.39,51.66,47,1.19,.12,red);
      m.text('GENT',37,91.38,51.84,3.27,silk);
      m.text('Vigilon',58.39,91.38,51.84,5.18,silk);
    }
    m.lathe(76,keyY,[[0,50.49],[7.92,50.49],[7.51,51.25],[6.49,52.54],[0,52.54]],steel,26);
    m.cyl(76,keyY,52.54,5.98,.36,ink,5.86,26);
    m.cyl(76,keyY,52.9,4.79,.43,alloy,4.34,26);
    m.box(76,keyY,53.33,6,1.21,.19,voidColour,.32);
  }
}
function layout(sen,plus=false){
  const cx=sen?senX:classicX;
  const positions=sen?[0,1,3,4].map(i=>senOffsets[i]):vigOffsets;
  const [plusPin,minus,backPlus,backMinus]=positions.map(dx=>[+(cx+dx).toFixed(2),Y,Z]);
  const margin=sen?20.18:14.22;
  return {
    pins:{plus:plusPin,minus,backPlus,backMinus},
    blockView:{x:-cx,y:82,scale:sen?2.19:2.87,z:sen?-42:-56,clip:[cx-margin,-95.77,cx+margin,-67.72]},
    panel:m=>sen?senInterior(m):vigInterior(m,plus),
    lid:(m,condition='normal',zone)=>cover(m,sen,plus,condition,zone)
  };
}
export const vigilon={
  title:'Gent Vigilon 4/6-loop',short:'Vigilon',model:'Vigilon 4/6-loop',
  source:'facp-7538be76-f958-46e4-99f6-c718601bb349-p28-vigilon-4-6-loop-terminal-card-layout',
  ...layout(false)
};
export const sentriOne={
  title:'Gent SenTRI ONE',short:'SenTRI ONE',model:'SenTRI ONE',
  source:'gent-c2e20b406444-p20-sentri-one-device-loop-circuit',
  ...layout(true)
};
export const vigilonPlus={
  title:'Gent Vigilon Plus',short:'Vigilon Plus',model:'VIGPLUS-24',
  // The archived local image is the S-Quad device sheet only. The Plus
  // terminal card and loop drawing are on pp.27–28 of Honeywell's PDF.
  source:'gent-0ba4cfc5de7c-p2-squad-base-loop-io',
  sourceUrl:'https://prod-edam.honeywell.com/content/dam/honeywell-edam/hbt/en-us/documents/manuals-and-guides/installation-guides/gent-112425/hon-ba-fire-4188-1100-vigplus-4-6-loop-installation.pdf?download=false#page=27',
  ...layout(false,true)
};
