// CFP Standard, eight zones. Control and connection layout based on DFU7004010
// Rev 1, figures 1, 11 and 12. Coordinates in mm in the trainer's cabinet frame.
// Passive components and tracks are visual detail, not an electrical schematic.
export const cfpPins = {
  plus: [-75,-65,34], minus: [-69.5,-65,34],
  twoPlus: [-64,-65,34], twoMinus: [-58.5,-65,34]
};

const pi = Math.PI;
const plastic = '#ecece4', shadow = '#a6afaa', edge = '#c8cec6';
const ink = '#e6f2dc', dark = '#12191e', chip = '#232a30', tin = '#b9c7c7';
const mask = '#0a714d', trace = '#258663', gold = '#d5ad58';
const top = 21, print = top + 0.13;
const zoneX = i => 11 + 17*i;
export const accessSwitch = [41,72,top+7.15];
const keys = [
  [-55,-10,'SW1','CODE ENTRY (1)'],[-55,12,'SW2','ESCAPE ACCESS'],
  [-55,34,'SW3','NEXT OPTION'],[-55,56,'SW4','LAMP TEST'],
  [-31,-10,'SW5','INTERNAL SOUNDER'],[-31,12,'SW6','SOUNDERS'],
  [-31,34,'SW7','RESET']
];
const states = [
  [-6,44,'Supply|present','green'],[11,44,'Remote|output','red'],
  [28,44,'Test'],[45,44,'Accessed'],[79,44,'General|disablement'],
  [113,44,'Fault output|status'],[130,44,'Remote output|status'],
  [-6,56,'General|fault'],[11,56,'Power supply|fault'],[28,56,'System|fault'],
  [45,56,'Repeater|fault'],[96,56,'Sounder|status'],
  [113,56,'Auxiliary output|status'],[130,56,'Output|delays']
];

function stroke(m,x1,y1,x2,y2,z,width,colour) {
  m.box((x1+x2)/2,(y1+y2)/2,z,Math.hypot(x2-x1,y2-y1),width,.042,colour,
    Math.atan2(y2-y1,x2-x1));
}

function rounded(m,x,y,z,w,h,d,r,c) {
  const a = w/2-r, b = h/2-r;
  m.box(x,y,z,w-2*r,h,d,c);
  for(const s of [-1,1]){
    m.box(x+s*(a+r/2),y,z,r,h-2*r,d,c);
    for(const t of [-1,1]){
      const start = (s>0 ? (t>0?0:3) : (t>0?1:2))*pi/2;
      m.ring(x+s*a,y+t*b,z,.01,r,d,c,start,start+pi/2,6);
    }
  }
}

function lines(m,words,x,y,z,size,colour,maxWidth,bold=true){
  const rows=words.split('|');
  rows.forEach((row,i)=>m.text(row,x,y+(i-(rows.length-1)*.5)*size*1.18,
    z,size,colour,0,maxWidth,bold));
}

