// Recognition views only. The back boxes and fronts follow Fike's assembly
// drawings. Depths are compressed for the lab camera. Small components
// are illustrative and have no electrical behaviour.
import {hardware} from './lab-intruder-panel.mjs?findr_release=pair-6';

const white='#f6f7ef', ivory='#e5e6df', edge='#bac1bf', plate='#9aa9ad', chrome='#cbd3d6';
const black='#0b1016', dark='#222b35', key='#394451', ink='#122229', silk='#e1ebdd';
const red='#e9333a', green='#1a7855', blue='#485f90', grey='#626f79';

function lock(m,x,y,z,r){
  m.lathe(x,y,[[0,z],[r,z],[r,z+1.5],[.84*r,z+2.2],[0,z+2.2]],black,24);
  m.cyl(x,y,z+2.2,.75*r,1.1,chrome,.64*r,24);
  m.cyl(x,y,z+3.3,.53*r,.22,grey,.53*r,20);
  m.box(x,y,z+3.52,r*.22,r*.76,.2,black);
}
function lamp(m,x,y,z,on=false){
  m.cyl(x,y,z,2.2,.35,grey,2.1,12);
  m.cyl(x,y,z+.35,1.83,.6,on?'#51ff80':'#b1b7b6',1.46,12);
  m.cyl(x-.55,y-.5,z+.95,.53,.09,white,.53,8);
}
function general(m,x,y,z,step){
  ['fire','fault','disabled','test','power'].forEach((name,i)=>{
    const u=x+(i-2)*step;
    lamp(m,u,y,z,i===4);
    if(i===0)lamp(m,u+5,y,z);
    m.text(name,u+(i?0:2.5),y+6,z,3.8,white);
  });
}
function controls(m,x,y,z){
  m.text('fire alarm controls',x-35,y-10,z,3.9,'#f88b85');
  ['silence alarms','reset system','sound alarms','silence buzzer'].forEach((label,i)=>{
    const u=x-50+i*17.8;
    m.lathe(u,y,[[0,z],[8,z],[8,z+.85],[7.2,z+1.1],[0,z+1.1]],black,20);
    m.cyl(u,y,z+1.1,7.1,1.8,red,6.35,24);
    label.split(' ').forEach((t,j)=>m.text(t,u,y-1.52+3.12*j,z+2.95,3.05,white,0,11.4));
  });
  lamp(m,x+33,y,z);
  m.text('enable',x+33,y-9,z,2.7,white);
  m.text('controls',x+33,y-6,z,2.7,white);
  lock(m,x+50,y,z,8.4);
}
function fascia(m){
  const {rounded}=hardware(m);
  return (x,y,z,w,h,c,trim=grey)=>{
    rounded(x,y,z,w,h,.4,2.5,trim);
    rounded(x,y,z+.4,w-1.55,h-1.55,.6,1.9,c);
  };
}
function standby(h,x,y,w,height){
  const {rounded,m}=h;
  rounded(x,y,4,w,height,27,2.5,black);
  rounded(x,y,31,w-2,height-2,2,2,dark);
  m.box(x,y-height/2+8,33,w-3,1,.5,key);
  m.box(x,y-10,33,w-10,41,.15,ivory);
  m.box(x,y-24,33.15,w-10,13,.16,'#213c55');
  m.text('STANDBY',x,y-24,33.4,5.1,white);
  m.text('12 V',x,y-10,33.4,8.5,dark);
  m.text('SEALED LEAD ACID',x,y,33.4,3.9,dark,0,w-16);
  for(const s of [-1,1]){
    const u=x+s*(w/2-10),v=y-height/2+7;
    m.box(u,v,33,12,10,1.5,s>0?black:red);
    m.box(u,v,34.5,7,4,1.5,chrome);
    m.box(u,v,36,5,1,.18,grey);
    m.text(s>0?'−':'+',u,v+9,33.1,5.7,white);
  }
  const v=y+height*.21;
  m.box(x,v,34,w+6,12,2,plate);
  m.box(x,v,36,w+5,8,1,edge);
  for(const s of [-1,1])m.screw(x+s*(w/2-4),v,38.6,3.3,.45);
}

