import {phrases,reviews,captions} from './academy-evidence-cues.mjs';

// Rectangles live in the drawing's own coordinate system, so the tip follows
// the equipment even when an SVG is letterboxed on a narrow phone.
const areas={
 labels:[[26,25,85,72],[184,17,116,87]],
 alarmLight:[[26,25,85,72],[165,27,142,69]],
 alarmCamera:[[26,25,85,72],[188,26,107,65]],
 paper:[[58,22,87,79],[192,26,76,75]],
 drawing:[[27,18,110,81],[192,38,96,61]],
 map:[[22,17,138,87],[160,17,138,87],[44,45,180,40]],
 signal:[[26,25,85,72],[211,31,78,71]],
 door:[[26,25,104,73],[197,16,79,92],[255,54,19,40]],
 light:[[5,27,142,69],[203,15,78,88]],
 call:[[26,23,105,76],[203,23,65,79]],
 camera:[[28,26,107,65],[195,20,87,82]]
};
export function markers(kind){
 return areas[kind].map(([x,y,w,h],i)=>
  `<rect data-ar-part="${i}" x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="none" pointer-events="none"/>`
 ).join('');
}

// Search in reading order so repeated words point to different locations.
// If copy changes, omit an unmatched cue instead of guessing a destination.
export function ranges(text,row){
 let from=0;
 const found=[];
 for(const part of row?.split('|')||[]){
  const detail='<>='.indexOf(part[0]);
  const words=detail<0?part:part.slice(1);
  const start=text.indexOf(words,from);
  if(start<0||!words)continue;
  from=start+words.length;
  found.push({start,words,detail});
 }
 return found;
}

function guide(host,speech){
 const stops=[];
 const part=i=>host.querySelector('[data-ar-part="'+i+'"]');
 function add(el,at){
  if(!el||at<0)return;
  if(stops.at(-1)?.[1]===at)stops.pop();
  stops.push([el,at]);
 }
 function mark(el,row){
  if(!el)return;
  const text=el.textContent;
  // Draft entries have typographic quotation marks in the UI only.
  const spoken=text.replace(/^“(.+)”$/s,'$1');
  const at=speech.indexOf(spoken);
  if(at<0)return;
  const base=at-text.indexOf(spoken);
  const sections=ranges(text,row);
  if(!sections.length){add(el,at);return;}
  const frag=el.ownerDocument.createDocumentFragment();
  let cursor=0;
  for(const {start,words,detail} of sections){
   if(detail>=0&&part(detail)){
    add(part(detail),base+start);
    continue;
   }
   const span=el.ownerDocument.createElement('span');
   span.textContent=words;
   frag.append(text.slice(cursor,start),span);
   cursor=start+words.length;
   add(span,base+start);
  }
  frag.append(text.slice(cursor));
  el.replaceChildren(frag);
 }
 return {stops,add,mark,part};
}

export function deckStops(host,speech,id,index,{checking,last,line,open,first,comment}){
 const {stops,add,mark,part}=guide(host,speech);
 const find=s=>host.querySelector(s);
 const lesson=phrases[id]?.[index],rows=reviews[id];
 if(checking){
  const result=find('.ar-result');
  if(!comment){
   add(find(first?'h2':'.ar-claim > span'),0);
   if(first)mark(find('.ar-job p'),lesson);
   mark(find('.ar-claim strong'),rows[line][0]);
   const prompt=find('.ar-judge legend');
   const at=speech.indexOf(prompt.textContent);
   add(prompt,at);
   if(at>=0)stops.push([null,at+prompt.textContent.length]);
  }
  if(result){
   const p=result.querySelector('p');
   const start=comment?0:speech.indexOf('You’ve got it.')>=0?speech.indexOf('You’ve got it.'):speech.indexOf('You chose ');
   add(result.querySelector('strong'),start);
   mark(p,rows[line][1]);
  }
 }else if(last){
  if(!comment){
   add(find('.ar-result > strong'),0);
   add(find('h2'),speech.indexOf('Here’s what I’d tell the client.'));
   mark(find(':scope > p'),lesson);
   add(find('.ar-update > strong'),speech.indexOf('Now imagine I ring you back'));
   mark(find('.ar-update > p'),rows[3][0]);
   add(find('.ar-update > p + p'),speech.indexOf('Would you change your verdict'));
   mark(find('.ar-update > b'),rows[open][0]);
  }
  const follow=find('.ar-update .ar-result p');
  if(follow){
   add(follow,speech.indexOf(follow.textContent));
   mark(follow,rows[3][1]);
  }
 }else{
  add(find('h2'),0);
  const paragraph=find(':scope > p');
  mark(paragraph,lesson);
  const caption=find('.ar-evidence figcaption');
  if(caption){
   // The spoken comparison comes *after* the note, even if a label
   // already appeared in the main paragraph.
   let offset=speech.indexOf(paragraph.textContent)+paragraph.textContent.length;
   for(const [i,label] of host.querySelectorAll('.ar-evidence b').entries()){
    const at=speech.indexOf(label.textContent,offset);
    add(part(i),at);
    if(at>=0)offset=at+label.textContent.length;
   }
   mark(caption,captions[id]);
  }
 }
 return stops;
}

export function scenarioStops(item,speech,id,i){
 const {stops,add,mark}=guide(item,speech);
 const row=reviews[id][4+i],feedback=item.querySelector('.bs-feedback');
 if(feedback){
  add(feedback.querySelector('strong'),0);
  mark(feedback.querySelector('p'),row[1]);
 }else{
  const title=item.querySelector('h3');
  add(title,0);
  mark(title,row[0]);
  // During the spoken options give the learner a clear, independent choice.
  stops.push([null,title.textContent.length]);
 }
 return stops;
}
