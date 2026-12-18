// Standalone offline practice only. Man-1078 Issue 25, sections 20.2, 20.4, 20.6–20.9.
export const sigmaFaultExercises=Object.freeze([
 ['batt-fail','Battery fail',19,'20.2','The lamp reports a standby-battery or charging abnormality. It does not identify which component failed.'],
 ['aux-24v','Aux 24V',19,'20.4','This is the auxiliary supply protection indication, not a measurement of the output.'],
 ['earth','Earth fault',19,'20.6','The lamp reports a wiring-to-earth condition. It does not locate a circuit or cable.'],
 ['system-fuse','System fuse',20,'20.7','Read this as the system protection indication, distinct from the auxiliary supply indication.'],
 ['s1','Sounder circuit 1',20,'20.8','The indicator points to circuit 1. It does not distinguish an open circuit from a short or locate the cause.'],
 ['s2','Sounder circuit 2',20,'20.8','The indicator points to circuit 2. It does not distinguish an open circuit from a short or locate the cause.'],
 ['comms','Communications',20,'20.9','Communication with a repeater or ancillary board was lost. This indication does not identify which one.'],
].map(Object.freeze));

export function withSigmaOfflineDiagnostics(model){
 if(model.id!=='kentec-sigma-cp')return model;
 const extras=sigmaFaultExercises.map(([fault,label,page,section,meaning])=>{
  const sourceRefs=[{sourceId:'sigma-main-25',pdfPage:page,printedPage:String(page),section}];
  const change=(id,active,instruction)=>({id,instruction,expectedInput:{type:'sigma-diagnostic',fault,active},conditions:{coverOpen:true,sigmaWriteEnabled:false,sigmaInternalFault:{id:fault,value:active}},sourceRefs});
  return {
   id:'sigma-read-'+fault,title:'Read the '+label+' indication',scenarioId:'normal',sourceRefs,
   summary:'Compare the labelled internal indicator before and after a fictional input.',
   completionText:'You read the named indication and restored the fictional trainer. This does not verify a real installation.',
   steps:[
    {id:'open',instruction:'Open the simulated cover to see the labelled indicators. Leave Write Enable off.',expectedCover:true,conditions:{coverOpen:true,sigmaWriteEnabled:false},sourceRefs},
    change('show',true,'In Training controls, set '+label+' to Fault source active and find its lit indicator. '+meaning),
    change('clear',false,'Return '+label+' to Normal source. Check that the same indicator clears.'),
    {id:'close',instruction:'Close the simulated cover after the trainer is back to normal.',expectedCover:false,conditions:{coverOpen:false,sigmaWriteEnabled:false,normal:true},sourceRefs}
   ]
  };
 });
 return {...model,lessons:[...model.lessons,...extras]};
}