function enclosure(m) {
  rounded(m,0,0,0,380,235,4,6,edge);
  m.box(0,0,4,372,227,1,'#dcdfd7');
  for(const s of [-1,1]){
    m.box(0,s*115.3,4,368,4.4,38,plastic);
    m.box(s*187.8,0,4,4.4,223,38,plastic);
    m.box(0,s*114.2,40,368,.72,1.98,edge);
    m.box(s*186.8,0,40,.72,223,1.98,edge);
    m.box(0,s*110.3,5,366,1.8,4.2,edge);
    m.box(s*182.8,0,5,1.8,220,4.2,edge);
    for(const t of [-1,1]){
      const start = (s>0 ? (t>0?0:3) : (t>0?1:2))*pi/2;
      m.ring(s*184,t*111.5,4,1.6,6,38,plastic,start,start+pi/2,8);
    }
    // Lid screw bosses and their moulded gussets.
    const x=s*171;
    m.cyl(x,97,5,8.5,36,edge,6.3,20);
    m.cyl(x,97,41,6.3,.6,plastic,6.3,20);
    m.cyl(x,97,41.6,2.3,.08,'#626e69',2.3,14);
    m.box(x,107,6,2.2,12,24,plastic);
    m.box(x+10*s,97,6,13,2.2,24,plastic);
  }
  // Rear knockouts, retaining ribs and cable tie slots in the empty enclosure.
  for(const x of [-159,-130,-101,-72,-43,-14,15,44,73,102,131,160]){
    m.ring(x,-97,5,9.5,10.6,.5,shadow,0,2*pi,20);
    m.cyl(x,-97,5,9.45,.95,plastic,9.35,20);
    m.box(x,-106,5.8,2,.6,.4,edge);
  }
  for(const x of [-162,-132,-102]){
    m.box(x,8,5,2.1,150,2.5,'#c7cfc6');
    m.box(x,8,7.5,1.6,150,.6,plastic);
    for(const y of [-70,86]){
      m.box(x,y,5,13,3,1.3,edge);
      m.box(x,y,6.3,10,1.8,.2,'#64746e');
    }
  }
  for(const y of [-46,58]){
    m.cyl(-174,y,5,6.2,2.4,plastic,5.6,20);
    m.cyl(-174,y,7.4,2.9,.1,'#6e7773',2.9,16);
    m.box(-174,y-3.3,7.4,3.2,5,.15,'#6e7773');
  }
  // The open demonstration shows only the main control board.
  m.box(37,8,5,254,177,.4,'#b2bdb2');
  for(const x of [-80,166]) for(const y of [-72,-3]){
    m.cyl(x,y,5,5,13,edge,3.9,16);
  }
  for(const x of [-80,-18,62,140]){
    m.cyl(x,91,5,4.6,13,edge,3.8,16);
  }
}

function board(m) {
  for(const [z,d,c] of [[18,2,'#c2ad69'],[20,1,mask]]){
    m.box(30.5,4,z,233,180,d,c);
    m.box(159,-17,z,24,138,d,c);
  }
  for(const [x,y] of [[-81,-78],[166,-78],[-81,-5],[166,-5],[166,41]]){
    m.box(x,y-2,top,3,5,.06,'#284736');
    m.cyl(x,y-3,top,2.2,.1,'#243c32',2.2,12);
    m.cyl(x,y,top,3.2,.48,tin,3.12,16);
    m.screw(x,y,23.6,2.55,-.42);
  }
  for(const x of [-80,-18,62,140]){
    m.box(x,91.5,top,3,5,.1,'#d6c896');
    m.cyl(x,91,top+.1,1.4,2.4,plastic,1.4,12);
  }
  m.text('CFP',-80.5,-51,print,2.4,ink,pi/2,10);
  m.text('C-TEC',-50,84,print,4.2,ink,0,24);
  m.text('CFP  •  MAIN CONTROL PCB',-50,89,print,2.1,ink,0,52);
}

function bracket(m,left,right,title){
  const mid=(left+right)/2, gap=title.length*1.31+1.45;
  m.text(title,mid,-83,print,2.75,ink,0,(right-left)-1.3);
  for(const x of [left,right]){
    if((right-left)/2>gap) stroke(m,x,-83,mid+Math.sign(x-mid)*gap,-83,print,.27,ink);
    stroke(m,x,-83,x,-74,print,.27,ink);
  }
}

