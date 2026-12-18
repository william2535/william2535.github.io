import {practice} from './findr-bench.mjs';
import {keypadFace} from '/apps/findr/app/practice.mjs';
import * as api from '/apps/findr/app/emulator-engine.mjs';

// The guided arming screen remains the sole owner of the drill session.
export async function keypad(id){
 const load=async file=>{
  const response=await fetch('/apps/findr/app/data/'+file+'.json');
  if(!response.ok)throw Error('Unavailable FINDR fixture');
  return response.json();
 };
 const [profiles,map]=await Promise.all([load('practice'),load('menu-maps/'+id)]);
 const profile=profiles.profiles.find(x=>x.id===id);
 if(!profile)throw Error('No matching FINDR profile');
 let model=api.buildEmulatorModel(map,profile);
 let labelEditor;
 practice({initial:api.createEmulatorState(model),channel:'zone-simulation-alert',
  bind(face,change){
   // Only an explicitly linked, local Zone Sketch frame supplies these inputs.
   document[Symbol.for('zoneSketch.findrPoints')]=(points)=>{
    const zones=points?.length?points.map((p,i)=>{
     const base=profile.zones[i]||profile.zones[0];
     return {...base,address:p.address,name:p.label,type:p.type,omitEnabled:true};
    }):profile.zones;
    model=api.buildEmulatorModel(map,{...profile,zones});
    const initial=api.createEmulatorState(model);
    for(const p of points||[])initial.omittedZones[p.address]=!!p.omitted;
    change(()=>initial);
   };
   document[Symbol.for('zoneSketch.findrStatus')]=(armed,alarm)=>{
    change(s=>s.armed===armed&&s.alarm===alarm?s:{...s,armed,alarm,armingMode:armed?'Full set':'Unset',
     feedback:alarm?'3D building · Intruder alarm':armed?'3D building · Set':'3D building · Unset'},'sync-3d');
   };
   // The FINDR emulator uses a text helper for label fields without a physical picker.
   labelEditor=document.createElement('div');labelEditor.hidden=true;
   labelEditor.style.cssText='margin:6px auto;max-width:100%;color:white';
   const input=document.createElement('input'),save=document.createElement('button');
   input.type='text';input.autocomplete='off';input.setAttribute('aria-label','Zone name');
   input.style.cssText='padding:8px;border-radius:6px;max-width:60%;font:16px system-ui';
   save.type='button';save.textContent='Save name';
   save.style.cssText='margin-left:5px;padding:9px 6px;border-radius:6px;background:#9ff3d7;color:#092b34';
   labelEditor.append(input,save);
   input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();save.click()}};
   save.onclick=e=>{
    e.preventDefault();
    if(labelEditor.hidden)return;
    change(s=>model.nodes[s.editor?.nodeId]?.bind==='zoneName'?
     api.applyEmulatorEdit(model,api.setEmulatorText(model,s,input.value)):s);
   };
   face.after(labelEditor);
  },
  render(s){
   const view=api.emulatorView(model,s);
   if(labelEditor){
    const editor=s.editor,node=model.nodes[editor?.nodeId];
    labelEditor.hidden=!(document[Symbol.for('zoneSketch.findrStep')]&&node?.bind==='zoneName'&&editor?.kind==='text'&&!node.textMode);
    if(!labelEditor.hidden){
     const input=labelEditor.firstElementChild;
     input.maxLength=node.maxLength||32;input.value=editor.draft??'';
    }
   }
   return [keypadFace(model.profile,view.screen,s),s.feedback||view.screen.heading];
  },
  fixtures:model.roots.map(root=>[root.label,s=>api.setEmulatorRoot(model,s,root.id)]),
  press:(s,key)=>api.pressEmulatorKey(model,s,key)
 });
}
