// C-TEC XFP501E/X (plastic, 16 zones) and XFP502/X (metal, 32 zones).
// Only the Apollo /X variants are represented. Figure 5, p.9 in the two
// archived engineering manuals fixes the order of the loop terminals.
// DFU1200510 rev 3 & DFU2200510 rev 2 pp.5, 9, 14 and the product photos
// inform the cabinets and fascias. The 16-zone archive is rev 1.
// https://c-tec.com/download?wpdmdl=12092
// https://c-tec.com/download?wpdmdl=12095
//
// Training geometry. Depth is compressed, the 32-zone case is reduced to
// fit, and the four loop terminals are enlarged. A is the first pair in the
// exercise and B the returning pair. The screen post, earth fault detect,
// second loop and all other circuits are outside the exercise. No power
// assembly. Status readouts are illustrative, not XFP firmware messages.
const pi=Math.PI, tau=2*pi;
const ivory='#eceeef',light='#f9fafb',rim='#c6ccd1',steel='#acb7bc',grey='#75818c';
const ink='#111d26',dark='#2f3e4f',slate='#536377',mask='#136848',trace='#28875e';
const red='#ec3d3a',green='#19ad6f',blue='#088acc',amber='#ffcb35';
const names=['A+','A−','B+','B−'];
const status=['Supply|present','Test','Accessed','General|disablement','Phased|evacuation',
  'General|fault','Power supply|fault','System|fault','Sounder|status','Delays|running'];
function label(m,str,x,y,z,h,col=light,width=18){
  const lines=str.split('|');
  lines.forEach((s,i)=>m.text(s,x,y+(i-(lines.length-1)/2)*h*1.05,z,h,col,0,width));
}
function rounded(m,x,y,z,w,h,d,r,c){
  m.box(x,y,z,w-2*r,h,d,c);
  for(const i of [-1,1]){
    m.box(x+i*(w-r)*.5,y,z,r,h-2*r,d,c);
    for(const j of [-1,1]){
      const a=(i>0?(j>0?0:3):(j>0?1:2))*pi/2;
      m.ring(x+i*(w/2-r),y+j*(h/2-r),z,.01,r,d,c,a,a+pi/2,5);
    }
  }
}
function enclosure(m,small){
  const w=small?380:351,h=small?235:214,r=small?6:2.6;
  rounded(m,0,0,0,w,h,3,r,rim);
  m.box(0,0,3,w-7,h-7,1,'#d3d9da');
  for(const i of [-1,1]){
    m.box(0,i*(h/2-1.55),3,w-2*r,3.1,39,ivory);
    m.box(i*(w/2-1.55),0,3,3.1,h-2*r,39,ivory);
    m.box(0,i*(h/2-3.7),40.6,w-2*r,1.2,1.4,rim);
    m.box(i*(w/2-3.7),0,40.6,1.2,h-2*r,1.4,rim);
    for(const j of [-1,1]){
      const a=(i>0?(j>0?0:3):(j>0?1:2))*pi/2;
      m.ring(i*(w/2-r),j*(h/2-r),3,.15,r,39,ivory,a,a+pi/2,6);
    }
    const x=small?i*171:168,y=small?97:i*75;
    m.cyl(x,y,4,7,36,rim,5.45,16);
    m.cyl(x,y,40,5.45,1.15,ivory,5.42,16);
    m.cyl(x,y,41.15,2,.12,grey,2,12);
    if(small){
      m.box(x,107,4,2,12,25,rim);
      m.box(x+i*10,y,4,13,2,25,rim);
    }else{
      m.box(-172,i*53,4,5.8,43,37.9,steel);
      for(const v of [-15,15])m.cyl(-170,i*53+v,41.9,2.54,.8,grey,2.1,8);
      m.cyl(i*116,66,4,9.3,.74,rim,9.2,16);
      m.ring(i*116,66,4.74,2,7.1,.52,ivory,0,tau,16);
    }
  }
  if(small)for(const x of [-161,-131,-101]){
    m.box(x,6,4,2.1,155,3,rim);
    for(const y of [-72,86]){
      m.box(x,y,4,15,4,2,rim);
      m.box(x,y,6,11,2,.3,grey);
    }
  }
  for(const x of small?[-160,-131,-102,-73,-44,-15,14,43,72,101,130,159]:[-153,-118,-83,-48,-13,22,57,128]){
    const y=small?-98:-92;
    m.cyl(x,y,4,9.84,.31,steel,9.67,18);
    m.cyl(x,y,4.31,8.93,.46,ivory,8.72,18);
    m.box(x,y-8.8,4.67,1.4,1.6,.3,rim);
  }
  // Cabinet post is separate from the signal terminals.
  const x=small?77:94,y=small?-94:-92;
  m.cyl(x,y,4,4.65,12,steel,4.6,16);
  m.cyl(x,y,16,6,.74,rim,6,20);
  m.cyl(x,y,16.74,4.75,3.9,steel,4.56,6);
  m.cyl(x,y,20.64,2.42,3.2,grey,2.32,12);
}

