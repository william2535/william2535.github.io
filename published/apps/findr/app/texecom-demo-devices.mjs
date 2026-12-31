// Synthetic Premier Elite 48 bench: INS176-9 plus a documented compatible
// Ricochet add-on, not a claim about every panel's installed firmware.
export const TEXECOM_DEMO_PROFILE='texecom-premier-elite';
export const texecomRows=Object.freeze([
  ['keypad','LCDLP wired keypad','Keypad address 3 · panel bus'],
  ['receiver','32XP-W expander','Demo firmware 3.1.x or later'],
  ['radio','Wireless PIR','Ricochet · demo zone 009'],
  ['radioKeypad','LCDLP-W wireless keypad','Keypad address 4 · reserves Ricochet zone 010'],
  ['wired','8XP wired expander + PSU200XP','N1 E3 · demo contact on zone 025'],
]);
export function texecomDemoInventory(value) {
  const receiver=value?.receiver===true;
  return {receiver,keypad:value?.keypad===true,radio:receiver&&value?.radio===true,radioKeypad:receiver&&value?.radioKeypad===true,wired:value?.wired===true};
}
export function missingTexecomDependency(inventory,device){
  return ((device==='radio'||device==='radioKeypad')&&!inventory.receiver)||(device==='receiver'&&(inventory.radio||inventory.radioKeypad));
}
export function changeTexecomDemoInventory(previous,device,add) {
  const old=texecomDemoInventory(previous);
  if(typeof add!=='boolean'||!Object.hasOwn(old,device)||missingTexecomDependency(old,device))return old;
  return texecomDemoInventory({...old,[device]:add});
}
export function texecomDemoModel(model,saved) {
  const inv=texecomDemoInventory(saved), zones=model.profile.zones.filter(z=>!['009','025'].includes(z.address));
  if(inv.radio)zones.push({address:'009',name:'DEMO WIRELESS PIR',type:'Guard',areas:['A'],omitEnabled:true,wireless:true});
  if(inv.wired)zones.push({address:'025',name:'GOODS IN CONTACT',type:'Guard',areas:['A'],omitEnabled:true});
  const records={...model.config.records};
  const keypads=(records.keypad||['1','2'].map(id=>({id,label:'Keypad '+id}))).filter(r=>!['3','4'].includes(r.id));
  if(inv.keypad)keypads.push({id:'3',label:'LCDLP wired keypad'});
  if(inv.radioKeypad)keypads.push({id:'4',label:'LCDLP-W wireless keypad'});
  records.keypad=keypads;
  records.module=(records.module||['1','2'].map(id=>({id,label:'Module '+id}))).filter(r=>r.id!=='3');
  if(inv.wired)records.module.push({id:'3',label:'8XP + PSU200XP'});
  const nodes={...model.nodes}, id='util-confirm-1', node=nodes[id];
  if(node){
    const pad='12'+(inv.keypad?'3':'.')+(inv.radioKeypad?'4':'.')+'....';
    nodes[id]={...node,mode:'status',displayLines:['Net RKP>'+pad,'1 Exp>'+(inv.receiver?'1.':'..')+(inv.wired?'3':'.')+'.....'],
      evidenceNote:'Read-only snapshot of Network 1 in this fictional bench. This does not perform device confirmation or reproduce missing-device or fault-clearing procedures.'};
  }
  return {...model,nodes,profile:{...model.profile,zones},config:{...model.config,records,texecomInventory:inv}};
}

// Engineer Utilities, INS176-9 pp112, 115–118. The PE48 has one network.
// All output and sounder tests below are local indicators.
const moduleOutputs=['RKP output','Sounder'];
const expanderOutputs=Array.from({length:8},(_,i)=>'Output '+(i+1));
const chimeModes=['Once','Off','Every activation'];
const filters=[
  ['User code',/^Code \d+ used/i],
  ['Priority alarm',/^(fire alarm|pa alarm|hold.?up)/i],
  ['Normal alarm',/^(zone \d+ alarm|intruder alarm)/i],
  ['Open / close',/^(area (armed|disarmed)|full set|part set|unset)/i],
  ['Omit / reinstate',/^zone (\d+ )?(omitted|reinstated)/i],
  ['Maintenance',/^(prog\.|setting changed|system test|walk test)/i],
  ['Tamper',/tamper/i],
  ['Test call',/test call/i],
  ['Entry / exit',/^(entry|exit) started/i],
];
const category=event=>filters.findIndex(([,pattern])=>pattern.test(event.label));
const refs=(...pages)=>pages.map(pdfPage=>({sourceId:'install',pdfPage,printedPage:String(pdfPage)}));

