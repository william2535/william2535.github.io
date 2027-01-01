// A proposal never writes to the circuit. The renderer gets a temporary
// copy of the slots, including both sides of a call point swap.
export function firePreview(s,type){
 if(!s.wood||s.mode!=='place'||s.inspection==='panel')return null;
 const devices=s.devices.slice();
 const i=type==='panel'?0:type&&!s.selected?Math.max(1,devices.indexOf('')+1):s.selected;
 if(!i)return s.panel?null:{i,type:'panel',name:'panel',devices};
 if(!type&&devices[i-1])return null;
 const canCall=devices.length>1&&(s.kit.loop||i<devices.length);
 const old=devices.indexOf('mcp');
 type??=canCall&&old<0&&i===1?'mcp':'smoke';
 if(type===devices[i-1]||type==='mcp'&&!canCall)return null;
 if(type==='mcp'&&old>=0)devices[old]=devices[i-1];
 devices[i-1]=type;
 return {i,type,name:type==='mcp'?'call point':'smoke',devices};
}
export function alarmPreview(rig,z,chosen,selected,type){
 if(!rig.wood||rig.active||z.stage!=='setup')return null;
 const i=!type?chosen:type==='panel'?-1:type==='keypad'?2:selected;
 if(i===-1)return rig.panel?null:{i,type:'panel',name:'panel'};
 if(i===2)return rig.keypad?null:{i,type:'keypad',name:'keypad'};
 if(!type&&z.devices[i])return null;
 type??=i?'dt':'pir';
 return type===z.devices[i]?null:{i,type,name:type.toUpperCase()};
}
export function confirmPlacement(btn,preview,proceed){
 if(!preview)return proceed;
 return '<div class="lplacement">'+btn('place-item','Place '+preview.name,'lgo')+proceed+'</div>';
}
// Keep the arrival sound tied to the animated contact frame, even on
// a slow device. Reduced motion has a single contact at completion.
export function placementSound(fx,kind){
 const at={mount:.74,base:.81,head:.88}[kind];
 if(kind==='drive'||kind==='strip')fx.cancel();
 let pending=at!==undefined;
 return t=>{
  if(kind==='drive'||kind==='strip')fx.frame(kind,t);
  if(pending&&t>=at){
   pending=false;fx.play(kind==='mount'?'place':kind);
  }
 };
}
