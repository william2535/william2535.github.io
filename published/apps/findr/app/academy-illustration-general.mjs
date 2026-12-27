// The two views can show different records or hide an object. A slash chooses
// the visible destination in view 0 / view 1. If the evidence is on the other
// sheet, point to its tab. Never put a hotspot on a possible answer.
const plans={
 route:{
  intro:[['door','final exit'],['edge','a step'],['lit','Emergency escape lighting'],['door','their way out'],['lamp','ordinary lights']],
  views:[
   [['door','The doorway'],['edge','edge of the step'],['second','Compare']],
   [['sign','The sign'],['edge','The step'],['shadow','shadow'],['edge','change of level']]
  ],
  replies:[
   [['sign','the sign'],['floor','the floor'],['edge','the step']],
   [['sign','The sign'],['edge','change in level']],
   [['lamp','Counting fittings'],['edge','the step'],['floor','the path']]
  ],
  hint:[['floor','Trace the route'],['edge','stairs'],['door','final exit']]
 },
 modes:{
  intro:[['lampA','maintained lamp'],['first','normal use'],['second','a power cut'],['lampB','non-maintained lamp'],['second','ordinary lighting fails']],
  views:[
   [['lampA','Lamp A'],['lampB','Lamp B'],['second','Power cut']],
   [['both','Both lamps'],['lampB','Only B'],['labelB','dark to lit']]
  ],
  replies:[
   [['lampB/first','dark in normal use'],['second/lampB','lit in the power cut'],['tabs','both views']],
   [['lampA','A was already lit'],['lampB','Compare B'],['tabs','same two pictures']]
  ],
  hint:[['tabs','expected mode'],['lampB/first','dark lamp'],['tabs','single photograph']]
 },
 duration:{
  intro:[['result','light up'],['heading','short function test'],['result','that response'],['second','duration test'],['first','monthly function'],['second','annual full-duration']],
  views:[
   [['asset','EL14'],['result','lit during'],['heading','brief check'],['result','no evidence']],
   [['asset','EL14'],['result','stayed lit']]
  ],
  replies:[
   [['result/first','lamp came on'],['heading/first','this entry'],['second/result','how long']],
   [['first','a moment'],['second/heading','whole period'],['second/result','timed result']],
   [['asset','right fitting'],['second/heading','expected duration'],['second/result','recorded outcome'],['reply','Other sites']]
  ],
  hint:[['asset','fitting ID'],['heading','kind of test'],['result','recorded result'],['second/result','specified duration']]
 },
 emlNote:{
  intro:[['asset','EL15'],['location','rear step'],['lit','it lit'],['work','short check'],['edge','hard to see'],['second','no duration result']],
  views:[
   [['asset','EL15'],['location','rear step'],['lit','lit in'],['work','short check'],['edge','step edge']],
   [['result','three-hour record'],['asset','EL14'],['location','upstairs'],['digit','last digit']]
  ],
  replies:[
   [['second/work','duration record'],['second/asset','EL14'],['digit','similar reference'],['asset/first','wrong fitting']],
   [['work/first','short check'],['edge/first','visibility concern'],['second/asset','missing record'],['reply','Report the concern']],
   [['edge/first','hard to see'],['second/asset','evidence is missing']]
  ],
  hint:[['asset/first','fitting'],['location/first','location'],['edge/first','concern'],['second/asset','still needs checking']]
 },
 rating:{
  intro:[['rating','13A'],['body','red extinguisher'],['contents','6 litres'],['rating','13A on its label'],['letter','letter A'],['number','number before it'],['rating','rating covers']],
  views:[
   [['body','extinguisher'],['tag','site tag'],['contents','contents marking'],['rating','fire rating']],
   [['rating','13A'],['definition','fire rating'],['contents','6 L']]
  ],
  replies:[
   [['contents','stated contents'],['number','number paired'],['letter','class letter']],
   [['tag','asset tag'],['body','this cylinder'],['rating','fire rating']],
   [['number','the number'],['letter','letter'],['rating','together'],['reply','overall provision']]
  ],
  hint:[['rating','printed rating'],['contents','contents'],['tag','site ID'],['body','red body']]
 },
 boxes:{
  intro:[['tag','EX08'],['stand','its stand'],['sign','the sign'],['space','space in front'],['body','An extinguisher'],['space','easy to reach']],
  views:[
   [['space','The space'],['tag','EX08'],['label','is clear'],['second','delivery picture']],
   [['cartons','Two cartons'],['top','top of the extinguisher']]
  ],
  replies:[
   [['body/top','identify the unit'],['second/cartons','the obstruction'],['reply','Raise it']],
   [['second/cartons','the cartons'],['top','extinguisher'],['second/cartons','getting to it']],
   [['sign','The sign'],['top','the equipment'],['second/cartons','the obstruction']]
  ],
  hint:[['space/cartons','the approach'],['body/top','the equipment'],['sign','visible sign'],['space/first','clear approach']]
 },
 service:{
  intro:[['tabs','two kinds of records'],['work','routine visual check'],['second','A competent person'],['work','monthly visual check'],['second','annual maintenance'],['copy','Local arrangements']],
  views:[
   [['date','May entry'],['work','visual check'],['asset','EX08'],['result','Access was clear']],
   [['date','April entry'],['asset','EX08'],['work','annual maintenance'],['result','service technician']]
  ],
  replies:[
   [['date/first','The date'],['work/first','visual check'],['heading','visit actually covered']],
   [['second/work','right evidence'],['asset','this unit'],['result/first','later observation'],['tabs','both records']]
  ],
  hint:[['work/first','visual check'],['second/work','maintenance record'],['asset','the asset'],['date','date'],['work','work described']]
 },
 extNote:{
  intro:[['first','the stockroom'],['tag','EX09'],['trolley','delivery trolley'],['second','service sheet'],['copy','EX08']],
  views:[
   [['trolley','The trolley'],['tag','EX09'],['first','location'],['trolley','the obstruction']],
   [['result','available sheet'],['asset','EX08'],['location','paper store'],['first','stockroom unit']]
  ],
  replies:[
   [['trolley/first','immediate access'],['second/asset','missing evidence'],['reply','A missing sheet']],
   [['second/heading','That sheet'],['second/asset','EX08'],['tabs','between rooms']],
   [['second/asset','its record'],['trolley/first','the trolley']]
  ],
  hint:[['trolley/first','access concerns'],['first','the location'],['tag/first','asset ID'],['second/asset','any record']]
 }
};

