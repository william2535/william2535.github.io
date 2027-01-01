// Terminal and selector details rather than complete cabinets. The sources
// are line drawings. Screw spacing within each row, printed groups and gaps
// follow those drawings. Materials, depths and colours are illustrative.
// RINS549-14 fig 10A, RINS1664-1 pp. 1, 3, 4, 5IN1749 fig 6, 5IN2634 D fig 5.
const ink='#15272a',silk='#f9fbeb',nickel='#abb8bc',rim='#e4e7dc',deep='#162126';
const green=['#13553f','#248564','#4aab87'],blue=['#104566','#257b9c','#479bbb'];
const pitch=6.4,top=10.3,centre=(n,i)=>(i-(n-1)/2)*pitch;
const point=(x,y)=>[x,y,top];
const put=(m,label,x,y,z,h,w,c=silk,a=0)=>m.text(label,x,y,z,h,c,a,w);
function pcb(m,x,y,w,h,c='#115442'){
  m.box(x,y,.04,w,h,1.18,'#94845b');
  m.box(x,y,1.22,w,h,.41,c);
  m.box(x,y+h/2-.5,1.64,w-1,.16,.08,silk);
}

// Cage clamps with side seams and a recessed circular washer. The slotted
// screws are distinct from the cross-head examples on the older drawing.
function rail(m,pins,palette,facing,slot){
 const [foot,body,light]=palette;
 for(const [i,[x,y,z]] of pins.entries()){
  const dir=facing;
  m.box(x,y,1.65,6.4,9.95,1.61,foot);
  m.box(x,y,3.27,6.32,9.85,4.48,body);
  m.box(x,y,7.76,6.23,9.59,.68,light);
  m.box(x,y,8.43,6.19,7.21,.74,body);
  for(const sign of [-1,1]) {
   m.box(x+sign*2.94,y,8.44,.24,9.58,.96,light);
   m.box(x,y+sign*4.47,8.41,6.24,.55,.74,light);
  }
  m.box(x,y+dir*4.98,3.53,4.14,.14,3.58,deep);
  m.box(x,y+dir*5.07,6.45,3.65,.19,.46,'#d6bb75');
  m.box(x,y+dir*5.07,3.52,3.73,.19,.37,nickel);
  m.cyl(x,y,9.18,2.74,.14,foot,2.62,22);
  m.cyl(x,y,9.33,2.49,.07,deep,2.43,22);
  const a=Array.isArray(slot)?slot[i]:slot;
  if(a===null)m.screw(x,y,z,2.12,.01);
  else{
   m.lathe(x,y,[[2.19,9.34],[2.27,9.72],[2.21,10.02],[2.04,z],[0,z]],nickel,24);
   m.box(x,y,z+.01,4.15,.89,.046,rim,a);
   m.box(x,y,z+.07,4.19,.65,.05,deep,a);
  }
 }
}
function panel(name,labels,sub='',slot=Math.PI/2){
 const n=labels.length,w=n*pitch+5.6;
 const pins=labels.map((_,i)=>point(centre(n,i),3.42));
 return {name,width:w,height:21,pins,build(m){
  pcb(m,0,0,w,21,'#124d4b');
  rail(m,pins,green,1,slot);
  m.box(0,-5.93,1.64,n*pitch,8.28,4.95,'#164c41');
  for(let i=0;i<n;i++) {
   const x=pins[i][0];
   put(m,labels[i],x,sub?-7.84:-5.7,6.73,2.83,6.13);
   if(i)m.box(x-pitch/2,sub?-7.76:-5.65,6.6,.09,3.5,.07,'#9ab6aa');
  }
  if(sub)put(m,sub,0,-4.18,6.73,2.49,w-3);
 }};
}

// Contacts occupy opposite ends of the notched KX boards. The blank
// centre leaves the two banks in their respective drawing positions.
function kx15dt(){
 const left=[-4.3,-3.3,-2.3].map(k=>point(k*pitch,1.45));
 const right=[2.4,3.4,4.4].map(k=>point(k*pitch,1.45));
 return {name:'KX15DT',width:70,height:20,pins:[left[2],...right],build(m){
  pcb(m,-22.7,-1.61,24.6,16.78);
  pcb(m,22.7,-1.61,24.6,16.78);
  pcb(m,0,8.36,70,3.28);
  for(const x of [-3.3*pitch,3.4*pitch])m.box(x,-6.82,1.65,19.2,5.68,5.6,'#164c41');
  rail(m,left,blue,-1,null);rail(m,right,blue,-1,null);
  for(const [s,x,w] of [['+',left[0][0],5],['−',left[1][0],5],['ALM',left[2][0],6],
    ['ALM',right[0][0],6],['TAMPER',3.9*pitch,12.2]])put(m,s,x,-6.91,7.36,2.91,w);
 }};
}

