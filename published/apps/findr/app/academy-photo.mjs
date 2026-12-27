import {presentCues} from './academy-pointer.mjs';
import {tutorVoice,voiceBar} from './academy-voice.mjs';

// Centres in percentages of the original image (not the surrounding card).
// These are visual landmarks, never live switches or recommended actions.
const map={
 'ade-accenta-optima-lcd-keypad':[
  [34,15,'Two-line display','Start with the words in the green window. The same keys can take you to a live view or a past record.'],
  [77,15,'Indicator lights','Look to the right of the display for the two indicators. Read the labels before describing the lights.'],
  [25,42,'Number keys','The numbered block is separate from the smaller keys beside it. Look for the prompt before entering anything.']],
 'advanced-mxpro5':[
  [49,28,'Display','Read the heading first. A number beside a fault total means something different from a number beside a zone.'],
  [66,29,'Navigation pad','Spot the four arrows around the centre key. Follow the highlight on the display as you move.'],
  [43,44,'Indicator bank','These rows sit beneath the screen. Check the wording beside an illuminated lamp against the detail on the display.']],
 'c-tec-cast-zfp-course-emulator':[
  [65,46,'Main record','Read the selected entry in the centre. A total above it may cover several records.'],
  [67,27,'Status tabs','Look across the top for the heading that matches the condition you want to inspect.'],
  [53,62,'Screen controls','The lower edge carries the on-screen actions. Check the wording again when the page changes.']],
 'c-tec-zfp-cast':[
  [76,38,'Colour screen','Find the blue rectangle to the right. This is where you’ll look for the selected record.'],
  [49,39,'Indicator banks','The rows to the left give an overview. The screen gives you the detail for one entry.'],
  [28,42,'Cabinet layout','This is a view of the full cabinet. The simulator brings the display and controls closer so you can read them.']],
 'c-tec-cfp-standard':[
  [68,41,'Zone labels','Follow one white label down its column. That connects the indication to a numbered zone.'],
  [68,51,'Zone lights','Compare the rows under the same label. Count carefully from the left to avoid reporting the next zone along.'],
  [54,60,'Controls','Notice the controls alongside the lights. In a lamp exercise, compare the indications during the test with those left afterwards.']],
 'c-tec-xfp-32-zone':[
  [61,32,'Text window','Read the message in the long green window before looking at the zone grid.'],
  [35,43,'Navigation keys','The arrows sit to the left. Watch which line or event changes when you move through a list.'],
  [62,41,'Zone grid','The grid sits just below the text window. Match the number in the message to the labelled indication.']],
 'eaton-cf3000':[
  [52,50,'Screen area','Find the rectangular screen on the right of the dark strip. In the simulator, read the selected list and its heading together.'],
  [20,50,'Zone indicators','The grid on the left is an overview. The detail of a selected event belongs on the display.']],
 'eaton-scantronic-i-on-series':[
  [33,65,'Keypad display','The small unit in front has a narrow text window. Look there for the heading of the record you’re reading.'],
  [32,84,'Number keys','Notice how close the numbers and function keys are. In the replay, look for the highlighted control before moving on.'],
  [89,65,'Separate enclosure','The box at the back and the keypad are separate items in this picture. Identify which one your note describes.']],
 'fike-twinflexpro2':[
  [27,22,'Text display','Find the pale window in the top left. Read the location and condition together.'],
  [27,42,'Control row','The row of red buttons is below the display. A control label is a possible action, not the current system state.'],
  [15,63,'Indicator list','Follow the lights down this column. Match a light to the text immediately beside it.']],
 'gent-nano':[
  [51,35,'Display','Start with the heading in the pale display. It tells you which kind of report you have open.'],
  [51,45,'Keys under the display','Look just below the display. Match the active prompts to the keys shown in the practice view.'],
  [50,59,'Indicators','Follow the columns below the keys. Use the text report to add a location to your observation.']],
 'gent-sentri-one':[
  [49,35,'Green display','Read the top line, then the choice at the bottom. Which one describes the current screen?'],
  [49,44,'Menu keys','The five small keys sit just underneath the display. Follow their prompts as you move through the menu.'],
  [49,57,'Indication area','Look below the controls. In the practical, compare these indications before and after the exercise.']],
 'gent-vigilon-4-6-loop':[
  [48,22,'Message window','Look between the two vertical rows of indicators. Read the full report heading before choosing a record.'],
  [30,22,'Left indicators','These sit alongside the display. Match each light to its own label.'],
  [66,22,'Right indicators','Look on both sides of the message window. A message in history can describe an earlier state.']],
 'gent-vigilon-plus':[
  [50,23,'Message window','Look for the green display in the upper part of the cabinet. Read the first line before deciding which report you need.'],
  [31,21,'Indicator labels','Read down the left bank. The label beside a lamp matters as much as its colour.'],
  [70,21,'Second indicator bank','Look across to the opposite bank. The display can change while a separate indication remains.'],
  [50,30,'Controls below','The course opens out the controls for practice. Match the four prompts on the display to F1 through F4.']],
 'hkc-quantum-70':[
  [31,33,'Message window','The little blue screen sits above the keypad. Check the event wording and time together.'],
  [33,62,'Keypad','The controls are grouped on the left. Watch which entry changes while stepping through the log.'],
  [81,57,'Speaker grille','This is the grille at the opposite end of the unit. The event details are on the small display.']],
 'honeywell-galaxy-mk7-keypad':[
  [68,29,'Text window','Read both lines. One can tell you which report is open while the other identifies the selected item.'],
  [63,56,'Numeric keypad','Keep the number in the report separate from the menu number that brought you here.'],
  [82,56,'Side column','The extra column is alongside the numbers. Find its equivalent controls in the guided keypad.']],
 'kentec-sigma-cp':[
  [40,42,'Indicator groups','Read the printed row labels, then follow the row to the light you want to report.'],
  [53,57,'Round controls','Look below the indicators for the round buttons. During the exercise, watch what stays lit when the lamp test ends.'],
  [71,36,'Small display','A value in the small window and a lit indicator are separate clues. Check what each part describes.']],
 'kentec-taktis':[
  [37,31,'Touchscreen','The screen is the upper panel. Read the list heading before opening any detail.'],
  [37,59,'Lower panel','Compare the lower indication area with the screen above. Use the screen to identify a single record.']],
 'menvier-m750-m800-m800id':[
  [46,16,'Blue window','Two short lines can hold several clues. Read the description and the number in order.'],
  [55,41,'Number keys','Find the three columns of digits. Check whether the prompt is asking for a number or offering a menu choice.'],
  [54,79,'Inside the flap','The printed guide stays the same when the display changes. For your observation use the current display.']],
 'orisec-rk-400-lcd-keypad':[
  [44,31,'Text window','Find the blue display. When comparing readings, keep the selected zone number with the value.'],
  [37,47,'Key block','The keys are partly covered in this photo. The practice view makes the available controls easier to pick out.']],
 'pyronix-enforcer-v11':[
  [50,37,'Keypad display','Read the small dark window above the cover. Copy the exact record wording into your handover.'],
  [50,57,'Keypad cover','This photo shows the cover closed. The emulator exposes the controls you’ll use during the lesson.']],
 'risco-lightsys-2':[
  [52,46,'Control enclosure','This is the LightSYS cabinet. The practice keypad is a separate view where you can read and compare reports.']],
 'simplex-4100es-course-emulator':[
  [40,35,'Main message','Check the heading and selected text together. Start by naming the page you are reading.'],
  [40,55,'Status strip','These labels and counts describe groups. Opening a group gives you a particular entry to inspect.'],
  [85,41,'Side keys','The keys down the right line up with the display. Read the prompt beside the key on the current page.']],
 'simplex-4100es':[
  [42,22,'Colour display','The screen sits at the top of this cabinet. Read its heading before copying any version or card number.'],
  [44,55,'Middle section','Notice the rows below the screen. The trainer focuses on the display and navigation for this exercise.']],
 'texecom-premier-elite-lcdlp-keypad':[
  [50,43,'Long display','Use the long blue window to read the area or zone name and the condition shown with it.'],
  [51,70,'Keypad flap','The lower part is closed here. The practice keypad opens up the controls for your exercise.']],
 'tyco-minerva-mx':[
  [40,23,'Green display','Read the title, then locate the selected event line.'],
  [40,38,'Soft keys','The grey keys below the display correspond to the prompts above them. Read the prompt each time it changes.'],
  [66,20,'Number keys','The blue number keys sit to the right of the screen. Check what the current field is asking for first.']]
};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function landmarks(url){const key=String(url).split('/').at(-1).replace(/\.webp$/,'');return Object.hasOwn(map,key)?map[key]:[];}
export function photoLesson(url,model,selected=0){
 const parts=landmarks(url);
 if(!parts.length)return '';
 const index=Math.max(0,Math.min(parts.length-1,selected|0)),[x,y,name,note]=parts[index];
 return `<div class="ap-interactive"><figure class="ap-surface"><img data-tutor-transparent alt="${esc(model)} layout" src="${esc(url)}" draggable="false">
 ${parts.map(([left,top,label],i)=>`<button type="button" class="ap-dot" data-ap-part="${i}" style="left:${left}%;top:${top}%" aria-label="${i+1}. ${esc(label)}" aria-pressed="${i===index}"><span>${i+1}</span></button>`).join('')}
 </figure><div class="ap-note" data-tutor-avoid aria-live="polite"><div><b>${esc(name)}</b><small>${index+1} / ${parts.length}</small></div>
 <p>${esc(note)}</p></div>
 <div class="ap-buttons">${parts.map(([, ,label],i)=>`<button type="button" data-ap-part="${i}" aria-pressed="${i===index}">${i+1} · ${esc(label)}</button>`).join('')}</div>
 ${voiceBar(name+'. '+note)}</div>`;
}
// Move to a second landmark only when it is explicitly named in this
// particular note. A simulator-only control is never inferred from a photo.
const compare={
 'ade-accenta-optima-lcd-keypad':{1:[['of the display',0],['two indicators',1]]},
 'advanced-mxpro5':{1:[['on the display',0]],2:[['on the display',0]]},
 'c-tec-zfp-cast':{1:[['The screen',0]],2:[['the display',0]]},
 'c-tec-cfp-standard':{1:[['same label',0]],2:[['the lights',1]]},
 'c-tec-xfp-32-zone':{0:[['zone grid',2]],2:[['text window',0],['labelled indication',2]]},
 'eaton-cf3000':{1:[['the display',0]]},
 'eaton-scantronic-i-on-series':{2:[['and the keypad',0]]},
 'fike-twinflexpro2':{1:[['the display',0],['A control',1]]},
 'gent-nano':{1:[['below the display',1]],2:[['the keys',1],['text report',0]]},
 'gent-sentri-one':{1:[['the display',0],['their prompts',1]]},
 'gent-vigilon-4-6-loop':{1:[['the display',0],['each light',1]],2:[['message window',0]]},
 'gent-vigilon-plus':{2:[['The display',0],['separate indication',2]],3:[['on the display',0]]},
 'hkc-quantum-70':{0:[['the keypad',1],['event wording',0]],2:[['small display',0]]},
 'honeywell-galaxy-mk7-keypad':{2:[['the numbers',1]]},
 'kentec-sigma-cp':{1:[['the indicators',0],['round buttons',1]],2:[['lit indicator',0]]},
 'kentec-taktis':{1:[['the screen above',0]]},
 'menvier-m750-m800-m800id':{2:[['display changes',0]]},
 'pyronix-enforcer-v11':{0:[['the cover',1],['record wording',0]]},
 'simplex-4100es-course-emulator':{2:[['the display',0],['beside the key',2]]},
 'simplex-4100es':{1:[['the screen',0]]},
 'tyco-minerva-mx':{1:[['the display',0]],2:[['the screen',0]]}
};