// The operating section stays in place while the service cover lifts off.
// Its PCB occupies the narrow strip between the membrane and battery bay.
function twinBox(m){
  const h=hardware(m);
  h.cabinet(305,305,5,grey);
  for(const y of [-121,-91])for(const x of [53,77,101,125])h.knockout(x,y);
  for(const y of [-66,74])h.fixing(57,y);
  for(const y of [-65,68])standby(h,110,y,65,130);
  for(const y of [-97,-33,31,95]){
    m.box(54,y,5,19,6,5,plate,-.45);
    m.box(54,y,10,16,4,2,edge,-.45);
  }
  m.box(13,0,30,45,302,5,black);
  m.box(13,0,35,45,301,2,green);
  m.box(26,-140,37,15,12,9,chrome);
  m.box(26,-140,46,10,8,.5,black);
  m.box(26,-139,46.5,7,3,.5,ivory);
  m.box(9,-140,37,7,10,4,black);
  m.box(9,-142,41,4,4,2,red);
  m.box(22,9,37,10,280,9,'#258e5a');
  m.box(26.6,9,46,1.2,280,1.1,'#57b878');
  for(let i=0;i<56;i++){
    const y=-128.5+5*i;
    m.cyl(21.3,y,46,2.1,.1,'#0b4139',2.1,10);
    m.cyl(21.3,y,46.1,1.7,.41,chrome,1.7,10);
    m.box(21.3,y,46.51,3.1,.51,.12,dark,.91*i);
    m.box(30,y,37,3.5,.55,.1,silk);
    m.box(13,y,37,i%3===0?6:3.7,.59,.12,silk);
  }
  for(const y of [-140,140]){
    m.cyl(152,y,5,6,36,plate,5,12);
    m.cyl(152,y,41,2.5,.2,black,2.5,12);
  }
  twinControls(m);
}

function twinControls(m){
  const {rounded}=hardware(m),fr=fascia(m),x=-78;
  rounded(-85.5,0,41.2,162,333,15,3,edge);
  rounded(-85.5,0,56.2,161,331,2,2,ivory);
  m.box(-85.5,-163,58.2,157,1,.15,white);
  for(const y of [-141,141]){
    m.cyl(-154,y,58.2,5,.45,grey,4.6,18);
    m.cyl(-154,y,58.65,4.15,.4,black,4.15,18);
    m.box(-154,y,59.1,5.6,.83,.1,plate,-.65);
  }
  fr(x,-84,58.2,136,151,blue,plate);
  m.text('Fike',x-40,-149,59.3,16,white);
  m.text('®',x-22,-153,59.3,4,white);
  fr(x,-128,59.2,128,19,dark);
  general(m,x,-131.5,60.2,25.6);
  fr(x,-98,59.2,128,36,dark);
  fr(x,-98,60.2,74,24,'#a3cba5',black);
  m.text('TWINFLEXpro²',x,-102,61.25,5.2,ink);
  m.text('SYSTEM NORMAL',x,-94,61.25,4.1,ink);
  fr(x,-65,59.2,128,26,dark);
  m.text('zones',x-52,-74,60.26,3.3,white);
  for(let i=0;i<8;i++){
    const u=x+(i-3.5)*15.12;
    lamp(m,u,-67,60.2);
    m.text(i+1,u,-61,60.22,3.8,white);
  }
  m.text('I N T E L L I G E N T    F I R E    T E C H N O L O G Y',x,-55.5,60.24,2.35,silk);
  fr(x,-32,59.2,128,32,dark,'#a7424b');
  controls(m,x,-29,60.2);
  // The programming flap is closed. The status lamps remain visible in
  // the rectangular window on the lower left.
  fr(-110,48,58.2,59,101,dark);
  m.text('system indication',-110,3,59.25,3.91,white);
  const names=['system fault','power fault','earth fault','zone','zone sounders','fire outputs',
    'sounder outputs','service','delay','alarms','buzzer silenced','day/night mode'];
  names.forEach((name,i)=>{
    const y=12+i*7.25;
    lamp(m,-134,y,59.2);
    m.text(name,-117,y,59.22,2.98,silk,0,27);
    m.text(['fault','fault','fault','disabled','disabled','disabled','disabled','service','active','silenced','silenced','active'][i],-93,y,59.22,2.9,silk,0,16);
  });
  rounded(-43,48,58.2,72,112,3.4,1.4,white);
  rounded(-76.5,130.5,58.2,139,56,3.4,1.5,white);
  m.box(-76,101.1,58.2,138,4,3.4,white);
  m.box(-142.8,48,58.2,6,105,3.4,white);
  m.box(-146,67,61,1,124,.5,edge);
  rounded(-12.5,34,61.6,6,32,.35,2.9,edge);
  rounded(-10.6,34,61.95,3.1,28,.3,1.45,plate);
}
function twinLid(m){
  const {rounded}=hardware(m);
  rounded(81.5,0,47.4,170,333,10,3,edge);
  rounded(81.5,0,57.4,168.9,331,2,2.5,ivory);
  m.box(81.5,-164,59.4,165,1,.16,white);
  rounded(93,125,59.4,81,50,.16,1.5,'#c9cdca');
  rounded(93,125,59.56,79,48,.15,1.4,'#e0e3dd');
  rounded(2,34,59.4,8,33,.25,3.8,edge);
  rounded(.5,34,59.65,4,29,.29,1.8,plate);
  for(const y of [-141,141]){
    m.cyl(153,y,59.4,5,.43,grey,4.6,18);
    m.cyl(153,y,59.83,4.15,.4,black,4.15,18);
    m.box(153,y,60.23,5.6,.83,.12,plate,.65);
  }
}

