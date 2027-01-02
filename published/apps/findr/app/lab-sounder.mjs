// The practice cabinets already show these output blocks. Use the same
// circuit IDs for their screw targets, supervision and wiring hints.
export const sounderCircuits=kit=>kit.activeEol?['S1','S2']:['SC1','SC2','SC3','SC4'];
export const sounderPair=zone=>['Plus','Minus'].map(end=>'sc'+zone.slice(-1)+end);
export const sounderFault=f=>/^SC?[1-4]$/.test(f.zone)||f.output===true;

export function sounding(power,id){
 if(!power?.outputs||power.booting)return false;
 const alarm=power.alarmId!=null&&!power.silenced?power.tests?.find(t=>t.id===power.alarmId):null;
 return power.outputs.some(c=>c.ok&&c.devices.includes(id)&&
  (c.id===alarm?.panel||power.manualOutputs?.includes(c.id)));
}

export const sounderPins=['in','com','out','com2'].map((id,i)=>{
 const x=(i-1.5)*12;
 return {id,label:['+ IN','− IN','+ OUT','− OUT'][i],point:[x,-20,17],entry:[x,-12,14]};
});

const red='#cd2027',rim='#f64339',shadow='#8a111c',dark='#45121a',tau=Math.PI*2;
export function sounderBase(m){
 m.ring(0,0,0,12,49,3,red,0,tau,64);
 m.ring(0,0,3,46,49,15,shadow,0,tau,64);
 m.ring(0,0,18,45,49,1,rim,0,tau,64);
 for(const dir of [-1,1]){
  m.cyl(dir*34,0,3,6,1.5,shadow);
  m.screw(dir*34,0,4.5,3,dir*.5);
 }
 m.box(0,-24,3,54,26,2,'#174337');
 for(const {point:[x,y,z],label} of sounderPins){
  m.box(x,y,5,11.7,16,12,'#217355');
  m.text(label,x,-32,5.1,3.1,'#fcffe3',0,10.5);
  m.ring(x,y,z,4,5.5,1.5,'#39966e');
  m.screw(x,y,z,3.7,x*.03);
  m.box(x,-12,11,7,.3,6,'#101a1d');
  m.box(x,-11.8,10.7,6,.4,.7,'#d6ac60');
 }
 m.text('SOUNDER',0,32,3.1,4,'#ffd4cc');
}

export function sounderFront(m,lit){
 // A rounded moulding sits above the twist-lock seam. The grille has
 // real openings so the cone and the depth of its lip show at an angle.
 m.cyl(0,0,19,47.7,1.4,'#650d16',47.7,64);
 m.lathe(0,0,[[47.7,20.4],[49.4,20.8],[50,22],[49.6,29],[48,36],
  [46.6,38.6]],red);
 m.ring(0,0,23,49.93,50,.7,shadow);
 m.lathe(0,0,[[46.6,38.6],[44.8,40],[42,40.5],[39.8,40]],'#e63529');
 m.lathe(0,0,[[39.8,40],[38.8,38],[38.8,30]],'#940e15');
 m.cyl(0,0,30,38.8,.6,'#340912',38.8,64);
 m.lathe(0,0,[[38.6,30.6],[18,35.2],[12,35.7]],'#5e0f16');
 // Six narrow supports behind three separately bevelled circular louvres.
 for(let i=0;i<6;i++){
  const a=tau*(i/6+1/4);
  m.box(25.6*Math.cos(a),25.6*Math.sin(a),35.9,27,2.9,3.1,'#bb171c',a);
 }
 for(const r of [18,26,34]){
  m.lathe(0,0,[[r+1.5,35],[r+1.5,39.6],[r+.9,40.4],[r-.8,40.4],[r-1.5,39.5],[r-1.5,35]],red);
  m.ring(0,0,40.4,r-.75,r+.85,.15,lit?'#ff9548':'#ec382d',0,tau,56);
 }
 m.lathe(0,0,[[13,33],[13,39.2],[12.2,40.6],[10.8,40.9],[9.7,40.2],[6.4,35]],'#db2821',48);
 m.cyl(0,0,34.8,6.6,.4,lit?'#ffbc57':dark,6.4,36);
 if(lit)m.cyl(0,0,35.2,4,.8,'#ffefbe',3.6,24);
}

export function resistor(m){
 // A generic training component. No hardware rating is encoded.
 m.box(0,0,0,19,6,6,'#e6c189');
 for(const x of [-8,8])m.box(x,0,0,4,7,6.5,'#ffdbab');
 m.text('EOL',0,0,6.1,3.5,'#583923');
}
