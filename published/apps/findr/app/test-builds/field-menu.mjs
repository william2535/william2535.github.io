// Only the choices visible on the current display can be tapped. Route each
// tap through the normal keys so access, confirmations and guides still apply.
const movement=(distance,previous='up',next='down')=>Array(Math.abs(distance)).fill(distance<0?previous:next);
export function displayChoices(t,s,v){
 const rows=[];
 const item=(label,...keys)=>({label,keys});
 const line=(...cells)=>rows.push(cells);
 const text=label=>line({label});
 const back=(key,label='Back')=>item('‹ '+label,key);
 const plain=()=>v.lines.forEach(text);
 const title=v.title;
 let footer=[];
 switch(t.id){
  case 'advanced-go':{
   if(v.choices){
    const {labels,columns,cursor}=v.choices;
    for(let i=0;i<labels.length;i+=columns){
     line(...labels.slice(i,i+columns).map((label,j)=>({
      ...item(label,...movement(i+j-cursor,'left','right'),'enter'),current:i+j===cursor
     })));
    }
    if(s.notice)text(s.notice);
   }else if(v.selectedRow>=0&&!s.digits){
    const open=['inputs','outputs','test-output'].includes(s.screen)?'right':
     ['walk','range','off-inputs','on-inputs','off-points','on-points','off-outputs','on-outputs','off-groups','on-groups','points','history','fire-log'].includes(s.screen)?'enter':null;
    v.lines.forEach((label,i)=>{
     if(i>=v.rowCount){text(label);return;}
     const keys=movement(i-v.selectedRow);
     if(open)keys.push(open);
     line({label,current:i===v.selectedRow,keys});
    });
   }else plain();
   footer=[s.screen==='home'?item('Menu ›','menu'):back('esc','Esc')];
   if(s.screen==='walk')footer.push(item(s.numberColumn?'Single zone':'Zone range',s.numberColumn?'right':'left'));
   if(['off-inputs','on-inputs'].includes(s.screen)&&v.rowCount&&!s.digits)footer.push(item('Devices ›',...(s.modeColumn?['right']:['right','right'])));
   if(['delay','confirm','output-list'].includes(s.screen))footer.push(item('✓ Select','enter'));
   break;
  }
  case 'kentec-syncro-as':{
   if(s.help){plain();footer=[item('Close help','help')];break;}
   if(v.selectedRow>=0){
    v.lines.forEach((label,i)=>{
     const keys=movement(i-v.selectedRow);
     if(s.screen!=='eventList')keys.push('right');
     line({label,keys,current:i===v.selectedRow});
    });
   }else plain();
   footer=s.screen==='status'?[item('Menu ›','menu'),item('Events','more')]:[back('left')];
   if(v.selectedRow>=0||s.screen==='log')footer.push(item('↑','up'),item('↓','down'));
   if(s.screen==='setTime')footer=[item('Exit','exit'),item('−','down'),item('+','up'),item(s.cursor===2?'Save':'Next ›','right')];
   break;
  }
  case 'morley-ias-zx5se':{
   const menus={
    options:[['1 Commission','2 Test','7 View']],
    test:[['1 LEDs','2 LCD','3 Zones'],['5 Audible indicator']],
    view:[['1 Devices','2 Log','3 Faults'],['4 Outputs','5 Disablements'],['6 Sys. Events']],
    disabledMenu:[['1 Zones','2 Inputs','3 Outputs']],
    deviceLoop:[['1 Loop 1','2 Loop 2']],configure:[['1 Loop 1','2 Loop 2']],
    commission:[['1 Configure','2 Inspect'],['3 Normal operation']],
    loop:[['2 Devices','3 Auto Learn']]
   };
   if(menus[s.screen]){
    if(s.screen==='options')text(v.lines[0]);
    for(const labels of menus[s.screen])line(...labels.map(label=>item(label,label[0])));
    if(s.screen==='commission')text(v.lines.at(-1));
    if(s.screen==='test')text('4 Outputs · Reference only');
   }else if(s.screen==='bells'||s.screen==='learn'){
    text(v.lines[0]);line(item(v.lines[1],'yes'),item(v.lines[2],'no'));
   }else plain();
   if(s.screen==='status')footer=[item('SHIFT · Options','shift')];
   else if(s.screen==='walk')footer=[item('Options','right'),item('NO · End test','no')];
   else if(['conflict','quick','totals'].includes(s.screen))footer=[item('ENTER · Return','enter')];
   else if(!['learn','bells','closing'].includes(s.screen))footer=[back('no','NO')];
   if(['log','faults','inspect','system','configDevices','device'].includes(s.screen))footer.push(item('‹ Prev','left'),item('Next ›','right'));
   if(['first','last','deviceAddress'].includes(s.screen))footer.push(item('Enter','enter'));
   break;
  }
  case 'galaxy-flex-v3':{
   if(s.screen==='menu'&&v.lines[1].includes('[ent]'))line(item(v.lines[0],'ent'));
   else text(v.lines[0]);
   text(v.lines[1]);
   if(s.menu||s.digits||s.notice||s.screen!=='menu')footer.push(back('esc','esc'));
   footer.push(item('B ◀','b'),item('A ▶','a'));
   if(s.walk)footer.push(item('# Review','hash'));
   if(['zones','events','diagnostics-log','select'].includes(s.screen))footer.push(item('#','hash'));
   break;
  }
  case 'dsc-powerseries-neo-hs2032':{
   text(v.lines[0]);
   const select=['commands','troubles','types','user','days','confirm'].includes(s.screen)&&!s.digits&&t.press(s,'star')!==s;
   if(select)line(item(v.lines[1],'star'));else text(v.lines[1]);
   if(s.screen==='home'||s.screen==='open')footer.push(item('✱ Menu','star'));
   if(s.screen!=='home')footer.push(item(s.screen==='level'&&s.option!=='12'?'# Save':'# Back','hash'));
   if(['open','commands','troubles','types','units','user','days','memory','events','level'].includes(s.screen))
    footer.push(item('‹','prev'),item('›','next'));
   if(s.screen==='level'&&s.option==='12')footer.push(item('✱ Save','star'));
   break;
  }
  case 'ems-firecell-radio-hub-rev3':{
   plain();
   if(s.screen==='front')footer.push(item('Push · Menu','push'));
   else{
    footer.push(back('back'));
    if(v.browse)footer.push(item('↶','prev'),item('↷','next'));
    if(v.select)footer.push(item('Push','push'));
   }
   break;
  }
 }
 return {title,rows,footer};
}
export function renderDisplay(t,s,v,esc){
 const {title,rows,footer}=displayChoices(t,s,v);
 const cell=o=>{
  const selected=o.current?' aria-current="true"':'';
  if(!o.keys?.length)return '<span'+selected+'>'+esc(o.label)+'</span>';
  const keys=o.keys.map(k=>t.controls.find(c=>c.id===k)?.label||k).join(' → ');
  return '<button type="button" data-display-keys="'+esc(o.keys.join(' '))+'" title="'+esc(keys)+'"'+selected+'>'+esc(o.label)+'</button>';
 };
 return '<strong>'+esc(title)+'</strong>'+rows.map(row=>'<div class="field-line">'+row.map(cell).join('')+'</div>').join('')+
  (footer.length?'<div class="field-nav" aria-label="Panel keys">'+footer.map(cell).join('')+'</div>':'');
}
