// Only the current display is interactive. Each tap is routed through real
// panel buttons so the simulator retains control of access and confirmation.
const words=['zero','one','two','three','four','five','six','seven','eight','nine'];
const move=(n,prev,next)=>Array(Math.abs(n)).fill(n<0?prev:next);

// MxPro has uneven rows. Move vertically following the keypad's nearest
// column rule, then move across the destination row.
function gridKeys(matrix,[r,c],row,col){
 const keys=move(row-r,'up','down');
 while(r!==row){
  r+=Math.sign(row-r);
  const valid=matrix[r].map((v,i)=>v?i:-1).filter(i=>i>=0);
  c=valid.reduce((a,b)=>Math.abs(b-c)<Math.abs(a-c)?b:a);
 }
 return [...keys,...move(col-c,'left','right')];
}
export function panelMenu(t,s,v){
 const id=t.id,screen=s.screen,items=[],actions=[];
 const action=(label,key)=>actions.push({label,keys:[key]});
 const item=(label,keys,index,selected=false)=>items.push({label,keys,index,selected});
 const back=key=>action('‹ Back',key);
 let selector='p',hint='',title=v.title;
 function rows(accept,cancel,prev='up',next='down'){
  if(!Number.isInteger(v.selectedRow)||v.selectedRow<0)return;
  v.lines.forEach((label,i)=>{
   const delta=i-v.selectedRow;
   const keys=prev?move(delta,prev,next):Array((delta+v.lines.length)%v.lines.length).fill(next);
   item(label,delta?keys:[accept],i,!delta);
  });
  back(cancel);
 }
 if(s.findrNativeAccess){
  const {ok,back:cancel,digits}=t.nativeAccessSpec;
  title='FINDR practice codes';
  hint=digits?'Type a code on the keypad, then confirm.':'Use + and − to change a digit, then Cycle to move on.';
  action('Cancel',cancel);action('Confirm',ok);
  return {title,hint,items,actions,codes:t.nativeAccessChoices.filter(x=>s.findrNativeAccess.mode!=='engineer'||x.id==='al3')};
 }
 if(id==='mxpro4'||id==='mxpro5'){
  if(v.matrix){
   selector='.mx-menu > span, .mx4-matrix > span';
   let index=0;
   v.matrix.forEach((row,r)=>row.forEach((label,c)=>{
    if(label){
     const keys=gridKeys(v.matrix,v.selected,r,c);
     item(label,keys.length?keys:['enter'],index,!keys.length);
    }
    index++;
   }));
   back('esc');
  }else if(screen==='home')action('Open menu','menu');
  else if(screen==='buzzerTest'){back('esc');action('Check again','enter');}
  else if(['displayTest','faultDetail','counter','viewPointDetail','browseDetail','softwareDetails'].includes(screen))back('esc');
  else if(['viewZones','viewPoints','viewZoneText','viewReport','panelReport','browseZones','browsePoint',
           'localHardware','networkHardware','networkCircuits','network'].includes(screen)){
   back('esc');
   if(!['viewZoneText','browsePoint'].includes(screen)&&(screen!=='viewReport'||s.report==='NETWORK')){
    action('↑','up');action('↓','down');
   }
   if(['viewZones','viewZoneText','networkHardware'].includes(screen)||
      screen==='browseZones'&&s.browse!=='WARNINGS'||screen==='browsePoint'&&s.browse!=='INPUTS'||
      screen==='viewPoints'&&s.report==='INPUTS')action('Details ›','right');
  }
  else if(['faultZones','faultInputs','testZones','events'].includes(screen)){
   back('esc');action('↑','up');action('↓','down');
   if(screen==='testZones')action('Toggle zone','enter');
   if(['faultZones','faultInputs'].includes(screen))action('Details ›','right');
  }else if(screen==='commissionPrompt'){back('esc');action('Practice login','enter');}
 }else if(id==='morley-dimension-dx'&&v.options){
  selector='.d20-options > span';
  v.options.forEach(([n,label],i)=>item(n+' · '+label,[words[n]],i));
  back('back');
  if(v.page)action(v.page===1?'More ↓':'Previous ↑',v.page===1?'down':'up');
 }else if(id==='morley-dimension-dx'&&['volts','version','log','devices','disabled','service','count','ledTest','lcdTest'].includes(screen)){
  back('back');
  if(['ledTest','lcdTest'].includes(screen))action('Next','enter');
  if(['volts','log','devices'].includes(screen)){action('↑','up');action('↓','down');}
 }else if(id==='notifier-pearl'){
  if(screen==='status'&&s.role==='al2')action('Open menu','select');
  else if(['buzzer-test','lcd-start','lcd-pattern','led-test','count','log','detail'].includes(screen)){
   back('back');
   if(screen==='led-test')action('Next','select');
   if(screen==='lcd-start')action('Start','select');
   if(screen==='lcd-pattern')action('Invert','down');
   if(screen==='log'){action('↑','up');action('↓','down');action('Details','select');}
  }else if(v.lines.every(x=>/^\d+:/.test(x))||screen==='view')rows('select','back');
 }else if(id==='notifier-id3000'){
  if(screen==='status'&&s.role!=='al1')action('Open menu','change-tabs');
  else if(v.rows&&'moreAbove' in v){
   selector='.id3-rows > p';
   rows('select','back','older','newer');
   if(v.moreAbove)action('↑','older');
   if(v.moreBelow)action('↓','newer');
  }
 }else if(id==='notifier-id2000'){
  if(screen==='status'&&s.role==='al2')action('Open menu','select');
  else if(v.choices){
   selector='.id2-options > span';
   v.choices.forEach(([num,label],i)=>item(num+' · '+label,i===v.pick?['select']:move(i-v.pick,'up','down'),i,i===v.pick));
   back('back');
  }
 }else if(id==='gent-sentri-one'){
  if(screen==='status'&&v.legend?.[0])action('Open menu','menu-select');
  else if(v.legend?.[0]==='Select'&&Number.isInteger(v.selectedRow)){
   selector='.sentri-rows > p';
   if(screen==='weekly-menu'){item(v.lines[0],['menu-select'],0,true);back('quit');}
   else if(!['weekly-confirm','weekly-active'].includes(screen))rows('menu-select','quit',null,'cycle');
  }
  else if(v.legend?.[1]==='Back'||screen?.endsWith('-log'))back('quit');
 }else if(id==='fike-duonet'&&screen?.startsWith('display-'))back('esc');
 else if(id==='fike-duonet'&&v.lines.every(x=>/^\d+\. /.test(x))){
  rows('enter','esc');
 }else if(id==='c-tec-cast-xfp'&&['menu','log','engineer','disabledDeviceMenu','commission','addresses'].includes(screen)){
  rows('accept','back');action('↑','up');action('↓','down');
 }else if(id==='protec-6300'&&s.role==='user'){
  if(['main','advanced','isolation','printer'].includes(screen)){
   item(v.current,['select'],v.selectedRow,true);back('menu');
   action('Previous','previous');action('Next','next');
  }else if(screen==='normal')action('Open menu','menu');
  else if(['faults','disablements','log','count'].includes(screen)){
   back('menu');action('Previous','previous');action('Next','next');
  }
 }else if(id==='protec-6100'&&s.role!=='al1'){
  if(screen==='menu'){
   item(v.current,['enter'],1,true);action('Previous','left');action('Next','right');
  }else if(['normal','disabled','startup-faults','zone-fault'].includes(screen))action('Open menu','enter');
  else if(['faults','disablements','fire-log','general-log','count'].includes(screen))back('enter');
 }
 if(!items.length&&!actions.length)return null;
 if(items.length>1&&items.some(x=>x.selected))hint='Tap to highlight, then tap the highlighted choice to select.';
 const notice=s.feedback||s.engNotice||s.reportNote||(v.referenceOnly?'Reference only. No changes can be made here.':'');
 return {title,hint,items,actions,selector,notice};
}

