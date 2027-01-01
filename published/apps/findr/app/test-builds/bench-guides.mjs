import {conditionalGuides} from './bench-conditional.mjs?findr_release=0.47.101';
import {conditionalB} from './bench-conditional-b.mjs';
import {benchA} from './bench-guides-a.mjs?findr_release=0.47.87';
import {benchB} from './bench-guides-b.mjs?findr_release=0.47.98';

const routes={...benchA,...benchB};
// Match the screen and cursor, not the contents of the user's practice site.
// Compute paths on a fresh model only. The live panel only sees the learner's keys.
function position(t,s){
 const v=t.view(s);
 return JSON.stringify([s.role,s.screen,s.mode,s.page,s.cursor,s.selection,s.selected,s.index,
  s.row,s.pick,s.statusPage,s.choice,s.filter,s.field,s.groupPick,s.mainPick,
  s.query,s.time,s.number,s.command,s.detailView,s.item,
  s.level,s.digits,s.entry,s.buffer,s.input,s.step,s.menu,v.screen,v.title,v.cursor,v.selected,t.guidePosition?.(s)]);
}
export function benchGuides(t,s){
 const tasks=t.guideRoutes?t.guideRoutes(s):routes[t.id];
 if(!tasks)return [...conditionalGuides(t,s),...conditionalB(t,s)];
 const here=position(t,s),fresh=t.guideInitialState?t.guideInitialState(s):t.initialState(),home=position(t,fresh);
 return tasks.flatMap((task,i)=>{
  if(!task)return [];
  const [title,path,keywords,end]=task;
  const keys=path.split(' ');
  let start=here===home?0:-1;
  if(start<0){
   let shadow=fresh;
   for(let j=0;j<keys.length-1;j++){
    shadow=t.press(shadow,keys[j]);
    if(position(t,shadow)===here){start=j+1;break;}
   }
  }
  if(start<0)return [];
  const first=t.controls.find(k=>k.id===keys[start]);
  return [{id:'bench-'+i,title,keywords,detail:first?.label?'Start with '+first.label:'Follow the highlighted controls.',
   keys:keys.slice(start),...(end?{end}:{})}];
 });
}