// All blocks share the same pitch. Screw recesses, clamp jaws and the
// polarity legends are modelled separately so they hold up at close range.
function block(m,x,n,connector) {
  const y=cfpPins.plus[1], pitch=cfpPins.minus[0]-cfpPins.plus[0];
  const width=n*pitch+.62, centre=x+(n-1)*pitch/2;
  m.box(centre,y+4.1,top,width+.46,14.6,1.1,'#0b422d');
  m.box(centre,y+4,top+1,width,14,10.8,dark);
  m.box(centre,y+.42,32.8,width,6.78,.1,'#283239');
  m.box(centre,y+4,32.8,width,.38,.75,'#556165');
  m.box(centre,y+10.45,32.8,width,1.1,.8,'#36434b');
  m.text('CONN'+connector,centre,-51.8,print,1.74,ink,0,width);
  for(let j=0;j<n;j++){
    const sx=x+j*pitch;
    if(j){
      m.box(sx-pitch/2,y+.36,32.9,.31,6.7,1.45,'#35434b');
      m.box(sx-pitch/2,y+7.15,32.8,.7,6.2,.92,'#2e3a41');
    }
    // Top surface of the screw is z=34. The counterbore lip sits just above it.
    m.cyl(sx,y,32.9,2.46,.06,'#060c10',2.46,20);
    m.ring(sx,y,32.96,2.21,2.46,1.33,'#354046',0,2*pi,20);
    m.screw(sx,y,34,1.96,(j+connector)*.73);
    m.box(sx,y+7.05,32.8,4.47,4.67,.09,'#060c10');
    m.box(sx,y+5.16,32.9,3.7,.82,.1,'#a28c59');
    m.box(sx,y+5.96,32.9,3.42,.62,.19,'#d0b878');
    m.box(sx,y+9.2,32.9,3.78,.45,.14,'#708186');
    stroke(m,sx,-71.5,sx,-68.1,print,.25,ink);
  }
}

function terminals(m){
  bracket(m,-79,22,'DETECTOR CIRCUITS');
  bracket(m,33,84.5,'SOUNDER CIRCUITS');
  for(const [k,x] of [cfpPins.plus[0],-49.5,-24,1.5,37,63.5].entries()){
    block(m,x,4,k+2);
    for(const i of [0,1]){
      const left=x+i*11;
      m.text(k<4?'Z'+(k*2+i+1):'SC'+((k-4)*2+i+1),left+2.75,-79,print,3.3,ink,0,9.75);
      m.text('+',left,-73.7,print,4,ink);
      m.text('−',left+5.5,-73.7,print,4,ink);
    }
    stroke(m,x+8.25,-80.6,x+8.25,-68.5,print,.43,ink);
  }
  for(const [x,n,id] of [[91,3,8],[110,6,10],[146,3,9]])block(m,x,n,id);
  for(const [left,right,caption,labels] of [
    [87.6,105.4,'OUTPUTS',['REM','RST','AUX|24V']],
    [106.6,123.6,'AUX',['NO','C','NC']],
    [123.6,140.6,'FAULT',['NO','C','NC']],
    [142.6,160.4,'INPUTS',['ALT','CC','0V']]
  ]){
    bracket(m,left,right,caption);
    labels.forEach((label,i)=>lines(m,label,(left+right)/2+(i-1)*5.5,-76.5,print,2.1,ink,5.2));
  }
}