// Shunts are shown only where drawn. Page 1 N/C shows the entire bank
// open. Pages 3 and 4 show 6K8, 1K and 1K for these particular examples.
function selectors(m,closed){
 const values=['3K','15K','12K','8K2','6K8','5K6','4K7','2K2','1K','6K8','5K6','4K7','2K2','1K','5K6','4K7','2K2','1K'];
 const step=4.31;
 for(const [i,v] of values.entries()){
  const x=(i-8.5)*step,cap=closed&&[4,13,17].includes(i);
  m.box(x,8.41,1.64,4.22,7.5,1.23,'#c1bdaa');
  m.box(x,8.41,2.89,4.01,7.23,.35,rim);
  for(const y of [6.77,10.05]) {
   m.box(x,y,3.26,1.41,1.43,.14,deep);
   m.box(x,y,3.4,.91,.91,2.96,'#c8a251');
   m.box(x,y,6.36,.66,.66,.15,'#e9d8ac');
  }
  if(cap){
   m.box(x,8.41,3.26,3.43,6.78,4.03,'#1a2228');
   m.box(x,8.41,7.3,3.51,6.72,.48,'#384047');
   for(const y of [6.77,10.05])m.box(x,y,7.8,1.06,1.25,.05,'#11171b');
  }
  put(m,v,x,15.45,1.81,2.1,5.64,silk,-Math.PI/2);
 }
 for(const i of [0,9,14,18])m.box((i-9)*step,12.8,1.65,.15,16.7,.1,silk);
 for(const [s,x,w] of [['MASK/FAULT',-4.5,35],['ALARM',2.5,19],['TAMPER',7,16.5]])
  put(m,s,x*step,19.86,1.82,2.47,w);
}
function kx15dtam(page,indices){
 const gap=page===4?2.95:page===3?4.72:5.28;
 const x=(gap/2+2)*pitch,w=2*x+37.34;
 const row=c=>Array.from({length:5},(_,i)=>point(c+centre(5,i),-9.4));
 const left=row(-x),right=row(x),all=[...left,...right];
 const slot=page===4?[1.14,1.57,1.14,1.14,1.14]:-.56;
 return {name:'KX15DTAM',width:w,height:45,pins:indices.map(i=>all[i]),build(m){
  const margin=18.67;
  for(const sign of [-1,1])pcb(m,sign*x,-12.48,margin*2,20.04);
  pcb(m,0,10.02,w,24.96);
  for(const sign of [-1,1])m.box(sign*x,-18.61,1.65,32,7.63,5.7,'#164c41');
  rail(m,left,blue,-1,slot);rail(m,right,blue,-1,slot);
  for(const [s,i,b=1] of [['+',0],['−',1],['MASK/FAULT',2,2],['RI 1',4],['LED',5],['ALARM',6,2],['TAMPER',8,2]]){
   const px=all[i][0]+(b-1)*pitch/2;
   put(m,s,px,b===2?-20.61:-18.37,7.5,b===2?2.23:2.63,b*pitch-.3);
  }
  for(const i of [2,6,9])put(m,'EOL',all[i][0],-17.1,7.5,2.14,6);
  // The central break in the printed examples omits the sensing module.
  m.box(0,1.5,1.64,w-3.1,.18,.13,'#95bf9d');
  selectors(m,page!==1);
 }};
}

// The RISCO exercises identify the ten-way terminal legend only. Unmarked
// positions in the BWare drawing stay unmarked. The switching symbols are
// printed underneath the rail in the same order as the original figure.
function risco(am){
 const w=70,h=30;
 const all=Array.from({length:10},(_,i)=>point(centre(10,i),1.75));
 const x=i=>all[i][0];
 const indices=[0,1,2,3,4,5,8];
 if(am)indices.push(6);
 return {name:am?'iWISE DT AM':'BWare Grade 2',width:w,height:h,pins:indices.map(i=>all[i]),build(m){
  pcb(m,0,0,w,h,am?'#104d46':'#164567');
  rail(m,all,am?green:blue,1,-Math.PI/4);
  m.box(0,-5.95,1.66,64,5.14,5.13,am?green[0]:blue[0]);
  m.box(0,-5.95,6.81,64,5.14,.58,silk);
  const labels=['+ 12 −','ALARM','TAMPER',am?'FAULT/AM':'','LED',am?'SET':''];
  for(let i=0;i<6;i++){
   const span=i<4?2:1,k=i<4?i*2:i+4;
   const cx=x(k)+(span-1)*pitch/2;
   if(labels[i])put(m,labels[i],cx,-5.87,7.49,2.79,span*pitch-.71,ink);
   if(i)m.box(x(k)-pitch/2,-5.95,7.43,.18,5.02,.03,ink);
  }
  put(m,'12VDC',(x(0)+x(1))/2,-12.55,1.83,2.87,12);
  for(const i of am?[2,4,6]:[2,4]){
   const a=x(i),b=x(i+1);
   m.box(a,8.97,1.65,.23,4.46,.11,silk);
   m.box(b,8.6,1.65,.23,3.73,.11,silk);
   m.box(a+2,11.88,1.65,4.42,.23,.11,silk,.33);
   m.box(b-1.05,10.51,1.65,2.31,.23,.11,silk);
   m.ring(b-1.94,11.24,1.65,.67,.91,.11,silk,0,2*Math.PI,16);
  }
 }};
}

export default {
 'pyronix-12dc1a0275b5-p2-eol':[
  panel('PCX / EURO',['A','A','T','T'],'EOL INPUT 1'),kx15dt()
 ],
 'pyronix-05952749c9ff-p3-eol-options':[
  panel('EURO 162/280',['Z1','COM'],'',null),kx15dtam(3,[2,9])
 ],
 'pyronix-05952749c9ff-p4-panel-examples':[
  panel('Alarm panel',['+AUX','−AUX','Z1','COM'],'',[1.14,1.57,1.14,1.14]),kx15dtam(4,[0,1,2,9])
 ],
 'pyronix-05952749c9ff-p1-quick-wiring':[
  panel('EURO 46',['A','A','T','T'],'EOL INPUT 1   COM'),kx15dtam(1,[6,7,8,9])
 ],
 'risco-00a6655953a1-p2-eol-terminals':[risco(false)],
 'risco-e8aee4e7a650-p2-eol-terminals':[risco(true)]
};
