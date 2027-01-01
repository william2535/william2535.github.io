// Display-scale models for the XP95 trainer. The cabinets retain the proportions
// of the pictured 450 × 475 panels. Depth, legends and the loop connector are
// enlarged. The LCD is an explicitly simulated status strip, not firmware text.
// Only the four Loop 1 screw centres are wired. Power hardware is omitted.
//
// Mx-4200 + MXP-002 (legacy)   680-014 rev 13 §§2.3.5, 2.5 and 2.7.3.
// MX-5404 + MXP-568           680-165 rev 05 §2.5.3 and MxPro 5 card data.
// The MxPro 4 termination drawing on p.24 shows the plug rotated relative
// to the mounting sketch on p.18. The practice block follows p.24 exactly.
const {PI,cos,sin}=Math, tau=2*PI;
const shell='#e5e4e2',angle='#b3b8bc',lip='#c8ced1',white='#fafbfc';
const ink='#262b36',shadow='#151922',steel='#a9b4bd',plate='#eeedf2';
const dark='#2d303d',graphite='#3e4756',mask='#176346',track='#308667';
const pitch=6.52,y=-79.5,z=34;
const labels=['OUT +','OUT −','IN +','IN −'];
const pin=(x,i)=>[Number((x+pitch*(i-1.5)).toFixed(2)),y,z];

function line(m,x,y,X,Y,z,w,c){
  m.box((x+X)/2,(y+Y)/2,z,Math.hypot(X-x,Y-y),w,.07,c,Math.atan2(Y-y,X-x));
}
function round(m,x,y,z,w,h,d,r,c){
  m.box(x,y,z,w-2*r,h,d,c);
  for(const i of [-1,1]){
    m.box(x+i*(w-r)/2,y,z,r,h-2*r,d,c);
    for(const j of [-1,1]){
      const a=(i===1?(j===1?0:3):(j===1?1:2))*PI/2;
      m.ring(x+i*(w/2-r),y+j*(h/2-r),z,.01,r,d,c,a,a+PI/2,5);
    }
  }
}
function enclosure(m){
  round(m,0,0,0,222,234,2.14,2.6,lip);
  m.box(0,0,2.12,218,230,.48,'#d4d5d4');
  for(const side of [-1,1]){
    m.box(0,side*115.65,2.12,222,2.68,39.85,shell);
    m.box(side*109.7,0,2.12,2.61,229,39.85,shell);
    m.box(side*107.34,0,40.92,2.35,228,1.07,lip);
    m.box(0,side*113.8,40.92,215,2,1.08,lip);
    m.box(side*101.25,-35,2.6,9,85,12.6,angle);
    m.box(side*101.25,-35,15.2,9,85,1.1,steel);
    for(const yy of [-105,96]){
      m.cyl(side*94,yy,2.6,5.22,.52,angle,4.98,16);
      m.cyl(side*94,yy,3.1,4.1,.3,shell,4.05,16);
      m.cyl(side*94,yy,3.4,2.48,.25,graphite,2.48,12);
    }
    m.box(-108,side*72,7,4.1,22,35,angle);
  }
  for(let j=-4;j<=4;j++){
    const x=j*17.3;
    m.cyl(x,-106.8,2.58,5.46,.32,angle,5.41,16);
    m.cyl(x,-106.8,2.9,5.01,.27,shell,4.95,16);
    m.box(x+1,-101.88,3.12,1.19,.88,.35,steel);
  }
  for(const x of [-60,-29,29,60]){
    m.cyl(x,-99,2.59,2.12,2.38,steel,2,12);
    m.cyl(x,-99,4.97,1.25,2.3,'#ba9953',1.19,10);
  }
  m.box(0,108,2.62,191,2.05,1.18,angle);
  m.box(0,-40,16.26,206,104,1.28,steel);
  for(const s of [-1,1])for(const v of [-68,-20]){
    m.cyl(s*101.25,v,17.54,3.61,.41,angle,3.61,16);
    m.screw(s*101.25,v,19,2.55,.43);
  }
}