export function addTexecomReports(put){
  put('util-zone-status',{keypadNote:true,evidenceNote:'Omit temporarily disables the selected input including its tamper. Chime sounds on activation in this view. Leaving clears both, with no change to user settings.'});
  put('util-walk',{keypadNote:true,aliases:['last activation','inactive zones','untested','chime'],evidenceNote:'Select a fictional area. Activation ages are examples and remain on a fixed practice day. The inactivity filter accepts three digits up to 255.'});
  for(const id of ['util-log-1','util-log-2','util-log-3','um-log']){
    put(id,{keypadNote:true,
      evidenceNote:id==='util-log-1'?'Seek an older example by category. '+filters.map(([label],i)=>i+' '+label).join(' · ')+'. Chime seeks related entries. Search boundaries are illustrative.':'Fictional log. Area switches between area and time. Part displays available text. Log membership is illustrative.'});
  }
  put('util-rkp',{mode:'outputs',outputs:moduleOutputs,keypadNote:true,moduleReport:'rkp',
    aliases:['keypad status','keypad test','keypad errors','keypad output'],
    evidenceNote:'Network 1 on a fictional Premier Elite 48. Keypad inputs and error counts are examples. Output and sounder indicators clear on device change or exit.'});
  put('util-exp',{mode:'outputs',outputs:[...expanderOutputs,'Sounder'],keypadNote:true,moduleReport:'exp',
    aliases:['expander errors','voltage','expander status','PSU200XP','output test'],sourceRefs:refs(24,25,26),
    evidenceNote:'Add the demo 8XP with PSU200XP for the wired readings on expander 3. Its first contact is input 025. Wireless 32XP-W status is limited to a zone overview. No real outputs or bus.'});
}
const fitted=(model,state,f)=>{
  if(f.id==='util-rkp')return state.records.keypad.some(r=>r.id===f.address);
  const inv=model.config.texecomInventory;
  return f.address==='3'?!!inv?.wired:f.address==='1'&&!!inv?.receiver;
};
const stopLights=state=>{for(const name of Object.keys(state.outputStates))state.outputStates[name]=false;};
function moduleKey(model,state,f,key){
  if(key==='back'||key==='reset-key')return false;
  const keypad=f.id==='util-rkp',lights=state.outputStates;
  const digit=/^[1-8]$/.test(key);
  if(key==='0'){state.feedback='One network on this fictional Premier Elite 48.';return true;}
  if(digit&&(keypad||f.cursor!==2)){
    stopLights(state);f.address=key;f.cursor=0;f.testZones=false;return true;
  }
  if(!fitted(model,state,f)){state.feedback='No device at this address. Select another address.';return true;}
  if((keypad&&f.address==='4')||(!keypad&&f.address==='1')){
    state.feedback='Only the wired demo devices support these tests.';return true;
  }
  if(key==='area'){
    f.cursor=(f.cursor+1)%(keypad?2:5);
    f.testZones=false;
  }else if(key==='omit')lights.Sounder=!lights.Sounder;
  else if(keypad&&key==='change')lights['RKP output']=!lights['RKP output'];
  else if(!keypad&&f.cursor===2&&digit)lights['Output '+key]=!lights['Output '+key];
  else if(!keypad&&key==='chime'&&f.cursor===0)f.testZones=!f.testZones;
  else state.feedback='Use the controls listed for this diagnostic view.';
  return true;
}
function moduleScreen(model,state,f){
  const keypad=f.id==='util-rkp',address='N1,'+(keypad?'R':'E')+f.address;
  const expanderHint=model.config.texecomInventory?.wired?'Press 3 for the wired tests.':'Add the demo 8XP to try address 3.';
  if(!fitted(model,state,f))return {lines:[address,'*Not Fitted*'],note:keypad?'1–8 choose a keypad · 1 and 2 are fitted.':'1–8 select · '+expanderHint};
  const lights=state.outputStates;
  const title=address+(lights.Sounder?' SND ON':'');
  if(keypad){
    if(f.address==='4')return {lines:[title,'LCDLP-W fitted'],note:'Use wired keypads 1 or 2 for local output tests.'};
    return {lines:f.cursor?[title,'Errors '+(f.address==='2'?'0002':'0000')]:
      [title+' Z1=H Z2=H','Tamp=H Output='+(lights['RKP output']?'1':'0')],
      note:'1–8 select · Area errors · NO output · Omit sounder · Menu exits.'};
  }
  const radio=f.address==='1',zone=radio?'009':'025';
  const contact={active:'A',secure:'H',tamper:'T'}[state.zoneStates[zone]]||'.';
  const zones='Zones '+contact+(radio&&model.config.texecomInventory?.radioKeypad?'H':'').padEnd(7,'.');
  if(radio)return {lines:[title+' 32XP-W',zones],note:'Demo 009 and 010 only. '+expanderHint};
  const fields=[zones,'Voltage 13.6V','Outputs '+expanderOutputs.map((name,i)=>lights[name]?i+1:'.').join(''),'Errors 0001','13.5V 656mA'];
  const hints=['Chime tests input 025','1–8 select','1–8 toggle indicators','1–8 select','1–8 select'];
  return {lines:[title+(f.cursor===4?' PSU':f.testZones?' TEST':''),fields[f.cursor]],
    note:'Area cycles views · '+hints[f.cursor]+' · Omit sounder · Menu exits.'};
}

