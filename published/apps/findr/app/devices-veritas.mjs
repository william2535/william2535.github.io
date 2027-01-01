// Drawn terminal details, in the orientation of each figure. Board crops,
// materials and heights are illustrative. Unused terminals are not targets.
// 9752 figs 11 and 20, Premier Elite p7, Veritas figs 6a, 1a and 2a.
const ink='#183031',silk='#f7fae9',dark='#0e2327',metal='#bdc9c9',gold='#cfaa60';
const teal=['#17564a','#23876c','#48a787'],blue=['#163d64','#2879a3','#519fbe'];
const step=6.4,point=(x,y,z=10.25)=>[x,y,z],centre=(i,n)=>step*(i-(n-1)/2);
const text=(m,s,x,y,w,h=2.54,z=7.05,c=silk,a=0)=>m.text(s,x,y,z,h,c,a,w);
function pcb(m,w,h){
 m.box(0,0,.02,w,h,1.17,'#ada375');
 m.box(0,0,1.19,w,h,.39,'#125442');
 m.box(0,h/2-.5,1.59,w-.9,.16,.06,'#bdc8b6');
}
function slot(m,x,y,z,a,r=2.14,n=20){
 m.cyl(x,y,z-1.13,r+.44,.26,dark,r+.35,22);
 m.lathe(x,y,[[r,z-.89],[r+.12,z-.53],[r,z-.25],[r-.13,z],[0,z]],metal,n);
 m.box(x,y,z+.01,r*1.89,.83,.04,'#f2f4e9',a);
 m.box(x,y,z+.06,r*1.91,.57,.06,'#2b383a',a);
}
// x direction in a local cell runs along its row. Each screw has a recess,
// bevel, side opening and a metal clamp behind the plastic lip.
function rail(m,pins,palette,vertical,dir,angle,oct=false){
 const [base,body,edge]=palette;
 for(const [i,[x,y,z]] of pins.entries()){
  const box=(u,v,b,w,h,d,c)=>vertical?m.box(x+v,y+u,b,h,w,d,c):m.box(x+u,y+v,b,w,h,d,c);
  box(0,0,1.59,6.4,9.72,1.42,base);
  box(0,0,3.01,6.28,9.61,5.32,body);
  box(0,0,8.34,6.16,9.3,.69,edge);
  box(0,0,9.04,6.01,7.28,.17,body);
  for(const k of [-1,1]){
   box(k*2.99,0,8.32,.22,9.51,1.16,edge);
   box(0,k*4.36,8.8,6.18,.66,.63,edge);
  }
  box(0,dir*4.82,3.45,4.28,.13,3.79,dark);
  box(0,dir*4.88,6.54,3.87,.14,.45,gold);
  box(0,dir*4.88,3.61,3.9,.14,.36,metal);
  slot(m,x,y,z,Array.isArray(angle)?angle[i]:angle,2.14,oct?8:24);
 }
}
function bus(name,n,control=false){
 const pins=Array.from({length:n},(_,i)=>point(centre(i,n),3));
 const w=n*step+4;
 return {name,width:w,height:19,pins:pins.slice(0,4),build(m){
  pcb(m,w,19);
  rail(m,pins,control?teal:blue,false,1,control ? .81 : -.93);
  m.box(0,-5.52,1.59,w-3,6.07,5.35,'#154b41');
  ['0V','12V','CLK','DATA'].forEach((s,i)=>text(m,s,pins[i][0],-5.71,6.17));
  if(n===6){
   text(m,'ET',12.8,-6.07,10);
   m.box(12.8,-4.31,6.96,11.4,.19,.08,silk);
   for(const x of [7.14,18.46])m.box(x,-3.95,6.96,.19,.84,.08,silk);
  }
 }};
}
function upright(name,labels,x,rotation,colour,oct=false,side=Math.sign(x)){
 const n=labels.length,pins=labels.map((_,i)=>point(x,centre(i,n)));
 const w=2*Math.abs(x)+13,h=step*n+3.8;
 return {name,width:w,height:h,pins,build(m){
  pcb(m,w,h);
  rail(m,pins,colour,true,side,rotation,oct);
  const span=w/2+Math.abs(x)-6.3;
  m.box(-Math.sign(x)*5.01,0,1.59,span,n*step,5.35,'#154b41');
  labels.forEach((s,i)=>text(m,s,-Math.sign(x)*5.01,pins[i][1],span-1,2.9));
 }};
}

