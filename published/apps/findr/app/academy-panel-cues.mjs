import {presentCues} from './academy-pointer.mjs';
import {photoStops} from './academy-panel-landmarks.mjs';

const noop=()=>{};
const script=root=>root?.querySelector('[data-voice-text]')?.dataset.voiceText||'';

// Keep the narration, copy and spacing identical. Only the boundaries between
// complete thoughts move the pointer. Preserve decimals, times, identifiers
// and short quoted readings as individual units.
export function textSections(text){
 const offsets=[0];
 for(const match of text.matchAll(/[.!?][”’"]?\s+|[,;:]\s+|\s+(?=(?:but|while|then|before|instead of|rather than|whereas|because|and|with)\s)/gi)){
  const next=match.index+match[0].length;
  const sentence=/^[.!?]/.test(match[0]);
  if(next<text.length&&(sentence||next-offsets.at(-1)>=32&&text.length-next>=13))offsets.push(next);
 }
 return offsets.map((at,i)=>({at,text:text.slice(at,offsets[i+1])}));
}

// Only split plain text nodes. Reusing the spans when toggling the tutor
// avoids changing focus, event handlers or the actual text of the lesson.
function sections(element){
 if(!element)return [];
 if(!element.childElementCount){
  const nodes=textSections(element.textContent).map(part=>{
   const node=element.ownerDocument.createElement('span');
   node.className='apt-words';node.textContent=part.text;return node;
  });
  element.replaceChildren(...nodes);
 }
 return element.firstElementChild?.classList.contains('apt-words')?[...element.children]:[element];
}

function sequence(speech){
 const stops=[];
 let from=0;
 function add(node,words=node?.textContent){
  if(!node||!words?.trim())return;
  const phrase=words.trim(),at=speech.indexOf(phrase,from);
  if(at<0)return;
  stops.push([node,at]);from=at+phrase.length;
 }
 function copy(...nodes){
  for(const element of nodes)for(const part of sections(element))add(part);
 }
 return {stops,add,copy};
}

// Some original panels retain a deliberately wide keypad or PCB. Reframe
// that internal viewport only when the selected control is clipped. Never
// move the page, change magnification, or centre the board on every paint.
function revealControl(target,host){
 for(let view=target?.parentElement;view&&view!==host;view=view.parentElement){
  if(view.scrollWidth<=view.clientWidth+1||!['auto','scroll'].includes(getComputedStyle(view).overflowX))continue;
  const r=target.getBoundingClientRect(),outer=view.getBoundingClientRect();
  if(r.left<outer.left+4)view.scrollLeft+=r.left-outer.left-4;
  else if(r.right>outer.right-4)view.scrollLeft+=r.right-outer.right+4;
 }
}

function present(root,host,voice,speech,stops,options){
 if(!host||!speech||!stops.length)return noop;
 const key=host.querySelector('.at-hint-key,.coach-key');
 const wide=host.querySelector('.cfp-viewport,.xfp-face-viewport,.twinflex-face-viewport,.sigma-viewport,.minerva-face-viewport,.gent-keyboard');
 if(wide)for(const [target] of stops)if(target)revealControl(target,host);
 if(key)revealControl(key,host);
 for(const n of host.querySelectorAll('.cast-zfp-bank,.cast-zfp-bottom,.cf3-ledbank,.tak168-bank,.sigma-led,.cfp-led,.gent-leds,.nano-indicators,.mx-status,.fa-kicker,.aj-display,.aj-tip,.aj-pointer,.at-recap>strong,.at-coach>strong,.ad-caption,.aj-delta,.aj-handover,.av-bar,.fa-track,.at-actions,.at-fine,.ad-buttons,.ad-lines,.ad-watch>small')){
  n.setAttribute('data-tutor-avoid','');
 }
 const close=presentCues(root,host,voice,speech,stops,options);
 if(!wide)return close;
 // Some zoomed views cannot fit both the LCD and the next key. Follow
 // only cue changes within that panel. Leave manual panning alone.
 const follow=()=>revealControl(host.querySelector('[data-tutor-current]'),host);
 follow();
 const pan=new MutationObserver(follow);
 pan.observe(host,{subtree:true,attributes:true,attributeFilter:['data-tutor-current']});
 return ()=>{pan.disconnect();close();};
}

function slide(root,voice,story,speech){
 const host=root.querySelector('.at-slide'),q=s=>host.querySelector(s);
 const {stops,copy,add}=sequence(speech);
 copy(q('.aj-bridge'));
 add(q('h1'));
 copy(q('.fa-copy>p:not(.aj-bridge)'),q('.at-example p'),q('.at-example strong'));
 const plate=q('.apt-plate');
 if(plate)plate.querySelector('img').setAttribute('data-tutor-transparent','');
 if(plate&&story){
  const offset=speech.lastIndexOf(story.focus),places=photoStops(story);
  plate.querySelectorAll('.apt-feature').forEach(n=>n.remove());
  if(offset>=0&&places.length){
   for(const [i,{at,x,y,phrase}] of places.entries()){
    const dot=plate.ownerDocument.createElement('i');
    dot.className='apt-feature';dot.setAttribute('aria-hidden','true');
    dot.dataset.feature=phrase;dot.style.left=x+'%';dot.style.top=y+'%';plate.append(dot);
    stops.push([dot,offset+(i?at:0)]);
   }
   // A closed Risco cabinet has no visible keypad. Return to the caption
   // where the tutor describes the separate simulator instead.
   if(story.photo.includes('risco-lightsys-2')){
    const next=story.focus.indexOf('. ');
    if(next>=0)stops.push([q('figcaption'),offset+next+2]);
   }
  }else copy(q('figcaption'));
 }
 return present(root,host,voice,speech,stops);
}

function decision(root,voice,speech){
 const host=root.querySelector('.aj-case'),q=s=>host.querySelector(s);
 const {stops,copy,add}=sequence(speech);
 if(q('.aj-tip strong')){
  copy(q('.aj-response'),q('.aj-tip p'));
  add(q('h1'),'Which other card fits the brief?');
 }else{
  add(q('.fa-kicker'),q('.fa-kicker').textContent.split(' · Practice call')[0]);
  copy(q('p'));add(q('h1'));
  for(const [i,card] of [...host.querySelectorAll('.aj-options button')].entries()){
   add(card.querySelector('b'),'Card '+(i+1)+'.');
   add(card.querySelector('small'));
  }
  // Every choice gets the same treatment in reading order. Leave the
  // question in focus when reading stops, without consulting the answer.
  stops.push([q('h1'),speech.length-1]);
 }
 return present(root,host,voice,speech,stops);
}

export function cuePanelRecap(root,voice){
 const speech=script(root),{stops,copy}=sequence(speech);
 copy(...root.querySelectorAll(':scope>p'));
 return present(root,root,voice,speech,stops,{toggle:true});
}

export function cuePanelVisit(root,voice){
 if(!root)return noop;
 const speech=script(root),{stops,copy,add}=sequence(speech);
 const host=root.querySelector('.aj-job,.aj-question,.aj-finish');
 if(!host)return noop;
 const q=s=>host.querySelector(s),key=q('.coach-key');
 if(key)stops.push([key,0]);
 else if(host.matches('.aj-job')){
  if(q('.aj-pointer').textContent)copy(q('.aj-pointer'));
  else stops.push([q('h1'),0]);
 }else if(host.matches('.aj-question')){
  if(q('.aj-tip'))copy(q('.aj-tip'));
  else add(q('.aj-display'),'You’ve found the screen.');
  add(q('h1'));
  for(const option of host.querySelectorAll('.aj-options button'))add(option);
  stops.push([q('h1'),speech.length-1]);
 }else{
  add(q('h1'));copy(q('p'));add(q('h2'));copy(q('.aj-handover p'));
 }
 return present(root,host,voice,speech,stops,{toggle:true,guided:!!key});
}

export function cuePanelLesson(root,voice,{story,access,reviewAccess,task}){
 const speech=script(root);
 if(!speech)return noop;
 switch(root.dataset.tutorPage){
  case 'brief':case 'learn':return slide(root,voice,story,speech);
  case 'case':return decision(root,voice,speech);
  case 'access':return practice(root,voice,speech,access,reviewAccess);
  case 'watch':return watch(root,voice,speech,task);
  case 'guided':return guide(root,voice,speech,task);
  default:return noop;
 }
}

// Search only within a real readout. Key labels, unrelated status text and
// the copy of the instruction above the panel are never evidence matches.
const screens='.lcd,.training-lcd,.practice-lcd-lines,.gent-screen,.nano-lcd,.xfp-lcd,.twinflex-lcd,.minerva-lcd,.dc-screen,.vp-display';
const norm=text=>String(text||'').replace(/\s+/g,' ').trim().toLowerCase();
function display(panel){
 if(!panel)return {};
 const el=panel.querySelector(screens)||panel.querySelector('.cfp-fascia,.sigma-fascia,.training-panel-indicators');
 for(const lines of panel.querySelectorAll('.gent-screen-lines,.nano-lcd-lines')){
  if(lines.childElementCount)continue;
  const text=lines.textContent.split('\n');
  lines.replaceChildren(...text.flatMap((line,i)=>{
   const span=lines.ownerDocument.createElement('span');span.textContent=line;
   return i?['\n',span]:[span];
  }));
 }
 const elements=el?[el,...el.querySelectorAll('*')].filter(n=>!n.matches('.s98-sr,option,svg,svg *')&&n.textContent.trim()):[];
 const candidates=elements.map(n=>[n,norm(n.textContent)]).sort((a,b)=>a[1].length-b[1].length);
 const find=value=>{
  const text=norm(value);
  return text&&candidates.find(([,label])=>label===text||label.includes(text))?.[0];
 };
 return {el,find};
}

export function cuePanelReading(panel,voice,lines){
 if(!panel)return noop;
 const speech=lines.join('. '),{stops,add}=sequence(speech),{el,find}=display(panel);
 for(const line of lines)add(find(line)||el,line);
 return present(panel,panel,voice,speech,stops,{guided:true});
}

function practice(root,voice,speech,access,review){
 const host=root.querySelector('.at-access');
 if(!host)return noop;
 const light=host.querySelector('.at-hint-key'),card=host.querySelector('.at-practice-card strong');
 const {el,find}=display(host);
 if(!review){
  // Once a learner starts typing, always follow their next enabled control,
  // even when they work ahead of the introduction or undo a step.
  const key=light||host.querySelector('.at-practice-card [role=status]');
  const cues=[[key,0]];
  if(!access.step&&!access.done){
   for(const [phrase,target] of [
    ['user menu',el],['engineer role',card],['Commissioning Functions',card],['find System Info',card],['look under Others',card],['Write Enable',card],['virtual cover',card],['status screen',el],['colour display',el],['open Menu',key],
    ['press Quit',key],['the cursor',el],['plus and minus',card],
    ['practice card',card],['engineer card',card],['installer card',card],
    ['user number',card],['second part',card],['code on your',card],
    ['label above the fourth',host.querySelector('.gent-screen-softkeys span:nth-child(4)')],
    ['labels along the bottom',host.querySelector('.gent-screen-softkeys')],
    ['confirm it',key],['confirm the code',key],['then read',key],['the last digit',key]
   ])if(target)cues.push([target,phrase]);
   cues.push([key,speech.length]);
  }
  return present(root,host,voice,speech,cues,{guided:true});
 }
 const stops=[[light||el,0]];
 for(const [words,label] of [
  ['Loops','LOOPS'],['Zones','ZONES'],['Logs','Logs'],['User','User'],['start with Logs','Logs'],
  ['Loop and','Loop'],['Card?','Card'],['Auto Address','Auto Address'],['card and','Card Revisions'],
  ['software revisions','Software Revisions'],['loop or zone','Loop'],['or zone','Zone'],
  ['customer access','CUSTOMER MODE'],['manager menu','Main menu'],['menu heading','Engineer / operator menu']
 ]){
  if(!speech.includes(words))continue;
  const target=find(label);
  if(target)stops.push([target,words]);
 }
 const line=host.querySelector('.practice-lcd-lines>span:nth-child(2),.xfp-lcd>span:nth-child(2)');
 if(line)for(const word of ['option','first item'])stops.push([line,word]);
 return present(root,host,voice,speech,stops);
}

const indicator=(panel,id)=>panel.querySelector('[data-cfp-led="'+id+'"],[data-sigma-led="'+id+'"]');
function evidence(panel,speech,task){
 const {el,find}=display(panel),stops=[];
 if(!el)return stops;
 const add=(phrase,label)=>{
  if(!speech.toLowerCase().includes(phrase.toLowerCase()))return;
  const n=typeof label==='string'?find(label):label;
  if(n)stops.push([n,phrase]);
 };
 const led=id=>indicator(panel,id);
 if(led('fault')){
  const fixed=led('fault'),zone=led('zone-1-status'),power=led('power-fault'),sounder=led('sounder-fault');
  if(task.id.includes('lamp-check'))return [[fixed,0],[zone||fixed,'test is held'],[fixed,'remain']];
  stops.push([fixed,0]);
  add('zone number',zone);add('supply',power);add('sounder',sounder);
  add('Zone 1',zone);add('power',power);return stops;
 }
 // The narration sometimes paraphrases the display (e.g. "location" for
 // "East corridor detector"). Resolve the named evidence on the live frame,
 // not a fixed row number or a guessed position on the cabinet.
 for(const [phrase,label] of [
  ['Zone 2','Zone 2'],['address 008','Address 008'],['first gives','Zone 2'],
  ['The address picks','Address 008'],['09:20','09:20'],['alarm log','Alarm Log'],
  ['loop number','Loop 1'],['voltage','36.0 V'],['isolator','Isolator'],
  ['location down','East corridor'],['last line','ADDRESS 031'],['missing point','DEVICE MISSING'],
  ['Zone 0012','Zone 0012'],['Entry 0101','ENTRY 0101'],['further down','ADDR:031'],
  ['Zone 0020','Zone 0020'],['across the row','Enabled'],['enabled','Enabled'],
  ['store room','store room'],['Oldest','Oldest'],['Show Faults','Show Faults'],
  ['Fault restored','Fault restored'],['status column','Card Status'],['controller','controller'],
  ['and display','Demo display'],['two version','Panel application'],['each line','Touchscreen application'],
  ['serial number','DEMO-4100ES'],['event time','09:27:18'],['the location','Sample stair'],
  ['loop and address','Address 201'],['second record','20-Nov 10:42'],['lobby device','Demo lobby'],
  ['Loop 01','Loop 01'],['and zone','Zone 2'],['fault cleared','fault cleared'],
  ['the device and','Device 014'],['location to match','Demo store'],['count is zero','Fault Log (0)'],
  ['Mains supply failed','Mains supply failed'],['active fault heading','Fault Log'],
  ['saved event','Event Log'],['reception sensor','RECEPTION'],['Started','Started'],['wiring status','Wiring Status'],
  ['Device missing','Device missing'],['Event History','EVENT HISTORY'],['loaded','Loaded fictional'],
  ['reads zero','0'],['Zone 1','Zone 1'],['filter in the heading','All Event Logs'],['position at the bottom','2 of 2'],
  ['software page','Software Version'],['practice label','PRACTICE'],['A001','A001'],['Event ID 1','Event ID 1'],
  ['input condition','Input:'],['output state','Output:'],['Active shows','Active 1/1'],
  ['Lost Device','Lost Device'],['office sensor','OFFICE SENSOR'],['second historic','Historic 2/3'],
  ['reception device','RECEPTION'],['restored at','restored'],['that time','08:50'],
  ['Local panel label','Local panel label'],['this name','TRAINING CENTRE'],
  ['example supply','Panel supply'],['standby','Standby'],['Access Level 3','Access Level 3'],
  ['10:17','10:17'],['Demo store','Demo store'],['heat detector','Heat detector'],['address 019','Address 019'],
  ['address 017','Address 017'],['optical smoke','Optical smoke'],['Test indicator',panel.querySelector('.gent-led[aria-label^="Test:"]')],
  ['Historic Event 3','Historic 3/4'],['restoration','restored'],['device address','Loop 2 Device 1'],
  ['IN1','IN1'],['CH1','CH1'],['CH2','CH2'],['COM 1','COM 1']
 ])add(phrase,label);
 if(el.matches('.practice-lcd-lines')){
  // Preserve the zone, room, units, clock and state exactly as rendered.
  for(const row of el.children){
   for(const match of row.textContent.matchAll(/\b(?:front door|store pir|hall pir|intruder|open|tamper|active|alarm|restore|mains fail(?:ure)?|mains ok|zone\d* hall|accenta optima|version 1\.00|\d{1,2}:\d{2}(?::\d{2})?|\d+(?:\.\d+)?(?:k\d*| volts)?Ω?)(?!\w)/gi)){
    const term=match[0];
    if(/^\d+$/.test(term)&&!new RegExp('(?:zone |event ?|/)'+term+'(?!\\d)','i').test(speech))continue;
    add(term,row);
   }
  }
 }
 const line=el.querySelector('.xfp-lcd>span:nth-child(2),.twinflex-lcd>span:nth-child(3)');
 const first=stops.length?stops.slice().sort((a,b)=>norm(speech).indexOf(norm(a[1]))-norm(speech).indexOf(norm(b[1])))[0][0]:line||el;
 return [[first,0],...stops];
}

function watch(root,voice,speech,task){
 const face=root.querySelector('.ad-face'),key=face?.querySelector('.ad-target');
 if(!face){
  const {stops,copy}=sequence(speech);copy(...root.querySelectorAll('ol li'));
  return present(root,root.querySelector('ol'),voice,speech,stops);
 }
 if(!key){
  const stops=evidence(face,speech,task);
  if(stops.length)return present(root,face,voice,speech,stops);
  const {stops:words,copy}=sequence(speech);copy(root.querySelector('.ad-coaching'));
  return present(root,root.querySelector('.ad-watch'),voice,speech,words);
 }
 const after=face.querySelector('.apt-after');
 const stops=[[key,0]];
 if(after){
  const {el,find}=display(after);
  if(speech.startsWith('The reading is already')){
   const read=display(face.querySelector('.apt-press'));
   stops.unshift([read.el,0]);stops[1][1]='Use the course control';
  }else if(speech.startsWith('Watch the indicators')){
   const start=face.querySelector('.apt-press');
   stops.unshift([indicator(start,'power')||display(start).el,0]);stops[1][1]='hold Lamp Test';
   if(el)stops.push([indicator(after,'zone-1-status')||el,'on the training panel']);
  }else if(speech.startsWith('I’ll release Lamp Test')){
   const active=['zone-1-status','power-fault','sounder-fault','fault'].map(id=>indicator(after,id))
    .find(node=>node?.matches('.on,.flashing'));
   if(active||el)stops.push([active||el,'Keep an eye']);
  }else{
   const at=speech.search(/ to open |\. (?:Look for |Watch |Notice |Keep an eye )/);
   if(at>=0){
    const words=speech.slice(at).match(/(?: to open |Look for “)(.*?)(?:”)?\.$/)?.[1];
    const label=words&&find(words);
    const result=label||after.querySelector('.practice-lcd-lines,.gent-screen-lines,.nano-lcd-lines,.mx-selected,.sentri-selected,.cast-zfp-title,.cf3-rows [aria-current=true],.se105-main strong,.tak168-work h3')||el;
    if(result)stops.push([result,at+(speech[at]==='.'?2:1)]);
   }
  }
 }
 return present(root,face,voice,speech,stops);
}

function guide(root,voice,speech,task){
 const panel=root.querySelector('.training-panel'),key=panel?.querySelector('.coach-key');
 if(!panel)return noop;
 if(key){
  const change=speech.match(/Now you can see “([^”]+)”/);
  const {el,find}=display(panel);
  const before=change?find(change[1])||el:el;
  const next=speech.indexOf('Next, choose');
  return present(root,panel,voice,speech,next>0&&before?[[before,0],[key,next]]:[[key,0]],{guided:true});
 }
 if(root.querySelector('.at-good')){
  const stops=evidence(panel,speech,task);
  if(stops.length)return present(root,panel,voice,speech,stops);
 }
 const coach=root.querySelector('.at-coach'),{stops,copy}=sequence(speech);
 copy(coach?.querySelector('p'));
 return present(root,coach,voice,speech,stops,{guided:true});
}

// Solo work starts with a spoken goal, never a control or a candidate
// answer. The only key allowed here is one already exposed by Guide my
// next step. Feedback uses just the rendered text after an attempt.
export function cuePanelTask(app,voice){
 const bar=app.querySelector('.at-toolbar'),speech=script(bar);
 if(!speech)return noop;
 const feedback=app.querySelector('.training-feedback:not(:empty)');
 const hint=app.querySelector('.training-hint');
 const panel=app.querySelector('.training-panel');
 const key=panel?.querySelector('.coach-key');
 const goal=app.querySelector('.training-task-heading');
 const {stops,copy}=sequence(speech);
 let host=goal;
 if(feedback&&speech.includes(feedback.querySelector('p')?.textContent)){
  host=feedback;
  stops.push([feedback.querySelector('strong'),0]);
  copy(feedback.querySelector('p'));
 }else if(hint&&key&&speech===hint.querySelector('.training-guided-next')?.textContent){
  host=panel;
  stops.push([key,0]);
 }else if(hint&&speech===hint.querySelector('p')?.textContent){
  host=hint;
  copy(hint.querySelector('p'));
 }else if(goal){
  const heading=goal.querySelector('h1');
  copy(heading);
  if(stops.length&&speech.length>heading.textContent.length)stops.push([null,heading.textContent.length]);
 }
 return present(bar,host,voice,speech,stops,{toggle:true,guided:true});
}