function loopBlock(m,pins,small){
  const [x0,y]=pins[0],cx=(pins[3][0]+x0)/2;
  m.box(cx,y-10.36,21,28.85,12.76,11.24,'#145539');
  m.box(cx,y-13.6,32.24,28.85,6.24,.21,'#0c3b31');
  label(m,small?'ADDRESSABLE LOOP':'LOOP 1 · CONN8',cx,y-13.56,32.52,3.04,light,26.5);
  for(let i=0;i<4;i++){
    const [x,,z]=pins[i];
    label(m,names[i],x,y-7.23,32.34,3.65,light,6.16);
    m.box(x,y+3.5,21,6.51,14.73,1.25,'#0e2d22');
    m.box(x,y+3.5,22.25,6.51,14.61,10.11,'#197347');
    m.box(x,y+.2,32.36,6.48,8.12,.62,'#2f9461');
    m.box(x,y+4.42,32.36,6.48,.61,1.64,'#57b77a');
    m.box(x,y+10.55,32.36,6.48,.86,1.15,'#319059');
    m.cyl(x,y,32.98,2.79,.09,'#082c22',2.79,18);
    m.ring(x,y,33.07,2.44,2.88,1.48,'#4aaa72',0,tau,18);
    m.screw(x,y,z,2.23,.74+i*.04);
    m.box(x,y+7.34,32.36,5.07,4.85,.13,ink);
    m.box(x,y+5.59,32.49,4.27,.86,.29,'#bd9e65');
    m.box(x,y+6.22,32.49,3.96,.51,.39,'#eed191');
    m.box(x,y+9.41,32.5,4.41,.46,.56,steel);
    for(const s of [-1,1]){
      m.box(x+s*2.99,y+.12,32.98,.32,7.86,1.26,'#33855a');
      m.box(x+s*2.86,y+7.36,32.43,.62,5.41,1.57,'#33855a');
    }
  }
}
// Other low voltage connector groups are included for visual orientation.
function bank(m,x,y,n,word,pitch){
  m.box(x,y+1.3,21,n*pitch,10.53,6.76,'#125136');
  m.box(x,y+1.3,27.76,n*pitch,10.47,1,'#288a58');
  m.box(x,y+2.93,28.76,n*pitch,.48,.52,'#77ba82');
  for(let i=0;i<n;i++){
    const u=x+(i-(n-1)/2)*pitch;
    m.cyl(u,y,28.76,1.97,.22,'#114328',1.84,12);
    m.cyl(u,y,28.98,1.55,.45,steel,1.31,12);
    m.box(u,y,29.43,2.39,.43,.11,ink,-.87);
    m.box(u,y+5,28.76,3.21,1.93,.11,ink);
  }
  if(word)label(m,word,x,y-9.3,21.2,2.77,light,n*pitch);
}
function mount(m,x,y){
  m.cyl(x,y,4,4.36,14.5,rim,4,14);
  m.cyl(x,y,21,3.52,.55,steel,3.52,14);
  m.screw(x,y,22.86,2.76,.66);
}
function led(m,x,y,z,on,r=1.86){
  m.cyl(x,y,z,r+.46,.32,ink,r+.41,12);
  m.cyl(x,y,z+.32,r,.55,on||'#34444d',r*.89,12);
  m.cyl(x-.16,y-.33,z+.87,r*(on?.55:.29),.12,on?'#fff1ce':'#80979d',r*.28,10);
}
function membrane(m,x,y,rot=0){
  m.box(x,y,22.21,9.5,5.7,1.02,rim,rot);
  m.box(x,y,23.23,8.68,4.87,.57,ink,rot);
}
function board16(m){
  for(const [x,y] of [[-36,-77],[61,-77],[165,-77],[-83,44],[165,44],[-83,91]])mount(m,x,y);
  for(const [x,n,word] of [[-55,4,'Auxiliary'],[-17,3,'Relay 1'],[3,3,'Relay 2'],[23,3,'Relay 3'],
    [44,3,'Fault'],[81,4,'Sounder circuits'],[122.9,1,'']])bank(m,x,-63,n,word,5.64);
  label(m,'Earth fault|detect',109,-71,21.23,2.54,light,20);
  m.box(14,-35,21,203,32.6,1.5,'#255a41');
  m.box(16,-35,22.5,187,28.44,6.15,ink);
  m.box(16,-35,28.65,181,19.92,.74,'#41574e');
  m.box(16,-35,29.39,179.34,18.53,.64,'#828e61');
  for(const x of [-82,111])for(const y of [-46,-24]){
    m.cyl(x,y,22.52,3.16,1.66,steel,3.03,6);
    m.cyl(x,y,24.18,1.72,.3,grey,1.72,10);
  }
  for(const [x,word] of [[134,'A Short'],[153,'B Short']]){
    led(m,x,-35,21,null);
    label(m,word,x,-41,21.24,2.65);
  }
  rounded(m,-58,31,21,14,84,1.21,2.45,ink);
  rounded(m,-42,25,21,46,47,1.21,3.34,ink);
  m.box(-48,0,21,20,22,1.21,ink);
  for(const [x,y] of [[-58,-4],[-58,26],[-58,44],[-58,68],[-29,26],[-29,44]])membrane(m,x,y);
  for(let i=0;i<4;i++)membrane(m,-44+9*Math.cos(i*pi/2),10+8.3*Math.sin(i*pi/2),pi/4);
  m.box(-43,35,22.21,18,6.42,.19,mask);
  m.cyl(-58,83,21,5.55,5.23,ink,5.55,16);
  m.cyl(-58,83,26.23,2.46,.12,grey,2.21,16);
  label(m,'GENERAL|FIRE',-13,-10,21.2,2.7);
  led(m,-13,-1,21,null);
  for(let i=0;i<16;i++){
    const x=4+(i%8)*17.8,y=i<8?-1:27;
    label(m,'ZONE '+(i+1),x,y+(i<8?-6:6),21.2,2.69);
    led(m,x,y,21,null);
  }
  for(let i=0;i<10;i++){
    const x=[-13,4,22,58,93][i%5],y=i<5?62:73;
    led(m,x,y,21,null);
    label(m,status[i].toUpperCase(),x,y+(i<5?-7:7),21.22,2.55,light,16);
  }
  label(m,'XFP501E/X',135,47,21.25,4.6,light,43);
  label(m,'MAIN CONTROL PCB',135,53,21.25,2.78,light,44);
}
function board32(m){
  mount(m,-158,1);
  for(const [x,n,word] of [[-150,4,'Auxiliary'],[-129,3,'Relay 1'],[-113,3,'Relay 2'],[-97,3,'Relay 3'],
    [-73,3,'Fault'],[-55,4,'Sounders'],[11,4,'LOOP 2']])bank(m,x,-58,n,word,4.94);
  label(m,'CONN9',11,-71,21.22,2.42);
  for(let i=0;i<4;i++){
    const x=[-33,-17,-1,15][i];
    led(m,x,-35,21,null,1.37);
    label(m,i%2?'B':'A',x,-30,21.2,2.31);
  }
  for(const x of [-112,-107,-102,-97,-92,-87,-82,-77,-72,-67]){
    m.box(x,-35,21,.51,24,.13,trace);
    for(let j=0;j<3;j++){
      m.box(x,-43+j*4.5,21.14,3.61,1.93,.25,steel);
      m.box(x,-43+j*4.5,21.39,2.59,1.93,.72,j===1?'#c9ab85':ink);
    }
  }
  for(const [x,y,r] of [[-119,-24,10],[0,-4,10],[-106,1,4.3],[-95,1,4.3],[-83,-5,4.3],[-51,-5,4]]){
    const large=r>7;
    m.cyl(x,y,21,r,8.59,ink,r,18);
    m.cyl(x,y,29.59,r,.66,large?dark:steel,r-.37,18);
    if(large)m.cyl(x,y,30.25,r*.24,.22,ink,r*.21,12);
    else m.box(x,y,30.25,6,.47,.1,grey,.94);
  }
  for(const x of [-131,-115,-64,-40,21]){
    m.box(x,-12,21,8.1,9.14,2.62,ink);
    for(let j=0;j<5;j++)for(const s of [-1,1])m.box(x+s*4.79,-15+j*1.47,21.16,1.56,.56,.72,steel);
  }
  label(m,'XFP502/X',-90,-19,21.47,3.89,light,26);
  label(m,'MAIN CONTROL PCB',-90,-14,21.47,2.6,light,29);
  for(const y of [-28,-13]){
    m.box(-158,y,21,9.4,9.37,6.45,ivory);
    m.box(-158,y,27.45,7.18,6.82,.23,grey);
    for(let j=0;j<4;j++)m.box(-161+2*j,y,27.68,.87,4.26,.8,'#e0bd78');
  }
}

