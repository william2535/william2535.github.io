// The back boxes, device bases and terminal details follow the orientation
// printed in the Fike device instructions. Plate sizes are illustrative.
import {strip,pcb,screw} from './devices-gent.mjs';
const ivory='#f6f5ec',edge='#c9c8c3',ink='#18262b';
function pole(m,x,y,t=0,c='#b5b8ae'){
 m.box(x,y,5,12,12,4,edge,t);
 m.box(x,y,9,9.7,10,3.4,c,t);
 m.ring(x,y,12.4,2.88,3.58,1.24,ink);
 m.screw(x,y,14,2.75,t+.3);
}
function rear(mcp){
 const row=mcp?[[34,18],[34,-26],[-34,18],[-34,-8]]:[[39,22],[39,-34],[-39,31],[-39,-35]];
 function build(m){
  m.box(0,0,0,100,96,4,edge);
  m.box(0,0,4,99,95,1,ivory);
  for(let s of [-1,1]){
   m.box(0,s*46,5,99,3,11,edge);
   m.box(s*48,0,5,3,95,11,ivory);
  }
  m.cyl(0,0,5,12,.24,ink);
  m.ring(0,0,5,11,13,1.4,edge);
  for(const [x,y] of [[-16,18],[17,-19],[0,36]]){
   m.cyl(x,y,5,3.5,.28,ink);
   m.ring(x,y,5,3,4.6,1.86,edge);
  }
  row.forEach(([x,y],i)=>{
   pole(m,x,y);
   if(i!==3)pole(m,x,y+(i===1?12:-12));
   m.text(['R','Y','B','E'][i],x+(x>0?-12:12),y,5.2,6,ink);
  });
 }
 return {name:mcp?'Sita MCP back box':'Sita SoundPoint',width:102,height:98,pins:row.map(([x,y])=>[x,y,14]),build};
}
function base(type){
 const vad=type==='vad',twin=type==='twin';
 const body=vad?'#a92f31':ivory,lip=vad?'#862426':edge;
 const layout=vad?[[-35,-16],[35,-17],[35,12],[-35,12],[0,25]]:
  [[-23,13],[-23,-12],[-1,-26],[11,-22],[21,-12],[17,18]];
 const order=vad?[0,1,4]:twin?[1,2,5]:[0,1,2,3,4,5];
 function build(m){
  m.cyl(0,0,0,50,4,lip,50,72);
  m.ring(0,0,4,vad?6:17,48.7,1,body);
  m.ring(0,0,4,47,49.7,9.3,lip);
  m.ring(0,0,13.3,47,49.5,.4,body);
  m.cyl(0,0,4,vad?6:17,.23,ink);
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6;
   m.box(44*Math.cos(a),44*Math.sin(a),5,6.4,1.2,4.8,lip,a);
  }
  if(!vad){
   m.ring(0,0,5,16.8,18.8,6,edge);
   m.ring(0,0,5,39.3,40.8,3.6,edge,.39,5.69);
   m.box(0,31,5,13,21,.2,edge);
   m.box(0,31,5.2,10,19,.25,ink);
  }
  for(const [j,[x,y]] of layout.entries()){
   const a=Math.atan2(y,x);
   if(!twin||order.includes(j))pole(m,x,y,a,vad?'#bc9262':undefined);
   else {m.box(x,y,5,12,12,4,edge,a);m.cyl(x,y,9,2.4,.3,ivory)}
   const d=vad?23:34.5;
   m.text(j===5?'SCRN':j+1,Math.cos(a)*d,Math.sin(a)*d,10,j===5?3.82:4.9,vad?ivory:ink);
  }
 }
 return {name:vad?'Sounder VAD base':twin?'Twinflex Multipoint':'Sita Multipoint',width:102,height:102,pins:order.map(i=>[...layout[i],14]),build};
}
function connector(name,labels,order,v=false){
 if(!v)return strip(name,[[name,labels]],screw,order);
 const coords=labels.map((_,i)=>[11,(i-(labels.length-1)/2)*16,18]);
 const width=72,height=16*labels.length+10;
 function build(m){
  pcb(m,width,height);
  for(const [i,[x,y]] of coords.entries()){
   screw(m,x,y,true);
   m.text(labels[i],-19,y,3.61,4.38,ivory,0,26);
  }
 }
 return {name,width,height,pins:order.map(i=>coords[i]),build};
}
const panel=connector('Twinflex zone',['SCRN','Z −','Z +'],[2,1,0]);
const f='fike-fc894e8e5796',r='facp-53d7f2b3-b7fd-495d-8711-13b42717beef';
export default {
 'fike-594585b67819-p2-sita-call-point-terminals':[rear(true)],
 'fike-1b2de37e6684-p1-sita-io-loop':[
 connector('Loop ends 1 and 2',['CE1 +','CE1 −','SCRN','CE2 +','CE2 −','SCRN'],[0,1,2]),
 connector('Sita I/O',['+ OUT','0V OUT','SCRN','SCRN','0V IN','+ IN'],[5,4,3])],
 'fike-77a5c9cbeaa2-p1-sita-multipoint-terminals':[base('sita')],
 'fike-0a81dc0dbbc1-p1-sita-soundpoint-terminals':[rear(false)],
 'fike-6fec87fdf63f-p2-twinflex-call-point':[panel,connector('Manual call point',['R +','B −','E'],[0,1,2])],
 'fike-078df373e6a6-p2-twinflex-io-zone':[panel,connector('Twinflex I/O',['+ IN','− IN','SCRN','SCRN','0V OUT','+ OUT'],[0,1,2])],
 'fike-44f428530108-p1-twinflex-multipoint':[panel,base('twin')],
 'fike-538db8f6d1d5-p2-twinflex-vad-zone':[panel,base('vad')],
 [f+'-p11-twinflexpro-4-8-zone-terminal-overview']:[connector('TWINFLEXpro relays',['Fault NC','Fault NO','Fault COM','Fire NC','Fire NO','Fire COM'],[0,1,2,3,4,5],true)],
 [f+'-p14-twinflexpro-device-zone-radial-wiring']:[connector('Zone 1 · radial',['Z1 +','Z1 −','SCREEN'],[0,1,2],true)],
 [r+'-p13-twinflexpro-repeater-peripheral-bus']:[connector('Panel bus',['NET A','NET B','SCRN','NET A','NET B'],[3,4,2],true),connector('Repeater bus',['A','B','Screen'],[0,1,2])],
 [r+'-p12-twinflexpro-repeater-supply-connections']:[connector('Repeater power',['+24V','0V','Screen'],[0,1,2])]
};
