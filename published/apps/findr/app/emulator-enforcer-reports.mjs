// Enforcer V11, programming SAP 102028847-02 pp31–36,43 and
// communications SAP 102028846-01 pp7–8,11–12. All readings are fictional.
// Only the supplied practice snapshot is consulted. No network calls or timers.
const communications={
  'wi-fi-strength':'22 / 31', 'wi-fi-ip-address':'192.0.2.24',
  'wi-fi-subnet-mask':'255.255.255.0', 'wi-fi-router-address':'192.0.2.1',
  'pstn-line-status':'Present','app-status':'Full Network','arc-status':'No network',
  'lan-ip-address':'198.51.100.27','lan-subnet-mask':'255.255.255.0',
  'lan-gateway':'198.51.100.1','gprs-signal':'18 / 31',
  'last-app-contact':'187 s','last-polled-cloud':'193 s','last-polled-arc':'205 s',
};
const voltages={panel:'13.7',zem:'13.5',output:'13.6',keypad:'13.2',reader:'13.1'};
const radio={
  'input-signal':['92%','85%','78%','81%','74%','21%'], 'input-battery':['Good','Good','Replace','Good','Good','Good'],
  'bell-signal':['85%','73%'], 'bell-battery':['Good','Replace'],
  'station-signal':['85%','72%','79%'],'station-battery':['Good','Replace','Good'],
};
// These samples each have one external module, in addition to onboard Wi-Fi.
// No inferred position between the common readouts and an extension bank
// is claimed as physical firmware timing or a universal option order.
const deviceFor=id=>id?.startsWith('py-diag-lan-')?'Ethernet':id==='py-diag-gprs-signal'?'GPRS':
  id==='py-diag-pstn-line-status'?'PSTN':null;