function circuitry(m){
  // Low relief solder-mask traces underneath the parts.
  function track(...points){
    for(let j=1;j<points.length;j++) stroke(m,...points[j-1],...points[j],top+.017,.31,trace);
  }
  function passive(x,y,c=chip) {
    m.box(x,y,top+.1,2.56,1.2,.49,tin);
    m.box(x,y,top+.57,1.6,1.25,.27,c);
  }
  function ic(x,y,w,h,n){
    m.box(x,y,top+.2,w,h,1.2,chip);
    m.box(x,y,top+1.4,w-.64,h-.64,.32,'#2f3438');
    m.cyl(x-w*.32,y-h*.31,top+1.72,.35,.1,dark,.35,8);
    for(let i=0;i<n;i++){
      const p=(i-(n-1)/2)*(h-1)/n;
      for(const s of [-1,1]){
        m.box(x+s*(w*.5+.63),y+p,top+.21,1.4,.43,.55,tin);
        if(w===h)m.box(x+p,y+s*(h*.5+.63),top+.21,.43,1.4,.55,tin);
      }
    }
  }
  for(let i=0;i<16;i++){
    const x=-74+5.6*i+3*Math.floor(i/4), y=-29+i*.34;
    track([x,-53],[x,y-7],[x+4,y-3],[x+4,y]);
    for(let k=0;k<5;k++)passive(x,-48+k*3.9,[chip,'#ceb38b',tin,chip,dark][(i+k)%5]);
    m.box(x,-28.5,top+.12,2.4,.72,.12,gold);
    if(i%4===0) ic(x+1,-24.9,3.1,3.7,3);
  }
  for(let j=0;j<6;j++){
    const off=j*1.3;
    track([-49,23+off],[-3,23+off],[14,6+off],[18,6+off]);
    track([40,22+off],[74,22+off],[87,9+off],[105,9+off]);
    track([16+off,26],[16+off,34],[9+off,41]);
    track([65+off,-24],[65+off,-16],[56+off,-7],[56+off,8],[44+off,20]);
    track([-78,4+off],[-74,4+off],[-68,10+off],[-68,50+off]);
  }
  for(let x=28;x<131;x+=17) track([x,-10],[x,12],[x-4,16],[x-4,27]);
  for(const x of [45,70,95]){
    m.box(x,-35,top+.03,8.5,10,.08,'#187e57');
    m.box(x,-37,top+.15,6.2,4,.18,tin);
    m.box(x,-35,top+.4,6.4,5.3,1.52,chip);
    for(let i=-2;i<3;i+=2)m.box(x+i,-31,top+.45,.77,3,.39,tin);
    track([x,-50],[x,-39]);
  }
  for(const x of [109,121,133]){
    ic(x,-42,4.3,6.2,4);
    for(const y of [-48,-36,-32])passive(x,y,'#bd966a');
    passive(x+5.2,-40);
    passive(x+5.2,-45);
  }
  for(const [x,y] of [[-10,16],[51,23],[83,23],[119,23],[107,75],[127,75]]){
    ic(x,y,4.3,8.7,7);
    for(let k=0;k<3;k++){
      passive(x+6,y+3*k-3);
      passive(x-6,y+3*k-3,'#bfa276');
    }
  }
  ic(21,23,13,13,13);
  m.text('CFP',21,23,top+1.77,2.4,'#818b93');
  for(let j=0;j<12;j++){
    m.cyl(10+j*2.4,32.5,top+.12,.69,.1,gold,.69,8);
    m.cyl(10+j*2.4,32.5,top+.23,.35,.06,dark,.35,8);
  }
  for(const x of [-73,-69,-65])for(const y of [23,27,31]){
    m.box(x,y,top+.08,2.2,2.2,.22,tin);
    m.cyl(x,y,top+.3,.7,.15,dark,.7,8);
  }
  for(let k=0;k<4;k++){
    passive(97+k*5,83);
    passive(97+k*5,87,'#b68f62');
  }
  for(const x of [145,151,157,163]){
    passive(x,-46);passive(x,-39,'#c9a477');
  }
}

function lamp(m,x,y,col='amber'){
  m.box(x,y,top+.14,2.5,4.2,.46,tin);
  m.box(x,y,top+.61,2.62,2.8,1.4,'#efe9c9');
  m.box(x,y,top+2.02,1.49,1.97,.19,{amber:'#eab748',red:'#ca3c31',green:'#479e62'}[col]);
}

