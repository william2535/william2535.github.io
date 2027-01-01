// Honeywell Gent NANO-24. 4188-948 issue 11, January 2022.
// pp.11, 18–19, 25. PP1/PP2 and adjacent removable connectors are taken
// from the main control board drawing. The loop figure shows S-Quad bases.
// 4188-949 issue 3 pp.9 and 11 show the keys, indicators and cover.
// This training view enlarges the loop terminals and shortens cabinet depth.
// It omits power hardware and the cable screen circuit. DRN is shown as a
// separate position on each plug. The four selectable points exclude it.
// LCD text illustrates the exercise state, not a panel response transcript.
const {PI}=Math;
const ink='#17191d',voidColour='#0d151c',alloy='#aeb8bd',steel='#76818c';
const mask='#25694b',silk='#f2f4ee',edge='#c3bcaa',graphite='#34373b';
const black='#23252a',white='#f6f8fa',silver='#d5d8d9';
const Y=-79,Z=34,cx=11,offsets=[-16.6,-10.4,-4.2,4.2,10.4,16.6];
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
function caseBody(m){
  plate(m,0,0,0,192,232,2.2,ink,3.6);
  m.box(0,0,2.2,187,229,.51,graphite);
  for(const side of [-1,1]){
    m.box(side*94.56,0,2.2,2.88,229,37.8,black);
    m.box(0,side*114.55,2.2,192,2.9,37.8,black);
    m.box(side*92.25,0,38.84,1.74,226.2,1.16,graphite);
    m.box(0,side*112.3,38.84,184,1.64,1.16,graphite);
    m.box(side*39,-100,2.71,44,16,.34,ink);
    m.box(side*39,-100,3.05,42.5,14.5,.35,'#46484b');
    m.cyl(side*69,79,2.71,8.17,.26,ink,8.17,18);
    m.cyl(side*69,79,2.97,6.99,.23,graphite,6.99,18);
    m.box(side*69,79,3.2,9.4,2.8,.11,voidColour,-side*.78);
    m.cyl(side*47,109,2.71,3.88,36,black,3.58,16);
    m.cyl(side*47,109,38.71,1.64,.36,voidColour,1.64,14);
    for(const y of [68,92])m.box(side*90,y,2.71,5.64,1.39,13,ink);
  }
  m.ring(0,-100,2.71,7.1,8.23,.42,ink,0,2*PI,18);
  m.cyl(0,-98,2.71,3.09,.17,voidColour,3.09,14);
  m.box(0,-101,2.71,3.6,5.6,.19,voidColour);
  for(let i=-2;i<=2;i++)m.box(i*30,106,2.71,1.13,14,9,black);
}
function aperture(m,x,y,z,w){
  m.box(x,y,z,w,w*.8,.14,edge);
  m.box(x,y,z+.14,w-.53,w*.8-.48,.12,voidColour);
  m.box(x,y-1.1,z+.26,w-1.11,.69,.11,'#bd9c61');
  m.box(x,y+1.23,z+.26,w-1.04,.41,.15,steel);
}
function loopBlock(m){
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
  offsets.forEach((offset,j)=>{
    const x=cx+offset;
    m.text(['L1','0V','DRN','L2','0V','DRN'][j],x,Y-7.03,32.97,2.91,silk,0,5.88);
    m.cyl(x,Y,32.95,2.73,.12,'#0c3428',2.73,18);
    m.ring(x,Y,33.07,2.4,2.77,1.22,'#449b73',0,2*PI,20);
    m.cyl(x,Y,Z-.93,2.19,.93,alloy,2.02,20);
    m.box(x,Y,Z,3.73,.57,.09,ink,-.91);
    for(const side of [-1,1])m.box(x+side*2.93,Y+3.47,32.95,.33,14.77,1.02,'#329469');
    aperture(m,x,Y+7.3,32.95,4.97);
  });
}
function spare(m,x,n,id){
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
function panel(m){
  caseBody(m);
  m.box(0,-16,11.7,176,150,7.91,steel);
  m.box(0,-16,19.61,175,160,1.39,mask);
  for(const [x,n,id] of [[-77,4,10],[-60,4,4],[-43,4,5],[-28,3,8],[-16,3,9],[46,5,3],[63,3,6],[76,3,7]]){
    spare(m,x,n,id);
  }
  loopBlock(m);
  for(const x of [-83,83]){
    for(const y of [-92,59])screwBoss(m,x,y,21,2.42);
    m.box(x,-4,21,5.48,108,12.21,graphite);
    m.box(x,-4,33.21,4.57,106,.63,black);
  }
  for(const x of [7,24,57,72]){
    m.box(x,-61,21,6.1,10,7.61,ink);
    m.box(x,-61,28.61,5.64,9.72,.51,graphite);
  }
  // The display module stays attached to the main control board.
  plate(m,0,-5.6,26.4,156,105,7.76,black);
  plate(m,0,-5.6,34.16,152,102,1.83,graphite);
  for(const side of [-1,1])screwBoss(m,side*70,-30,36,1.96);
  face(m,36,'normal');
}

function key(m,x,y,z,w){
  plate(m,x,y,z,w+1.05,4.87,.43,voidColour,.67);
  m.box(x,y,z+.43,w,4.2,.36,'#55585a');
  m.box(x,y+.23,z+.79,w-.5,3.66,.32,'#35393b');
  m.box(x,y-.26,z+1.11,.66,1.76,.2,silk);
}
function face(m,z,state,zone){
  plate(m,0,-7.51,z,115.4,100.2,.83,ink,1.46);
  plate(m,0,-7.51,z+.83,112.3,98.82,.47,black,1.24);
  const h=z+1.3;
  m.box(0,-39.98,h,83,27,.37,voidColour);
  m.box(0,-39.98,h+.37,80.33,24.24,.12,'#c4dfcd');
  m.box(0,-51.65,h+.49,80.23,.86,.11,'#9ab7ac');
  m.box(-29,-40.5,h+.49,16.53,11.37,.16,'#93a4a1');
  m.text('nano',-29,-39.33,h+.68,5.88,white,0,14.27,false);
  m.text('TRAINER',11,-44.2,h+.61,3.45,ink,0,42);
  m.text((zone?'ZONE '+zone:'LOOP 1')+'   '+state.toUpperCase(),11,-37.5,h+.61,4.95,state==='fire'?'#6d1619':ink,0,48);
  for(let i=-2;i<=2;i++){
    const x=i===0?0:Math.abs(i)===2?15.69*i:11.9*i;
    key(m,x,-17,h,Math.abs(i)===2?11.08:6.08);
    if(Math.abs(i)<2)m.text(['−','↻','+'][i+1],x,-22.24,h+.11,4.12,silk);
  }
  const keys=['Cancel buzzer','Reset','Sound alarms','Silence alarms'];
  [-33.2,-17,17,33.2].forEach((x,i)=>{
    key(m,x,-5.57,h,6.76);
    m.text(keys[i],x,-10.54,h+.13,2.05,silk,0,15.1);
  });
  const labels=['Disablement','Test','Delay','Verify','System fault','Power fault','Sounder fault','Sounder disable'];
  for(let i=0;i<24;i++){
    const x=-36.9+23.74*(i%4),y=2.86+Math.floor(i/4)*4.72+(i>=8?.96:0);
    const on=i===7+(zone||1)&&state==='fire';
    m.cyl(x,y,h,1.26,.11,ink,1.26,12);
    m.cyl(x,y,h+.11,1.08,.35,on?'#ff1429':'#55534f',.91,12);
    m.cyl(x-.22,y-.18,h+.46,.36,.11,on?'#fff4ba':'#817e79',.28,8);
    m.text(labels[i]||'Zone '+(i-7),x+9.9,y,h+.16,2.22,silk,0,16.56);
  }
  plate(m,0,37.34,h,79,5.83,.27,voidColour,1.4);
  ['Fault','Power','Fire'].forEach((label,i)=>{
    const x=(i-1)*26.22,y=37.55-(i===1?0:.48);
    const on=i===1||state===label.toLowerCase();
    m.text(label.toUpperCase(),x,32.46,h+.24,2.54,silk);
    plate(m,x,y,h+.29,20.36,4.31,.28,voidColour,.67);
    plate(m,x,y,h+.57,19.47,3.91,.35,(on?['#ffc527','#31d77a','#f72137']:['#79532c','#336440','#63252d'])[i],.7);
    m.box(x,y-.36,h+.92,16.35,on?1.27:.45,.16,on?'#ffffc4':'#a18b7c');
  });
}
function lid(m,condition='normal',zone){
  plate(m,0,0,40,192,232,4.39,black,4.05);
  plate(m,0,0,44.39,191,231.1,2.05,graphite,3.81);
  for(const i of [-1,1]){
    plate(m,i*76.15,0,46.44,37.28,228.18,2.25,silver,2.45);
    m.box(i*59.08,0,48.69,.92,225,.16,steel);
    m.box(i*92.56,0,48.69,.69,224,.21,white);
    m.box(i*76.15,35.82,48.69,37.28,.61,.22,steel);
  }
  m.box(0,0,46.44,115,230,.55,voidColour);
  plate(m,0,-86.24,46.99,114.3,56.8,2.13,graphite,1.22);
  plate(m,0,70.21,46.99,114.3,54.39,2.13,graphite,1.22);
  plate(m,0,106.51,46.99,114.3,17.16,2.12,black,1.22);
  m.text('G E N T',0,104.45,49.23,5.99,silk,0,37,false);
  m.text('by Honeywell',0,110.43,49.23,3.36,silk,0,25,false);
  face(m,47.04,condition,zone);
}
const [plus,minus,backPlus,backMinus]=[0,1,3,4].map(i=>[+(cx+offsets[i]).toFixed(2),Y,Z]);
export const nano={
  title:'Gent Nano',short:'Nano',model:'NANO-24',
  source:'gent-0ba4cfc5de7c-p2-squad-base-loop-io',
  sourceUrl:'https://midlandfire.direct/docs/files/4188-948-7006fd.pdf#page=19',
  pins:{plus,minus,backPlus,backMinus},
  blockView:{x:-cx,y:82,scale:2.19,z:-42,clip:[cx-20.18,-95.77,cx+20.18,-67.72]},
  panel,lid
};
