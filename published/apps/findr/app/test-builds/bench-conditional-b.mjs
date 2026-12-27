// Offer only controls that work in the learner's current scenario. No scenario
// selectors, role changes or quiz answers appear in these key sequences.
export function conditionalB(t,s){
 const guides=[];
 const add=(id,title,keywords,detail,keys)=>guides.push({id,title,keywords,detail,keys});
 switch(t.id){
  case 'fermax-duox-veo-xs-9448':
   if(s.stage==='picture'||s.stage==='menu'){
    for(const kind of ['brightness','contrast','colour']){
     const change=s.values[kind]<10?'plus':'minus';
     add('preview-'+kind,'Preview picture '+kind,'video settings image monitor colour color',
      'Change one step, then cancel to restore the previous picture.',
      [...(s.stage==='picture'?['menu']:[]),kind,change,'cancel']);
    }
   }else if(s.stage==='adjust'){
    add('cancel-preview','Discard the '+s.kind+' preview','cancel restore picture settings','Return to the previous picture.',['cancel']);
    if(s.draft!==s.values[s.kind])add('keep-preview','Keep the '+s.kind+' preview','apply picture settings','Apply this change to the sample picture.',['apply']);
   }
   break;
  case 'videx-6256': {
   if(s.stage==='ringing')add('call','Answer and end the call','handset pick up replace incoming intercom',
    'Lift the handset to answer. Replace it to return to standby.',['handset','handset']);
   else if(s.lifted)add('call','Replace the handset','hang up end call','Return the handset to standby.',['handset']);
   if(s.stage==='ringing'||s.stage==='conversation'){
    const left='brightness-left',right='brightness-right';
    add('picture','Compare picture brightness','video roller adjust monitor',
     'Move the brightness roller one step and back.',s.brightness<10?[right,left]:[left,right]);
   }
   const other=s.volume==='high'?'low':'high';
   add('tone','Compare call tone settings','ringer volume switch sound',
    'Try '+other+' volume, then restore the '+s.volume+' setting.',['volume-'+other,'volume-'+s.volume]);
   break;
  }
  case 'visonic-powermax-pro':
   if(s.fixture==='trouble'){
    // i OK cycles from READY TRBL through the status prompt and two records.
    if(s.index<1)add('battery','Read the low battery troubles','fault zone trouble records warning amber trbl',
     'Check the zone code and location on each remaining record.',Array(1-s.index).fill('info'));
    if(s.index>=0)add('status','Return to READY TRBL','status trouble fault battery',
     'Finish the review. The amber trouble indicator stays on.',Array(2-s.index).fill('info'));
   }
   break;
  case 'zeta-smartconnect-smart10-64': {
   if(s.role!=='user'||(s.page!=='user'&&s.page!=='log'))break;
   const start=s.page==='user'?['log']:s.details?['back']:[];
   const current=s.page==='user'?0:s.selected;
   const move=target=>[...start,...Array(Math.abs(target-current)).fill(target<current?'up':'down')];
   if(!s.details)add('details','Open event 002 details','history log operation more information panel status',
    'Open the panel status review in the sample log.',[...move(1),'operation-details:002']);
   if(current!==2)add('alarm','Find the detector alarm in the log','history fire zone alarm event',
    'Read the zone and point for record 003.',move(2));
   if(current!==4)add('test','Find the test event','log test record history detector',
    'Check the time and location of record 005.',move(4));
   if(s.details)add('back','Return to the event log','history back details','Close the detail view and keep the same record selected.',['back']);
   break;
  }
 }
 return guides;
}