function node(tag,text){
 const el=document.createElement(tag);el.textContent=text;return el;
}
export function paintPanelMenu(root,lcd,t,s,v){
 const board=lcd.closest('.board'),caption=board?.querySelector('[data-cursor-label]');
 if(!caption)return;
 let panel=board.querySelector('.lcd-choices');
 const menu=panelMenu(t,s,v);
 if(!menu){
  if(panel){panel.remove();caption.hidden=false;}
  return;
 }
 if(!panel){
  panel=node('section','');panel.className='lcd-choices';caption.after(panel);
 }
 const focused=panel.contains(document.activeElement)?document.activeElement.dataset.pick:null;
 panel.replaceChildren();
 panel.setAttribute('aria-label','Panel controls · '+menu.title);
 caption.hidden=!!menu.codes||!!menu.items.length;
 const control=id=>board.querySelector('button[data-key="'+id+'"]');
 const available=b=>b&&!b.disabled&&b.getAttribute('aria-disabled')!=='true'&&!b.closest('[hidden],[inert]');
 const run=(el,choice)=>{
  const returnFocus=el===document.activeElement;
  for(const key of choice.keys){
   // During guided practice keep each prompted press separate.
   const guide=choice.keys.length>1&&root.querySelector('[data-fqr-next=true]');
   if(guide&&guide!==control(key)){guide.focus({preventScroll:true});return;}
   const b=control(key);
   if(!available(b)||!lcd.isConnected)break;
   b.click();
  }
  if(returnFocus){
   const next=board.querySelector('.lcd-choices [aria-current="true"]')||board.querySelector('.lcd-picks button:not(:disabled)');
   (next||control(choice.keys.at(-1)))?.focus({preventScroll:true});
  }
 };
 const tools=node('div','');
 tools.className='lcd-tools';
 function button(choice){
  const b=node('button',choice.label);
  b.type='button';b.dataset.pick=choice.label;
  if(choice.label==='↑'||choice.label==='↓')b.setAttribute('aria-label',choice.label==='↑'?'Up':'Down');
  if(choice.selected)b.setAttribute('aria-current','true');
  b.disabled=!available(control(choice.keys[0]));
  b.onclick=()=>run(b,choice);
  return b;
 }
 if(menu.codes||menu.items.length)panel.append(node('strong',menu.title));
 if(menu.codes){
  for(const role of menu.codes){
   const row=node('div',role.label);row.className='lcd-code';
   row.append(node('kbd',role.code));panel.append(row);
  }
 }
 if(menu.notice){
  const notice=node('small',menu.notice);notice.setAttribute('role','status');panel.append(notice);
 }else if(menu.hint)panel.append(node('small',menu.hint));
 if(menu.items.length){
  const group=node('div','');group.className='lcd-picks';
  const cells=lcd.querySelectorAll(menu.selector);
  for(const choice of menu.items){
   const b=button(choice);group.append(b);
   // The larger buttons provide equivalent keyboard and screen reader targets.
   const cell=cells[choice.index];
   if(cell&&!b.disabled&&cell.textContent.trim()){
    cell.classList.add('lcd-tappable');cell.onclick=()=>b.click();
   }
  }
  panel.append(group);
 }
 for(const a of menu.actions)tools.append(button(a));
 if(tools.childElementCount)panel.append(tools);
 if(focused)Array.from(panel.querySelectorAll('button')).find(b=>b.dataset.pick===focused)?.focus({preventScroll:true});
}
