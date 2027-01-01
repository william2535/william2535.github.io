// Texecom INS878EN-11 pp. 19–22. These models cover the printed terminal
// details. The panel figures show just the two zone conductors. The
// separate power tails on pp.21/22 have no panel end in those drawings.
const white='#fbfcfa', board='#185242', strip='#039960', dark='#17252c', edge='#3c4754';
const spacing=14;
const seven=Array.from({length:7},(_,i)=>[(i-3)*spacing,3,17]);
function slotted(m,x,y,z,r,angle){
 m.ring(x,y,z-3,r,r+1.15,2.62,dark);
 m.lathe(x,y,[[0,z-2],[r,z-2],[r,z-.5],[r-.55,z],[0,z]],'#bec5c8',32);
 m.box(x,y,z,r*1.87,1.12,.15,'#333b41',angle);
 m.box(x,y,z+.15,r*1.78,.54,.06,'#090d12',angle);
}
function captureBody(m){
 m.box(0,0,0,107,70,2,board);
 m.box(0,16,2,103,35,2,'#09774c');
 for(let i of [-1,1]){
  m.box(i*41,21,4,5,13,3.1,strip);
  m.box(i*41,27,4,5,1,4,'#094b36');
  m.cyl(i*48,-28,2,2,.6,'#b2b9ae');
  m.cyl(i*48,-28,2.6,1.1,.1,dark);
 }
 m.box(0,3,4,99,20,10,'#0b6741');
 m.box(0,3,14,99,19,2,strip);
 for(const [i,[x,y,z]] of seven.entries()){
  m.box(x,-3.5,16,6,3,.16,'#06472e');
  m.box(x,-3.5,16.16,4.9,2.1,.14,dark);
  slotted(m,x,y,z,4.65,0);
  m.text(['−','+','A','B','C','D','E'][i],x,-11.3,2.1,5.4,white);
  if(i<6)m.box(x+7,3,16,.2,17,.08,'#127145');
 }
 for(const [label,x] of [['0V',-42],['12V',-28],['ALARM',-7],['TAMPER',21],['RLED',42]])m.text(label,x,-19,2.2,3,white,0,18);
 m.text('EOL',7,-30,2.2,3.4,white);
 for(const s of [-1,1]){
  m.box(7+s*13.1,-30,2.1,16,.4,.18,white);
  m.box(7+s*21,-27.55,2.1,.4,5.3,.18,white);
 }
 m.text('CAPTURE   G2',0,26,4.15,4,white);
}
const capture={name:'Capture G2',width:109,height:72,build:captureBody,pins:seven};
function zone(n){
 const four=n===4,span=18*(n-1)/2;
 const pins=[[-span,-3.3,18],[span,-3.3,18]];
 function build(m){
  m.box(0,0,0,18*n+9,56,3,board);
  m.text('ZONE 1',0,-21,3.15,5,white);
  for(let i=0;i<n;i++){
   const x=18*i-span;
   m.box(x,2,3,17.88,26,13,edge);
   m.box(x,2,16,17.29,25,1.1,'#9a9d9d');
   slotted(m,x,-3.3,18,5.4,-.34);
   m.box(x,8.75,17.1,12,8,.13,dark);
   m.box(x,8.75,17.23,10,6.2,.08,'#626e76');
   m.box(x,10.64,17.31,9.4,1.28,.07,'#b9bdbd');
  }
  for(let i=0;i<(four?2:1);i++){
   const x=four?(i?18:-18):0;
   m.box(x,18.4,3.1,18,.46,.13,white);
   for(const s of [-1,1])m.box(x+s*9,17.2,3.1,.46,2.8,.13,white);
   m.text(four?(i?'T':'A'):'ZONE',x,23,3.1,4,white);
  }
 }
 return {name:four?'Elite 48 / 640':'Elite 24 / 64-W',width:n*18+10,height:58,pins,build};
}
const end={...capture,pins:[seven[2],seven[5]]};
export default {
 'texecom-778b363ae34b-p19-terminal-layout':[capture],
 'texecom-778b363ae34b-p20-eol-selector':[capture],
 'texecom-778b363ae34b-p21-elite24-64w':[zone(2),end],
 'texecom-778b363ae34b-p22-elite48-640':[zone(4),end]
};