// Premier Elite p7. Outgoing pair from Aux/Fault lands below T. The drawing
// shows wire-entry mouths rather than screws on the face of the sounder.
function elite(){
 const yy=i=>centre(i,12)+(i>6?.74:0)-3.91;
 const mouths=Array.from({length:12},(_,i)=>point(.2,yy(i),9.19));
 return {name:'Elite sounder',width:32,height:88,
  pins:[0,1,2,3,4,10,11,7].map(i=>mouths[i]),build(m){
   pcb(m,32,88);
   m.box(-10,yy(0)+35.65,1.59,10.9,77.7,5.35,'#154b41');
   for(const [i,[x,y]] of mouths.entries()){
    m.box(2.29,y,1.59,13.66,6.35,6.99,teal[0]);
    m.box(2.31,y,8.58,13.52,6.14,.61,teal[1]);
    m.box(x,y,9.2,7.76,4.88,.12,dark);
    m.box(x-2.61,y,9.33,1.88,4.23,.07,gold);
    for(const d of [-1,1])m.box(x,y+2.57,9.11,8.85,.34,.71,teal[2]);
    slot(m,6.75,y,10.25,1.14,1.64);
    const mark=['A','B','C','D','S','1','2','T'][i];
    if(mark)text(m,mark,-6.64,y,3.69,2.8);
    const role=['+12V','Bell','Tmp','0V','Strb',null,null,'Test'][i];
    if(role)text(m,role,-11.8,y,6.33,2.43);
   }
   for(const [i,s] of [[8,'Tamper'],[10,'Fault']]){
    const y=yy(i)+3.2;
    text(m,s,-10.1,y-1.23,9.8,2.49);
    text(m,'Relay',-10.1,y+1.35,9.8,2.49);
   }
   text(m,'Texecom',12.66,18,23,4.6,1.78,silk,-Math.PI/2);
   for(const y of [33.94,37.78,41.91]){
    m.box(1.91,y,1.6,10.28,3.31,1.84,dark);
    for(const x of [-1.4,1.91,5.22])m.box(x,y,3.45,1.27,1.26,2.65,gold);
   }
  }};
}

function zone(aux){
 const w=aux?56:21;
 const pair=x=>[point(x-3.2,-3.5),point(x+3.2,-3.5)];
 const a=pair(aux?-15.95:0),b=pair(15.95);
 return {name:aux?'Veritas panel':'Veritas zone',width:w,height:21,
  pins:aux?[...a,b[1],b[0]]:a,build(m){
   pcb(m,w,21);
   rail(m,aux?[...a,...b]:a,teal,false,-1,aux?-.77:.84);
   for(const x of aux?[-15.95,15.95]:[0]){
    m.box(x,5.98,1.59,12.8,8.1,5.35,'#154b41');
    text(m,x>0?'AUX':'ZONE',x,x>0?7.46:5.72,11,2.84);
   }
   if(aux)for(const [i,s] of ['−','+'].entries())text(m,s,b[i][0],4.28,5,3.08);
  }};
}

