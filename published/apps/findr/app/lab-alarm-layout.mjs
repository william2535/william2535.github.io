import {planRuns} from './lab-plan.mjs';

// Both detector types fit the same 66 × 110 backplate. Allow space for the
// widest keypad so swapping a detector never changes the cable entries.
export function alarmLayout(kit,portrait){
 const pitch=portrait?160:256,gap=152,margin=44;
 const scale=Math.min((portrait?320:368)/kit.width,264/kit.height);
 // Round the enclosure outwards to keep its edges on whole board units.
 const w=2*Math.ceil(kit.width*scale/2),h=2*Math.ceil(kit.height*scale/2);
 const width=2*(pitch+100),height=2*margin+h+gap+112;
 const bottom=margin+h-height/2,top=bottom+gap;
 const panel={x:0,y:bottom-h/2,w,h,scale};
 const devices=[panel,
  {x:-pitch,y:top+55,w:66,h:110,scale:1},
  {x:0,y:top+55,w:66,h:110,scale:1},
  {x:pitch,y:top+56,w:140,h:112,scale:1}
 ];
 // One independent home run per wired device. The two outside runs turn
 // outwards, leaving the centre clear for a straight drop to point two.
 const offset=Math.min(w/2-16,portrait?80:96),lane=bottom+gap/2;
 const legs=[];
 kit.pins.forEach((pins,device)=>{
  if(!pins.length)return;
  const from=[(device-1)*offset,bottom],to=[devices[device+1].x,top];
  const path=from[0]===to[0]?[from,to]:[from,[from[0],lane],[to[0],lane],to];
  legs.push({from,to,path,device});
 });
 return {width,height,devices,legs};
}

export function alarmFix(kit,portrait){
 return planRuns(alarmLayout(kit,portrait));
}