// The enlarged insert uses the direction and polarity sequence printed on
// each exercise page. Numbered headers distinguish training and spare bays.
function connector(m,cx,five){
  const base=five?'#146642':'#21634b',body=five?'#238658':'#327c5b';
  const light=five?'#4eae77':'#5e9f73';
  m.box(cx,y-3.72,21,29,26.93,.33,mask);
  // Raise the printed legend to the plug so the foreground rim cannot
  // obscure polarity when the viewer tilts the close-up.
  m.box(cx,y-10.47,21.34,28,12.76,10.85,base);
  m.box(cx,y-13.6,32.19,28,6.24,.25,'#104032');
  m.text('LOOP 1',cx,y-13.56,32.52,3.45,white,0,23);
  m.box(cx,y+3.5,21.36,26.83,14.72,1.18,'#112f23');
  m.box(cx,y+3.5,22.54,26.68,14.61,9.82,base);
  m.box(cx,y+.2,32.36,26.63,8.12,.62,body);
  m.box(cx,y+4.42,32.36,26.64,.61,1.64,light);
  m.box(cx,y+10.55,32.36,26.58,.86,1.15,body);
  for(let j=0;j<4;j++){
    const [x]=pin(cx,j),name=labels[five?j:3-j];
    m.text(name,x,y-7.26,32.34,2.67,white,0,6.05);
    if(j!==0)m.box(x-pitch/2,y-7.17,32.25,.17,5.55,.08,'#7bb497');
    m.cyl(x,y,32.98,2.79,.09,'#082c22',2.79,18);
    m.ring(x,y,33.07,2.44,2.88,1.48,light,0,tau,18);
    m.screw(x,y,z,2.23,(five?.74:-.74)+j*.04);
    m.box(x,y+7.34,32.36,5.07,4.85,.13,shadow);
    m.box(x,y+5.59,32.49,4.27,.86,.29,'#bd9e65');
    m.box(x,y+6.22,32.49,3.96,.51,.39,'#eed191');
    m.box(x,y+9.41,32.5,4.41,.46,.56,steel);
    for(const s of [-1,1]){
      m.box(x+s*2.99,y+.12,32.98,.32,7.86,1.26,body);
      m.box(x+s*2.86,y+7.36,32.43,.62,5.41,1.57,body);
    }
  }
  for(const s of [-1,1]){
    m.box(cx+s*13.31,y+1,23,1.15,5.63,10.64,light);
    m.box(cx+s*13.33,y+1,33.63,.87,5.39,.28,body);
  }
}
// Smaller, inactive connectors are context only. No live connection points.
function bank(m,x,Y,n,w=4.44){
  m.box(x,Y,21,n*w,9.34,5.38,'#155739');
  m.box(x,Y,26.34,n*w,9.17,.52,'#369b6b');
  m.box(x,Y+1.65,26.86,n*w,.47,.46,'#88bd88');
  for(let j=0;j<n;j++){
    const u=x+(j-(n-1)/2)*w;
    m.cyl(u,Y-1.4,26.87,1.82,.16,'#103e28',1.82,12);
    m.cyl(u,Y-1.4,27.03,1.51,.49,steel,1.27,12);
    m.box(u,Y-1.4,27.54,2.38,.42,.06,ink,-.86);
    m.box(u,Y+3.23,26.88,3.28,1.65,.22,'#173323');
  }
}
function loopCards(m,cx){
  // Four retained driver positions on the MX-5404 backplate.
  for(let i=0;i<4;i++){
    const x=cx+19.95*i+(i?4.45:0);
    if(i)bank(m,x,-83.4,4);
    m.box(x,-29.8,21.1,15.23,70.63,3.3,shadow);
    m.box(x,-29.8,24.4,13.72,68.82,1.6,mask);
    m.box(x,-30.1,26,5.11,67.54,9.69,dark);
    m.box(x,-30.1,35.69,4.91,67.24,.45,ink);
    m.box(x,-31,36.14,1.06,56,.34,'#465059');
    for(const side of [-1,1]){
      m.box(x,-30.1+side*31.2,36,10.8,4.36,1.9,ink);
      m.box(x,-30.1+side*31.2,37.9,9.8,.92,.32,graphite);
      for(let k=0;k<7;k++){
        m.box(x+side*4.84,-54+k*7.26,26,2.85,3.9,.74,steel);
        m.box(x+side*4.84,-54+k*7.26,26.74,2.88,2.95,.61,ink);
      }
    }
    m.text('LOOP '+(i+1),x,-30,36.71,2.83,white,-PI/2,27);
  }
  // Secondary electronics are visual context, not a circuit diagram.
  for(let j=0;j<8;j++){
    const x=21+j*6.45;
    m.box(x,-45,21.06,.45,42,.12,track);
    for(let k=0;k<3;k++){
      m.box(x,-65+k*4,21.21,3.36,1.72,.49,steel);
      m.box(x,-65+k*4,21.7,2.09,1.68,.45,k===1?'#c2a87c':ink);
    }
  }
  for(const [x,Y,n] of [[32,-34,12],[50,-10,6],[26,-5,6],[76,-36,8]]){
    m.box(x,Y,21.24,n+1,n+1,2.14,ink);
    for(const sign of [-1,1])for(let j=0;j<n;j++){
      m.box(x+sign*(n*.5+.99),Y+j-n*.5+.5,21.25,1.16,.47,.62,steel);
    }
  }
  for(const [x,Y] of [[26,-54],[25,-19],[62,-59],[76,-60],[78,-12]]){
    m.cyl(x,Y,21.26,4.17,7.15,ink,4.09,16);
    m.cyl(x,Y,28.41,4.09,.49,steel,3.8,16);
    m.box(x,Y,28.92,6.63,.33,.11,edgeColour,.8);
  }
}
const edgeColour='#606c77';
function lamp(m,x,Y,h,on,tint){
  const color=tint==='fire'?'#ff1d24':tint==='power'?'#3bf983':'#ffbc0d';
  if(on)m.cyl(x,Y,h,2.09,.13,color,1.92,16);
  m.box(x,Y,h+.14,3.43,1.85,.27,on?color:'#18242d');
  m.box(x,Y-.15,h+.41,on?2.08:1.14,on?.98:.34,.09,on?'#fffbd1':'#869198');
}
function keypad(m,x,Y,h,five){
  const fg=five?'#edf1f5':'#566172',base=five?dark:plate;
  m.ring(x,Y,h,9.97,10.42,.22,fg,0,tau,28);
  m.ring(x,Y,h,3.3,3.7,.22,fg,0,tau,18);
  m.text('✓',x,Y,h+.28,4.95,fg);
  for(let i=0;i<4;i++){
    const a=i*PI/2;
    m.text('➜',x+7.1*cos(a),Y+7.1*sin(a),h+.28,3.42,fg,a,4.48);
  }
  ['1','2','3','4','5','6','7','8','9','Esc','0','☰'].forEach((s,i)=>{
    const u=x+(i%3-1)*6.86,v=Y+15.42+Math.floor(i/3)*6.7;
    m.box(u,v,h,5.96,5.9,.18,fg);
    m.box(u,v,h+.18,5.35,5.28,.25,base);
    m.text(s,u,v,h+.49,s==='Esc'?1.96:3.51,fg,0,5.17);
  });
}
function display(m,x,Y,h,five,condition,zone){
  const fg=five?ink:'#354e15',bg=five?'#e2e7e7':'#bddf43';
  m.box(x,Y,h,70,22.4,.31,shadow);
  m.box(x,Y,h+.31,68.4,20.84,.22,bg);
  m.box(x,Y-9.82,h+.54,68,.78,.09,five?steel:'#8cad31');
  m.text('Advanced',x-19.2,Y-3.58,h+.62,4.8,fg,0,28.5);
  m.text('TRAINER',x+20.81,Y-3.58,h+.62,3.39,fg,0,22);
  line(m,x-32.8,Y+.46,x+32.8,Y+.46,h+.59,.38,fg);
  const status=condition==='fire'?'FIRE':condition==='fault'?'FAULT':'NORMAL';
  m.text((zone?'ZONE '+zone:'LOOP 1')+'   •   '+status,x,Y+5.58,h+.65,4.29,fg,0,60);
}
function systemLamps(m,x,Y,h,five,condition){
  ['Fire','Fault','Disable','Test','Power'].forEach((s,i)=>{
    const v=Y+i*5.32;
    m.box(x+7.92,v,h,20.7,3.88,.17,five?dark:'#d1d5df');
    lamp(m,x,v,h+.2,s==='Power'||condition===s.toLowerCase(),s.toLowerCase());
    m.text(s.toUpperCase(),x+9.54,v,h+.28,2.48,i===0?(five?'#ff8480':'#b5303e'):five?white:ink,0,13.48);
  });
}
function operation(m,x,Y,h,s,five){
  const c=five?white:ink;
  m.cyl(x,Y,h,3.07,.26,five?dark:lip,3.02,14);
  m.ring(x,Y,h+.27,2.69,2.99,.19,five?steel:edgeColour,0,tau,14);
  m.text(s[0],x,Y,h+.48,2.6,c);
  m.text(s,x+(five?-9.65:10.58),Y,h+.28,1.9,c,0,five?11.84:13.64);
}
function fascia4(m,h,condition,zone){
  m.box(0,-33.42,h,181.8,65.82,.22,plate);
  m.box(17,-33.42,h+.22,81.54,58.31,.14,'#dce0e8');
  display(m,17,-48.9,h+.37,false,condition,zone);
  systemLamps(m,-14,-33,h+.4,false,condition);
  ['Sounder silenced','Sounder fault','Sounder disabled','System fault','Delayed'].forEach((s,i)=>{
    const v=-33+i*5.32;
    m.box(15,v,h+.38,23.6,3.84,.16,'#d1d5df');
    m.box(5.85,v,h+.54,2.56,1.34,.2,graphite);
    m.text(s,17.2,v,h+.56,1.86,ink,0,17.8);
  });
  ['Reset','Mute','Silence / Resound','Evacuate'].forEach((s,i)=>operation(m,34,-32.28+i*6.56,h+.53,s,false));
  keypad(m,74,-49.84,h+.33,false);
  m.text('Advanced',-59.28,-20.69,h+.36,6.4,ink,0,41);
  m.text('FIRE ALARM CONTROL PANEL',-59.28,-14.72,h+.36,2.42,ink,0,44);
  m.text('MxPro 4',-59.28,-9.58,h+.36,3.89,graphite,0,29);
}
function fascia5(m,h,condition,zone){
  round(m,-2.2,-43.85,h,173.34,89.4,.28,7.31,dark);
  round(m,-2.55,-56.95,h+.28,78.35,52.91,.16,2.22,graphite);
  display(m,-2.55,-70.05,h+.47,true,condition,zone);
  systemLamps(m,-37,-54.91,h+.47,true,condition);
  keypad(m,51.54,-70.33,h+.31,true);
  for(const x of [-75.4,-55.65])for(const v of [-70,-52,-34,-16]){
    m.box(x,v,h+.31,14.48,3.79,.19,'#212630');
    m.box(x,v+.31,h+.51,13.01,2.95,.14,'#393942');
  }
  for(let i=0;i<10;i++){
    m.box(72.5,-82.29+i*5.29,h+.32,6.54,1.31,.16,'#41414a');
    m.cyl(71.8,-82.29+i*5.29,h+.48,.72,.16,shadow,.69,8);
  }
  ['MUTE','SILENCE','RESET','LED TEST','RESOUND','EVACUATE'].forEach((s,i)=>
    operation(m,31.96,-55.47+i*6.83+(i>3?(i-3)*2.75:0),h+.52,s,true));
  m.ring(-2.28,-47.64,h+.49,3.05,3.49,.23,lip,0,tau,16);
  m.text('VIEW ALARMS',-2.28,-42.59,h+.61,1.78,white,0,18);
  const states=[['FIRE ROUTING','FIRE ROUTING','FIRE ALARM','PRE-ALARM','DELAYED'],
    ['FIRE PROTECTION','SOUNDER','SOUNDER','SOUNDER','SYSTEM FAULT']];
  for(let j=0;j<3;j++)for(let i=0;i<5;i++){
    const x=-37+j*17.8,v=-25+i*5.18;
    m.box(x+6.1,v,h+.31,17.19,3.55,.19,j===2?'#392e4b':graphite);
    m.box(x,v,h+.49,2.37,1.16,.18,shadow);
    m.text(j===2?'Function '+(i+1):states[j][i],x+7.96,v,h+.56,1.6,white,0,12);
  }
  for(const [x,v] of [[31.96,-4.54],[57.68,-25],[57.68,-14.8],[57.68,-4.54]]){
    m.ring(x,v,h+.31,2.78,3.09,.24,graphite,0,tau,12);
    m.box(x-8.2,v,h+.31,8.47,2.42,.21,'#433954');
  }
  m.box(71.87,-15,h+.31,14.89,23.4,.21,'#362a48');
  m.text('MxPro',71.87,-16.3,h+.57,3.45,white,0,12.73);
  m.text('5',71.87,-11.46,h+.59,3.8,white);
}