// Veritas fig 1a. Two switch screws among five, with the asymmetric gap
// retained. The two countersunk case holes are not electrical contacts.
function contact(){
 const holes=[-15.9,-9,-2.17,8.76,15.65].map(x=>point(x,1.74,6.45));
 return {name:'Single contact',width:57,height:13,pins:[holes[1],holes[3]],build(m){
  m.box(0,0,.1,55.51,12.9,3.07,'#bec2b7');
  m.box(0,0,3.18,54.9,12.36,.41,'#eff0df');
  m.box(0,0,3.59,53.53,11.37,.33,'#d9d8c6');
  for(const k of [-1,1]){
   m.box(0,k*5.9,3.59,54.61,.72,1.64,'#f7f6eb');
   m.box(k*27.02,0,3.59,.81,11.7,1.63,'#edf0e1');
   m.ring(k*22.29,0,3.93,1.52,2.96,1.05,'#f0f2df',0,2*Math.PI,24);
   m.cyl(k*22.29,0,3.95,1.52,.11,'#62665f',1.36,24);
   m.box(k*25.86,0,3.94,2.34,.57,.73,'#fffef3');
   m.cyl(k*6.47,-2.93,3.93,1.02,.53,ink,1.02,16);
   m.tube([[k*6.47,-2.93,4.47],[k*6.47,-.71,4.55],[k*8.9,1.74,4.76]],.5,'#b78740');
  }
  for(const [i,[x,y,z]] of holes.entries()){
   const r=(i===1||i===3)?2.46:2.09;
   m.cyl(x,y,3.93,r+.48,1.48,gold,r+.47,22);
   slot(m,x,y,z,.89,r);
  }
 }};
}
function pir(){
 const all=Array.from({length:6},(_,i)=>point(centre(i,6),23.26));
 return {name:'PIR',width:57,height:59,pins:all.slice(0,4),build(m){
  pcb(m,57,59);
  m.ring(0,-22.14,1.61,2.29,3.27,1.2,'#c4b788',0,Math.PI*2,28);
  m.cyl(0,-22.14,1.62,2.26,.11,dark);
  m.cyl(0,-6.88,1.6,5.43,1.18,'#8d9a99',5.53,36);
  m.cyl(0,-6.88,2.79,4.86,3.51,metal,4.65,36);
  m.ring(0,-6.88,6.31,4.12,4.63,.23,'#ecf0db');
  m.box(0,-6.88,6.32,5.4,5.34,.13,dark);
  m.box(0,-6.88,6.46,4.74,4.68,.09,'#38455c');
  text(m,'P.I.R',0,1.76,12,3.08,1.78);
  rail(m,all,blue,false,1,-.79);
  m.box(0,14.67,1.59,39,6.36,5.35,'#154b41');
  for(const [s,x,w] of [['ALARM',-12.8,12.3],['12V',-3.2,6],['0V',3.2,6],['TAMP',12.8,12.1]])
   text(m,s,x,14.67,w,2.86);
 }};
}
export default {
 'eaton-scantronic-105c389dba94-p24-keypad':[bus('9930 keypad',6),bus('9752 control unit',4,true)],
 'eaton-scantronic-105c389dba94-p30-9954-expander':[bus('9954 expander',4),
  upright('9752 control unit',['0V','12V','CLK','DATA'],5.81,.69,teal,false,-1)],
 'texecom-24fe7d380381-p7-grade3':[upright('Premier Elite panel',
  ['(A) +12V','(B) Bell','(C) Tmp','(D) 0V','(S) Strb','Aux/','Fault','OP'],8.89,
  [-.86,-.86,-.86,-.86,-.86,.86,.86,.86],teal),elite()],
 'texecom-031d1f7f736b-p15-sounder':[upright('Veritas SAB',['A','B','C','D','S'],3.5,0,teal,true),
  upright('Azura / Tempest / Odyssey',['A +12V','B −VE BELL','C −VE TAMP','D 0V','S −VE STRB'],-10.56,0,blue,true)],
 'texecom-031d1f7f736b-p11-contacts':[zone(false),contact()],
 'texecom-031d1f7f736b-p12-pir':[zone(true),pir()]
};
