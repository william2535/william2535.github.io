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
 const model=api.buildEmulatorModel(map,profile);
 practice({initial:api.createEmulatorState(model),channel:'zone-simulation-alert',
  render(s){
   const view=api.emulatorView(model,s);
   return [keypadFace(profile,view.screen,s),s.feedback||view.screen.heading];
  },
  fixtures:model.roots.map(root=>[root.label,s=>api.setEmulatorRoot(model,s,root.id)]),
  press:(s,key)=>api.pressEmulatorKey(model,s,key)
 });
}
