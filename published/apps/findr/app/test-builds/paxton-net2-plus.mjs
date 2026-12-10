import {net2PracticeRoles,registrationInitial,supportsDoors,pressRegistration,viewRegistration} from './shared/paxton-net2-registration.mjs?findr_release=0.43.100';
import {eventInitial,pressNet2Events,viewNet2Events} from './shared/paxton-net2-events.mjs?findr_release=0.43.172';
// Paxton Net2 Plus instructions INS-30080, PDF p. 3.
// These are passive indicator snapshots only. No controls interact with an ACU.
const scenarios = Object.freeze({
  standby: {label: 'Running, no server shown', line: 'The green OK heartbeat indicates the controller software is running. This snapshot shows no server connection.'},
  boot: {label: 'Power-up self-check', line: 'The OK light flashes quickly during the documented power-up check, before changing to the slower heartbeat.'},
  'server-100': {label: 'Server connected · 100 Mbit/s', line: 'Server Connected is steady green. The separate green Server Link light represents 100 Mbit/s.', speed: '100'},
  'server-10': {label: 'Server connected · 10 Mbit/s', line: 'Server Connected is steady green. The separate orange Server Link light represents 10 Mbit/s.', speed: '10'},
  receive: {label: 'Receiving data', line: 'The Rx light represents incoming data. This snapshot shows reception without a reply.', rx: true},
  response: {label: 'Responding to data', line: 'The Tx light represents a response by this controller. The image freezes a transmit moment, not the whole exchange.', tx: true},
});
// APN-1189 pp. 1–2, 4. The trainer uses preset synthetic scopes instead
// of a live database or the real desktop report wizard. No files are written.
const reportSource='https://www.paxton-access.com/wp-content/uploads/2019/07/AN1189.pdf';
const reportDefaults={type:'doors',period:'sample'};
const reports = Object.freeze([
  {id:'report-doors',label:'Door Events report',demo:true},
  {id:'report-users',label:'User Events report',demo:true},
  {id:'report-period-sample',label:'12 September · sample date',demo:true},
  {id:'report-period-previous',label:'11 September · previous date',demo:true},
  {id:'report-save',label:'Keep this demo report',demo:true},
  {id:'report-restore',label:'Restore kept demo report',demo:true},
  {id:'report-back',label:'Back from sample reports',demo:true},
]);
const reportAction=(state,key)=>{
  if(key==='report-open')return {...state,reportOpen:true,doorsOpen:false,eventOpen:false,report:{...reportDefaults}};
  if(!state.reportOpen)return state;
  if(key==='report-back')return {...state,reportOpen:false};
  if(key==='report-doors'||key==='report-users')return {...state,report:{...state.report,type:key.slice(7)}};
  if(key==='report-period-sample'||key==='report-period-previous')return {...state,report:{...state.report,period:key.slice(14)}};
  if(key==='report-save')return {...state,savedReport:{...state.report}};
  if(key==='report-restore'&&state.savedReport)return {...state,report:{...state.savedReport}};
  return state;
};
function reportView(state){
  const {type,period}=state.report;
  const byUser=type==='users';
  // Same fixed demonstration set as the Events screen; omit person/door labels from results.
  const rows=period==='sample'?viewNet2Events(eventInitial()).rows.filter(row=>!byUser||row.user!=='—'):[];
  const saved=state.savedReport?('Kept: '+(state.savedReport.type==='users'?'User Events':'Door Events')+' · '+(state.savedReport.period==='sample'?'12 September':'11 September')):'No demo report kept yet';
  return {title:'Net2 Reports · '+(byUser?'User Events':'Door Events'),lines:[
    (period==='sample'?'12 September':'11 September')+' · '+rows.length+' fictional '+(rows.length===1?'event':'events'),
    ...rows.map(row=>row.time+' · '+row.event),saved,
  ]};
}
const controls = Object.freeze([
  Object.freeze({id:'events-open',label:'Open sample Net2 Events',demo:true}),
  Object.freeze({id:'doors-open',label:'Open sample Net2 Doors',demo:true}),
  Object.freeze({id:'report-open',label:'Open sample Net2 Reports',demo:true}),
  ...reports.map(Object.freeze),
  ...Object.entries(scenarios).map(([key,scene])=>Object.freeze({id:key,label:scene.label,demo:true})),
]);

const initialState = () => ({scene:'standby',...eventInitial(),...registrationInitial(),reportOpen:false,report:{...reportDefaults},savedReport:null});
const controlAvailable=(state,key)=>{
  if(!supportsDoors(state,key))return false;
  if(key==='report-open')return !state.reportOpen;
  if(key==='report-restore')return state.reportOpen&&!!state.savedReport;
  if(key?.startsWith('report-'))return state.reportOpen;
  return true;
};

function press(state, key) {
  if(typeof key==='string'&&key.startsWith('report-'))return reportAction(state,key);
  if(state.reportOpen&&(key==='events-open'||key==='doors-open'||key?.startsWith?.('practice-role:'))){
    const next=press({...state,reportOpen:false},key);
    return key==='doors-open'&&!next.doorsOpen?state:next;
  }
  const doors=pressRegistration(state,key,false);
  if(doors!==state)return key==='events-open'?pressNet2Events(doors,key):doors;
  const events=pressNet2Events(state,key);
  if(events!==state)return events;
  return typeof key==='string'&&Object.hasOwn(scenarios,key)&&key!==state.scene
    ? {...state,scene:key} : state;
}

