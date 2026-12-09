// Fixed fictional MX/MX2 topology for an offline exercise only.
export const minervaGallery=Object.freeze({id:'findr-minerva-gallery-v1',panel:'gallery-mx2-1',point:'gallery-mx2-1/B019',
  device:'B019',loop:'B',address:19,zone:2,label:'Gallery store detector'});
export function makeMinervaGallery(model){
 if(model.variant!=='mx2')throw Error('The Gallery practice fixture uses the MX2 fascia.');
 const devices=[
  {id:'A019',loop:'A',address:19,zone:1,type:'801PH',text:'Gallery entrance detector',input:'Normal',output:'Off',kind:'detector'},
  {id:minervaGallery.device,loop:'B',address:19,zone:2,type:'801H',text:minervaGallery.label,input:'Normal',output:'Off',kind:'detector'},
  {id:'B020',loop:'B',address:20,zone:2,type:'CP820',text:'Gallery exit callpoint',input:'Normal',output:'Off',kind:'callpoint'}
 ];
 const routes={main:['status','event-log','view-print'],status:['status-point'],
   'status-point':['status-point-loop'],'event-log':['event-view','event-filter'],'view-print':['faults']};
 const menus={...model.menus},nodes={...model.nodes};
 for(const [id,targets] of Object.entries(routes)){
   const menu=menus[id];if(!menu)throw Error('The Gallery fixture requires the documented '+id+' route.');
   menus[id]=nodes[id]={...menu,entries:menu.entries.filter(entry=>targets.includes(entry.target))};
 }
 return {...model,menus,nodes,standaloneDemo:false,practiceSite:{...minervaGallery,devices,siteLabel:'FINDR Gallery',
   zones:{1:'Gallery entrance',2:'Gallery stores'},sectors:{1:'Gallery'} }};
}

export const galleryStorageKey='findr-minerva-gallery-transitions-v1';
export function galleryTransitions(value){
 if(value?.site!==minervaGallery.id||value?.point!==minervaGallery.point||!Array.isArray(value.events))return [];
 const events=value.events.slice(-60);
 if(events.some((state,i)=>typeof state!=='boolean'||(i>0&&state===events[i-1])))return [];
 if(events[0]===false)events.shift();
 return events;
}
export function recordGalleryInput(value,fault){
 const events=galleryTransitions(value);
 if(typeof fault==='boolean'&&fault!==(events.at(-1)??false))events.push(fault);
 return {site:minervaGallery.id,point:minervaGallery.point,events:events.slice(-60)};
}
export function gallerySeed(model,benchState){
 if(model.practiceSite?.id!==minervaGallery.id)throw Error('The built-in Gallery fixture is required.');
 const devices=structuredClone(model.practiceSite.devices);
 return {...benchState,devices,texts:{...benchState.texts,panel:model.practiceSite.siteLabel,
   zone:{...model.practiceSite.zones},sector:{...model.practiceSite.sectors},point:Object.fromEntries(devices.map(device=>[device.id,device.text]))}};
}
