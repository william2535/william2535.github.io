// Recognition models. Tyco 17A-05-O, figs 1–2 (operator faces), Zettler
// Product Catalogue 9.7 (chassis components). The internal detail is
// illustrative, with depth compressed to match the Wiring Lab camera.
import {hardware} from './lab-intruder-panel.mjs?findr_release=pair-6';

const manual='https://www.acornfiresecurity.com/index.php?filename=mx-t2000-user-fire-alarm-system-operating-instructions.pdf&route=extension%2Fmodule%2Fdocument%2Fdownload#page=';
const white='#f4f6f3',ink='#16202b',steel='#98a4ac',metal='#c9d2d5',dark='#465059';
const red='#db3032',blue='#264497',cyan='#0086ac',dawn='#e6e1d2',aluminium='#d8dad5';
const groups=[
 ['GENERAL','FIRE','FAULT','DISABLED','TEST'],
 ['SYSTEM','PRE ALARM','DAY MODE','STATUS 1','STATUS 2'],
 ['SOUNDERS','ACTIVATED','FAULT','DISABLED'],
 ['SIGNALLING','ACTIVATED','FAULT','DISABLED'],
 ['CONTROLLER','POWER ON','MAINS FAULT','SYSTEM FAULT']
];
const keys=[['SILENCE','BUZZER'],['SILENCE','RESOUND'],['RESET'],['DAY','NIGHT'],['INVESTIGATE','DELAY'],['FUNCTION'],['EVACUATE']];

