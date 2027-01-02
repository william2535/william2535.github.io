// Bridge a completed guided circuit to the same volatile panel session
// as the free board. The zone keeps ownership of alarms and test credit.
import {accessSwitch} from './lab-cfp.mjs?findr_release=pair-5';
import {panelConsole} from './lab-console.mjs?findr_release=pair-6';
import {resetHint} from './lab-reset-hint.mjs';
import {programBoard,zoneCount} from './lab-program.mjs?findr_release=pair-6';

export function quickPanel(wrap,kit,id,z,update){
 const panel={id:0,type:'panel',zoneNames:{}};
 const devices=Array.from({length:z.count},(_,i)=>({type:i+1===z.mcp?'mcp':'smoke',
  id:i+1,address:i+1,head:true,zone:1}));
 const board={objects:[panel,...devices],runs:[]};
 const circuit={id:0,zone:kit.loop?'Loop 1':'1',connected:true,ok:true,devices:devices.map(d=>d.id)};
 const power={zones:[circuit],tests:[],faults:[],alarmId:null,silenced:false};
 let snapshot,noticeTimer;
 const stage=wrap.querySelector('.lstage');
 const button=document.createElement('button');
 button.type='button';button.className='lglass lsq lcamera';
 button.setAttribute('aria-label','Magnify panel controls');
 button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/><path d="M15 15l6 6M7 10h6m-3-3v6"/></svg>';
 const note=document.createElement('div');
 note.className='lqnotice';note.setAttribute('role','status');note.hidden=true;
 stage.append(button,note);
 const cfp=id==='c-tec-cfp-standard';
 const sw8=cfp?document.createElement('button'):null;
 if(sw8){
  sw8.type='button';sw8.className='lcamera lsw8';sw8.hidden=true;
  sw8.setAttribute('aria-label','SW8 · Access level 3');
  sw8.onclick=()=>{
   if(!sw8.hidden&&control.internalAccess(panel.id))notice('Level 3 · '+current.view().engineering.label);
  };
  stage.append(sw8);
 }
 function notice(msg){
  note.textContent=msg;note.hidden=false;clearTimeout(noticeTimer);
  noticeTimer=setTimeout(()=>note.hidden=true,2400);
 }
 function read(){
  power.alarmId=z.fire||null;
  if(!z.fire)power.silenced=false;
  // The call point input stays connected when its cover trips the switch.
  for(const d of devices)d.head=d.type==='mcp'||z.fitted(d.id);
  circuit.ok=circuit.connected=!z.removed;
  power.tests=devices.filter(d=>d.head).map(d=>({panel:0,id:d.id,zone:d.zone}));
  power.faults=devices.filter(d=>!d.head&&d.type==='smoke').map(({id,zone})=>
   ({id,zone,code:'head',message:'Detector '+id+' · Head removed'}));
 }
 function program(o,patch){
  const next=programBoard(board,0,patch,kit.loop?circuit:null,Array.from({length:zoneCount(kit)},(_,i)=>String(i+1)));
  next.objects.forEach((item,i)=>Object.assign(board.objects[i],item));
  snapshot=null;read();
  return true;
 }
 function command(action){
  if(action==='output')return;
  if(action==='reset'){
   if(z.resetBlocked){
    notice(z.mcpOpen?'Refit the call point cover first.':'Restore the call point with its key first.');
    power.alarmId=null;control.sync();
   }else z.simulate('reset',z.fire);
  }
  power.silenced=action==='silence';
  snapshot=null;update();
 }
 read();
 // Mark a real fascia control so the highlight stays attached through
 // camera movement, magnification and the emulator's own redraws.
 let current,face,guided=false;
 function guide(session=current,root=face){
  if(!root)return;
  current=session;face=root;
  if(cfp)wrap.dataset.cfpLevel=String(session.view().accessLevel);
  const hint=guided&&z.fire&&!z.resetBlocked&&resetHint(session,kit,id);
  const target=hint&&Array.from(root.querySelectorAll('button')).find(b=>
   [b.dataset.key,b.dataset.xfpKey,b.dataset.conventionalAction].includes(hint.key)&&!b.disabled);
  for(const b of root.querySelectorAll('[data-reset-target]'))if(b!==target)b.removeAttribute('data-reset-target');
  if(target&&!target.hasAttribute('data-reset-target'))target.setAttribute('data-reset-target','');
  const line=wrap.querySelector('[data-reset-line]');
  if(line&&guided){
   const text=hint?.text||'Check the panel display before resetting.';
   if(line.textContent!==text)line.textContent=text;
  }
 }
 const control=panelConsole(wrap,{board,kit,id,alarm:false,power,title:kit.title,command,notice,program,inline:true,onRender:guide});
 button.onclick=()=>control.open(panel);
 wrap.dataset.quickConsole='fire';
 return {
  disabled:i=>control.disabled(panel.id,devices[i-1]?.zone,i),
  position(geo,state){
   const line=wrap.querySelector('[data-reset-line]');
   const next=!!(state.resetHints&&line&&z.fire&&!z.resetBlocked);
   if(guided!==next||next&&!line.hasAttribute('data-guided')){
    guided=next;
    if(guided)line.setAttribute('data-guided','');
    guide();
   }
   const value=[z.fire,z.operated,...z.missing].join('-');
   if(snapshot!==value){snapshot=value;read();control.sync()}
   const {animation,lidOpen,fullBoard}=state;
   // A head or cover moves independently of the cabinet. Keep the live
   // fascia in place as its fault lamps change, including the first frame.
   const show=!state.wood&&(!animation||animation.kind==='head')&&!fullBoard&&!lidOpen;
   const p=geo.board.devices[0];
   const zFace=48*(p.scale??.5),scale=geo.scale,w=p.w*scale,h=p.h*scale;
   if(sw8){
    // Follow the actual PCB switch through pan, tilt and zoom. Only the
    // projected button is interactive, never a shortcut on the closed lid.
    const open=lidOpen===1&&wrap.dataset.lid==='open';
    control.cabinet(panel.id,open);
    sw8.hidden=!open||!geo.facing||!!fullBoard||!current;
    if(!sw8.hidden){
     const [x,y,z]=accessSwitch,s=p.scale??.5;
     const [left,top]=geo.project([p.x+x*s,p.y+y*s,z*s]);
     sw8.style.left=left+'px';sw8.style.top=top+'px';
     sw8.style.setProperty('--sw8-size',Math.max(15,11*scale*s)+'px');
    }
   }
   const [u,v]=geo.project([p.x,p.y,zFace]);
   const [x,y]=geo.project([p.x+p.w,p.y,zFace]);
   const [r,t]=geo.project([p.x,p.y+p.h,zFace]);
   const axes=[(x-u)/w,(y-v)/w,(r-u)/h,(t-v)/h];
   control.position({objects:[{id:0,u,v,w,h,axes}],scale:1},0,show&&geo.facing);
   button.hidden=!show;
   const dx=Math.abs(x-u)/2,dy=Math.abs(t-v)/2;
   button.style.left=Math.max(5,Math.min(stage.clientWidth-39,u+dx+4))+'px';
   button.style.top=Math.max(5,Math.min(stage.clientHeight-85,v-dy+Math.sign(x-u)*(y-v)/2))+'px';
  },
  dispose(){
   clearTimeout(noticeTimer);control.dispose();button.remove();note.remove();sw8?.remove();delete wrap.dataset.cfpLevel;delete wrap.dataset.quickConsole;
  }
 };
}
