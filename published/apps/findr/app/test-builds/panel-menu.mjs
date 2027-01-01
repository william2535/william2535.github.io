// Each keyboard event operates just one existing key. Nothing listens to
// the display and only the cabinet's own button handler changes panel state.
const directions={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'};
const panels={
 'fike-duonet':['.duo-case',{...directions,Enter:'enter',Escape:'esc'}],
 'gent-sentri-one':['.sentri-case',{'+':'plus','-':'minus',ArrowUp:'plus',ArrowDown:'minus',ArrowRight:'cycle',Enter:'menu-select',Escape:'quit'}],
 'c-tec-cast-xfp':['.xfp-case',{ArrowUp:'up',ArrowDown:'down',Enter:'accept',Escape:'back',m:'menu',i:'info'}],
 'advanced-go':['.cabinet',{...directions,Enter:'enter',Escape:'esc',m:'menu'}],
 'kentec-syncro-as':['.cabinet',{...directions,Enter:'enter',Escape:'exit',m:'menu',h:'help'}],
 'ems-firecell-radio-hub-rev3':['.cabinet',{ArrowLeft:'prev',ArrowRight:'next',Enter:'push',Escape:'back'}],
 'galaxy-flex-v3':['.cabinet',{a:'a',b:'b',Enter:'ent',Escape:'esc','*':'star','#':'hash'}],
 'morley-ias-zx5se':['.cabinet',{ArrowLeft:'left',ArrowRight:'right',Enter:'enter',y:'yes',n:'no'}],
 'dsc-powerseries-neo-hs2032':['.cabinet',{ArrowLeft:'prev',ArrowRight:'next','*':'star','#':'hash'}]
};
export function cabinetKey(id,key){
 const bindings=panels[id]?.[1];
 if(!bindings)return null;
 if(/^\d$/.test(key)){
  if(id==='fike-duonet')return key==='0'?null:'digit-'+key;
  return ['advanced-go','galaxy-flex-v3','morley-ias-zx5se','dsc-powerseries-neo-hs2032'].includes(id)?key:null;
 }
 const name=key.length===1?key.toLowerCase():key;
 return Object.hasOwn(bindings,name)?bindings[name]:null;
}
export function bindCabinetKeys(root,id){
 const config=panels[id];
 if(!config)return;
 const cabinet=root.querySelector('.board '+config[0]);
 if(!cabinet)return;
 cabinet.tabIndex=0;
 cabinet.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.isComposing||e.target.isContentEditable||
     e.target.closest('input,textarea,select')||(e.key==='Enter'&&e.target.closest('button')))return;
  const key=cabinetKey(id,e.key);
  if(!key)return;
  const button=cabinet.querySelector('button[data-key="'+key+'"]');
  if(!button||button.disabled||button.getAttribute('aria-disabled')==='true'||button.closest('[hidden],[inert]'))return;
  e.preventDefault();
  if(!e.repeat||e.key.startsWith('Arrow'))button.click();
 });
}

// Preserve site scenarios, but do not offer a second way to open menus.
const jumps={
 'morley-dimension-dx':['demo-menu'],
 'morley-dx-connexion':['open-view'],
 'haes-esprit':['open-report'],
 'notifier-id2000':['open-log'],
 'notifier-id3000':['open-log'],
 'notifier-pearl':['open-view'],
 'fike-duonet':['event-log','supervisor-demo'],
 'protec-6100':['demo-menu','fire-log','general-log','demo-empty'],
 'protec-6300':['demo-log']
};
export const isMenuJump=(model,key)=>jumps[model]?.includes(key)??false;