// SVG coordinates share the drawing's viewBox, so resizing does not move
// the indicated part relative to a lamp, sign, carton or printed line.
const regions={
 route:{door:[238,38,50,77],sign:[253,8,57,24],edge:[140,90,30,27],floor:[44,89,82,13],lamp:[36,16,64,16],lit:[184,16,64,16],shadow:[96,116,103,24]},
 modes:{lampA:[48,16,64,16],lampB:[208,16,64,16],both:[48,16,224,16],labelB:[189,108,102,24]},
 rating:{body:[48,23,41,83],tag:[39,113,58,24]},
 boxes:{sign:[8,8,82,24],tag:[92,113,58,24],body:[101,23,41,83],stand:[95,102,53,8],top:[90,8,58,36],cartons:[67,48,148,64],space:[11,63,66,30],label:[198,16,110,24]},
 extNote:{tag:[92,113,58,24],trolley:[56,49,150,84]}
};
const selectors={first:'[data-ag="view-0"]',second:'[data-ag="view-1"]',tabs:'.ag-views',reply:'.ag-feedback p',copy:'.ag-copy p'};

export function generalCues(host,{course,step,view,pick,reason,hint,speech,speakable}){
 const find=selector=>host.querySelector(selector);
 const stops=[];
 const add=(target,offset)=>{if(offset>=0)stops.push([target,speakable(speech.slice(0,offset)).length]);};
 if(!step){
  add(find('h1'),0);
  course.steps.forEach((s,i)=>add(find('[data-ag="page-'+i+'"] span'),speech.indexOf(s.tip)));
  return stops;
 }
 const svg=find('figure>svg'),plan=step.plan||plans[step.picture];
 function resolve(name){
  const pair=name.split('/');
  name=pair[view]||pair[0];
  if(selectors[name])return find(selectors[name]);
  const item=svg.querySelector('[data-ag-part="'+name+'"]');
  if(item)return item;
  const region=regions[step.picture]?.[name];
  if(!region)return null;
  const [x,y,width,height]=region;
  const box=document.createElementNS('http://www.w3.org/2000/svg','rect');
  for(const [key,value] of Object.entries({x,y,width,height,fill:'none','data-ag-part':name}))box.setAttribute(key,value);
  svg.append(box);
  return box;
 }
 // Scope each phrase to the currently narrated section. In particular,
 // “EL14”, “13A” and similar words recur in questions and distractors.
 function segment(text,selector,points=[]){
  const start=speech.indexOf(text);
  if(start<0)return;
  const offsets=points.map(([part,phrase])=>[part,text.indexOf(phrase)]);
  if(offsets.every(([,i])=>i!==0))add(find(selector),start);
  for(const [part,i] of offsets)if(i>=0)add(resolve(part),start+i);
 }
 function teachStandard(){
  segment(step.reference,'.ag-standard b');
  segment(step.takeaway,'.ag-rule');
  if(step.memory)segment(step.memory,'.ag-memory');
 }
 if(reason==='standard')teachStandard();
 else if(reason==='hint'&&hint)segment(step.tip,'.ag-hint p',plan.hint);
 else{
  if(reason!=='answer'){
   if(reason!=='view'){
    const titleAndCopy=step.title+' '+step.tutor;
    segment(titleAndCopy,'h1',[['copy',step.tutor],...plan.intro]);
   }
   segment(step.captions[view],'figcaption',plan.views[view]);
   segment(step.ask,'legend');
   add(null,speech.indexOf('Option 1.'));
  }
  if(pick!==null){
   segment(step.answers[pick][1],'.ag-feedback p',plan.replies[pick]);
   segment(step.tip,'.ag-tip',plan.hint);
   if(reason==='answer'&&pick===step.correct&&speech.includes(step.takeaway))teachStandard();
   segment('Try another answer when you’re ready.','.ag-feedback small');
  }
 }
 return stops;
}
