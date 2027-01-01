import {boxControls,boxCommand,boxFinished,boxOverlay,beginBoxes,
 baseControls,baseCommand,baseFinished,baseLabel} from './lab-boxes.mjs';
import {sizeBoard} from './lab-gestures.mjs';
import {firstFix,unproject,halfway,nearRun} from './lab-plan.mjs';
import {clipSet} from './lab-fixings.mjs';

const info=(title,detail,ok=null)=>({title,detail,ok});
const current=(s,i)=>s.mode==='terminate'?s.zone.done(i):s.mode==='strip'?s.job.stripped[i]:
 s.mode==='clips'?!!s.mounts.clips[i].length:!!s.job?.paths[i];
const anchor=([x,y])=>'left:'+x+'px;top:'+y+'px';
export const workModes=['boxes','bases','fix','clips','strip','terminate'];
const pointTitle=(s,i)=>!i||i>s.zone.count?s.kit.short:i===s.zone.mcp?'MCP '+i:'SD '+i;
const label=(s,i)=>s.alarm?s.label(i):pointTitle(s,i)+' → '+pointTitle(s,i+1);
export function routeControls(s,btn){
 const {zone:z,mode:m,job,selectedRun:k,mounts,feedback}=s;
 if(m==='boxes')return boxControls(s,btn);
 if(m==='bases')return baseControls(s,btn);
 const example=m==='setup'||m==='study',all=job?.complete,drag=job?.draft,active=s.animation;
 const nav='<div class="lcsections">'+z.links.map((_,i)=>{
  const done=current(s,i),selected=k===i;
  const caption=label(s,i);
  return btn('section-'+i,'<i>'+(done?'✓':i+1)+'</i>'+(s.alarm?'<span>'+s.device(i)+'</span>':example&&z.links.length<5?'<span>'+caption+'</span>':''),'lsub',!!active,
   'aria-label="Section '+(i+1)+' · '+caption+'" aria-pressed="'+selected+'"');
 }).join('')+'</div>';
 if(example)return {nav};
 const count=z.links.length;
 const remove=btn('unroute','Remove cable','lsub',!!drag||!job?.paths[k]);
 const undo=off=>btn('undo','↶ Undo','lsub',off);
 let title,status,go,foot,f;
 const next=(name,off=false)=>btn('next',name+' →','lgo',off||!!active);
 if(m==='fix'){
  title=s.alarm?'Draw alarm cable':'Draw fire cable';
  status=job.routed+' / '+count+' runs';
  f=all?info('All sections routed','Select a cable to change the route, or start fitting clips.',true):
   drag?info('Drag to draw or tap a bend','Follow your route to the matching number. Lift to pause.'):
   job.paths[k]?info('Cable selected','Remove this cable to draw it again or choose another section.'):
    info(s.alarm?label(s,k):'Draw from either socket',s.alarm?'Drag between matching numbers. Follow the route with your finger.':'Drag along your route to the matching number or tap individual bends.');
  go=all?next('Fit cable clips'):btn('draw',drag?'Finish section':job.paths[k]?'Next unlaid cable':'Start cable','lgo');
  foot=undo(!job.canUndo)+(drag?btn('cancel-route','Cancel run','lsub'):remove)+btn('edit-layout','Edit layout','lsub');
 }else if(m==='clips'){
  title='Space the fixings';
  status=mounts.count+' fitted';
  f=info(mounts.done?'Every run has a clip':'Tap the cable to fit a clip',
   'Tap a fitted clip to remove it. '+(s.guides?'The + marks suggest even spacing for practice.':'Add at least one per run in this exercise.'),mounts.done||null);
  go=next('Prepare cable ends',!mounts.done);
  foot=undo(!mounts.canUndo)+btn('guides',s.guides?'✓ Hints':'Hints','lsub',false,'aria-pressed="'+s.guides+'"')+btn('routes','Routes','lsub');
 }else if(m==='strip'){
  title='Strip the ends';status=job.prepared+' / '+count+' runs';
  f=active?info('Stripping section '+(k+1),s.alarm?'Removing the white sheath and exposing the '+s.cores(k)+' coloured cores.':'Removing the sheath and preparing the brown and blue cores.'):
   job.ready?info('All ends prepared','Drag a copper tip to its screw, or open the wiring view.',true):
    info(label(s,k),s.alarm?s.cores(k)+'-core alarm cable · Prepare both ends of this run.':'Strip both ends of each run before connecting the cores.');
  go=job.ready?next('Wire the circuit'):btn('strip',active?'Stripping…':job.stripped[k]?'Next cable':'Strip ends · '+(k+1),'lgo',!!active);
  foot=btn('back-clips','Fixings','lsub',!!active)+(job.endHistory?.length?undo(!!active):'');
 }else{
  title='Wire the circuit';status=z.linked+' / '+(s.alarm?s.total:count*2)+' leads';
  f=info(label(s,k),s.wood?'Drag any copper tip to its screw. Use the magnifier for a pair of terminals.':'Tap a cable number to zoom into the terminals. Green ticks show completed sections.');
  const finished=s.wood&&z.links.every((_,i)=>z.done(i));
  go=next(finished?s.alarm?'Covers & tests':s.kit.loop?'Fit devices':'End of line':s.wood?'Select terminals':'Zoom to terminals');
  foot=s.alarm?(s.wood&&job?.endHistory?.length?undo(false):'')+btn('back-strip','Cable ends','lsub')+btn('reset','Restart','lsub'):undo(!z.canUndo&&!job?.endHistory?.length)+btn('restart','New circuit','lsub');
 }
 return {nav,title,status,go,foot,f:feedback||f};
}
export function boardLayer(s,geo){
 const {mode:m,job,mounts,selectedRun:k,zone:z}=s;
 if(m==='boxes')return boxOverlay(s,geo);
 if(!geo.facing||s.inspection==='panel'||s.animation)return '';
 const place=(cls,xy,action,content,name)=>'<button type="button" class="lmark '+cls+'" data-board="'+action+'" style="'+anchor(xy)+'" aria-label="'+name+'">'+content+'</button>';
 const xy=([x,y])=>geo.project([x,y,4]);
 if(m==='bases'){
  return job.boxes.list.filter(p=>!p.mounted).map(p=>
   place('lbase lactive',geo.project([p.x,p.y,22]),'base-'+p.id,p.id,'Fit '+baseLabel(s,p))
  ).join('');
 }
 if(m==='fix'&&!job.complete){
  const draft=job.draft;
  const sockets=job.board.legs.map((leg,i)=>{
   if(job.paths[i]||draft&&i!==draft.index)return '';
   return [leg.from,leg.to].map((p,b)=>{
    const src=draft&&b===Number(draft.reverse);
    return place('lsocket'+(src?' lstart':i===k?' lactive':''),xy(p),'socket-'+i+'-'+b,src?'●':i+1,'Cable '+(i+1)+' '+(b?'end':'start'));
   }).join('');
  }).join('');
  const points=draft?.points.map(p=>'<i class="lbend" style="'+anchor(xy(p))+'"></i>').join('')||'';
  return sockets+points;
 }
 if(m==='clips'){
  return job.paths.map((path,i)=>{
   const add=!s.guides?'':mounts.remaining(i).map(({x,y},idx)=>place('lguide',xy([x,y]),'guide-'+i+'-'+idx,'+','Place fixing on section '+(i+1))).join('');
   return add+mounts.clips[i].map(({x,y},idx)=>place('lfixed',xy([x,y]),'clip-'+i+'-'+idx,'','Remove fixing from section '+(i+1))).join('');
  }).join('');
 }
 if(!['setup','study','fix','strip','terminate'].includes(m)&&!s.showAll)return '';
 return geo.runs.map((path,i)=>{
  if(!path)return '';
  const done=current(s,i)||m==='wire'&&z.done(i);
  const pos=halfway(path);
  // Short links between facing glands should stay visible under their badges.
  const short=job?.boxes&&path.length===2&&Math.abs(path[1][0]-path[0][0])<68&&Math.abs(path[1][1]-path[0][1])<8;
  if(short)pos[1]-=21;
  return place('lsection'+(short?' lraised':'')+(i===k?' lactive':'')+(done?' ldone':''),pos,'section-'+i,i+1,'Inspect section '+(i+1)+' · '+label(s,i));
 }).join('');
}
export function buildController(s,geometry,mode,update,animate){
 const first=()=>s.job.next();
 function toggleClip(i,p){
  if(!s.mounts.toggle(i,p,s.guides))s.feedback=info('Leave room for the clip','Choose a clear straight section away from other clips.',false);
  else{s.feedback=null;s.fx?.play('clip')}
  s.selectedRun=i;
 }
 function socket(i,reverse){
  if(!s.job.socket(i,reverse)){
   s.feedback=info('Use the matching socket','Complete the current run or cancel it before starting another.',false);
  }else{
   s.feedback=null;s.selectedRun=s.job.draft?i:s.job.complete?i:first();
  }
  s.cursor=null;
 }
 function inspect(i){
  const g=geometry();
  s.leg=i;s.selectedRun=i;s.returnView=s.mode;
  if(s.wood){mode(['setup','study'].includes(s.returnView)?'detail':'wire',i);return}
  const p=g.board.legs[i].path;
  const [x,y]=halfway(p);
  s.zoomPoint={x,y};
  animate('zoom',i);
 }
 function section(i){
  if(s.mode==='study'&&s.quick&&!s.wood){
   s.selectedRun=s.selectedRun===i?-1:i;
   s.leg=i;
   return;
  }
  if(s.showAll&&s.zone.eol)return;
  if(['setup','study','terminate'].includes(s.mode)||s.showAll)return inspect(i);
  if(s.mode==='fix'&&s.job.draft&&s.job.draft.index!==i){
   s.feedback=info('Finish this run first','Tap its end or cancel the current run.',false);return;
  }
  s.selectedRun=i;s.feedback=null;
 }
 function startInstall(){
  s.job=firstFix(s.kit,s.zone,!s.landscape);
  sizeBoard(s.job,s);
  s.mounts=null;s.guides=!!s.hints;
  stage(beginBoxes(s.job)?'boxes':'fix');
 }
 function stage(key){
  // Re-entering wood mode can resume an unfinished installation.
  if(key==='fix'&&s.job?.boxes){
   const {list}=s.job.boxes;
   if(list.some(p=>!p.fixed))key='boxes';
   else if(list.some(p=>!p.mounted))key='bases';
  }
  mode(key,0);
  s.selectedRun=key==='fix'?first():key==='strip'?Math.max(0,s.job.stripped.indexOf(false)):key==='terminate'?Math.max(0,s.zone.links.findIndex((_,i)=>!s.zone.done(i))):0;
 }
 function resumeWiring(){
  const after=s.afterFix;
  s.afterFix=null;
  if(after&&after.key!=='terminate')mode(after.key,after.leg);
  else stage('terminate');
 }
 function command(key){
  const {job,mode:m,selectedRun:k}=s;
  s.feedback=null;
  if(m==='boxes'){if(key.startsWith('box-'))boxCommand(s,key,stage,animate);return}
  if(m==='bases')return baseCommand(s,key,stage,animate);
  if(key.startsWith('section-'))return section(+key.slice(8));
  if(key==='edit-layout'){mode('place',0);return}
  if(key==='routes'){stage('fix');return}
  if(key==='back-clips'){stage('clips');return}
  if(key==='guides'){s.hints=s.guides=!s.guides;return}
  if(key==='cancel-route'){job.cancel();s.cursor=null;return}
  if(key==='unroute'){job.remove(k);s.mounts?.invalidate(k);return}
  if(key==='undo'){
   if(m==='strip'||m==='terminate')return;
   if(m==='clips')s.mounts.undo();
   else{
    const changed=job.undo();
    if(changed!=null)s.mounts?.invalidate(changed);
    s.cursor=null;s.selectedRun=job.draft?.index??first();
   }
   return;
  }
  if(key==='draw'){
   if(job.draft)socket(job.draft.index,!job.draft.reverse);
   else if(job.paths[k])s.selectedRun=first();
   else socket(k,false);
   return;
  }
  if(key==='strip'){
   if(job.stripped[k])s.selectedRun=job.stripped.indexOf(false);
   else animate('strip',k);
   return;
  }
  if(key==='next'){
   if(m==='fix'&&job.complete){s.mounts??=clipSet(job.paths);stage('clips')}
   else if(m==='clips'&&s.mounts.done)stage('strip');
   else if(m==='strip'&&job.ready)resumeWiring();
   else if(m==='terminate')inspect(k);
  }
 }
 function finished(kind,i){
  if(kind==='drive')return boxFinished(s,stage);
  if(kind==='base')return baseFinished(s,i,stage);
  if(kind==='strip'){
   s.job.strip(i);s.selectedRun=s.job.ready?i:s.job.stripped.indexOf(false);
  }else if(kind==='zoom')mode(['setup','study'].includes(s.returnView)?'detail':'wire',i);
 }
 function point(x,y){const g=geometry();return g.facing?unproject(x,y,g.project,4):null}
 function hit(action,x,y){
  const g=geometry(),{mode:m,job}=s;
  if(action==='show-hints'){s.guides=s.hints=!s.hints;update();return}
  if(action?.startsWith('focus-'))return g.zoomTask?.(+action.slice(6));
  if(m==='boxes'||!g.facing||s.inspection==='panel')return;
  const [type,index,side]=action?.split('-')||[],i=Number(index);
  if(m==='bases'){
   if(type!=='base'||s.animation)return;
   command(action);
  }else if(type==='section')section(i);
  else if(type==='socket')socket(i,!!Number(side));
  else if(type==='clip'||type==='guide'){
   const list=type==='clip'?s.mounts.clips[i]:s.mounts.remaining(i);
   if(list[side])toggleClip(i,list[side]);
  }else{
   const run=nearRun(g.runs,x,y,17);
   const p=point(x,y);
   if(m==='fix'&&job.draft){
    s.cursor=null;
    s.feedback=p&&job.bend(p)?null:info('Choose a clear bend','Keep bends away from devices and avoid doubling back.',false);
   }else if(run>=0&&m==='clips'&&p)toggleClip(run,{x:p[0],y:p[1]});
   else if(run>=0&&([...workModes,'setup','study'].includes(m)||s.showAll))section(run);
   else return;
  }
  update();
 }
 // Only commit a cable on a single-pointer release. Starting a pinch
 // removes a provisional socket but keeps any bends already chosen by tap.
 function dragCable(g,x,y,samples){
  if(g.action==='show-hints'||g.action?.startsWith('focus-')||s.mode!=='fix'||!geometry().facing||(!s.job.draft&&!g.action?.startsWith('socket')))return false;
  if(!s.job.draft){
   // Redraw the board only while the pointer is captured. Rebuilding the
   // controls here can resize the canvas and move the sockets mid-stroke.
   g.previousRun=s.selectedRun;
   const [,index,side]=g.action.split('-');
   socket(Number(index),!!Number(side));
   g.started=s.job.draft;
   if(!g.started)return false;
  }else if(!g.drawing&&!g.action&&Number.isFinite(g.x)&&Number.isFinite(g.y)){
   s.job.follow(point(g.x,g.y));
  }
  g.drawing=true;
  if(samples)for(const [u,v] of samples)s.job.follow(point(u,v));
  s.cursor=point(x,y);
  s.job.follow(s.cursor);
  return true;
 }
 function abortDrag(g){
  s.cursor=null;
  if(!g.drawing||!s.job)return;
  s.job.cancelStroke();
  if(g.started&&g.started===s.job.draft){
   s.job.cancel();
   s.selectedRun=g.previousRun;
  }
  update();
 }
 function dropCable(x,y){
  if(!s.job?.draft)return;
  const {index,reverse}=s.job.draft;
  const leg=s.job.board.legs[index],{project}=geometry();
  const [u,v]=project([...(reverse?leg.from:leg.to),4]);
  const [a,b]=project([...(reverse?leg.to:leg.from),4]);
  // On short links the two on-screen sockets may be less than a thumb
  // apart. A pause in the middle must not complete the entire section.
  const tolerance=Math.min(29,Math.hypot(u-a,v-b)*.42);
  const complete=Math.hypot(x-u,y-v)<tolerance;
  const ok=s.job.release(point(x,y),complete);
  s.cursor=null;
  s.feedback=ok?null:info('Choose a clear bend','Keep bends away from devices and avoid doubling back.',false);
  if(ok)s.selectedRun=complete&&!s.job.complete?first():index;
  update();
 }
 return {command,hit,startInstall,stage,resumeWiring,finished,point,dragCable,abortDrag,dropCable};
}