function pcbControls(m){
  for(const [x,y,code,caption] of [...keys,[accessSwitch[0],accessSwitch[1],'SW8','ACCESS LEVEL THREE']]){
    m.text(code,x-8.8,y,print,1.83,ink,0,6.2);
    m.text(caption,x,y+6.2,print,1.64,ink,0,20);
    m.box(x,y,top+.12,10,8.3,.16,ink);
    m.box(x,y,top+.29,9.4,7.7,.18,mask);
    m.box(x,y,top+.5,6.8,6.8,3.32,dark);
    m.box(x,y,top+3.82,6.4,6.4,.43,tin);
    m.cyl(x,y,top+4.25,2.3,.32,dark,2.3,14);
    m.cyl(x,y,top+4.57,1.83,2.58,'#efb432',1.76,16);
  }
  // Access switch and VR1 delay selector.
  m.box(-31,58,top,19.5,21,8.6,chip);
  m.cyl(-31,55,29.6,7.5,4.4,dark,7.2,20);
  m.cyl(-31,55,34,5.6,1.32,'#373e46',5.3,20);
  m.box(-31,57,35.34,2.1,10,.43,'#0b1012');
  m.text('ACCESS LEVEL 2',-31,71,print,1.94,ink);
  m.cyl(5,80,top,5.8,3.6,dark,5.7,20);
  m.cyl(5,80,top+3.6,2.7,.52,'#eee7d1',2.6,16);
  m.box(5,80,top+4.2,.92,3.9,.12,chip,.58);
  for(let i=0;i<11;i++){
    const a=pi*.8+i*.44;
    stroke(m,5+6.8*Math.cos(a),80+6.8*Math.sin(a),5+8.4*Math.cos(a),80+8.4*Math.sin(a),print,.4,ink);
    m.text(String(i),5+10*Math.cos(a),80+10*Math.sin(a),print,1.6,ink);
  }
  m.text('DELAY MINUTES',5,89,print,1.9,ink);
  m.text('VR1',5,92,print,1.62,ink);
  for(const y of [-10,12])stroke(m,11,y,130,y,print,.3,ink);
  for(let i=0;i<8;i++){
    const x=zoneX(i);
    lamp(m,x,-10,'red'); lamp(m,x,12);
    m.text('ZONE '+(i+1),x,1,print,2.16,ink,0,12);
    for(const y of [-5.7,7.7])stroke(m,x,y-2.6,x,y+2.6,print,.28,ink);
  }
  lamp(m,-6,-10,'red');
  lines(m,'GENERAL|FIRE',-6,-4.2,print,1.8,ink,10);
  for(const [x,y,title,col] of states){
    lamp(m,x,y,col);
    const caption=title==='Power supply|fault'?'PSU|FAULT':title.toUpperCase();
    lines(m,caption,x,y+(y===44?-5.3:5.3),print,1.67,ink,15.4);
  }
  for(const [x,label] of [[66,'OPEN'],[78,'SHORT']]){
    lamp(m,x,56); lines(m,label+'|CIRCUIT',x,61,print,1.65,ink,11);
  }
  for(const [x,label] of [[60,'COINCIDENCE'],[71,'NONLATCHING'],[82,'DELAYS'],[93,'TEST']]){
    lamp(m,x,72);
    m.text(label,x,x===71?80:76,print,1.55,ink,12);
  }
  stroke(m,47,72,96,72,print,.36,ink);
  stroke(m,22,66,96,66,print,.36,ink);
  stroke(m,22,56,96,56,print,.36,ink);
  m.ring(22,61,print,4.8,5.2,.05,ink,pi*.5,pi*1.5,12);
  m.ring(96,69,print,2.8,3.2,.05,ink,-pi*.5,pi*.5,12);
  // Printed warning graphic on the right-hand edge of the main board.
  for(const [x1,y1,x2,y2] of [[154,-13,145,4],[145,4,163,4],[163,4,154,-13]])
    stroke(m,x1,y1,x2,y2,print,.91,ink);
  m.text('!',154,-1,print,8,ink);
  lines(m,'WARNING|STATIC SENSITIVE|COMPONENTS',154,12,print,2.42,ink,26);
  m.box(152,36,top+.15,19,15,.2,'#e6dc5b');
  lines(m,'C-TEC|CFP STANDARD|8 ZONE',152,36,top+.38,2.1,chip,17);
}

export function panel(m){
  enclosure(m);
  board(m);
  circuitry(m);
  terminals(m);
  pcbControls(m);
}

const graphite='#233843', slate='#475964', white='#f5f8f7', yellow='#ffdb49';
const red='#cf3b3f', emerald='#17925b';
const face=48, label=48.34;

