// The display shares scale and lighting with the fire trainers. Each reference
// applies to the selected PCB. Undimensioned details are illustrative.
import {panels,makePanel} from './lab-intruder-panel.mjs?findr_release=pair-6';

function scantronic(bank){
 const width=240,height=360;
 const aux=bank(-17,-38,'0V 0V AUX AUX 0V +12V A B','12V AUX           BUS');
 const zones=bank(-17,-17,'Z0 C Z1 Z2 C Z3 Z4 C Z5 Z6 C Z7 Z8 C Z9','INPUTS');
 const sound=bank(-77,-17,'14V4 0V 12V TR BELL STB LS− LS+','SIREN');
 const out=bank(-77,-38,'NO1 C1 NC1 NO2 C2 NC2 OP3 OP4','OUTPUTS');
 const detector=i=>[aux.pins[2+i],aux.pins[i],zones.pins[2*i],zones.pins[1]];
 return {name:'Scantronic i-on40H+',width,height,zones:['0','1'],
  entries:[[-27,9,34,12],[15,9,34,12],[57,9,34,12]],
  source:'Eaton i-on30R+ / 40H+ Installation Instructions · figs. 2, 9, 10 and 24',
  url:'https://manuals.plus/m/3b77d1ff90de3be22977303a3df5ab14c428ae952177fcf1c0d9d0b5e1cf03d9.pdf#page=31',
  note:'The first two onboard inputs are Z0 and Z1. Each uses the middle return, marked C here. FSL is set to 2k2 end of line and 4k7 alarm. The keypad uses the four bus terminals.',
  pins:[detector(0),detector(1),[5,4,6,7].map(i=>aux.pins[i])],
  panel(h){ionInterior(h,[aux,zones,sound,out])},lid(h){ionLid(h)}
 };
}
function menvier(bank){
 const width=410,height=330;
 const net=bank(-156,-83,'A B C D E','NETWORK 1',-1);
 const key2=bank(-140,-84,'E D C B A','NETWORK 2');
 const zones=Array.from({length:8},(_,i)=>bank(-156,-56+21*i,'Z'+(i+1)+' Z'+(i+1)+' T'+(i+1)+' T'+(i+1),'',-1));
 const aux=bank(-156,113,'0V 0V 12V 12V','AUX',-1);
 const detector=i=>[aux.pins[2+i],aux.pins[i],zones[i].pins[0],zones[i].pins[3]];
 return {name:'Menvier M800',width,height,
  entries:[[-185,-3,14,22],[-185,51,14,22],[-185,-57,14,22]],
  source:'Cooper Security M800 Installation Instructions · figs. 1, 2, 5 and 7',
  url:'https://www.ukwatchsecurity.co.uk/engineer-manuals/Manuals/Menvier%20M800%20Installation%20Instructions.pdf#page=5',
  note:'The M800 exercise uses FSL with the first Z and last T of each circuit. The detector has 2k2 end of line and 4k7 across alarm. Connect all five Network 1 terminals A to E to the MKP3.',
  pins:[detector(0),detector(1),net.pins],
  panel(h){menvierInterior(h,[net,key2,...zones,aux,
   bank(-29,-78,'16 15 14 13 12 11 10 9','DIGICOM',1),
   bank(-29,-32,'8 7 6 5 4 3 2 1','DIGICOM',1),
   bank(-35,12,'0V 3 4 +12V','OUTPUTS',1),bank(-35,52,'COM NC NO','RELAY',1),
   bank(-35,69,'H/O+ H/O− TR− STB− TRG−','BELL',1),bank(-35,96,'TMP TMP FLT RST SPK 0V','AUX',1)])},
  lid(h){menvierLid(h)}
 };
}
function accenta(bank){
 const width=263,height=222;
 const net=bank(-92,-77,'SOUND COMMS +13V 0V TAMP TAMP','J5',-1);
 const j2=bank(-100,-34,'1 1 2 2 3 3 4 4 5 5 6 6 7 7 8 8 PA PA TMP TMP +13V 0V SPK SPK + − T A D B SET','J2');
 const detector=i=>[20,21,2*i,2*i+1].map(n=>j2.pins[n]);
 const keypad=[2,3,0,4,5,1].map(n=>net.pins[n]);
 return {name:'Honeywell Accenta G4 Mini',width,height,nc:true,
  entries:[[-55,-6,18,18],[-25,-6,18,18],[-85,-6,18,18]],
  source:'Accenta / Optima Engineer’s Manual · figs. 4 and 6, Tamper Network',
  url:'https://allelec.co.uk/wp-content/uploads/Honeywell-Accenta-G4-user-manual.pdf#page=8',
  note:'Each detector uses a normally closed alarm pair. The common detector tamper circuit is prewired in series. The 8EP417A LCD keypad has a separate tamper pair on J5. The panel reports a common tamper.',
  pins:[detector(0),detector(1),keypad],
  panel(h){accentaInterior(h,[net,j2,bank(84,-34,'+ − AC AC','J4'),bank(-74,-93,'+13V 0V FIRE PA INT SET ABRT','J3')])},
  lid(h){accentaLid(h)}
 };
}
function risco(bank){
 const width=300,height=310;
 const strip=bank(-113,-22,'RED BLK YEL GRN Z1 COM Z2 Z3 COM Z4 Z5 COM Z6 Z7 COM Z8 AUX COM + − TMP NC C NO U2 U2 U3 U3 U4 U4 − +','',0,6.4);
 const detector=i=>[16,17,4+i*2,5].map(n=>strip.pins[n]);
 return {name:'RISCO LightSYS 2',width,height,
  entries:[[-70,6,22,22],[-30,6,22,22],[-110,6,22,22]],
  source:'LightSYS 2 Installer Manual 5IN2048 G · figs. 2-5 and 2-6',
  url:'https://www.lsc.com.au/Documents/LightSYS2%20Installer%20Manual%20EN.pdf#page=30',
  note:'Double EOL with two 2k2 resistors per detector. Z1 and Z2 share the COM between them. Use AUX and the adjacent COM for power. The four leftmost terminals are the colour-coded bus.',
  pins:[detector(0),detector(1),strip.pins.slice(0,4)],
  panel(h){riscoInterior(h,strip)},lid(h){riscoLid(h)}
 };
}
function enforcer(bank){
 const width=220,height=160;
 const io=bank(40,44,'D1− D2+ D3 D4 PGM STB BELL Z33 COM +12V Z34','',0,5.6);
 const detector=i=>[9,8,i?10:7,8].map(n=>io.pins[n]);
 return {name:'Pyronix Enforcer V11',width,height,zones:['33','34'],
  entries:[[1,1,13,13],[16,1,13,13],[-14,1,13,13]],
  source:'Pyronix Enforcer V11 Installation Guide · pp. 8, 10 and 12',
  url:'https://cdn.dynamictech.uk/Images/Products/alarms/enforcer-v11-installation-guide.pdf#page=10',
  note:'The backplate I/O board provides wired inputs 33 and 34. COM is shared by both inputs and the detector supply. Double EOL uses 2k2 and 4k7. The additional keypad uses D1−, D2+, D3 and D4.',
  pins:[detector(0),detector(1),[1,0,2,3].map(n=>io.pins[n])],
  panel(h){pyronixInterior(h,io)},lid(h){pyronixLid(h)}
 };
}
function quantum(bank){
 // Manual p. 5 shows the board rotated a quarter turn. This is the fitted
 // orientation with the keypad on the left and the cable entries below.
 const width=260,height=170;
 const block=bank(-25,60,'Z1 Z1 T1 T1 + −','ZONE 1        AUX');
 return {name:'HKC Quantum 70',width,height,
  entries:[[-25,77.5,34,7]],
  source:'HKC Quantum 70 Installation Manual 310118_1 · pp. 3, 5, 42 and 43',
  url:'https://gard.ie/wp-content/uploads/2024/08/Quantum-70-Installation-Manual.pdf#page=43',
  note:'One conventional wired input. Zone 1 uses dual EOL with two 4k7 resistors and the tamper link fitted. The second detector and the RF-RKP are radio devices. Enrolment is simulated.',
  pins:[[4,5,1,0].map(n=>block.pins[n]),[],[]],
  panel(h){quantumInterior(h,[block,bank(10,60,'+ − + − TR BHO','OUTPUTS'),bank(87,60,'C D A B −','LINE')])},
  lid(h){quantumLid(h)}
 };
}
export const securityKits={...panels,
 'scantronic-ion':makePanel(scantronic),'menvier-mseries':makePanel(menvier),
 'ade-accenta-optima':makePanel(accenta),'risco-lightsys2':makePanel(risco),
 'pyronix-enforcer':makePanel(enforcer),'hkc-quantum70':makePanel(quantum)
};
securityKits['galaxy-dimension'].zones=['1001','1002'];
for(const [id,kit] of Object.entries(securityKits))kit.id=id;