// INS176-9 p112, INS177-9 p33. A category seek moves the cursor in the
// original list. It never filters the user, alarm or mandatory log in-place.
function logKey(state,node,f,key,helpers){
  if(key==='area'){f.showAreas=!f.showAreas;state.details=false;return true;}
  if(key==='next'||key==='previous'){state.details=false;return false;}
  if(node.id==='um-log'||!(/^[0-8]$/.test(key)||key==='chime'))return false;
  const related=key==='chime';
  if(!related&&node.id!=='util-log-1')return false;
  const events=helpers.logEntries(),event=events[state.eventIndex];
  if(!event)return true;
  const code=related?category(event):Number(key);
  const hit=events.findIndex((other,i)=>i>state.eventIndex&&
    (related&&event.zone?other.zone===event.zone:code>=0&&category(other)===code));
  const label=related?'related event':filters[code][0].toLowerCase();
  state.feedback=hit<0?'No earlier '+label+' in this demo log.':'Earlier '+label+'.';
  if(hit>=0){state.eventIndex=hit;state.details=false;}
  return true;
}
function logScreen(state,node,f,events){
  const e=events[state.eventIndex];
  if(!e)return {lines:['No demo events',''],note:'Menu returns to the log list.'};
  const area=e.areas||Object.keys(state.zoneAreas[e.zone]||{}).filter(a=>state.zoneAreas[e.zone][a]).join('');
  const areaRow=area?'Area: '+[...'ABCD'].map(a=>area.includes(a)?a:'.').join(''):'No area recorded';
  const row=state.details?e.details||state.zoneNames[e.zone]||'No text':f.showAreas?areaRow:e.time;
  const extra=node.id==='um-log'?'':(node.id==='util-log-1'?' · 0–8 category':'')+' · Chime related';
  return {lines:[e.label,row],note:'▼ older · ▲ newer · Area time/areas · Part text'+extra};
}