export const twinflex={
  width:333,height:333,panel:twinBox,lid:twinLid,
  source:'Fike TWINFLEXpro² · 26-0959 Rev 18, pp. 7–8, 12, 21',
  url:'https://my.fike.com/_fike_docs/New_Docs_System/Fire%20Protection/Fire%20Detection%20&%20Control/TwinflexPro/Conventional%20Control%20Panels/Manuals/TWINFLEXpro%20Panel%20Eng&ComManual%2026-0959-18.pdf'
};

// Duonet backplane with four ribbon sockets, data ports, perforated
// supply shield and paired battery cradles from the assembly drawing.
function port(m,x,y,n){
  const w=n*2.65+17;
  m.box(x,y,16,w,11,5,chrome);
  m.box(x,y,21,w-12,8,1.8,black);
  for(const s of [-1,1])m.cyl(x+s*(w/2-3),y,21,2,1,grey,2,6);
  for(let j=0;j<2;j++)for(let i=0;i<n-j;i++)
    m.cyl(x+(i-(n-j-1)/2)*2.65,y-1.45+j*2.9,22.8,.58,.24,plate,.58,6);
}
function socket(m,x,y,n,vertical=false){
  const block=(z,w,h,d,c)=>m.box(x,y,z,vertical?h:w,vertical?w:h,d,c);
  block(16,n*5,9,9,'#b8c4ba');
  block(25,n*5-.7,8.4,1.5,white);
  block(26.5,n*5-2,5.3,.25,grey);
  for(let i=0;i<n;i++){
    const off=(i-(n-1)*.5)*5;
    m.box(x+(vertical?0:off),y+(vertical?off:0),26.75,1.5,1.5,1.2,'#f9dc8f');
  }
}
function shield(m){
  m.box(-15,69,16,83,130,25,plate);
  m.box(-15,69,41,81,129,2,chrome);
  for(const s of [-1,1]){
    m.box(-15+s*39,69,43,1.4,110,.5,white);
    m.box(-15,69+s*58,43,34,10,.4,black);
    for(const t of [-1,1])m.screw(-15+t*32,69+s*58,44.6,3,.44);
  }
  for(let row=0;row<20;row++)for(let i=0;i<14-row%2;i++){
    const x=-15+(i-6.5+(row%2)*.5)*5.3,y=20+row*5.17;
    const corner=j=>[x+2.29*Math.sin(j*Math.PI/3),y+2.29*Math.cos(j*Math.PI/3),43.13];
    for(let j=0;j<6;j++)m.tri([x,y,43.11],corner(j+1),corner(j),dark);
  }
}
function duoBox(m){
  const h=hardware(m);
  h.cabinet(415,415,7,'#8d969f');
  for(const x of [-175,-145,-115,-85,-55,-25,25,55,85,115,145])h.knockout(x,-178,10);
  for(const x of [-160,-130,-100,-70,-40,40,70])h.knockout(x,-152,10);
  h.fixing(0,-177);
  for(const y of [-84,94])standby(h,154,y,84,148);
  m.box(-55,27,4,291,326,1,plate);
  m.box(-55,27,5,288,323,2,chrome);
  m.screw(-22,-129,8.5,3.2);
  m.screw(82,164,8.5,3.2);
  h.board(-69,47,264,282);
  for(let i=0;i<6;i++){
    h.track([-186+i*12,-76],[-186+i*12,-54],[-160+i*12,-28],[-160+i*12,108]);
    h.track([-64+i*4,164],[-64+i*4,-8],[-42+i*4,-30],[-42+i*4,-74]);
    for(let j=0;j<5;j++){
      h.smd(-167+i*6,-12+j*5,j===2?plate:dark);
      h.smd(-119+i*6,105+j*5);
      h.smd(-31+i*6,-71+j*5);
    }
  }
  for(const x of [-175,-155,-127,-106,-73,-45,-21,10,32])socket(m,x,-85,x===-73||x===-45?5:3);
  for(const y of [-54,-36,-15,5,36,55,84,101])socket(m,47,y,3,true);
  for(const y of [5,56,106,157]){
    m.box(-193,y,16,10,42,6,dark);
    for(const dx of [-2,2])h.header(-193+dx,y,13,true);
  }
  port(m,-149,-31,5);
  port(m,-83,-31,5);
  port(m,-148,147,13);
  port(m,-82,147,13);
  port(m,-120,179,5);
  h.header(-162,179,13);
  h.header(48,134,13,true);
  h.ic(-105,22,29,29,19);
  h.ic(-140,87,15,24,9);
  h.ic(-108,78,17,17,12);
  h.ic(-13,-34,14,18,8);
  h.barcode(-148,33,43);
  h.capacitor(18,-56,7.4);
  h.capacitor(18,-36,6);
  for(const x of [-154,-132,-110,-88])h.header(x,54,6);
  m.text('Fike',-145,15,16.1,9,silk);
  m.text('DUONET',-124,-63,16.1,6,silk);
  m.box(-79,178,16,13,12,11,chrome);
  m.box(-79,178,27,9,8,.4,black);
  m.box(-79,178,27.4,5,3,.4,white);
  shield(m);
  for(const s of [-1,1]){
    m.box(s*208,0,41,20,415,9,key);
    m.box(s*216,0,50,3,410,3,grey);
    m.box(0,s*211,41,436,15,9,key);
    for(const y of [-180,-124,-14,18,124,180])m.screw(s*204,y,51.5,3.1,y*.17);
  }
}