export function cuePhoto(host,url,i,voice){
 const scene=host.querySelector('.ap-interactive'),dots=scene.querySelectorAll('.ap-dot');
 const speech=scene.querySelector('[data-voice-text]').dataset.voiceText;
 const key=url.split('/').at(-1).replace(/\.webp$/,'');
 const stops=[[dots[i],0]];
 for(const [words,part] of compare[key]?.[i]||[])stops.push([dots[part],words]);
 return presentCues(host,scene,voice,speech,stops,{toggle:true});
}
export function openPhoto(button){
 const {apUrl:url,apModel:model}=button.dataset;
 if(!landmarks(url).length)return;
 const dialog=document.createElement('dialog');
 dialog.className='ap-dialog';dialog.setAttribute('aria-label','Panel tour');
 dialog.innerHTML=`<header><span>${esc(model)}</span><button type="button" aria-label="Close panel tour">Close ✕</button></header><section></section>`;
 document.body.append(dialog);
 dialog.querySelector('header button').onclick=()=>dialog.close();
 function close(){dialog.close();}
 let dismiss=()=>{};
 function draw(i){
  dismiss();
  const host=dialog.querySelector('section');
  host.innerHTML=photoLesson(url,model,i);
  tutorVoice.activate(host);
  dismiss=cuePhoto(host,url,i,tutorVoice);
 }
 dialog.addEventListener('click',e=>{
  const part=e.target.closest('[data-ap-part]');if(!part)return;
  const index=+part.dataset.apPart,onPicture=part.classList.contains('ap-dot');
  draw(index);dialog.querySelector((onPicture?'.ap-dot':'.ap-buttons button')+'[data-ap-part="'+index+'"]')?.focus({preventScroll:true});
  dialog.querySelector('.ap-note')?.scrollIntoView({block:'nearest'});
 });
 dialog.addEventListener('close',()=>{dismiss();window.removeEventListener('hashchange',close);dialog.remove();tutorVoice.stop();button.focus({preventScroll:true});});
 window.addEventListener('hashchange',close);dialog.showModal();draw(0);
}
export function tourButton(url,model,label='Explore the panel'){
 return landmarks(url).length?`<button type="button" class="ap-launch" data-ap-url="${esc(url)}" data-ap-model="${esc(model)}">${label}</button>`:'';
}
if(typeof document!=='undefined')document.addEventListener('click',e=>{
 const b=e.target.closest('[data-ap-url]');if(b)openPhoto(b);
});