// The clock is fixed for practice. The activation list is independent of
// current-test hits and includes activations made before entering the test.
const ages={'001':0,'002':2,'003':0,'004':9,'009':3,'025':4};
function walkRows(state,f){
  if(!state.walk.view)return state.walk.hits;
  if(state.walk.view===1)return state.walk.allowed.filter(id=>!state.walk.hits.includes(id));
  return state.walk.allowed.filter(id=>!state.runtimeState.today?.includes(id)&&ages[id]>=(f.days||1));
}
function walkKey(state,f,key){
  if(!state.walk.running)return false;
  if(key==='chime'){
    f.ring=((f.ring||0)+1)%chimeModes.length;
    state.feedback='Walk test chime · '+chimeModes[f.ring];
  }else if(key==='area'){
    state.walk.view=(state.walk.view+1)%3;f.cursor=0;f.partial='';
  }else if(state.walk.view===2&&/^\d$/.test(key)){
    f.partial=(f.partial||'')+key;
    if(f.partial.length===3){
      const days=Number(f.partial);
      if(days>=1&&days<=255){f.days=days;f.cursor=0;}
      else state.feedback='Enter 001 to 255 days for the demo. The filter has not changed.';
      f.partial='';
    }
  }else if(key==='next'||key==='previous'){
    const length=walkRows(state,f).length;
    f.cursor=length?(f.cursor+(key==='next'?1:-1)+length)%length:0;
  }else return false;
  return true;
}
function walkScreen(state,f){
  if(!state.walk.running)return;
  const list=walkRows(state,f),id=list.length?list[f.cursor%list.length]:null;
  const title=['Tested','Untested','Inactive '+(f.partial?f.partial.padEnd(3,'_'):f.days||1)+'d'][state.walk.view];
  const guide=state.walk.view===2?' · Enter 001–255 days':'';
  return {lines:[title+' '+list.length,id?id+' '+state.zoneNames[id]:'* NONE *'],
    note:'Area cycles views · ▲ / ▼ browse'+guide+' · Chime '+chimeModes[f.ring||0]};
}

export const texecomReports={
  onActivate({model,state,node,frame:f}){
    if(node.moduleReport)f.address=node.moduleReport==='exp'&&model.config.texecomInventory?.wired?'3':'1';
    if(node.walkArea&&state.armed){
      state.walk.running=false;
      state.feedback='Disarm the fictional system before starting a walk test.';
    }
  },
  onZone({state,address,status,previous}){
    if(status!=='active')return;
    const f=state.trail.at(-1);
    const today=state.runtimeState.today??=[];
    if(!today.includes(address))today.push(address);
    if(state.armed||state.diagnosticOmissions[address])return;
    const inTest=state.walk.running&&state.walk.allowed.includes(address)&&f.id==='util-walk';
    if(inTest)f.cursor=state.walk.view?0:Math.max(0,state.walk.hits.indexOf(address));
    if((inTest&&(f.ring===2||(!f.ring&&!previous.walk.hits.includes(address))))||
       (f.id==='util-zone-status'&&f.chimes?.includes(address))||
       (f.id==='util-exp'&&f.testZones&&address==='025')){
      state.chimeCount=1;
      state.feedback+=' · Chime';
    }
  },
  restore({state,saved}){
    if(Array.isArray(saved.runtimeState?.today))
      state.runtimeState.today=Object.keys(state.zoneStates).filter(id=>saved.runtimeState.today.includes(id));
  },
  stop({state}){
    const f=state.trail.at(-1);
    delete f.chimes;delete f.testZones;delete state.chimeCount;
  },
  onKey({node,state,frame:f,key,helpers,model}){
    if(node.moduleReport)return moduleKey(model,state,f,key);
    if(node.mode==='log')return logKey(state,node,f,key,helpers);
    if(node.id==='util-walk')return walkKey(state,f,key);
    if(node.id==='util-zone-status'&&key==='chime'){
      if(state.digits){state.feedback='Finish entering the zone number first.';return true;}
      const id=f.context.zone;
      f.chimes??=[];
      f.chimes=f.chimes.includes(id)?f.chimes.filter(zone=>zone!==id):[...f.chimes,id];
      state.feedback='Diagnostic chime '+id+(f.chimes.includes(id)?' on':' off')+'. Leaving this view clears it.';
      return true;
    }
    return false;
  },
  screen({node,state,frame:f,model,view,logEntries}){
    if(node.moduleReport)return moduleScreen(model,state,f);
    if(node.mode==='log')return logScreen(state,node,f,logEntries());
    if(node.walkArea&&state.armed)return {lines:['Walk Test','System armed'],note:'Menu returns without starting a test.'};
    if(node.id==='util-walk')return walkScreen(state,f);
    if(node.id==='util-zone-status'&&!state.digits){
      const ringing=f.chimes?.includes(f.context.zone);
      return {lines:[view.screen.lines[0]+(ringing?' Chime':''),view.screen.lines[1]],note:'▲ / ▼ zones · Area text · Chime for this zone · Menu clears local tests.'};
    }
  },
};
