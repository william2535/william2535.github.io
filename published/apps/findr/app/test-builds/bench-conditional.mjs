// Some trainers expose their keys only inside an authorised practice screen.
// Read the screen the learner has already chosen. Never open a scenario or
// select a role here. Each path contains only keys on the rendered keypad.
export function conditionalGuides(t,s){
 const out=[];
 const add=(id,title,path,keywords='')=>{
  const keys=path.trim().split(/\s+/);
  const label=t.controls.find(k=>k.id===keys[0])?.label;
  out.push({id:'screen-'+id,title,keywords,detail:label?'Start with '+label:'Follow the highlighted controls.',keys});
 };
 const move=(at,to,prev='up',next='down')=>((at>to?prev:next)+' ').repeat(Math.abs(to-at));
 const pick=(at,to)=>move(at,to)+'enter ';
 const {role,page,screen}=s;
 switch(t.id){
  case 'haes-esprit':{
   const reportPrefix=page==='main'?move(s.selected,2,'left','right')+'enter ':page==='report'?'':null;
   const eventsPrefix=reportPrefix!==null?reportPrefix+move(page==='report'?s.selected:0,0)+'enter ':page==='events'?'':null;
   const statusPrefix=reportPrefix!==null?reportPrefix+move(page==='report'?s.selected:0,1)+'enter ':page==='reportStatus'?'':null;
   if(eventsPrefix!==null){
    const row=page==='events'?s.selected:0;
    for(const [index,id,title,keywords] of [
      [0,'alarm','Read current alarms','alarm fire current events zones'],
      [1,'fault','Read current faults','fault log active faults current'],
      [2,'disable','Read the current disablement report','disabled items status report'],
      [3,'test-report','Read the current test report','tested zones current test'],
      [4,'other','Read other current events','other non fire event report']
    ])add(id,title,eventsPrefix+move(row,index)+'enter',keywords);
   }
   if(statusPrefix!==null){
    const row=page==='reportStatus'?s.selected:0;
    add('loop-status','Read loop status',statusPrefix+move(row,0)+'enter','loop report');
    add('device-status','Find Device Status',statusPrefix+move(row,1)+'enter','device point detector report');
    add('psu-status','Read the PSU card report',statusPrefix+move(row,2)+'enter','power supply status auxiliary');
    add('battery-status','Read the battery report',statusPrefix+move(row,3)+'enter','battery volts temperature');
   }
   if(reportPrefix!==null){
    const at=page==='report'?s.selected:0;
    add('versions-report','Read panel versions',reportPrefix+move(at,2)+'enter','firmware version');
    add('history-report','Read event history',reportPrefix+move(at,3)+'enter','log history recorded events timestamp');
    add('counter-report','Read the alarm count',reportPrefix+move(at,4)+'enter','historical counter count alarm');
   }
   if(page==='reportDevice'){
    if(s.deviceLoop===1)add('fitted-loop','Select the fitted sample loop','left','loop inventory device');
    if(s.deviceLoop===0)add('device-condition','Read the selected point condition','enter','device fault status no response');
   }
   if(['reportAlarm','reportFault','reportDisable','reportTest','reportOther'].includes(page))
    add('return-main','Return to Main Menu','return','back exit report');
   if(['reportDevice','deviceCondition','reportPsu','reportBattery','reportLoop'].includes(page))
    add('return-status','Return to Report Status','return','back exit status report');
   if(role!=='al2'||s.reportOnly)break;
   const pre=page==='main'?move(s.selected,0,'left','right')+'enter ':page==='user'?'':null;
   const test=pre!==null?pre+move(page==='user'?s.selected:0,1,'left','right')+'enter ':page==='test'?'':null;
   if(test!==null){
    const row=page==='test'?s.selected:0;
    add('walk','Find the walk test zones',test+move(row,1,'left','right')+'enter enter','test settings zones included excluded');
    add('test','Find Test On/Off',test+move(row,0,'left','right')+'enter','zone testing sounders');
   }
   if(pre!==null)add('lamp','Test the indicator lamps',pre+move(page==='user'?s.selected:0,5,'left','right')+'enter','lights LEDs lamp test');
   break;
  }
  case 'protec-6500':
   if(screen==='history'){
    add('fault','Read non-fire events','all-non-fires','fault log history');
    add('fire','Read fire events','all-fires','alarms history log');
    add('count','Read the historic alarm count','count','counter');
   }
   break;
  case 'fike-twinflexpro':{
   if(!['user','supervisor'].includes(role))break;
   const root=screen===role;
   const tests=root?(s.cursor===1?'':'digit-2 ')+'enter ':['testModes','userTests'].includes(screen)?'':null;
   if(tests!==null&&role==='supervisor'){
    add('walk','Find the zone walk test',tests+(screen==='testModes'&&s.cursor===1?'':'digit-2 ')+'enter','silent audible test zones');
   }
   if(tests!==null){
    const controls=tests+(screen==='testModes'&&s.cursor!==0?'digit-1 ':'')+'enter ';
    add('led','Test the LEDs',controls+'digit-2 enter','lamps indicators lights');
    add('lcd','Test the LCD',controls+'enter','display test');
   }
   if(root&&role==='supervisor')add('log','Read the event log',(s.cursor===4?'':'digit-5 ')+'enter enter','events history');
   break;
  }
  case 'orisec-wcp40k':{
   if(!['manager','master'].includes(role))break;
   const root=screen==='role-menu';
   const tests=root?pick(s.selected,1):screen==='test-menu'?'':null;
   if(tests!==null){
    const row=root?0:s.selected;
    add('walk','Open Walk test zones',tests+pick(row,0),'system tests detector walk test');
    add('status','View zone status',tests+pick(row,1),'zone activity');
    add('module','View module status',tests+pick(row,2),'signal GSM');
   }
   if(root||screen==='menu')add('log','Read the event log',(root?pick(s.selected,0):'')+pick(root?0:s.selected,0),'system event logs history');
   break;
  }
  case 'risco-agility-4':
   if(screen==='sample-activities')add('walk','Find Start Walk Test','enter','activities detector test');
   if(screen==='menu')add('log','Read the event log',move(s.choice,0,'older','newer')+'enter','history');
   break;
  case 'risco-lightsys-air':
   if(screen==='menu'){
    const go=i=>move(s.selection,i,'older','newer')+'enter ';
    if(role==='grand'&&s.menuMode==='authorised')add('walk','Find the walk test options',go(2)+'enter','maintenance full quick test');
    add('log','Read the event log',go(1),'history');
   }else if(screen==='maintenance')add('walk','Find the walk test options','enter','full quick test');
   break;
  case 'c-tec-cfp-alarmsense':
   if(role==='al2'&&s.accessed&&!s.testing&&!s.programming)add('lamp','Test the indicator lamps','lamp-test','lamp test LEDs lights');
   break;
  case 'hochiki-firenet-plus':{
   if(role==='two'){
    const at=page==='level-two-ready'?0:page==='level-two-menu'?s.pick:page==='devices'?1:page==='clock'?3:null;
    const prefix=page==='level-two-ready'?'right ':['devices','clock'].includes(page)?'left ':'';
    if(at!==null&&page!=='devices')add('device','View device readings',prefix+move(at,1)+'right','detector status address');
    if(at!==null&&page!=='clock')add('clock','Inspect sample clock fields',prefix+move(at,3)+'right','system date time clock');
    if(page==='devices'&&s.index<3)add('device-next','Read the next sample device','down','device readings');
    if(page==='clock'&&s.index<5)add('clock-next','Read the next clock field','down','date time');
   }
   if(role==='three'){
    let prefix=null,at=0;
    if(page==='main')prefix=move(s.pick,2)+'right right ';
    if(page==='log')prefix=move(s.pick,0)+'right ';
    if(page==='types'){prefix='';at=s.pick;}
    if(page==='records'){prefix='left ';at=s.type;}
    if(prefix!==null){
     if(page==='main'||page==='log')add('log','Find the event log filters',prefix,'history view events');
     const filters=[[0,'fire','Read fire history'],[1,'prealarm','Read pre-alarm history'],[2,'trouble','Read trouble history'],[4,'other','Read other events'],[5,'all','Read all event history']];
     for(const [i,id,title] of filters)if(page!=='records'||s.type!==i)add('history-'+id,title,prefix+move(at,i)+'right',id+' event log history');
    }
   }
   break;
  }
  case 'pyronix-euro-mini':{
   if(!s.coverOpen||!['standard','manager'].includes(role))break;
   const skips=['manager-menu','change-code','review-log','walk-menu'].indexOf(screen);
   if(skips>=0){
    add('walk','Choose areas for a walk test','no '.repeat(3-skips)+'yes','walk test detectors');
    if(skips<3)add('log','Read the panel log','no '.repeat(2-skips)+'yes yes','events history');
   }
   break;
  }
  case 'veritas-r8':
  case 'veritas-r8-plus':{
   if(s.coverClosed||role!=='user')break;
   const path={testReady:'prog-test digit-0 digit-6',testProg:'digit-0 digit-6',testPrefix:'digit-6'}[s.phase];
   if(path)add('walk','Open the walk test',path,'zones detectors test 06');
   if(s.phase==='walk'||s.phase==='testEnd')add('end','End the walk test',s.phase==='walk'?'reset-view reset-view':'reset-view','return to unset');
   break;
  }
  case 'tunstall-careassist':
   if(screen==='history'&&s.pick===0)add('log','Read local alarm history','select','view locally events log');
   if(screen==='triggers'&&s.index===0)add('trigger','Read the next trigger','down','devices');
   break;
  case 'advanced-exgo':
   if(s.history===0)add('log','Read the previous fault','up','history event log');
   break;
  case 'ems-smartcell-control-panel':
   if(screen==='menu'&&role==='level2'&&s.pick===0)add('log','Read fault history','select select three three select','event log faults');
   if(screen==='status'&&s.sample)add('faults','Read current faults','two','system status trouble');
   break;
  case 'global-fire-junior-v4':
   if(role==='service'&&screen==='monitor'){
    add('values','Review the detector list','enter enter','device count');
    add('sounders','Set audible confirmation','enter down enter','sounders');
    add('zones','Select a zone to test','enter up enter','walk test');
   }
   if(screen==='status'&&s.mixed&&!s.queue){
    add('faults','Review the fault queue','review-fault','faults');
    add('fires','Review the fire queue','review-fire','alarms');
   }
   if(screen==='menu'&&role==='log-user')add('log','Find Display Historic Log','enter enter','event history');
   break;
  case 'nittan-evolution-1':
   if(page==='user'){
    add('log','Read the event log','log','events history');
    add('devices','View the zone devices','zones zone-dev','detectors');
   }
   break;
  case 'acre-vanderbilt-spc-comfort-keypad':
   if(page==='menu'&&role==='user'){
    add('log','Read the event log',move(s.menuIndex,1)+'select','history');
    add('battery','Read battery status',move(s.menuIndex,0)+'select select','system status power voltage');
   }
   break;
 }
 return out;
}