function face(m,tall){
 const {box,cyl,tri,text}=m;
 const {rounded,cover}=hardware(m);
 const y=tall?-148:-86,screen=tall?'#c4dc59':'#a1ee37',rubber='#a6acb2';
 if(tall){
  cover(441,558,[[-207,-145],[-207,143]],dawn);
  for(const x of [-135,135]){
   rounded(x,251,46.6,46,34,.6,4,'#ada898');
   rounded(x,252,47.2,44,32,.7,4,'#f8f4ea');
   rounded(x,251,47.9,42,29,.55,3,dawn);
  }
  box(0,-12,46.6,236,454,1.2,steel);
  box(0,-12,47.8,234,452,3.2,'#727f89');
 }else{
  cover(440,320,[[-211,0],[211,0]],aluminium);
  for(const yy of [-73,73]){
   // Separate recesses for the ODM800 and OCM800 modules.
   rounded(0,yy,46.6,253,134,1.4,5,metal);
   rounded(0,yy,48,244,132,1.6,4,white);
   box(0,yy,49.6,222,130,.8,steel);
   box(0,yy,50.4,219,127,.6,dark);
  }
 }
 // Status, menu and softkey strips on the backlit display.
 box(-41,y,51,115,69,1,ink);
 box(-41,y,52,111,65,.6,screen);
 box(-41,y-3,52.6,2.8,60,.16,ink);
 box(-68,y+1,52.6,56,5,.16,ink);
 box(-14,y-30,52.6,56,5,.16,ink);
 box(-41,y+25,52.6,111,2.2,.16,ink);
 text(tall?'MX2 PANEL':'MX PANEL',-69,y-22,52.72,6.2,ink);
 text('FINDR training site',-69,y-12,52.72,4.1,ink);
 text('General',-69,y+1,52.81,4,screen);
 text('Access level 1',-69,y+14,52.72,4.3,ink);
 text('Main menu',-13,y-30,52.81,3.9,screen);
 ['1   Accept events','2   Panel status','3   Isolate','4   Time / date','5   Event log','6   View status','7   Service'].forEach((t,i)=>
  text(t,-14,y-23+i*6.3,52.72,4.4,ink,0,49));
 function key(x,v,col){
  if(!tall){
   cyl(x,v,51,6.6,1.9,ink,6.3,24);
   cyl(x,v,52.9,6.3,1.1,col,5.7,24);
  }else{
   rounded(x,v,51,14.6,14.6,1.8,1.2,ink);
   rounded(x,v,52.8,13.7,13.7,1.2,1.1,col);
  }
 }
 for(let i=0;i<5;i++){
  const x=-85.4+i*22.2;
  if(i)box(x-11.1,y+29,52.6,2,7,.19,ink);
  if(i===0||i===4)text(i?'More':'Back',x,y+29,52.85,3.8,ink);
  if(tall)box(x,y+40,51,.9,9,.2,white);
  else box(x,y+45,51,14.5,15,.3,rubber);
  key(x,y+54,tall?blue:rubber);
  text('F'+(i+1),x,y+(tall?54:43),54.1,5.2,white);
 }
 const step=tall?19:17,letters=['*','ABC','DEF','GHI','JKL','MNO','PQRS','TUV','WXYZ'];
 for(let i=0;i<10;i++){
  const x=67+(i===9?0:i%3-1)*step,v=y-23+Math.floor(i/3)*step;
  key(x,v,blue);
  text((i+1)%10,x,v-(i===9?0:1.65),54.1,5.2,white);
  if(i<9)text(letters[i],x,v+3.05,54.1,3.1,white,0,9);
 }
 for(const s of [-1,1]){
  const x=67-2*step,v=y-23+(s===1?2:1)*step;
  key(x,v,tall?blue:rubber);
  tri([x,v+s*4.5,54.15],[x-4.4*s,v-s*3.4,54.15],[x+4.4*s,v-s*3.4,54.15],white);
 }
 function lock(x,v,r){
  cyl(x,v,51,r,2,ink,r);
  cyl(x,v,53,r-.55,2,metal,r-1.8);
  cyl(x,v,55,r-2.6,.5,dark,r-2.6);
  cyl(x,v,55.5,r-3.1,.65,steel,r-3.4);
  box(x,v,56.16,2,r,.4,ink,tall?-.96:0);
  text('0',x-r-4,v,51.1,4.8,white);
  text('I',x,v-r-4,51.1,4.8,white);
 }
 function lamp(x,v,t){
  box(x,v,51.6,5.3,5.3,.5,tall?metal:ink);
  cyl(x,v,52.1,1.96,.68,t==='POWER ON'?'#52f864':t==='FIRE'?'#883538':tall?'#d8d9cb':'#818884',1.72,12);
 }
 function frame(x,v,w,h){
  for(const s of [-1,1]){
   box(x+s*w/2,v,51,1.6,h,.35,white);
   box(x,v+s*h/2,51,w+1.5,1.6,.35,white);
  }
 }
 function fire(x,v,w){
  box(x,v,51.4,w,11,.2,red);
  text('FIRE',x,v,51.72,8.5,white,0,w-15);
  for(const s of [-1,1])lamp(x+s*(w/2-4.7),v,'FIRE');
 }
 if(tall){
  groups.forEach(([name,...list],i)=>{
   const x=(i-2)*39.5;
   frame(x,-29,39.5,42);
   box(x,-53,51,38.8,7,.4,white);
   text(name,x,-53,51.5,4.2,dark,0,36);
   list.forEach((t,j)=>{
    const v=-44+10*j;
    if(t==='FIRE')return fire(x,v,38);
    lamp(x-14.5,v,t);
    text(t,x+3.4,v,51.5,3.55,white,0,26);
   });
  });
  frame(0,96,198,101);
  box(77,42,51,45,7,.42,white);
  text('ZONE DISPLAY',77,42,51.6,4.2,dark);
  for(let i=0;i<80;i++){
   const x=-87+23.8*Math.floor(i/10),v=52+(i%10)*9.7;
   box(x,v,51,5,5,.45,dark);
   box(x,v,51.45,4.3,4.3,.32,'#ecebe3');
   text(i+1,x+7.3,v,51.5,4.6,white);
  }
  lock(0,179,9.7);
 }else{
  [
   [0,-72,21],[1,0,21],[2,0,63],[3,74,63],[4,74,21]
  ].forEach(([i,x,v])=>{
   const [name,...list]=groups[i];
   box(x,v,51,53,7,.4,steel);
   text(name,x,v,51.5,4.2,white);
   if(i===0){
    box(x,v+33,51,53,65,.31,steel);
    fire(x,v+11,53);
   }
   if(i===1)list.splice(2,2,'','');
   if(i===4)list.push('POWER FAULT');
   list.forEach((t,j)=>{
    if(t==='FIRE')return;
    const a=v+(i===0?15+12*j:9+j*8);
    box(x+3.6,a,51.4,45,6.6,.23,white);
    if(t)text(t,x+3.6,a,51.7,4.4,ink,0,42);
    lamp(x-22.7,a,t);
   });
  });
  lock(-88,116,13.7);
 }
 keys.forEach((lines,i)=>{
  const x=tall?(i-3)*26.6:-56+i*24.5,v=tall?5:107,w=tall?20:21;
  box(x,v,51,w+1,tall?15:7.6,.7,ink);
  box(x,v,51.7,w,tall?14:6.8,.5,i===6?red:tall?blue:cyan);
  if(i===1||i===3)box(x,v+(i===1?1:-1)*(tall?3.5:1.7),52.2,w,tall?7:3.4,.2,i===1?red:white);
  if(!tall){
   box(x,v+13,51,w,14,1.1,cyan);
   cyl(x,v+13,52.1,5.9,.45,dark,5.8,18);
   cyl(x,v+13,52.55,5.6,.6,cyan,5.35,18);
   if(i===5)return;
  }
  lines.forEach((t,j)=>text(t,x,v+(j-(lines.length-1)/2)*(tall?6.2:3.45),52.5,tall?3.8:3.35,i===3&&!j?ink:white,0,w-1.4));
 });
}

