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
 // A recessed grille with raised concentric lips and narrow radial ribs.
 m.cyl(0,0,19,49,4,shadow,50,64);
 m.cyl(0,0,23,50,10,red,47,64);
 m.cyl(0,0,33,47,1.5,rim,45,64);
 m.cyl(0,0,34.5,45,.5,red,44.5,64);
 m.cyl(0,0,35,37,1,dark,37,64);
 for(let i=0;i<4;i++)m.box(0,0,36,76,2.5,1.7,shadow,i*tau/8);
 for(let r=13;r<=37;r+=6){
  m.ring(0,0,36,r-2,r+1,3,red,0,tau,64);
  m.ring(0,0,39,r-1.7,r+.4,.4,rim,0,tau,64);
 }
 m.cyl(0,0,36,10,4,red,8,40);
 m.cyl(0,0,40,7,.4,shadow,6,40);
 m.cyl(0,0,40.4,5.5,.9,lit?'#fff9ce':'#941823',4,32);
 if(lit)for(const r of [12,24,36])m.ring(0,0,39.5,r,r+1.2,.2,'#ffaf4c',0,tau,64);
}

export function resistor(m){
 // A generic training component. No hardware rating is encoded.
 m.box(0,0,0,19,6,6,'#e6c189');
 for(const x of [-8,8])m.box(x,0,0,4,7,6.5,'#ffdbab');
 m.text('EOL',0,0,6.1,3.5,'#583923');
}