function light(m,x,y,tint,lit,large=false){
  const r=large?2.96:1.77;
  const hue={red:'#ff262d',amber:'#ffac11',green:'#22db76'}[tint];
  const core={red:'#ffbbb1',amber:'#fff6a6',green:'#c2ffcb'}[tint];
  if(lit)m.cyl(x,y,face+.33,r*1.23,.1,hue,r*1.2,18);
  m.cyl(x,y,face+.44,r,.37,lit?hue:'#172d37',r*.94,18);
  m.cyl(x,y,face+.81,r*.88,.43,lit?hue:'#677982',r*.72,18);
  m.cyl(x-r*.14,y-r*.15,face+1.24,r*(lit?.48:.23),.06,lit?core:'#b4c1c1',r*(lit?.46:.2),12);
}

function legend(m){
  const x=-116;
  m.box(x,-39,face+.08,74,8,.12,slate);
  m.text('Fire Alarm Control Panel Instructions',x,-39,label,3.85,white,0,72);
  m.box(x,-7,face+.08,74,48,.15,'#41545f');
  ['Override delays','Silence internal sounder','Silence / resound alarm sounders',
    'Control panel reset','Exit access mode'].forEach((title,i)=>{
      m.text(title,x-4,-23+i*8,label,3.85,white,0,58,true);
      m.box(x+31,-23+i*8,face+.24,7,3.8,.09,[red,white,red,emerald,yellow][i]);
    });
  m.text('Indicators',x,24,label,3.5,white);
  lines(m,'1–8     Constant  •  zone disabled|1–8     Flashing  •  zone fault or test',
    x,32,label,3.4,white,71);
  m.text('Output delays',x,43,label,3.45,yellow);
  lines(m,'Constant  •  delays present|Flashing  •  delay running',x,51,label,3.4,white,68);
  m.box(-145,75,face+.1,15,18,.18,red);
  stroke(m,-141,69,-150,75,label,.96,white);
  stroke(m,-150,75,-141,81,label,.96,white);
  stroke(m,-141,69,-141,72,label,.96,white);
  stroke(m,-141,78,-141,81,label,.96,white);
  m.box(-145,86.2,face+.1,15,4.5,.18,white);
  m.text('C-TEC',-145,86.2,label,3.87,graphite,0,14.5);
  m.text('CFP SERIES',-111,72,label,4.2,white);
  lines(m,'8 ZONE STANDARD|FIRE ALARM CONTROL PANEL',-111,81,label,2.53,white,46);
}

function keypad(m) {
  const descriptions=['','Exit access|mode','Next option','Enable/disable|Lamp test',
    'Silence internal|sounder','Silence/resound|sounders','Control panel|reset'];
  for(const [i,[x,y]] of keys.entries()){
    const border=[graphite,yellow,graphite,graphite,white,red,emerald][i];
    rounded(m,x-1,y,face+.17,19.8,10.7,.16,2,border);
    if(i<4)m.text(String(i+1),x-8,y,label,4,i===1?dark:white);
    const dx=x+(i<4?1.8:-2);
    rounded(m,dx,y,face+.34,11.55,8.24,.5,1.89,'#14252a');
    rounded(m,dx,y,face+.85,10.71,7.53,1.91,1.66,'#1c252c');
    rounded(m,dx,y,face+2.76,9.85,6.92,.43,1.49,'#303b42');
    m.box(dx,y-2.79,face+3.19,7.03,.23,.05,'#64737a');
    if(descriptions[i])lines(m,descriptions[i],x,y+9.42,label,2.98,white,22);
  }
  const x=-31, y=56;
  m.cyl(x,y,face+.21,6.6,.7,'#d7e0df',6.4,28);
  m.cyl(x,y,face+.91,5.5,.41,'#758589',5.2,24);
  m.cyl(x,y,face+1.32,4.4,.5,dark,4.4,24);
  m.box(x,y+5,face+.62,4.65,14,.43,'#d6dddd');
  m.box(x,y+6,face+1.05,3.4,11,.24,dark);
  m.text('I',x+7.8,y-4.2,label,3.1,white);
  m.text('O',x-6.8,y+9,label,3.1,white);
  m.cyl(x,y,face+1.82,3.9,3.2,'#991f25',4.4,20);
  m.box(x+3.2,y+2.4,face+4.7,10.8,4.8,2.69,'#cc282c',.6);
  m.cyl(x+7.7,y+5.1,face+5.5,6.15,2.85,'#c92d32',5.98,24);
  m.cyl(x+7.7,y+5.1,face+8.35,5.98,.65,'#ee3732',5.55,24);
  m.ring(x+7.7,y+5.1,face+9,4.21,4.58,.12,'#cc282c',0,2*pi,20);
}

