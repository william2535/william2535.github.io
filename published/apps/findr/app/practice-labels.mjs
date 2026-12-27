// A read-only projection. Never serialise a simulator, credentials or an assessment.
import './labels.js';
const fields=globalThis.FieldLabels;
const clean=x=>typeof x==='string'||Number.isFinite(x)?String(x).trim().replace(/\s+/g,' '):'';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const lcd=x=>clean(x).normalize('NFKD').toUpperCase().replace(/[\u0300-\u036f]/g,'').replace(/[^A-Z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const marker=(loop,address,zone)=>[loop?'L'+loop:'',address?'A'+address:''].filter(Boolean).join('')||(zone?'Z'+zone:'');
const brief=(name,tail,cap)=>{
 const ref=lcd(tail).slice(-cap),text=lcd(name),width=Math.max(0,cap-ref.length-1);
 let head=text.slice(0,width);
 if(text.length>width&&text[width]!==' '&&head.lastIndexOf(' ')>=Math.floor(width/2))head=head.slice(0,head.lastIndexOf(' '));
 return [head.trimEnd(),ref].filter(Boolean).join(' ');
};
// Only called when fitting an otherwise unnamed practice point. A typed label,
// including a deliberately cleared field, is never replaced on restore.
export function benchName(loop,address,room='Optical',cap=20,code='SD'){
 const id=marker(loop,address);
 const [row]=fields.plan([{id,reference:id,loop,address,room,type:code}]);
 return brief(room,row.ref,cap);
}
const typeName={mcp:'Manual call point',callpoint:'Manual call point','call-point':'Manual call point',sensor:'Sensor',interface:'Interface',smoke:'Smoke detector',heat:'Heat detector',sounder:'Sounder'};
export function directory(panel,points,{title=panel,note='',limit=null,zones=[],system='Fire',site='FINDR practice site'}={}){
 const seed=points.map(d=>({
  id:panel+'/'+d.id,panel,site,system,type:typeName[d.type]||clean(d.type)||'Device',room:clean(d.room),
  floor:clean(d.floor),zone:clean(d.zone),loop:clean(d.loop),address:clean(d.address),reference:clean(d.reference)
 }));
 const plan=fields.plan(seed),used=new Set(),seen=new Map();
 const liveNames=new Map(points.filter(p=>clean(p.label)).map(p=>[lcd(p.label),p.id]));
 const records=seed.map((r,i)=>{
  const d=points[i],p=plan[i],max=d.limit||limit,cap=max||16;
  const token=r.reference||(r.loop&&!r.address?'L'+r.loop+' '+p.ref:marker(r.loop,r.address,r.zone))||p.ref;
  const shortType=r.type.replace(/manual call point/i,'MCP').replace(/optical detector|smoke detector/i,'SD').replace(/heat detector/i,'HD').replace(/door contact/i,'DC');
  const stem=[r.room||r.floor,shortType].filter(Boolean).join(' ');
  let suggestion=brief(stem,token,cap),n=1;
  while(used.has(suggestion)||(liveNames.has(suggestion)&&liveNames.get(suggestion)!==d.id))suggestion=brief(stem,token+' '+(++n),cap);
  used.add(suggestion);
  const current=typeof d.label==='string'?d.label:null;
  const row={id:r.id,loop:r.loop||null,address:r.address||null,zone:r.zone||null,room:r.room||null,floor:r.floor||null,
    type:r.type,reference:r.reference||token,description:p.full.split(' · ').filter(x=>x!==panel).join(' · '),label:current,preview:suggestion,limit:max,
    status:clean(d.status),conflicts:[...p.conflicts]};
  if(max&&current?.length>max)row.conflicts.push('Longer than this exercise allows');
  if(current!==null&&!current.trim())row.conflicts.push('Empty label');
  if(current?.trim()){
   const name=current.trim().toUpperCase(),other=seen.get(name);
   if(other)for(const item of [row,other]){if(!item.conflicts.includes('Repeated label'))item.conflicts.push('Repeated label');}
   else seen.set(name,row);
  }
  return row;
 });
 const areaMap=new Map(zones.map(z=>[clean(z.id??z.number),typeof z.label==='string'?z.label:z.name]));
 for(const r of records)if(r.zone&&!areaMap.has(r.zone))areaMap.set(r.zone,null);
 const areas=Array.from(areaMap,([id,label])=>{
  const rooms=[...new Set(records.filter(r=>r.zone===id).map(r=>r.room).filter(Boolean))];
  return {id:panel+'/zone/'+id,zone:id,label:label??null,description:rooms.join(' / ')||label||'Zone '+id,preview:brief(rooms.join(' ')||label,'Z'+id,limit||16)};
 });
 return {id:panel,title,site,system,note,zones:areas,devices:records};
}
export function keypadDirectory(model,state){
 const editor=Object.values(model.nodes).find(n=>n.bind==='zoneName'&&n.maxLength);
 const cap=editor?.maxLength||null;
 const note=cap?'Zone text · '+cap+' characters in this exercise. Edit on the simulated keypad.':
  'FINDR previews only. This exercise has no free-text zone editor.';
 return directory(model.id,model.profile.zones.map(z=>{
  const room=z.name.replace(/\b(PIR|CONTACT|SMOKE|MONITOR)\b/ig,'').trim();
  const type=/pir|KX10DP/i.test(z.name)?'PIR':/contact/i.test(z.name)?'Door contact':/smoke/i.test(z.name)?'Smoke detector':'Input';
  return {id:z.address,zone:z.address,room:/^demo\b/i.test(room)?'':room,type,label:state.zoneNames[z.address],status:state.zoneTypes[z.address]};
 }),{title:model.profile.title,system:'Intruder',limit:cap,note,zones:model.profile.zones.map(z=>({id:z.address,label:state.zoneNames[z.address]}))});
}
export function nativeDirectory(id,m,s,rows=[]){
 if(id==='gent-vigilon'||id==='gent-nano'){
  const classic=id==='gent-vigilon';
  return directory(id,m.fixture.devices.map(d=>{
   const area=m.zones[d.zone],description=d.label.replace(/\b(GROUND FLOOR|FIRST FLOOR|OPTICAL|SENSOR|INTERFACE|MCP|ALARM|SOUNDER|DEMO)\b/ig,'').trim();
   return {id:d.id,loop:d.loop,address:d.address,type:d.type,zone:area?.number,room:description,
     floor:/first floor/i.test(area?.label)?'First floor':/ground floor/i.test(area?.label)?'Ground floor':'',
     label:s.labels?.devices[d.id]??d.label,limit:classic?(d.type==='mcp'?28:32):null};
  }),{title:classic?'Gent Vigilon':'Gent Nano',note:classic?'Use the panel label menu, then Save. 28 characters for call points and 32 for other devices.':'Read-only fixture. Short names are FINDR previews.',
    zones:m.fixture.zones.map(z=>({id:z.number,label:s.labels?.zones[z.id]??z.label}))});
 }
 if(id==='ctec-xfp')return directory(id+'-'+m.variant,s.devices.map(d=>({id:d.id,loop:d.loop,address:d.address,zone:d.zone,type:d.type,label:d.location,room:d.benchDevice?'':d.location?.replace(/^Training | (detector|sounder)$/ig,'')})),{title:'C-TEC XFP · '+m.variant,note:'Learned points. Short names are FINDR previews.'});
 if(id==='minerva-mx')return directory(id,s.devices.map(d=>({id:d.id,loop:d.loop,address:d.address,type:d.kind==='callpoint'?'Manual call point':d.type+' detector',label:d.text,zone:d.zone})),{title:'Minerva MX / MX2',zones:Object.entries(s.texts.zone).map(([id,label])=>({id,label})),note:'Applied point text only. Confirm text changes and complete the simulated restart.'});
 const circuitNames=id==='fike-twinflex'?(m.data??m).fixture.zoneNames.map((label,i)=>({id:i+1,label})):m.zones.map(z=>({id:z.number,label:z.label}));
 return directory(id,rows.map(d=>({id:d.id??d.zone+'-'+d.number,zone:clean(d.zone).replace(/^Z/i,''),type:d.type,room:id==='fike-twinflex'?circuitNames[d.zone-1]?.label:'',reference:'Z'+clean(d.zone).replace(/^Z/i,'')+'D'+d.number})),{title:m.title||m.data?.title||id,zones:circuitNames,
 note:'Circuit indicators only. Individual numbers are local practice references.'});
}
export function exportSite(panels){
 return {format:'findr-fictional-site',version:1,labelsVersion:fields.version,fictional:true,panels};
}
const cacheKey='findr-fictional-panel-selection-v1';
const openIds=new Set();
function pending(){
 try{const selected=JSON.parse(sessionStorage.getItem(cacheKey)||'{}');return selected&&typeof selected==='object'&&!Array.isArray(selected)?selected:{};}catch{return {};}
}
function download(panels){
 const file=new Blob([JSON.stringify(exportSite(panels),null,2)],{type:'application/json'});
 const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download='FINDR-practice-site.json';
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
}
function actions(el,record){
 const saved=pending();delete saved[record.id];
 const n=Object.keys(saved).length;
 el.innerHTML='<button type="button" data-dir="export">Export panel</button><button type="button" data-dir="include">Add to site</button>'+
  (n?'<button type="button" data-dir="site">Export '+(n+1)+' panels</button>':'')+
  (Object.keys(pending()).length?'<button type="button" data-dir="clear">Clear selection</button>':'');
}
function body(record,course){
 const cells=record.devices.map(r=>'<li><div><small>'+esc([r.reference,r.zone?'Zone '+r.zone:'',r.status].filter(Boolean).join(' · '))+'</small><strong>'+esc(r.label??r.preview)+'</strong></div><span>'+esc(r.description)+'</span>'+
   (r.label&&r.preview!==r.label?'<small>LCD preview · '+esc(r.preview)+'</small>':'')+
   (r.conflicts.length?'<b>'+esc(r.conflicts.join(' · '))+'</b>':'')+'</li>').join('');
 const areas=record.zones.map(r=>'<li><strong>'+esc('Zone '+r.zone)+'</strong><span>'+esc(r.label||r.description)+'</span>'+(r.label?'<small>LCD preview · '+esc(r.preview)+'</small>':'')+'</li>').join('');
 return '<p>'+esc(record.title)+' · Fictional only</p><small>'+esc(course?'Course example. Standalone changes stay separate.':record.note)+'</small>'+
  '<div class="fd-list"><ul>'+cells+'</ul>'+(areas&&record.system!=='Intruder'?'<h4>Zones</h4><ul>'+areas+'</ul>':'')+'</div>'+
  (course?'':'<div class="fd-actions"></div><small role="status">Add this snapshot, then open another panel in this tab to export both.</small>');
}
// Populate the list only on opening. No global click handler on the simulator.
if(typeof customElements!=='undefined'&&!customElements.get('findr-directory')){
 customElements.define('findr-directory',class extends HTMLElement{
  connectedCallback(){
   if(this.shadowRoot)return;
   const attr=this.getAttribute('data-record');if(!attr)return;
   const data=JSON.parse(attr),course=this.hasAttribute('data-course'),id=(course?'course:':'panel:')+data.id;
   const root=this.attachShadow({mode:'open'});
   root.innerHTML='<style>:host{display:block;margin:10px 0;color:inherit;text-align:left;font:normal 15px/1.42 system-ui;overflow-wrap:anywhere}details{border:1px solid #7997ad66;border-radius:15px;padding:0 14px 4px;background:#8daac20b}summary{cursor:pointer;min-height:46px;line-height:46px;font-weight:650}p,h4{margin:4px 0}small{display:block;opacity:.84;font-size:13px}li div small{color:#61c8b7;font-weight:650}li div{padding-bottom:3px}li strong{font-size:16px}ul{list-style:none;padding:0;margin:0}.fd-list{max-height:min(45vh,480px);overflow:auto;margin:12px 0}li{border-top:1px solid #8ca8c244;padding:9px 2px}strong{display:block;color:inherit;letter-spacing:.02em}b{color:#ef9639}span{font-size:14px}.fd-actions{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}button{min-height:44px;border-radius:12px;border:1px solid #819ebb66;background:transparent;color:inherit;padding:9px 13px;cursor:pointer;font:inherit;font-weight:650}button:first-child{background:#91e9cf;color:#102129}</style><details><summary>Site labels · '+(data.devices.length?data.devices.length+(data.devices.length===1?' point':' points'):data.zones.length+' zones')+'</summary><section></section></details>';
   const details=root.querySelector('details'),box=root.querySelector('section');
   const show=()=>{if(!box.childNodes.length)box.innerHTML=body(data,course);if(!course)actions(box.querySelector('.fd-actions'),data);};
   if(openIds.has(id)){details.open=true;show();}
   details.ontoggle=()=>{if(!this.isConnected)return;if(details.open){openIds.add(id);show();}else openIds.delete(id);};
   box.onclick=e=>{
    const action=e.target.dataset.dir;if(!action)return;
    const saved=pending();saved[data.id]=data;
    if(action==='export'||action==='site'){download(action==='site'?Object.values(saved):[data]);return;}
    const status=box.querySelector('[role=status]');
    try{
     if(action==='include')sessionStorage.setItem(cacheKey,JSON.stringify(saved));else sessionStorage.removeItem(cacheKey);
     status.textContent=action==='include'?'Snapshot added. Open another practice panel in this tab.':'Selection cleared.';
     actions(box.querySelector('.fd-actions'),data);
    }catch{status.textContent='Storage is unavailable. Export this panel separately.';}
   };
  }
 });
}
export function register(record,course=false){
 if(!record)return '';
 return '<findr-directory data-record="'+esc(JSON.stringify(record))+'"'+(course?' data-course':'')+'></findr-directory>';
}