function view(state) {
  const scene = scenarios[state.scene];
  const speed = scene.speed;
  const registration=viewRegistration(state,false);
  const report=state.reportOpen?reportView(state):null;
  return {
    ...(registration?{registration}:{}),
    title:report?.title||(registration?'Net2 Doors':state.eventOpen?'Net2 Events':scene.label),
    ...(state.eventOpen?{events:viewNet2Events(state)}:{}),
    rate:state.scene==='boot'?'rapid':'slow',
    lines: report?.lines||[scene.line],
    indicators: [
      {label: '12/24V power', active: true, color: 'green'},
      {label: state.scene === 'boot' ? 'OK · fast self-check' : 'OK · slow heartbeat', active: true, color: 'green', pattern: 'flashing'},
      {label: 'Server Connected', active: Boolean(speed), color: 'green'},
      {label: speed === '10' ? 'Server Link · orange / 10 Mbit/s' : speed === '100' ? 'Server Link · green / 100 Mbit/s' : 'Server Link', active: Boolean(speed), color: speed === '10' ? 'amber' : 'green'},
      {label: 'Rx · receive', active: Boolean(scene.rx), color: 'red', ...(scene.rx ? {pattern: 'flashing'} : {})},
      {label: 'Tx · response', active: Boolean(scene.tx), color: 'green', ...(scene.tx ? {pattern: 'flashing'} : {})},
    ],
    note:report?'Training Reports uses preset dates and a fixed fictional dataset. Kept selections live only in this open emulator; nothing is exported or saved to disk.':'FINDR uses rings to mark indicator flashes. The Net2 Events view contains fictional records only. No controller or door is connected.',
  };
}

export const trainer = Object.freeze({
  id: 'paxton-net2-plus',menuMapId:'paxton-net2-plus',
  title: 'Paxton Net2 Plus',
  category: 'Access control',
  fascia:'paxton-net2-plus-yellow',
  scope: 'Recognise the yellow Net2 Plus 682-493 board and its indicators. Open the sample Net2 Events or Reports, or inspect the sample Net2 Doors view.',
  image: 'paxton-net2-plus.webp',
  packId: 'paxton-access-control',
  source: Object.freeze({
    title: 'Paxton Net2 plus installation instructions (INS-30080)',
    url: 'https://www.paxton-access.com/wp-content/uploads/2019/03/ins-30080.pdf',
  }),
  roles:net2PracticeRoles,controlAvailable,controls,
  workflows: Object.freeze([
    Object.freeze({label:'Compare two sample report scopes',description:'Open sample Net2 Reports. Compare Door Events and User Events using the two fictional date presets. Keep then restore a demo selection; this does not run or save a report outside the emulator.',pdfPage:2,sourceUrl:reportSource+'#page=2'}),
    Object.freeze({label:'Sort the sample events by column',description:'Tap User, Where or another heading to change the order, and tap it again to reverse. Clear restores newest first.',pdfPage:2,sourceUrl:'https://www.paxton-access.com/wp-content/uploads/2019/03/AN1058.pdf#page=2'}),
    Object.freeze({label:'Narrow the log by event type',description:'Open Extend View, set Event type to Access denied and press Search. Combine it with the Reception door view, then Clear to return to all events.',pdfPage:3,sourceUrl:'https://www.paxton-access.com/wp-content/uploads/2019/03/AN1058.pdf#page=3'}),
    Object.freeze({label:'Detect a fictional wired controller',description:'In sample Net2 Doors, use Detect to add the wired demonstration unit. The System Engineer alone can remove its sample desktop record.',pdfPage:1,sourceUrl:'https://www.paxton-access.com/wp-content/uploads/2019/03/AN1037.pdf#page=1'}),
    Object.freeze({label:'Search the fictional desktop event list',
      description:'Open sample Net2 Events and search Workshop. Select a row, then use Clear to restore the newest-first list.',
      pdfPage:3,sourceUrl:'https://www.paxton-access.com/wp-content/uploads/2019/03/AN1058.pdf#page=3'}),
    Object.freeze({label:'View a single demo door',
      description:'Select Workshop or Reception from the Door filter. No door operation is available.',
      pdfPage:4,sourceUrl:'https://www.paxton-access.com/wp-content/uploads/2019/03/AN1058.pdf#page=4'}),
    Object.freeze({
      label: 'Compare self-check and heartbeat',
      description: 'Switch between the two demo snapshots and compare the fast and slow OK indications.',
      pdfPage: 3,
    }),
    Object.freeze({
      label: 'Distinguish server connection from OK',
      description: 'Compare the running snapshot with a connected snapshot. Each shows the OK heartbeat, but only one shows Server Connected.',
      pdfPage: 3,
    }),
    Object.freeze({
      label: 'Recognise the two link-speed colours',
      description: 'Compare the two connected snapshots. Server Link changes colour while Server Connected stays green.',
      pdfPage: 3,
    }),
    Object.freeze({
      label: 'Tell receipt from response',
      description: 'Compare the fictional Rx and Tx snapshots using their indicator labels and colours.',
      pdfPage: 3,
    }),
  ]),
  initialState,
  press,
  view,
});
