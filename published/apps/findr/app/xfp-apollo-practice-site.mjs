// Built-in Apollo XP95 practice topology only. No manufacturer backup reader,
// equipment access or enrollment.
export const xfpCollege=Object.freeze({
 id:'findr-xfp-college-v1',panel:'college-xfp32-1',point:'college-xfp32-1/2:18',
 device:'2:18',loop:2,address:18,zone:5,location:'College library optical detector'
});
export function makeXfpCollege(model){
 if(model.id!=='xfp'||model.variant!=='32'||model.part!=='XFP502/X'||model.fixture.protocol!=='Apollo XP95')throw Error('College practice requires the 32-zone XFP502/X Apollo fixture.');
 const children={root1:['fault-events','alarm-counter'],root2:['fault-events','event-log'], 'event-log':['history']};
 const nodesById={...model.nodesById};
 for(const [id,items] of Object.entries(children))nodesById[id]={...nodesById[id],children:items};
 return {...model,nodesById,fixture:{...model.fixture,practiceSiteId:xfpCollege.id,practicePoint:xfpCollege.device,site:'FINDR COLLEGE',
  devices:[
   {id:'1:18',loop:1,address:18,zone:1,type:'Optical detector',input:true,location:'College reception optical detector'},
   {id:xfpCollege.device,loop:xfpCollege.loop,address:xfpCollege.address,zone:xfpCollege.zone,type:'Optical detector',input:true,location:xfpCollege.location},
   {id:'2:21',loop:2,address:21,zone:5,type:'Manual call point',input:true,location:'College library exit'}
  ]}};
}

export const xfpCollegeStorageKey='findr-xfp-college-transitions-v1';
export function collegeTransitions(value){
 if(value?.site!==xfpCollege.id||value?.point!==xfpCollege.point||!Array.isArray(value.events))return [];
 const events=value.events.slice(-60);
 if(events.some((state,i)=>typeof state!=='boolean'||(i>0&&state===events[i-1])))return [];
 if(events[0]===false)events.shift();
 return events;
}
export function recordCollegeInput(value,missing){
 const events=collegeTransitions(value);
 if(typeof missing==='boolean'&&missing!==(events.at(-1)??false))events.push(missing);
 return {site:xfpCollege.id,point:xfpCollege.point,events:events.slice(-60)};
}