function keypad(m,x,y,z){
  m.cyl(x,y,z,24,1,black,24,36);
  m.cyl(x,y,z+1,12.75,2,key,12.1,32);
  m.text('enter',x,y,z+3.1,5.5,white);
  for(let i=0;i<4;i++){
    const a=Math.PI*i/2;
    m.ring(x,y,z+1,14.6,22.6,1.8,key,a-.72,a+.72,10);
    m.text('›',x+18*Math.cos(a),y+18*Math.sin(a),z+2.88,12,white,a);
  }
  const keys=['1','2','3','4','5','6','7','8','9','*','0','#'];
  const legend=['_','ABC','DEF','GHI','JKL','MNO','PQRS','TUV','WXYZ','Esc','–','←'];
  keys.forEach((k,i)=>{
    const u=x+(i%3-1)*17.5,v=y+35+Math.floor(i/3)*18.2;
    m.cyl(u,v,z,8,.68,black,8,16);
    m.cyl(u,v,z+.68,7.45,1.7,key,6.88,16);
    m.text(k,u,v-1.5,z+2.4,6.12,white);
    m.text(legend[i],u,v+3.34,z+2.4,2.79,chrome);
  });
}

// Both leaves lift together in the recognition view. The real cabinet
// opens on hinges. The two leaf edges and lock are independently modelled.
function duoLid(m){
  const {rounded}=hardware(m),fr=fascia(m),x=-94;
  rounded(0,0,53.3,445,445,9,5,black);
  for(const [centre,width] of [[-94,255],[128,186]]){
    rounded(centre,0,62.3,width,442,5,3,'#363d48');
    rounded(centre,0,67.3,width-3,439,2,2,'#15191f');
    m.box(centre-width*.5+3,0,69.3,.85,432,.15,'#303946');
  }
  lock(m,18,0,69.32,10);
  m.text('Fike',4,207,69.4,14,white);
  m.text('®',20,204,69.4,4,white);
  fr(x,0,69.3,145,375,dark,black);
  fr(x,-129,70.3,137,107,'#192129');
  general(m,x,-176,71.3,28.5);
  fr(x,-121,71.3,130,85,'#a7c6c3',black);
  m.box(x-55,-156,72.32,9,9,.17,ink);
  m.text('F',x-55,-156,72.53,7.5,white);
  m.text('V3.00     PANEL 01',x-24,-156,72.4,4,ink);
  m.text('NORMAL',x+48,-156,72.4,4,ink);
  for(const y of [-150,-102,-91])m.box(x,y,72.33,124,.63,.1,ink);
  m.text('DUONET',x,-132,72.38,8.2,ink);
  m.text('FIRE ALARM SYSTEM',x,-121,72.38,5.4,ink);
  m.text('FINDR     /     TRAINER',x,-96.5,72.38,4.3,ink);
  fr(x,-35,70.3,137,76,'#161b21');
  m.text('zones',x-56,-68,71.38,4.5,white);
  for(let i=0;i<128;i++){
    const u=x+(i%16-7.5)*8.21,v=-60+Math.floor(i/16)*8.22;
    m.cyl(u,v,71.32,3.14,.27,'#303741',3,8);
    m.text(i+1,u,v,71.61,3.45,silk,0,5.77);
  }
  fr(x,21,70.3,137,31,'#181e26','#95464c');
  controls(m,x,23.5,71.3);
  for(const s of [-1,1])fr(x+s*35,111,70.3,67,143,'#171d23');
  m.text('system indication',x-35,46,71.38,4.65,white);
  m.text('system controls',x+35,46,71.38,4.65,white);
  const names=['system fault','power fault','earth fault','loop','sounder','fire output','zone',
    'fault output','day','routine service','tech alarm','confirmation','delay','alarms','buzzer silenced'];
  names.forEach((name,i)=>{
    const y=56+i*8.35;
    lamp(m,x-62,y,71.3);
    m.text(name,x-34,y,71.39,4.12,silk);
  });
  keypad(m,x+35,79,71.3);
}

export const duonet={
  width:445,height:445,panel:duoBox,lid:duoLid,
  source:'Fike Duonet · 26-0809 Issue 14, pp. 9, 11, 13, 30',
  url:'https://my.fike.com/_fike_docs/Fire_Detection/Control_Panels/EN_Panels_FST/Duonet_and_Quadnet/Manuals/26-0809_Duonet_Control_Panel_Engineering_and_Comissioning_Manual.pdf'
};
