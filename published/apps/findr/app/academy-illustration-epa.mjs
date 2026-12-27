// Icon numbers refer to the three pictures in each report, in reading order.
// A spoken label during the recap can return to an icon already introduced
// in the explanation. Phrases here are scoped to the lesson paragraph only.
const illustrations={
 access:[
  [[0,'reader'],[1,'controller'],[2,'lock controls']],
  [[0,'Normal exit'],[1,'emergency release'],[2,'Approved means']],
  [[1,'credential'],[0,'Biometric recognition']]
 ],
 cctv:[
  [[0,'what you need to see'],[2,'enough detail']],
  [[0,'streams'],[1,'recording hours'],[2,'storage']],
  [[0,'angle'],[1,'masking'],[2,'retrieval']]
 ],
 env:[
  [[2,'drains'],[1,'leak']],
  [[1,'Order'],[0,'survey']],
  [[1,'carrier'],[0,'Non-hazardous waste'],[2,'transfer note'],[0,'hazardous waste normally'],[2,'consignment note']]
 ],
 fire:[
  [[1,'addressable device'],[2,'conventional zone']],
  [[0,'commissioning records'],[2,'handover'],[0,'scope-specific verification']]
 ],
 security:[
  [[0,'equipment standards'],[1,'monitored signalling'],[2,'site requirements']],
  [[0,'the hazard'],[1,'who is affected'],[2,'the controls']]
 ],
 intruder:[
  [[0,'alarm confirmation'],[1,'alarm transmission'],[1,'two transmission paths'],[2,'proof']],
  [[0,'site patterns']]
 ],
 combined:[
  [[0,'alarm zone'],[2,'security grade'],[1,'applicable requirement']],
  [[1,'safety control'],[2,'what evidence']]
 ],
 health:[
  [[2,'controls fit']],
  [[2,'PPE'],[1,'controls higher']],
  [[1,'Remove the hazardous lift'],[2,'appropriate aids']]
 ]
};

// Use the same text nodes for highlighting and narration, including apostrophes,
// decimal numbers and repeated phrases. Leave the original whitespace intact.
function lines(element){
 const result=[];
 for(const piece of element.textContent.split(/(?<=[.!?])(\s+)(?=\S)/u)){
  if(!piece.trim()){result.push(piece);continue;}
  const span=document.createElement('span');
  span.className='ep-spoken';
  span.textContent=piece;
  result.push(span);
 }
 element.replaceChildren(...result);
 return [...element.children];
}

export function epaCues(home,speech,{subject,index,path,touched,decided,found,solved,stretch,reveal,feedbackOnly}){
 const find=selector=>home.querySelector(selector);
 const stops=[];
 let from=0;
 function cue(target,text){
  const at=speech.indexOf(text,from);
  if(at<0)return;
  stops.push([target,at]);
  from=at+text.length;
 }
 function read(selector){
  const element=find(selector);
  for(const span of lines(element))cue(span,span.textContent);
 }
 if(!touched){
  const icons=home.querySelectorAll('.ep-art i');
  const text=find(':scope > p').textContent;
  const start=speech.indexOf(text);
  stops.push([find('h2'),0]);
  read(':scope > p');
  for(const [i,phrase] of illustrations[subject][index]){
   const local=text.indexOf(phrase);
   if(start<0||local<0)continue;
   const at=start+local;
   // Prefer the icon when the concept opens a sentence.
   const duplicate=stops.findIndex(([,offset])=>offset===at);
   if(duplicate>=0)stops.splice(duplicate,1);
   stops.push([icons[i],at]);
  }
  cue(find('.ep-art'),'Follow the picture.');
  path.forEach((label,i)=>cue(icons[i],label));
  cue(find('.ep-job strong'),'Now listen to the job notes.');
  read('.ep-job p');
  const question=find('.ep-try legend');
  cue(question,question.textContent);
  cue(null,'A. ');
 }else if(!decided){
  read('.ep-feedback');
  if(found){
   const question=find('.ep-correct legend');
   cue(question,question.textContent);
  }
  // Practice options rotate after a retry. Do not reveal any of them.
  if(from<speech.length)stops.push([null,from]);
 }else if(!feedbackOnly){
  stops.push([find('.ep-outcome strong'),0]);
  read('.ep-outcome p');
  if(solved){
   cue(find('.ep-outcome p+strong'),'Here’s how that looks on site.');
   read('.ep-outcome p:last-child');
  }else cue(find('.ep-correct legend'),'Try the other explanation.');
  if(stretch){
   cue(find('.ep-transfer strong'),'Try this without the notes.');
   read('.ep-transfer p');
   stops.push([null,from]);
  }
 }
 if(stretch&&reveal)read('.ep-transfer-result');
 return stops;
}

export function reviewCues(row){
 const parts=[...row.querySelectorAll('summary,p')];
 const speech=parts.map(part=>part.textContent).join('. ');
 const stops=[];
 let start=0;
 for(const element of parts){
  stops.push([element,start]);
  start+=element.textContent.length+2;
 }
 return {speech,stops};
}