function openPanel(m,cx,five){
  enclosure(m);
  const x=five?7:18;
  m.box(x,-43.82,18.1,five?166:147,106.2,2.15,'#b8a563');
  m.box(x,-43.82,20.24,five?166:147,106.2,.76,mask);
  connector(m,cx,five);
  if(five){
    loopCards(m,cx);
    for(const a of [32,52,72])bank(m,a,-83.4,4);
    m.text('MX-5404',46,-51,21.49,4.29,white);
    m.text('MXP-568',46,-44.5,21.49,2.37,white);
  }else{
    // Hinged display plate remains in position on the MxPro 4.
    bank(m,cx+25,-82.81,4);
    m.text('LOOP 2',cx+25,-91.78,21.22,2.21,white);
    for(const v of [-29,-5,16])bank(m,v,-82.81,4);
    m.box(0,-29.52,33.17,192,76.73,2.46,angle);
    m.box(0,-29.52,35.63,191.55,75.94,.71,shell);
    fascia4(m,36.34,'normal');
    for(const i of [-1,1])m.screw(i*93,-33,37.34,2.4,.44);
  }
}
function door(m,five,condition,zone){
  round(m,0,0,42,222,234.8,2.23,3.6,angle);
  round(m,0,0,44.23,221.7,234.46,2.61,3.57,lip);
  round(m,0,0,46.84,221,233.32,1.03,3.66,five?shell:plate);
  for(const s of [-1,1]){
    m.box(0,s*114.58,47.87,215.93,1.83,.12,s>0?lip:white);
    m.box(s*108.76,0,47.87,1.41,225,.09,s>0?lip:white);
  }
  if(five){
    round(m,-2.2,-43.85,47.87,174.69,90.84,.4,7.69,angle);
    fascia5(m,48.27,condition,zone);
  }else{
    round(m,0,-33.3,47.87,184,67.84,.44,1.69,angle);
    fascia4(m,48.31,condition,zone);
  }
  const x=97.5,Y=five?9:23;
  m.lathe(x,Y,[[0,47.9],[5.36,47.9],[5.36,48.75],[4.86,49.55],[0,49.55]],steel,24);
  m.cyl(x,Y,49.55,4.24,.44,ink,3.95,24);
  m.cyl(x,Y,49.99,2.93,.35,steel,2.75,20);
  m.box(x,Y,50.34,3.99,1.04,.23,shadow,-.27);
}

function make(five,cx,source){
  const [plus,minus,backPlus,backMinus]=labels.map((_,j)=>pin(cx,five?j:3-j));
  return {
    title:'Advanced MxPro '+(five?'5':'4'),short:'MxPro '+(five?'5':'4'),
    source,model:five?'MX-5404':'Mx-4200',
    pins:{plus,minus,backPlus,backMinus},
    blockView:{x:-cx,y:83,scale:2.84,z:-56,clip:[cx-14.93,-99.76,cx+14.93,-68.24]},
    panel:m=>openPanel(m,cx,five),
    lid:(m,condition='normal',zone)=>door(m,five,condition,zone)
  };
}
export const mxpro4=make(false,43,'advanced-9e6af4fbfd7d-p24-mxpro-4-detector-loop-wiring');
export const mxpro5=make(true,-56,'advanced-a18ea5cccf04-p28-mxpro-5-detector-loop-wiring');