function hardware({model,helpers}){
  const value=helpers.valueFor(model.nodes['py-comms-modem']);
  return ['Ethernet','GPRS'].includes(value)?value:'PSTN';
}
function commsFields(args){
  const {state,frame,node}=args;
  const configured=hardware(args);
  const preview=deviceFor(state.pendingJump[0])||state.runtimeState.reportModule;
  delete state.runtimeState.reportModule;
  frame.module=preview||configured;
  frame.preview=frame.module!==configured;
  return node.children.filter(id=>!deviceFor(id)||deviceFor(id)===frame.module);
}
const versions={
  'panel-software':'V11.40f','hub-software':'V3.54','internal-wi-fi':'V1.02',
};
export function enforcerReports(config){
  const o=config.overrides;
  o['py-diag-comms'].sequenceFor=commsFields;
  o['py-software'].sequenceFor=args=>{
    args.frame.module=hardware(args);
    return args.node.children;
  };
  for(const [key,value] of Object.entries(versions)){
    const n=o['py-software-'+key];
    n.displayLines=[n.displayLines[0],value+' · DEMO'];
    n.evidenceNote='Fictional software revisions only. This is not a hardware compatibility list.';
  }
  for(const [suffix,value] of Object.entries(communications)){
    const n=o['py-diag-'+suffix];
    n.displayLines=[n.displayLines[0],value+' · DEMO'];
    n.evidenceNote='Fictional module snapshot. Contact ages are fixed samples. No connection or polling.';
  }
  for(const [device,value] of Object.entries(voltages)){
    const n=o['py-diag-volts-'+device];
    n.displayLines=[n.displayLines[0],value+'V · DEMO'];
    n.evidenceNote='Fictional PSU reading. YES advances through the readings. NO leaves View PSUs.';
  }
  for(const suffix of [...Object.keys(radio),'wireless-inputs']){
    const n=o['py-diag-'+suffix];
    n.returnToSelector=true;
    n.radioSamples=radio[suffix];
    if(n.radioSamples)n.sourceRefs=[34,35].map(pdfPage=>({sourceId:'prog',pdfPage,printedPage:String(pdfPage)}));
  }
  o['py-diag-volts-keypad'].recordIds=['1','3'];
  // SAP 102028847-02 pp35–36. Menu questions already exist in the atlas.
  // Give the frequency readouts a shared model, without fabricating the
  // reason for a channel switch or a firmware-specific sequence.
  // The guide says NO exits the frequency display. Use separate FINDR
  // arrows for optional field inspection, not a series of NO questions.
  Object.assign(o['py-diag-frequency'],{menuNextKey:'right',menuPreviousKey:'left'});
  for(const key of ['frequency','channel','frequency-status','first-sf']){
    const n=o['py-diag-'+key];
    n.frequencyReport=true;
    n.keypadNote=true;
    n.aliases=['single frequency','dual frequency','first SF','SF/DF','radio diagnostics'];
    n.sourceRefs=[{sourceId:'prog',pdfPage:36,printedPage:'36'}];
    n.evidenceNote='The V11 guide defines these fields. Their question order is illustrative. Add or remove the single-frequency contact to change the demo readings.';
  }
  Object.assign(o['py-diag-channel-reason'],{
    mode:'info',displayLines:['Channel Reason','Unverified'],
    evidenceNote:'Reference only. A reason string and channel change event for this firmware have not been verified.',
  });
  for(const id of ['py-log-panel','pm-log-panel','py-log-access','pm-log-access']){
    const n=o[id];
    if(id.endsWith('-panel'))n.filter='panel';
    n.keypadNote=true;
    n.sourceRefs=[{sourceId:'prog',pdfPage:31,printedPage:'31'}];
    n.evidenceNote='Panel events and access activity use separate demo histories. C shows available detail. A returns to the summary.';
  }
  const load='py-test-battery';
  Object.assign(o[load],{
    mode:'action',sourceRefs:[{sourceId:'prog',pdfPage:33,printedPage:'33'}],
    evidenceNote:'Fictional successful load test only. The voltage and elapsed time are illustrative.',
  });
  for(const id of ['py-test-sounds','pm-sounds']){
    o[id].evidenceNote='Short synthetic preview tones only. No settings change. Exact audio and timing are unverified.';
    o[id].sourceRefs=[{sourceId:'prog',pdfPage:32,printedPage:'32'}];
  }
  // Keep the load result in the running frame only. A new route, reload
  // or model switch must never receive a result from an earlier test.
  config.runtime={
    onActivate({frame,node}){
      if(node.id===load)frame.loadMs=900;
    },
    advance(state,ms){
      const frame=state.trail.at(-1);
      if(frame.id!==load||!frame.loadMs||!(ms>0)||!Number.isFinite(ms))return state;
      return {...state,trail:[...state.trail.slice(0,-1),{...frame,loadMs:Math.max(0,frame.loadMs-ms)}]};
    },
    onKey({node,base,key,helpers,state}){
      if(node.mode==='log'){
        if(key==='area-d'||key==='previous')state.details=false;
        if(key==='cancel'){
          const entries=helpers.logEntries(),event=entries[state.eventIndex];
          if(event?.details||state.zoneNames[event?.zone])state.details=true;
          else{
            state.details=false;
            // "Next event" follows the B (newer) direction on p30.
            if(state.eventIndex>0){state.eventIndex--;state.feedback='No extra information. Showing the next event.';}
            else state.feedback='No extra information or newer event.';
          }
          return true;
        }
      }
      if(base.id!==load)return false;
      if(key==='back')helpers.back();
      return true;
    },
    prepareHint({state,nodeId}){
      const device=deviceFor(nodeId);
      if(device)state.runtimeState.reportModule=device;
    },
    stop({state,node}){
      delete state.runtimeState.reportModule;
      if(!node&&state.trail.at(-1)?.id===load)state.trail.pop();
    },
    screen({model,node,view,base,frame}){
      if(node.mode==='log')return {note:'D older · B newer · C details · A summary · NO exits.'};
      if(node.frequencyReport){
        const first=model.profile.zones.find(z=>z.singleFrequency);
        const mode=first?'SF':'DF';
        const note='Fictional '+mode+' system · NO returns · Field order is illustrative.';
        if(node.id==='py-diag-frequency')return {
          lines:['Ch 01 · '+mode+(first?' · 06':''),view.selected.label],
          note:'NO exits · FINDR detail controls use ◀ / ▶ and YES. Fit input 06 to try SF.',
        };
        if(node.id==='py-diag-channel')return {lines:['Channel','01 · DEMO'],note};
        if(node.id==='py-diag-first-sf')return {lines:['First SF Device',first?'Input '+first.address:'All Devices DF'],note};
        return {lines:['SF/DF Status',first?'SF · Single':'DF · Dual'],note};
      }
      if(node.testPreview&&view.editor)
        return {note:'◀ / ▶ synthetic sound preview · NO exits · No setting is stored.'};
      if(base.id===load)return {
        lines:[frame.loadMs?'Battery Load Test':'Battery Passed','12.8V · DEMO'],
        note:'Fictional battery example · NO exits · Time shortened for practice.',
      };
      if(base.id==='py-diag-comms'&&frame.module){
        return {lines:node.displayLines,note:'Onboard Wi-Fi + '+frame.module+' · '+(frame.preview?'temporary map example, saved settings unchanged.':'fictional panel.')+' No live connection.'};
      }
      if(node.id==='py-software-modem-software'){
        const module=frame.module==='Ethernet'?'LAN':frame.module;
        return {lines:[node.displayLines[0],module+' V1.00 DEMO'],note:'Fictional fitted module revision. No equipment is queried.'};
      }
      if(node.radioSamples){
        const sample=node.radioSamples[Number(view.record?.id)-1];
        // The guide overlaps category endpoints. Use only unambiguous samples.
        const percent=Number.parseInt(sample,10);
        const quality=percent>80?'3 Excellent':percent>30&&percent<80?'2 Good':percent>10&&percent<30?'1 Weak':'';
        return {lines:[node.displayLines[0],(view.record?.id||'')+' '+(sample||'No sample')+' · DEMO'],
          note:(quality?quality+' · ':'')+'Fictional completed scan. NO returns to device selection. NO again returns to Wireless Devices.'};
      }
      if(node.id.startsWith('py-diag-volts-')&&view.record)
        return {lines:[node.displayLines[0]+' '+view.record.id,node.displayLines[1]]};
    },
  };
  return config;
}