// MX2 mounts the field interface across the chassis. Keep the card itself
// identical by turning the local axes and lifting the daughterboard.
function placed(m,x,y,z=0,turn=false){
 const at=(u,v,h)=>turn?[x-v,y+u,z+h]:[x+u,y+v,z+h],a=turn?Math.PI/2:0;
 return {
  box:(u,v,h,w,d,b,c,r=0)=>m.box(...at(u,v,h),w,d,b,c,a+r),
  cyl:(u,v,h,...args)=>m.cyl(...at(u,v,h),...args),
  screw:(u,v,h,r,t=0)=>m.screw(...at(u,v,h),r,t+a),
  text:(s,u,v,h,b,c,r=0,...args)=>m.text(s,...at(u,v,h),b,c,a+r,...args),
  tube:(path,...args)=>m.tube(path.map(p=>at(...p)),...args)
 };
}

function fieldCard(m){
 const {box,cyl,text,screw}=m;
 const {board,ic,header,track,smd,barcode,capacitor,fuse}=hardware(m);
 board(0,0,166,218,'#267456');
 // Unlabelled pluggable terminal strips and three serial sockets.
 function strip(x,y,count,tint){
  box(x,y,16,13,5.8*count,8,ink);
  for(let k=0;k<count;k++){
   const v=y+(k-(count-1)/2)*5.8;
   box(x,v,24,13,5.57,4.4,tint);
   box(x+4,v,28.4,2.4,4.7,.35,metal);
   cyl(x-1,v,28.4,2.3,.45,dark,2.3,10);
   cyl(x-1,v,28.85,1.85,.24,metal,1.85,10);
   box(x-1,v,29.09,3.1,.56,.12,ink,k*.81);
  }
 }
 for(const side of [-1,1]){
  for(let j=0;j<12;j++){
   const y=22+j*6;
   track([side*10,y],[side*39,y],[side*44,y-5],[side*72,y-5]);
   smd(side*32,y,j%3?'#d9ba8b':ink);
   smd(side*41,y-3);
  }
  for(let i=0;i<4;i++){
   const x=side*(34+6*i);
   track([x,-102],[x,-20],[x+side*5,-15],[x+side*5,1]);
  }
 }
 const sky='#4698d6',green='#84ba78';
 for(const [v,n,c] of [[-82,5,sky],[-48,6,green],[-11,6,green],[24,4,sky],[57,5,sky],[88,4,sky]])strip(-75,v,n,c);
 for(const v of [45,84])strip(75,v,5,sky);
 for(const v of [-66,-38,-10]){
  box(75,v,16.1,16,18,13,ink);
  box(77,v,29.1,13,13,.31,dark);
  box(78,v,29.41,12,11,.25,'#070e11');
  for(let i=-3;i<=3;i++)box(74,v+i*1.3,29.66,3,.63,.4,'#d5ad5f');
 }
 for(const x of [-49,0,48])header(x,-103,8,false,'#204c67');
 for(let i=0;i<4;i++){
  const y=-78+i*28;
  box(-50,y,16,18,21,10,ink);
  box(-50,y,26,16,19,1.2,i%2?metal:'#efece0');
  text('K'+(i+1),-50,y,27.3,4.6,ink);
  for(let j=0;j<4;j++){
   smd(-35,y-7+j*5);
   smd(-29,y-7+j*5,'#d9bf98');
  }
 }
 text('FIM800',-11,8,16.3,6.6,white,0,25);
 header(34,8,20,false,'#285584');
 for(const v of [27,52,77]){
  ic(-10,v,13,17,7);
  ic(14,v,15,17,8);
 }
 for(const v of [24,53,81])capacitor(55,v,5.8);
 for(const v of [20,35])fuse(-52,v,'');
 for(const v of [59,82]){
  box(-53,v,16.2,20,15,7,ink);
  box(-53,v,23.2,18,13,.4,red);
  text('MX',-53,v,23.8,5.5,white);
 }
 barcode(4,99,39);
 // CPU and memory card stands clear of the larger field board.
 const cpu=placed(m,20,-49,12);
 const chip=hardware(cpu);
 cpu.box(0,0,13,83,93,2,metal);
 cpu.box(0,0,15,83,93,1,'#105948');
 for(const i of [-1,1])for(const j of [-1,1]){
  cyl(20+36*i,-49+41*j,16,3.4,9,metal,3.4,10);
  screw(20+36*i,-49+41*j,29.45,2.4);
 }
 chip.ic(-12,-7,26,26,15,'CPU');
 for(const v of [-24,0,24])chip.ic(22,v,12,19,8);
 chip.header(-10,39,12);
 chip.header(-35,-2,14,true);
 for(let i=0;i<8;i++){
  chip.smd(-24+i*5,24);
  chip.smd(-24+i*5,29,'#cdb589');
  chip.track([-24+i*5,15],[-24+i*5,21],[-26+i*5,23],[-26+i*5,33]);
 }
 cpu.text('CPU800',-9,-34,16.3,7,white);
 chip.barcode(-10,15,35);
}

