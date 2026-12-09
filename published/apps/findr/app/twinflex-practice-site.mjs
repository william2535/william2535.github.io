// Fictional two-wire circuit only. No individual device address or live
// connection is inferred from a conventional TWINFLEX zone.
export const twinflexStudio=Object.freeze({id:'findr-twinflex-studio-v1',panel:'studio-twinflex-1',
 zone:6,point:'studio-twinflex-1/Z6',label:'Studio editing room'});
export function makeTwinflexStudio(source){
 if(source.id!=='twinflex'||source.fixture.zoneNames.length!==8)throw Error('Studio practice needs the eight-zone TWINFLEXpro².');
 return {...source,fixture:{...source.fixture,practiceSiteId:twinflexStudio.id,label:'FINDR STUDIO',
   zoneNames:source.fixture.zoneNames.map((name,i)=>i+1===twinflexStudio.zone?twinflexStudio.label:'Studio zone '+(i+1))}};
}

export const twinflexStudioStorageKey='findr-twinflex-studio-transitions-v1';
export function studioTransitions(value){
 if(value?.site!==twinflexStudio.id||value?.point!==twinflexStudio.point||!Array.isArray(value.events))return [];
 const events=value.events.slice(-60);
 if(events.some((state,i)=>typeof state!=='boolean'||(i>0&&state===events[i-1])))return [];
 if(events[0]===false)events.shift();
 return events;
}
export function recordStudioInput(value,fault){
 const events=studioTransitions(value);
 if(typeof fault==='boolean'&&fault!==(events.at(-1)??false))events.push(fault);
 return {site:twinflexStudio.id,point:twinflexStudio.point,events:events.slice(-60)};
}
export function restrictStudioMenus(model){
 const routes={root:['events','logs'],events:['events-faults'],logs:['log-all','log-fault']};
 const children=new Map(model.children);
 for(const [id,ids] of Object.entries(routes))children.set(id,(children.get(id)||[]).filter(node=>ids.includes(node.id)));
 return {...model,children};
}
