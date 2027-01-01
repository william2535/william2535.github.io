// Connector studies based on the pictured layouts. Diagrams without contact
// detail use labelled blocks, representing a whole socket or terminal group.
// Colours, depth and dimensions are illustrative, not manufacturing drawings.
import {pcb,screw} from './devices-gent.mjs';
const white='#f1f1e9',black='#16202a',silver='#bcc6ce',gold='#d6a04c',red='#da4937',green='#3c9972';
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
function part(name,width,height,pins,draw){
  return {name,width,height,pins:pins.map(([x,y,z=13])=>[x,y,z]),build:draw};
}
function tag(m,label,x,y,w,h,z=3.3,c=white,ink=black){
  m.box(x,y,z,w,h,1.7,c);
  m.text(label,x,y,z+1.7,Math.min(h*.61,6),ink,0,w-1.4);
}
function socket(m,x,y,label,z=3.3){
  m.box(x,y,z,19,14,6.5,silver);
  m.box(x,y,z+6.5,17,12,.35,black);
  tag(m,label,x,y,16,8,z+6.85,'#374455',white);
}
function bnc(m,x,y,r=9,z=3.3){
  m.cyl(x,y,z,r,3,silver,r,6);
  m.ring(x,y,z+3,r*.61,r*.85,8,silver);
  m.cyl(x,y,z+3,r*.6,6,white);
  m.cyl(x,y,z+9,r*.22,.4,gold);
  m.cyl(x,y,z+9.4,r*.13,.1,black);
  for(const s of [-1,1])m.box(x+s*.87*r,y,z+7,1.5,2.4,2.4,silver);
}
const tx=['TxA/+','TxB/−','GND','20mA','20mA'];
function receiver(open){
  return part(open?'Rx10X · PCB':'Rx10X',226,146,[[-99,-27,18],[-99,-12,18],[-99,3,18],[98,-38,14],[98,3,14],...open?[[64,52,12]]:[]],m=>{
    pcb(m,168,146);
    tx.forEach((k,i)=>{
      screw(m,-99,i*15-27,true);
      tag(m,k,-69,i*15-27,24,12,open?3.3:21,open?green:'#dac740',open?white:black);
    });
    if(open){
      m.box(3,-33,3.3,30,31,4,black);
      for(const s of [-1,1])for(let i=0;i<12;i++){
        m.box(-10+i*2.3,-33+17*s,3.3,1,4,1.6,silver);
        m.box(20*s+3,-46+i*2.3,3.3,7,1,1.6,silver);
      }
      for(const x of [-7,14])tag(m,'8',x,18,20,34,4,'#e0dfdb',red);
      for(let i=0;i<3;i++){
        const y=10+i*17;
        m.box(-43,y,3.3,17,12,4,silver);m.cyl(-43,y,7.3,4,3,black);
        m.text('SW'+(i+1),-27,y,3.3,4,white);
      }
      for(const [k,y] of [['GAIN',-55],['LIFT',-23]]){
        m.box(45,y,3.3,14,14,6,'#295fb3');m.screw(45,y,10,5,.67);m.text(k,45,y+11,3.3,4,white);
      }
      socket(m,64,52,'J2');m.text('Rx10X',5,54,3.3,7,white);
    }else{
      m.box(0,0,3.3,178,140,17,silver);
      m.box(0,0,20.3,167,92,.7,'#d8c745');
      m.text('BBV   Rx10X',7,-31,21,10,black);
      m.text('Multi-protocol Dome Interface',6,-16,21,4.4,black);
      m.text('Building Block Video',5,2,21,5,black);
      for(let j=0;j<32;j++)m.box(-19+1.4*j,24,21,.3+(j%3)*.3,10,.12,black);
    }
    for(const [y,k] of [[-38,'VIDEO IN'],[3,'LOOP OUT']]){
      m.box(92,y,0,21,17,3.3,black);bnc(m,98,y);
      tag(m,k,68,y,28,10,open?3.3:21);
    }
  });
}
function bosch(name){
  return part(name,102,58,[-37.5,-22.5,-7.5,22.5].map(x=>[x,13,16]),m=>{
    m.box(0,0,0,96,52,13,'#779ccd');
    m.box(0,13,13,94,14,1,'#565f6e');
    ['−','+','NC','NC','T','T'].forEach((v,i)=>{
      const x=(i-2.5)*15;
      m.box(x,-16,13,13.8,17,1,black);m.box(x,-14,14,10,12,1,silver);m.box(x,-11,15,8,4,1,black);
      m.screw(x,13,16,6);m.text(v,x,-1,13,6.5,black);
    });
  });
}
function wbx(){
  return part('WBX relay · identification',80,110,[0,2,4,5].map(i=>[20,i*16-40,14]),m=>{
    pcb(m,80,110);
    ['NEUTRAL','NEUTRAL','GND','GND','LIVE','SW LIVE'].forEach((k,i)=>{
      const y=i*16-40;
      m.box(11,y,3.3,44,15.6,10,['#324ccd','#38a84d','#b86936'][i>>1]);
      m.box(-4,y,13.3,11,12,1,white);
      m.box(16,y,13.3,15,6,.3,white);
      m.ring(20,y,13.3,4.3,6,1,white);m.cyl(20,y,13.6,4,.23,black);
      m.text(k,-24,y,3.3,4.3,white,0,23);
    });
  });
}
const dvr=part('Honeywell · rear panel',302,94,[[0,-3,14],[-91,-4,14],[90,22,10],[55,22,14],[136,22,12],[-132,22,12]],m=>{
  m.box(0,0,0,302,94,3.3,'#35404c');
  for(let i=0;i<4;i++){
    bnc(m,(i%2)*27,-3+25*(i>>1));bnc(m,-91+i*21,-4,7);
    m.text('CH'+(i+1),-91+i*21,-17,3.3,4,white);
    m.text('CH'+(i+1),(i%2)*27,i<2?-17:37,3.3,4,white);
  }
  bnc(m,55,22);bnc(m,-28,22,7);
  for(const [k,x,y] of [['VIDEO IN',14,-30],['AUDIO IN',-60,-30],['VIDEO OUT',55,37],['AUDIO OUT',-28,37],['VGA',90,37],['RS-232',90,5],['DC 12V',136,37],['ETHERNET',-132,37],['SENSOR   /   ALARM',-78,37]])m.text(k,x,y,3.3,4,white);
  for(const [n,y] of [[3,22],[2,-6]]){
    m.box(90,y,3.3,42,14,4,silver);
    m.box(90,y,7.3,26,13,3,n===3?'#225ab3':black);
    for(let j=0;j<n;j++)for(let i=0;i<5-(n===2?j:0);i++)m.cyl(80+5*i+j%2*1.5,y+(j-(n-1)/2)*3.6,10.3,1,.4,n===3?black:gold);
    for(const s of [-1,1])m.screw(90+s*17,y,8,2.4);
  }
  m.box(136,22,3.3,16,16,8,black);m.ring(136,22,11.3,4.3,6.2,1,silver);m.cyl(136,22,11.3,1.3,1.4,gold);
  m.box(-132,22,3.3,23,20,8,silver);m.box(-132,22,11.3,19,15,.5,black);
  for(let i=0;i<8;i++)m.box(-139+i*2,26,11.8,.8,5,.2,gold);
  for(const [n,x,y] of [[10,-114,22],[4,-136,-5]])for(let i=0;i<n;i++){
    m.box(x+7*i,y,3.3,6.9,15,7,green);m.screw(x+7*i,y+3,11,2.5);m.box(x+7*i,y-3,10.3,5,4,.2,black);
  }
});
// Fire Beam BLUE and Xtra show the same three separate groups. The multiple
// Xtra page is rotated. Keep its vertical orientation and its own link order.
function beam(name,last=false,vertical=false){
  const xy=(x,y)=>vertical?[y,-x]:[x,y];
  const w=vertical?62:183,h=vertical?183:62;
  const xs=[-76,-59,-42,-17,0,17,42,59,76];
  return part(name,w,h,[1,2,last?4:5,last?7:8,0].map(i=>[...xy(xs[i],-7),16]),m=>{
    m.box(0,0,0,w,h,3.3,'#e6e1d4');
    ['EARTH','+V','−V','NO','C','NC','NO','C','NC'].forEach((k,i)=>{
      const x=xs[i],a=vertical?-Math.PI/2:0;
      m.box(...xy(x,-7),3.3,17,28,10.5,white,a);
      for(const s of [-1,1])m.box(...xy(x+s*7.7,-7),13.8,1.3,29,3,silver,a);
      m.cyl(...xy(x,-7),13.8,6.8,.2,black);m.screw(...xy(x,-7),16,6.15);
      m.cyl(...xy(x,13),3.3,4,1,[green,red,black][i]||(i<6?'#ecd239':red));
      m.text(k,...xy(x,23),3.3,4.4,black,a,16);
    });
    for(const [x,k] of [[0,'FAULT'],[59,'FIRE']])m.text(k,...xy(x,-26),3.3,5,black,vertical?-Math.PI/2:0);
  });
}
function intercom(name,xt2=false){
  const top=seq(10,i=>[(i-4.5)*16,-39]);
  const left=seq(5,i=>[-74,-16+i*12]);
  const right=seq(5,i=>[74,-16+i*12]);
  const aux=xt2?[[-48,32],[-32,32],[-16,32]]:[[-48,32],[-32,32]];
  const bottom=seq(4,i=>[12+i*13,32]);
  const all=[...top,...left,...right,...aux,...(xt2?bottom:[])];
  const labels=[...seq(15,i=>i+1),...seq(5,i=>(xt2?24:20)-i),...(xt2?['24V','0V','COM',16,17,18,19]:['0V','COM'])];
  return indices=>part(name,185,116,indices.map(i=>[...all[i],12]),m=>{
    pcb(m,185,116);
    all.forEach(([x,y],i)=>tag(m,labels[i],x,y,i<10?15.6:i<20?21:12.6,i<10?20:i<20?11.7:21,3.3+7,white,black));
    m.box(0,-39,3.3,161,21,7,green);
    for(const x of [-74,74])m.box(x,8,3.3,22,60,7,green);
    m.box(xt2?-32:-40,32,3.3,xt2?48:32,22,7,green);
    if(xt2)m.box(31.5,32,3.3,52,22,7,green);
    m.box(0,0,3.3,82,17,6,black);
    for(let i=0;i<10;i++)for(const y of [-4,4])m.box(-36+i*8,y,9.3,2,2,4,gold);
    m.text(name,0,-20,3.3,6,white,0,110);
  });
}
const pull=part('S00600',140,140,[[12,-37],[-12,-37],[12,37],[-12,37]],m=>{
  m.cyl(0,0,0,70,6,white);m.ring(0,0,6,65,69,6,'#bbbebf');m.ring(0,0,6,62,65,7,white);
  m.cyl(0,0,6,25,10,white,21);m.ring(0,0,16,16,18,.4,silver);
  m.text('S00600',0,0,16,6,black);
  for(const [y,keys] of [[-37,['LED−','12V','24V']],[37,['COM','NC','NO']]]){
    m.box(0,y,6,37,20,5,black);keys.forEach((k,j)=>tag(m,k,(j-1)*12,y,11.7,19,11));
  }
});
const strobe=part('Strobe',88,117,[[-5,48,14],[5,48,14]],m=>{
  m.cyl(0,-14,0,43,9,white,41);m.cyl(0,-14,9,30,4,silver);
  m.cyl(0,-14,13,28,10,'#e49943',23);
  for(let i=1;i<=8;i++)m.ring(0,-14,23,2.7*i-1,2.7*i,1.4,'#ffd379');
  for(const s of [-1,1]){
    m.box(s*5,38,0,9.8,39,7,white);m.box(s*5,44,7,9.8,20,6,green);
    for(const y of [39,48])m.screw(s*5,y,14,3.7);
    m.text(s<0?'+':'−',s*16,43,8,7,white);
  }
});
function bank(name,w,h,rows,select){
  const all=rows.flatMap(([x,y,labels])=>labels.split(' ').map((k,i)=>[x+i*13,y,k]));
  return part(name,w,h,select.map(i=>[...all[i].slice(0,2),12]),m=>{
    pcb(m,w,h);
    all.forEach(([x,y,k])=>{
      m.box(x,y,3.3,12.9,37,7,green);
      m.box(x,y,10.3,12.6,35.8,1.7,white);
      m.text(k,x,y,12,5.6,black,-Math.PI/2,34);
    });
    m.text(name,0,-h/2+11,3.3,7,white,0,w-18);
  });
}
const xt=intercom('Advent XT'),xt2=intercom('A00499',true);
const bbv='bbv-0aa95402bc61-p',fb='device-doc-the-fire-beam-company-',t='tynetec-ceeb9047ffe7-p',u='tynetec-cccbd788ab8a-p';
function controller(xt){
  const coords=xt
    ? [[71,-65,1],[67,-6,2],[71,8,3],[27,-45,4],[67,51,5],[69,86,6]]
    : [[-22,-103,1],[-4,-102,2],[-41,-101,3],[-60,-101,4],[68,-46,5],[68,-31,6],[72,98,7],[72,10,10]];
  return part(xt?'A00380':'A00496',165,240,coords.map(([x,y])=>[x,y,12]),m=>{
    pcb(m,165,240);
    if(xt){
      m.box(8,-60,3.3,73,115,1.4,'#19523e');
      tag(m,'FLASH',8,-100,20,17,4.7);
      m.text('ZXT122 · optional',8,-73,4.7,5,white);
      m.text('Ethernet',27,-33,4.7,4,white);
    }else{
      m.box(29,46,3.3,82,136,1.5,'#19523e');
      m.text('A00536',29,46,4.8,7,white);
      m.text('AUDIO EXPANDER',29,55,4.8,4,white);
      for(const [x,k] of [[-60,'ETH 2'],[-41,'ETH 1'],[-22,'HOST'],[-4,'DEVICE']])m.text(k,x,-89,3.3,4,white);
    }
    coords.forEach(([x,y,id])=>socket(m,x,y,'CON'+id));
    m.text(xt?'ADVENT XT':'ADVENT XT2',-24,xt?20:-58,3.3,7,white);
    m.text(xt?'A00380':'A00496',-24,xt?30:-48,3.3,7,white);
    for(let i=0;i<4;i++)m.box(72,-103+i*9,3.3,2.5,4,2,'#b2d382');
    for(const y of [76,95,110])m.box(-71,y,3.3,10,9,7,white);
    m.cyl(-64,xt?-109:0,3.3,4,4,black);
    m.text('RESET',-51,xt?-109:0,3.3,4,white);
  });
}
const emfit=part('Emfit D-1090',124,191,[[-20,27,14],[0,27,14],[19,27,14]],m=>{
  m.box(0,-26,0,96,110,12,'#dfdfd7');
  m.box(-14,-38,12,76,104,13,white);
  m.box(-14,-43,25,54,79,1,silver);
  tag(m,'Tunstall',-14,-69,36,10,26,black,white);
  ['Epilepsy','Radio','Transmitter'].forEach((k,i)=>m.text(k,-14,-49+9*i,26,5.6,black));
  for(const x of [-48,20])for(const y of [-86,10])m.screw(x,y,26,3);
  [-20,0,19].forEach((x,i)=>{
    m.text(['POWER','AUX','SENSOR'][i],x,21,12,3.8,black,0,18);
    m.tube([[x,27,7],[x,47,7],[x+3,91,7]],i?3:2,i?black:white);
    m.tube([[x,26,7],[x,49,7]],i?6:3,i===2?silver:black,20);
    if(i===2)for(let j=0;j<7;j++)m.tube([[x,29+3*j,7],[x,30+3*j,7]],6.5,'#818a95',18);
  });
});
const pir=part('PIR bank · schematic',186,95,[[66,32],[22,32],[-22,32],[-66,32],[-66,8]],m=>{
  m.box(0,0,0,186,95,4,'#c8d3db');
  m.tube([[-66,8,7],[-66,-3,7],[66,-3,7],[66,8,7]],1,green);
  for(const x of [-66,-22,22,66]){
    m.box(x,-25,4,22,29,9,white);m.cyl(x,-22,13,7,3,silver,6);
    m.box(x,-35,13,9,1,1,red);
    m.tube([[x,-3,7],[x,8,7],[x,32,7]],1,black);
    for(const y of [8,32])m.cyl(x,y,4,4,9,black);
  }
});
const nvt=part('NVT video path · schematic',316,94,[[-110,0,11],[-77,7,15],[16,0,8],[92,7,15],[133,-5,18]],m=>{
  m.box(0,0,0,316,94,3.3,'#c7d4da');
  m.box(-130,0,3.3,36,26,12,white);m.box(-151,0,3.3,9,18,10,black);
  m.text('CAMERA',-130,0,15.3,5,black);
  for(const [x,id] of [[-77,'TX'],[92,'RX']]){
    m.box(x,7,3.3,27,19,11.7,white);
    m.text('NVT '+id,x,7,15,5,black);
  }
  m.tube([[-112,0,9],[-97,0,9],[-85,-12,9],[-77,-3,9]],2,black);
  for(const side of [-1,1])m.tube(seq(111,j=>[-64+1.3*j,2*Math.sin(j*.31)*side,7+side*1.2*Math.cos(j*.31)]),.9,side===1?black:'#586e7e');
  m.tube([[99,-3,9],[104,-15,9],[111,-15,9]],2,black);
  m.box(132,0,3.3,43,45,12,white);m.box(132,-3,15.3,37,31,3,black);
  m.box(132,-3,18.3,34,28,.4,'#485f70');
});
export default {
  'nvt-8589e51457ae-p2-grounding':[nvt],
  [bbv+'16-alarm']:[part('Rx10X/AL',88,128,seq(5,i=>[-19,i*15-45,18]),m=>{
    pcb(m,88,128);
    ['A1','A2','A3','A4','GND','GND','AOUT'].forEach((k,i)=>{screw(m,-19,i*15-45,true);m.text(k,7,i*15-45,3.3,6,white);});
  }),pir],
  'tunstall-31748186a127-p2-plug-connection':[emfit],
  [t+'1-controller']:[controller(true)],
  [u+'1-controller']:[controller(false)],
  'tynetec-0bf0ff779621-p1-safelink':[
    bank('A00381 · selected banks',280,119,[[-122,-25,'COM NO COM NO COM NO COM NO'],[71,26,'24V 12V 0V RS485+ RS485−']],[9,10,7]),
    bank('W01900 SafeLink',253,115,[[-91,-18,'A B A1 B1 1 2 3 4 0V 9 10 11 12'],[-91,31,'1 2 3 4 5 6 7 8 T AUX AUX NO C NC − +']],[28,27,15])
  ],
  [bbv+'15-control']:[receiver(false)],
  [bbv+'9-pcb']:[receiver(true)],
  [bbv+'17-auxiliary']:[wbx()],
  'bosch-3d8651b2effe-p1-terminals':[bosch('Blue Line Gen2')],
  'bosch-0ba92138ab30-p2-terminals':[bosch('Blue Line Gen2 WP')],
  'honeywell-4f5136f7b0f1-p1-rear-connections':[dvr],
  [fb+'ef8e716e192b-p8-beam-multiple-beams']:[beam('Fire Beam BLUE'),beam('Final beam',true)],
  [fb+'ef8e716e192b-p7-beam-single-head']:[beam('Fire Beam BLUE',true)],
  [fb+'9ea9d54e1f2c-p6-beam-multiple-beams']:[beam('Fire Beam Xtra',false,true),beam('Final beam',true,true)],
  [fb+'9ea9d54e1f2c-p5-beam-single-head']:[beam('Fire Beam Xtra',true)],
  [t+'3-door-telephone']:[bank('ZFT220',138,72,[[-52,7,'ENABLE STROBE C1 C2 SDATA SCLK INTRUDER 0V 10V']],[8,1]),strobe],
  [t+'2-intercom']:[xt([0,7,8,20]),pull],
  'tynetec-b9c2d63d6565-p1-strobe':[xt([16,17,20,14]),bank('ZSL045 · A00452',110,84,[[-32.5,12,'+ − SDATA SCLK 0V 10V']],[3,2,4,5])],
  [t+'4-remote-intercom']:[xt([0,1,2,3,4,5,18,8]),intercom('ZXT221 / 226')([0,1,2,3,4,5,6,7])],
  [u+'4-door-telephone']:[bank('ZXT955 · A00538',160,90,[[-58.5,14,'C1-CH1 C2-CH1 C1-CH2 C2-CH2 STROBE+ STROBE− RS485+ RS485− 24V 0V']],[4,5]),strobe],
  [u+'3-auxiliary-devices']:[xt2([20,7,8,21]),pull],
  [u+'2-intercom']:[bank('XT2 system network',235,72,[[-100,8,'24V 12V 0V RS485+ RS485−'],[-32,8,'SP1 SP2 MIC1 SP1 SP2 MIC2'],[50,8,'RS485+ RS485− RS485+ RS485−']],[0,2,3,4,5,6,7]),xt2([0,1,2,3,4,5,6])]
};