function chassis(m,tall){
 const {box,cyl,screw,text}=m;
 const {cabinet,fixing,slot,knockout,rounded,cable}=hardware(m);
 const y=tall?-100:0,h=tall?558:320;
 cabinet(tall?441:440,h,12,tall?dawn:aluminium);
 for(const sign of [-1,1]){
  fixing(sign*201,-h/2+30);
  fixing(sign*201,h/2-30);
  for(let i=0;i<6;i++)knockout(sign*(21+i*29),-h/2+29,10);
  slot(sign*201,y,8,31);
  box(202*sign,y-73,4,10,32,7,metal);
  screw(202*sign,y-73,12,3);
 }
 // Removable steel chassis with folded sides and slotted centre fixing.
 rounded(0,y+9,5.5,378,249,3,4,steel);
 rounded(0,y+8,8.5,374,247,1.5,4,metal);
 for(const sign of [-1,1]){
  box(185*sign,y+8,10,4,244,6,white);
  box(0,y+8+sign*121,10,367,2.5,4,steel);
  for(const i of [-1,1])screw(sign*177,y+8+115*i,11.5,3);
 }
 cyl(0,y-106,10,7,1,dark,7,18);
 cyl(0,y-106,11,5.8,3,steel,5.8,6);
 screw(0,y-106,15,3.2);
 fieldCard(placed(m,tall?-55:80,y+8,0,tall));
 const px=tall?128:-104,py=y+(tall?-7:-21),w=tall?86:126;
 // Vented PSU case and model plate.
 rounded(px,py,10,w,165,20,3,dark);
 rounded(px,py,30,w-2,163,3,3,steel);
 rounded(px,py,33,w-5,161,1,3,'#e2e6e4');
 for(const sign of [-1,1]){
  for(let j=0;j<4;j++)for(let k=-5;k<=5;k++)
   box(px+k*(w-20)/11,py+sign*(45+j*8),34,3.8,6,.21,dark);
  for(const side of [-1,1])screw(px+sign*(w/2-8),py+side*74,35,2.25);
 }
 box(px,py,34,w-18,63,.4,white);
 box(px,py-19,34.4,w-18,17,.2,'#1d466b');
 text(tall?'PSU830':'PSB800M',px,py-19,34.7,10,white);
 text('POWER SUPPLY',px,py-2,34.7,6.1,ink);
 box(px,py+14,34.4,w-28,13,.18,'#ffce49');
 text('24 V     •     5 A',px,py+14,34.7,6.6,ink);
 const tx=tall?127:-104,ty=y+(tall?103:96);
 box(tx,ty,10,w+8,26,.55,white);
 text(tall?'MINERVA MX2':'MINERVA MX',tx,ty-5,10.7,7.5,ink);
 for(let i=0;i<30;i++)box(tx+(i-14.5)*2.1,ty+6,10.6,i%3===0?1.7:.86,7,.17,ink);
 if(tall){
  // Lower battery bay, tray and retaining lip.
  for(const sx of [-1,1]){
   slot(sx*187,82,12,52);
   slot(sx*130,82,12,52);
   knockout(sx*158,82,11);
   for(const x of [35,64,93])knockout(sx*x,88,10);
   for(let i=-1;i<=1;i++)box(217,148*sx+i*11,22,7,10,18,i?steel:metal);
  }
  box(0,247,4,386,15,28,steel);
  for(const x of [-89,89]){
   rounded(x,191,4,167,112,30,3,ink);
   rounded(x,191,34,167,111,2,3,'#26313b');
   box(x,152,36,166,2,.42,dark);
   box(x,200,36,131,67,.52,white);
   box(x,176,36.52,131,19,.19,'#23466b');
   text('STANDBY',x-22,176,36.8,10,white);
   text('12 V   17 Ah',x+35,176,36.8,8.4,white);
   text('SEALED LEAD ACID BATTERY',x,194,36.7,6.7,ink);
   for(let i=0;i<6;i++)box(x-17,204+i*4,36.6,75-i%3*7,1.4,.19,dark);
   for(let i=0;i<10;i++)box(x+31+i*2.7,214,36.6,i%3===0?2:1,22,.19,ink);
   for(const s of [-1,1]){
    const u=x+s*66;
    box(u,144,36,17,14,2,s===1?ink:red);
    box(u,144,38,9,8,.7,metal);
    screw(u,144,39.6,2.55);
    text(s===1?'−':'+',u,159,36.2,7.4,white);
   }
  }
  cable([[-23,144,38],[-25,113,37],[25,113,37],[23,144,38]],ink,2.1);
  box(0,249,32,384,7,7,metal);
  for(const x of [-173,173])screw(x,249,40,3.2);
 }
}

export const mx={
 width:440,height:320,panel:m=>chassis(m,false),lid:m=>face(m,false),
 source:'Tyco 17A-05-O · Minerva MX, Fig. 1',url:manual+'3'
};
export const mx2={
 width:441,height:558,panel:m=>chassis(m,true),lid:m=>face(m,true),
 source:'Tyco 17A-05-O · Minerva MX2, Fig. 2',url:manual+'4'
};