function indicators(m,condition){
  const alarm=condition==='fire', fault=condition==='fault';
  rounded(m,-6,-10,face+.1,11,21,.2,2,red);
  m.text('Fire',-6,-14,label,4,white,0,9.7);
  light(m,-6,-6,'red',alarm,true);
  for(const [y,title,c] of [[-10,'Fire Zones','#ed6260'],[12,'Zone fault/disable/test',yellow]]){
    rounded(m,71,y,face+.1,139,19,.17,2,graphite);
    const dir=y<0?-1:1, gap=y<0?12:24;
    const band=y+dir*6.8;
    for(const [s,x] of [[1,137],[-1,5]]){
      stroke(m,71+s*gap,band,x,band,face+.29,.34,c);
      stroke(m,x,band,x,band-dir*3.2,face+.29,.34,c);
    }
    m.text(title,71,band,label,3.19,white,0,2*gap-2);
  }
  for(let i=0;i<8;i++){
    const x=zoneX(i);
    m.text(String(i+1),x,-43.7,label,3.26,white);
    rounded(m,x,-35.5,face+.15,15.6,11,.15,1.58,white);
    m.text(String(i+1),x,-11,label,3.5,white);
    m.text(String(i+1),x,7,label,3.5,white);
    light(m,x,-6,'red',alarm&&i===0);
    light(m,x,12,'amber',fault&&i===0);
  }
  rounded(m,64,50,face+.1,154,12,.13,2.89,graphite);
  for(const [x,y,title,col='amber'] of states){
    lines(m,title,x,y+(y===44?-6.45:6.75),label,2.92,white,16.1);
    light(m,x,y,col,col==='green'||(title==='General|fault'&&fault));
  }
}

export function lid(m,condition='normal'){
  rounded(m,0,0,42,380,235,1.7,6,'#afbab2');
  rounded(m,0,0,43.7,379.5,234.5,3,6.3,'#dde1d9');
  rounded(m,0,0,46.7,377,232,1.06,6.5,plastic);
  rounded(m,-103,-77,47.76,58,27,.25,2,graphite);
  m.ring(-114,-77,48.02,8.36,8.65,.12,'#abbec2',0,2*pi,32);
  m.text('LPCB',-114,-77,label,4,'#ccd8da');
  m.text('CE',-91,-77,label,5.56,'#ccd8da');
  for(const x of [-171,171]){
    m.cyl(x,97,47.76,5.3,.1,edge,5.3,24);
    m.cyl(x,97,47.86,4.22,.1,'#748583',4.22,24);
    m.screw(x,97,49,3.7,.58*x);
  }
  rounded(m,0,20,47.76,325,149,.09,5,'#bfc8c4');
  rounded(m,0,20,47.85,323,147,.08,5,plastic);
  rounded(m,0,20,47.93,319,143,.07,4,graphite);
  rounded(m,52.5,20,face,214,143,.045,4,slate);
  m.ring(90,20,face+.045,.01,161,.036,slate,pi-.454,pi+.454,36);
  legend(m);
  keypad(m);
  indicators(m,condition);
}