function panel(m,pins,small){
  enclosure(m,small);
  const x=small?40:-67,y=small?8:-33,w=small?260:200,h=small?178:86;
  m.box(x,y,18.5,w,h,1.66,'#b39b63');
  m.box(x,y,20.16,w,h,.84,mask);
  loopBlock(m,pins,small);
  if(small)board16(m);
  else board32(m);
}

function keySwitch(m,x,y,z,small){
  m.cyl(x,y,z,small?6.2:8.3,1,ink,small?6.1:8,20);
  m.cyl(x,y,z+1,small?5.42:7,1.14,steel,small?5:6.5,20);
  m.cyl(x,y,z+2.14,small?3.8:4.86,.85,light,small?3.6:4.61,20);
  m.box(x,y,z+2.99,2,6,.34,ink);
  if(small){
    m.cyl(x,y,z+3.33,4.78,2.61,red,4.6,18);
    rounded(m,x,y+2.5,z+5.94,6,15.34,1.66,2.43,'#d63127');
  }
  label(m,'I',x+(small?8:0),y-(small?0:12),z+.1,3.9);
  label(m,'O',x+(small?5:12),y+(small?10:0),z+.1,3.9);
}
function badge(m,x,y,z){
  rounded(m,x,y,z,13,16,.21,1,light);
  m.box(x,y-1.99,z+.21,12.44,11.48,.16,red);
  for(const s of [-1,1])m.box(x,y-1.99+2*s,z+.37,8.61,1.36,.1,light,s*.53);
  label(m,'C-TEC',x,y+5.95,z+.3,3.03,ink,12);
  label(m,'XFP SERIES',x+23,y-2,z+.28,3.6,light,27);
  label(m,'FIRE ALARM PANEL',x+23,y+2.3,z+.28,2.23,light,28);
}
function instructions(m,x,y,z,w,h){
  m.box(x,y,z,w,h,.14,slate);
  const lines=['View events','Silence internal sounder','Silence / resound','Control panel reset','Exit access mode'];
  for(let i=0;i<5;i++){
    const v=y+(i-2)*h*.184;
    label(m,lines[i],x-w*.092,v,z+.24,h*.076,light,w*.68);
    m.box(x+w*.346,v,z+.17,w*.1,h*.067,.17,[rim,light,red,green,amber][i]);
  }
}
function controls(m,small,z){
  const x=small?-4:-79,y=small?27:-11;
  const buttons=small?
    [[-13,-12,'More information',ink],[-13,12,'Menu',blue],[11,12,'Silence internal|sounder',light],
      [-13,30,'Reset',green],[11,30,'Silence / resound',red],[-13,48,'Investigate',dark]]:
    [[-17,-43,'Menu',blue],[17,-43,'More information',slate],[0,-26,'Silence internal|sounder',light],
      [-17,27,'Reset',green],[0,27,'Investigate',slate],[17,27,'Silence / resound',red]];
  for(const [dx,dy,name,col] of buttons){
    const a=x+dx,b=y+dy;
    rounded(m,a,b,z,small?19:13,small?9:13,.4,1.57,small?col:steel);
    rounded(m,a+(small?Math.sign(-dx)*2.15:0),b,z+.4,small?12:11,small?7.65:11,.7,1.32,small?ink:col);
    const above=small&&dy<0,right=!small&&dy===-26;
    label(m,name,a+(right?14:0),b+(right?0:above?-6.83:small?7.33:8.66),z+.23,2.43,light,small?20:16);
  }
  for(let i=0;i<4;i++){
    const rot=i*pi/2,a=x+Math.cos(rot)*(small?7.05:17),b=y+Math.sin(rot)*(small?6.03:8);
    const w=small?5.24:8.77;
    m.box(a,b,z,w+1,w+1,.35,rim,pi/4);
    m.box(a,b,z+.35,w,w,.74,small?ink:dark,pi/4);
    for(const side of [-1,1]){
      const u=a-Math.sin(rot)*side*w*.115,v=b+Math.cos(rot)*side*w*.115;
      m.box(u,v,z+1.09,w*.39,w*.145,.12,i===2?amber:light,rot-side*pi/4);
    }
  }
  label(m,'ESC',x-(small?14:27),y,z+.12,2.67,amber);
  label(m,'OK',x+(small?14:27),y,z+.12,2.67);
}
function interfacePlate(m,small,z,condition,zone){
  const x=small?53:35,y=small?-9:-54,w=small?149:133;
  rounded(m,x+7,y,z,w+19,small?18.7:16,.19,1.59,small?dark:slate);
  m.box(x,y,z+.19,w+2,14.93,.23,ink);
  m.box(x,y,z+.42,w,13.69,.24,'#a0cf52');
  const state=condition==='fire'?'FIRE':condition==='fault'?'FAULT':'NORMAL';
  label(m,'XFP   •   TRAINER',x-36,y,z+.76,4.84,'#2c4913',46);
  label(m,(zone?'ZONE '+zone:'LOOP 1')+'   •   '+state,x+27,y,z+.76,6.92,'#1d3e0e',61);
  const ledX=small?34:-29,ledY=small?15:-32,dx=small?14.87:8.63,dy=small?20:17,n=small?8:16;
  const cx=ledX+(n-1)*dx/2,cw=(n-1)*dx+16;
  rounded(m,cx,ledY+dy*.4,z,cw,dy+20,.25,1.3,small?dark:slate);
  const fx=ledX-(small?15:13);
  rounded(m,fx,ledY-3.3,z,small?10.15:8.84,small?18:15,.36,1.63,'#d5493d');
  led(m,fx,ledY,z+.36,condition==='fire'?red:null,2.4);
  label(m,'Fire',fx,ledY-7,z+.46,3.61);
  label(m,'Fire Zones',cx,ledY-9,z+.42,3.32);
  for(const s of [-1,1])m.box(cx+s*(cw/4+4.5),ledY-9,z+.25,cw/2-15,.38,.12,red);
  for(let row=0;row<2;row++){
    const v=ledY+dy*row;
    m.box(cx,v,z+.25,cw-7,.37,.09,'#c85c58');
    for(let i=0;i<n;i++){
      const u=ledX+i*dx,num=i+row*n+1;
      label(m,String(num),u,v-4.51,z+.36,small?3.56:3.12);
      led(m,u,v,z+.35,condition==='fire'&&num===(zone||1)?red:null,small?1.95:1.74);
    }
  }
  const y1=small?65:3,y2=small?75:20;
  rounded(m,small?86:33,(y1+y2)/2,z,small?119:161,y2-y1+.31,.25,1.4,small?dark:slate);
  const at=small?[34,49,64,94,124,34,49,64,94,124]:[-41,-11,6,58,93,-19,-2,15,52,87];
  for(let i=0;i<10;i++){
    const u=at[i],v=i<5?y1:y2;
    led(m,u,v,z+.28,i===0?'#25f589':i===5&&condition==='fault'?amber:null,1.84);
    label(m,status[i],u,v+(i<5?-5.92:5.97),z+.32,2.66,light,small?14.56:16.5);
  }
}
function lid(m,small,condition,zone){
  const w=small?380:376,h=235,r=small?6.3:2.35;
  rounded(m,0,0,42,w,h,2.23,r,steel);
  rounded(m,0,0,44.23,w-.53,h-.53,2.61,r,rim);
  rounded(m,0,0,46.84,w-2,h-2,1.16,r,ivory);
  for(const i of [-1,1]){
    m.box(0,i*114.41,48,w-15,1.71,.13,i>0?rim:light);
    m.box(i*(w/2-3),0,48,1.56,221,.13,i>0?rim:light);
    const x=small?i*171:168,y=small?97:i*75;
    m.cyl(x,y,48,5.69,.46,rim,5.54,20);
    m.ring(x,y,48.46,3.81,4.73,.68,grey,0,tau,20);
    m.screw(x,y,49.78,3.51,i*.41);
  }
  if(small){
    rounded(m,0,30,48,308,136,.4,5.8,rim);
    rounded(m,0,30,48.4,301,130,.31,5,slate);
    rounded(m,-100,30,48.71,101,130,.17,5,dark);
    m.box(-57,30,48.88,22,129.8,.1,dark);
    m.ring(30,30,48.98,.01,86,.1,slate,pi-.852,pi+.852,26);
    m.box(-1,30,49.08,50,129.68,.08,slate);
    label(m,'Fire Alarm Control Panel Instructions',-98,-24,49.2,4.07,light,88);
    instructions(m,-101,13,49.2,83,53);
    label(m,'General fault',-121,47,49.24,3.17,amber,37);
    badge(m,-132,75,49.24);
    keySwitch(m,7,75,49.21,true);
  }else{
    rounded(m,0,9,48,251,166,.41,4.53,rim);
    rounded(m,0,9,48.41,248,163,.21,4.21,ivory);
    rounded(m,0,-19,48.62,236,100,.63,3.78,dark);
    rounded(m,0,64,48.62,236,45,.63,3.78,dark);
    rounded(m,48,64,49.25,137,41,.16,2.36,slate);
    instructions(m,65,64,49.41,91,36);
    m.cyl(0,64,49.41,20.61,.19,dark,20.61,28);
    keySwitch(m,0,64,49.61,false);
    label(m,'Fire Alarm Control Panel Instructions',-66,49,49.43,3.65,light,84);
    badge(m,-106,73,49.42);
  }
  controls(m,small,49.29);
  interfacePlate(m,small,49.29,condition,zone);
}
function make(small,source){
  const cx=small?141:-21,y=small?-63:-58;
  // The 16-zone figure has a split in the moulding between A+ and A−.
  const pins=(small?[-10.77,-2.27,4.25,10.77]:[-9.78,-3.26,3.26,9.78]).map(dx=>[+(cx+dx).toFixed(2),y,34]);
  const [plus,minus,backPlus,backMinus]=pins;
  const short=small?'XFP 16':'XFP 32';
  return {
    title:'C-TEC '+short+'-zone',short,source,model:small?'XFP501E/X':'XFP502/X',
    pins:{plus,minus,backPlus,backMinus},
    blockView:{x:-cx,y:3.5-y,scale:2.84,z:-56,clip:[cx-14.93,y-20.26,cx+14.93,y+11.26]},
    panel:m=>panel(m,pins,small),
    lid:(m,condition='normal',zone)=>lid(m,small,condition,zone)
  };
}
export const xfp16=make(true,'c-tec-44b03d254ee3-p9-xfp-16-zone-analogue-loop-connections');
export const xfp32=make(false,'c-tec-ba3f93b60d06-p9-xfp-32-zone-analogue-loop-connections');
