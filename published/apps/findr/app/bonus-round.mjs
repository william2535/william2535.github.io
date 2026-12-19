export const PICK_MS=5000,EASY_MS=60000,EASY_TASKS=2;
export const bonusPrize=(mode,index)=>mode==='easy'&&[EASY_TASKS,5].includes(index)?5000:mode==='hard'?({5:10000,10:20000,15:40000}[index]??0):0;
const phases=new Set(['choose','loading','play','checkpoint','failed','paid']);
export function validBonusTrial(r){
 return !!r&&typeof r==='object'&&/^[a-f0-9-]{36}$/.test(r.id??'')&&phases.has(r.phase)&&
  ['','easy','hard'].includes(r.mode)&&Number.isSafeInteger(r.deadline)&&r.deadline>=0&&
  Number.isInteger(r.index)&&r.index>=0&&r.index<=15&&
  Array.isArray(r.taskIds)&&r.taskIds.length<=15&&new Set(r.taskIds).size===r.taskIds.length&&r.taskIds.every(id=>typeof id==='string'&&/^[\w-]{1,120}$/.test(id))&&
  Array.isArray(r.keys)&&r.keys.length<=400&&r.keys.every(k=>typeof k==='string'&&k.length<=120)&&
  Number.isInteger(r.target)&&(r.mode==='easy'?[EASY_TASKS,5]:[5,10,15]).includes(r.target)&&
  (r.phase==='choose'?r.mode===''&&r.index===0&&r.deadline>0:r.mode!=='')&&
  (!['play','checkpoint','paid'].includes(r.phase)||r.taskIds.length===(r.mode==='easy'?r.target:15)&&r.index<=r.target)&&
  (r.phase!=='play'||r.index<r.target&&(r.mode==='hard'||r.deadline>0))&&
  (r.phase!=='checkpoint'||r.mode==='hard'&&r.index===r.target&&[5,10].includes(r.index))&&
  (r.phase!=='paid'||r.index===r.target&&bonusPrize(r.mode,r.index)>0)&&
  (r.phase!=='failed'||['time','wrong','quit'].includes(r.reason));
}
export const newChoice=(id,now)=>({id,phase:'choose',mode:'',deadline:now+PICK_MS,index:0,target:5,taskIds:[],keys:[]});
export function stepBonus(r,action,now,data={}){
 if(!validBonusTrial(r))throw Error('The saved Bonus Lab run could not be reopened.');
 const failed=reason=>({...r,phase:'failed',reason,keys:[]});
 const finish=x=>({...x,phase:'paid',keys:[]});
 switch(action){
  case 'choose':
   if(r.phase==='choose'){
    const mode=data.mode==='hard'&&(data.pressedAt??now)<r.deadline?'hard':'easy';
    return {...r,phase:'loading',mode,target:mode==='easy'?EASY_TASKS:5,deadline:0};
   }
   break;
  case 'ready':
   if(r.phase==='loading'&&Array.isArray(data.ids)&&data.ids.length===(r.mode==='hard'?15:r.target))
    return {...r,phase:'play',taskIds:data.ids,deadline:r.mode==='easy'?now+EASY_MS:0};
   break;
  case 'expire':
   if(r.phase==='play'&&r.mode==='easy'&&now>=r.deadline)return failed('time');
   break;
  case 'quit':
   if(['play','checkpoint','loading'].includes(r.phase))return failed('quit');
   break;
  case 'key':
   if(r.phase!=='play')break;
   if(r.mode==='easy'&&data.pressedAt>=r.deadline)return failed('time');
   if(r.mode==='hard'&&!data.correct)return failed('wrong');
   if(!data.pass){
    if(r.keys.length>=400)throw Error('Too many inputs on this task. End the run and try another bonus.');
    return {...r,keys:[...r.keys,data.key]};
   }
   const next={...r,index:r.index+1,keys:[]};
   if(next.index<r.target)return next;
   if(r.mode==='easy'||next.index===15)return finish(next);
   return {...next,phase:'checkpoint'};
  case 'bank':
   if(r.phase==='checkpoint')return finish(r);
   break;
  case 'double':
   if(r.phase==='checkpoint')return {...r,phase:'play',target:r.index+5};
   break;
 }
 return r;
}