const shell='#edeeeb',ivory='#f6f6f1',chrome='#b3c0c3',dark='#20292f',green='#1d8756',print='#e4edd8';
function populate(h,x,y,w,d,n=4){
 for(let i=0;i<n;i++){
  const b=y+i*d/n;
  h.track([x,b],[x+w*.4,b],[x+w*.4+2,b+2],[x+w,b+2]);
  for(let j=0;j<Math.floor(w/6);j++)if((j+i)%4)h.smd(x+j*6,b+1.3,i%2?'#ad8661':dark);
 }
}
function mould(h,w,d,r=12){
 const {m,plate}=h;
 plate(w,d,0,4,r,chrome);
 plate(w-4,d-4,4,.65,r,shell);
 for(const s of [-1,1]){
  m.box(s*(w-3)/2,0,4,3,d-2*r,37,shell);
  m.box(0,s*(d-3)/2,4,w-2*r,3,37,shell);
  for(const t of [-1,1]){
   const a=(s>0?(t>0?0:3):(t>0?1:2))*Math.PI/2;
   m.ring(s*(w/2-r),t*(d/2-r),4,r-3,r,37,shell,a,a+Math.PI/2,9);
   const x=s*(w/2-11),y=t*(d/2-11);
   m.cyl(x,y,5,5,35,chrome,3.7,14);
   m.ring(x,y,40,1.6,3.7,1,ivory,0,Math.PI*2,16);
   m.cyl(x,y,40,1.5,.08,dark,1.5,12);
  }
  for(let y=-d/2+24;y<d/2-12;y+=18)m.box(s*(w/2-5.5),y,5,8,2,8,chrome);
 }
}
function plastic(h,w,d,r=12){
 h.rounded(0,0,41,w,d,3,r,chrome);
 h.rounded(0,0,44,w-2,d-2,2,r,shell);
 h.rounded(0,0,46,w-6,d-6,1,r,ivory);
}
function ionInterior(h,banks){
 const {m}=h;
 mould(h,240,360,24);
 for(let i=-2;i<=2;i++)h.knockout(i*33,-138,11);
 for(const x of [-69,-27,15,57])h.slot(x,9,34,12);
 h.board(0,-62,191,113);
 h.header(-36,-92,12,true);h.header(-6,-84,11);
 h.header(73,-18,10);h.header(68,-36,5);h.header(33,-51,4);
 h.ic(-6,-64,18,18,12,'CPU');h.ic(-55,-69,15,11,6);
 populate(h,-83,-106,37,24);populate(h,20,-83,28,29);
 for(const x of [-86,-73])h.capacitor(x,-48,5);
 m.text('i-on40H+',56,-92,16.2,6,print);
 m.box(68,-105,16,15,12,3,chrome);m.box(-29,-14,16,15,19,14,chrome);
 m.box(-29,-9,30,11,8,.2,dark);
 for(const b of banks)h.terminals(b);
 h.smps(-75,74,61,74);
 h.battery(33,93);
 h.cable([[-85,-11,24],[-108,6,25],[-58,48,39],[-27,58,39]],'#cb282b');
 h.cable([[-89,-11,23],[-116,20,36],[55,15,23],[92,58,39]],dark);
}
function ionLid(h){
 plastic(h,240,360,24);
 for(const s of [-1,1]){
  for(let i=0;i<4;i++)h.m.box(s*(-8+10*i),0,47,2.5,348,1,chrome);
  for(const t of [-1,1])h.m.screw(s*90,t*149,49,4,t);
 }
 h.m.box(0,80,48,80,26,1,shell);h.m.text('EATON',0,80,49.1,11,'#22719c');
}
function menvierInterior(h,banks){
 const {m}=h;
 h.cabinet(410,330,14);
 for(const x of [-175,-100,-59,25,65])h.knockout(x,-128);
 for(const x of [-181,20])for(const y of [-57,-3,51])h.knockout(x,y,11);
 for(const x of [-173,172])h.fixing(x,109);
 h.board(-97,23,153,248);
 for(const b of banks)h.terminals(b);
 h.header(-131,-44,8,true);h.header(-131,2,7,true);
 h.header(-84,18,3);h.header(-75,53,4);
 h.ic(-91,-21,27,27,16,'M SERIES');h.ic(-73,12,14,18,9);
 h.ic(-104,84,18,18,10);h.capacitor(-73,95);h.capacitor(-58,95);
 h.barcode(-82,-59,35);
 populate(h,-127,29,43,35,7);populate(h,-80,-83,24,39,7);
 populate(h,-127,-21,21,26,5);
 m.text('M800',-100,115,16.1,8,print);
 m.box(-65,-72,16,14,14,9,chrome);m.box(-65,-73,25,9,8,.3,dark);
 for(let i=0;i<7;i++){
  const y=27+i*2.7;
  h.track([-147,y],[-128,y],[-103,y-25],[-90+i*2.2,y-25],[-90+i*2.2,-10]);
  h.track([-127,80+i*2],[-117,80+i*2],[-110,73+i*2]);
  h.track([-69,19+i*2],[-58,30+i*2],[-40,30+i*2]);
 }
 h.header(-77,138,3);h.header(-51,135,2);
 h.smps(132,-100,86,70);
 const [positive,negative]=h.battery(100,77,false);
 h.cable([[-80,138,22],[-42,184,33],[20,117,24],[13,52,28],[9,-9,34],[171,-5,34],positive],'#ce3333');
 h.cable([[-74,138,22],[-51,159,21],[49,180,15],[15,64,27],[9,39,32],[15,23,39],negative],dark);
 for(let i=0;i<2;i++)h.cable([[-50+i*5,135,20],[21,160,25],[-8,10,26],[117+i*5,-65,26]],i?'#483729':'#1b4796');
}
function menvierLid(h){
 h.cover(410,330,[[-168,151],[168,151]]);
 h.m.text('MENVIER',0,-22,46.7,14,'#68777f');
 h.m.text('M  S E R I E S',0,-7,46.7,5,chrome);
}
function accentaInterior(h,banks){
 const {m}=h;
 mould(h,263,222,10);
 h.board(0,-62,215,80,'#18784f');
 for(const b of banks)h.terminals(b,green);
 h.fuse(-66,-61,'F4');h.fuse(8,-57,'F2');
 h.fuse(61,-39,'F3',true);h.fuse(75,-39,'F1',true);
 m.cyl(-67,-80,16.1,2.2,1,'#223927',2.2,10);
 m.cyl(-67,-80,17.1,1.83,2.2,'#59a371',1.14,10);
 m.text('POWER',-67,-75,16.15,1.6,print);
 m.cyl(-28,-56,16.2,4.7,11,ivory,4,16);
 h.ic(63,-71,18,25,12,'ADE');h.ic(34,-61,10,10,5);
 h.barcode(89,-87);h.capacitor(91,-57,5);
 populate(h,-48,-68,18,18,4);populate(h,44,-95,24,11,3);
 for(const x of [-85,-55,-25,5,35,65,95])h.knockout(x,-6,8);
 h.smps(-78,47,59,61);
 for(let i=0;i<5;i++){
  h.track([-56,-88+i*2],[-22,-88+i*2],[-11,-77+i*2],[24,-77+i*2],[38,-63+i*2],[58,-63+i*2]);
  h.track([2*i-1,-38],[2*i-1,-45],[2*i+12,-58]);
 }
 const [positive,negative]=h.battery(34,48);
 h.cable([banks[2].pins[0].entry,[75,1,31],[-30,-21,39],positive],'#cb3232');
 h.cable([banks[2].pins[1].entry,[89,-7,31],[109,-18,39],negative],dark);
 h.cable([[-10,-28,30],[-10,-9,29],[3,-17,12],[3,-6,4]],'#e2e8ec',1);
 h.cable([[-5,-28,30],[-3,-12,29],[7,-21,12],[7,-6,4]],'#458dcd',1);
}
function accentaLid(h){
 plastic(h,263,222,10);
 const {m}=h;
 for(const s of [-1,1])m.screw(s*105,89,48,3,.3*s);
 for(let i=0;i<9;i++)m.box(-83,-54+i*5,47,46,1.8,.4,chrome);
 m.text('Accenta',58,-57,47.2,16,'#465366');m.text('mini',99,-47,47.2,7,'#647682');
 m.cyl(81,66,47,3,1,'#36bd7e');m.text('Power',81,74,47.2,4,dark);
}
function riscoInterior(h,strip){
 const {m}=h;
 mould(h,300,310,13);
 h.board(0,-63,260,108,'#146c58');
 for(const x of [-110,-70,-30,10,50,90])h.knockout(x,6,11);
 h.terminals(strip,green);
 for(const [i,c] of ['#df3b36',dark,'#f1d127','#30b26d'].entries())m.box(strip.pins[i].x,-12,16.2,5.7,1.6,.4,c);
 m.box(-117,-96,16,14,14,13,chrome);m.box(-121,-97,29,6,8,.2,dark);
 h.header(-77,-49,10);h.header(44,-71,8,true);h.header(51,-71,8,true);
 h.header(19,-103,5);h.header(-121,-46,4,true);
 for(const x of [-96,-63,-30,30,63,96])m.cyl(x,-107,16.1,2.2,.3,chrome);
 h.ic(-29,-68,17,17,11,'RISCO');h.ic(79,-66,17,14,7);
 h.capacitor(97,-90);h.capacitor(112,-90);
 h.barcode(91,-105);populate(h,-101,-93,48,32,6);populate(h,66,-51,42,16,3);
 m.box(4,-87,16.1,16,10,4,'#cd322d');
 for(let i=0;i<4;i++)m.box(-2+i*4,-87,20.1,2,5,1,ivory);
 m.text('LightSYS 2',-50,-101,16.2,5.5,print);
 for(let i=0;i<7;i++){
  h.track([-92+4*i,-28],[-92+4*i,-36],[-67+4*i,-61],[-30,-61-i*2]);
  h.track([10+4*i,-28],[10+4*i,-37],[36+4*i,-63],[78,-63-i*2]);
 }
 h.header(124,-97,2,true);
 const [positive,negative]=h.battery(-46,87,false);h.smps(90,84,67,102);
 h.cable([[124,-98,23],[141,-79,24],[153,-17,24],[126,11,23],[102,34,27],[33,-3,39],positive],'#c93438');
 h.cable([[124,-95,23],[133,79,25],[29,6,39],negative],'#24333c');
}
function riscoLid(h){
 plastic(h,300,310);
 const {m}=h;
 for(const s of [-1,1])h.cable([[86*s,-151,47],[46*s,-34,47],[49*s,57,47],[81*s,151,47]],'#b9c2c8',1.27);
 m.screw(0,-131,49,4,.3);m.box(0,88,47,68,19,1,shell);m.text('RISCO',0,88,48,10,'#8a99ab');
}
function pyronixInterior(h,io){
 const {m}=h;
 mould(h,220,160,5);
 h.smps(-75,24,54,82);h.slot(-57,-40,41,33);
 for(const x of [-14,1,16,31])h.knockout(x,1,4);
 for(const x of [33,97])for(const y of [-64,24])h.fixing(x,y);
 h.board(68,53,76,36);h.terminals(io,green);
 for(let i=0;i<2;i++)h.fuse(46,59+7*i,i?'BUS':'AUX');
 h.header(82,63,12);h.header(82,66,12);
 populate(h,60,54,36,7,2);
 m.text('ENFORCER',52,-24,4.9,7,chrome);
 m.text('I/O',21,47,4.9,4,'#607174');
}
function pyronixLid(h){
 plastic(h,220,160,6);
 const {m}=h;
 for(const s of [-1,1]){
  for(let j=0;j<10;j++)m.box(s*88,-38+8*j,47,39,1.2,.34,'#87959e');
  m.box(s*69,17,47,1,120,.32,chrome);
 }
 h.rounded(0,-36,47,140,36,1.6,4,'#555764');
 h.rounded(0,-36,48.6,66,21,.61,2,'#283852');
 m.text('Enforcer V11',0,-36,49.28,6,'#b8d5f8');
 m.box(0,40,47,137,1,.62,chrome);
 for(let i=0;i<3;i++)m.ring(48,-36,48.7,3+i*2.7,3.7+i*2.7,.2,chrome,-1,1,10);
}
function integralKeys(h,z,open){
 const {m}=h;
 const x=-84;
 h.rounded(x,-43,z,62,27,1.6,3,dark);
 m.box(x,-43,z+1.6,55,17,.4,open?'#aaa880':'#609ed2');
 if(!open)m.text('Quantum 70',x,-43,z+2.1,5,dark);
 for(let i=0;i<4;i++)m.cyl(x-22+i*12,-23,z,1.6,2,i?'#536354':'#59a371',1.4,12);
 for(let i=0;i<15;i++){
  const a=x-24+(i<12?i%3:3)*16,b=i<12?1+14*Math.floor(i/3):8+14*(i-12);
  h.rounded(a,b,z,13,8,2,3,open?dark:shell);
  m.text('1 2 3 4 5 6 7 8 9 * 0 # QUIT YES NO'.split(' ')[i],a,b,z+2.15,i>11?2.8:4.7,open?ivory:dark,0,11);
 }
}
function quantumInterior(h,blocks){
 const {m}=h;
 mould(h,260,170,7);
 h.board(0,0,239,142);
 m.box(-18,-53,16,60,36,2,shell);
 for(const b of blocks)h.terminals(b,green);
 h.cable([[-15,66,30],[-15,79,32],[-10,79,32],[-10,66,30]],dark,.8);
 m.cyl(50,-50,16,11,19,ivory);m.cyl(50,-50,35,3,.2,dark);
 h.ic(75,-20,18,18,10,'HKC');h.header(43,-7,5,true);h.header(97,13,6);
 h.capacitor(108,-36);h.capacitor(108,-18);
 h.smps(-17,-10,52,50);h.rounded(-17,31,17,57,26,17,4,dark);
 m.text('BATTERY PACK',-17,31,34.1,4,ivory);
 h.header(32,-23,2,true);
 h.cable([[-18,25,35],[21,19,39],[6,-12,27],[32,-24.5,21]],'#cd3836');
 h.cable([[-16,27,35],[27,39,28],[12,-14,25],[32,-21.5,21]],dark);
 for(let i=0;i<6;i++){
  h.track([34+3*i,51],[34+3*i,27],[65+3*i,-4],[65+3*i,-19]);
  h.track([85,-21+i*2],[99,-21+i*2],[108,-12+i*2]);
 }
 populate(h,72,6,25,25);populate(h,72,-54,28,14);
 integralKeys(h,18,true);
}
function quantumLid(h){
 plastic(h,260,170,9);
 h.rounded(-84,0,47,78,141,1.1,6,'#e4e7e6');
 integralKeys(h,48.2,false);
 for(let i=0;i<6;i++)h.m.box(77,22+i*6,47,79,1.35,.6,chrome);
 h.m.box(-42,0,47,1.4,160,.4,chrome);
 h.m.text('HKC',98,68,47.1,8,chrome);
}
