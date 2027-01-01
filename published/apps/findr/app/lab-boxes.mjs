import {portsFor,addGalv,addGland,screwPoints} from './lab-galv.mjs';
import {driverFrame,driverProgress} from './lab-driver.mjs';
import {trace} from './lab-first-fix.mjs';

const vector=[[0,-1],[1,0],[0,1],[-1,0]];
const words=['top','right','bottom','left'];
const types={stop:'Stop end',through:'Through',u:'U box',tee:'T box',corner:'Corner'};
const dir=([x,y],[a,b])=>a>x?1:a<x?3:b>y?2:0;
const offset=([x,y],d,n,k=0)=>[x+vector[d][0]*n+(d%2?0:k),y+vector[d][1]*n+(d%2?k:0)];
const ends=(l,i,count)=>l.device!=null?[0,l.device+1]:[i,i+1===count?0:i+1];
const entry=(leg,side)=>side?dir(leg.to,leg.path.at(-2)):dir(leg.from,leg.path[1]);

// The plan defines where each run approaches the mounting point. A box
// can swap two opposite entries for two parallel drops from the upper rail.
// Spare hubs get plugs, never additional electrical branches.
export function boxPlan(board){
 const points=board.devices.map(({x,y},id)=>({id,x,y,ends:[],turn:0,type:'stop',fixed:false,mounted:false}));
 board.legs.forEach((l,i)=>{
  const ids=ends(l,i,points.length);
  ids.forEach((id,side)=>{
   const other=board.devices[ids[1-side]];
   points[id].ends.push({i,side,dir:entry(l,side),other:other.x});
  });
 });
 const list=points.slice(1).filter(p=>p.ends.length);
 // The loose stop ends start facing sideways. Rotate each towards its drop.
 if(board.legs[0]?.device!=null)for(const p of list)p.turn=3;
 return {list,index:0,mountOrder:[],original:board.legs,panel:points[0],height:board.height};
}
export function matching(p){
 const ports=portsFor(p.type,p.turn),used=ports.map(()=>false);
 const pair=p.type==='u'&&p.ends.length===2;
 const required=p.ends.map(end=>pair?0:end.dir);
 const sorted=ports.map((_,i)=>i).sort((i,j)=>ports[i].offset-ports[j].offset);
 if(pair&&p.ends[0].other>p.ends[1].other)sorted.reverse();
 const fitted=required.map(d=>{
  const k=sorted.find(i=>ports[i].dir===d&&!used[i]);
  if(k===undefined)return null;
  used[k]=true;
  return ports[k];
 });
 return {ports,required,used,fitted,ok:fitted.every(Boolean)};
}
export function fitEntries(board,boxes){
 // Keep world coordinates fixed for already placed equipment. Only the
 // socket positions and their first straight change with the real ports.
 const legs=boxes.original.map(l=>({...l,dirs:[]}));
 function assign(e,xy,d){
  const leg=legs[e.i];
  leg[e.side?'to':'from']=xy;
  leg.dirs[e.side]=d;
 }
 for(const e of boxes.panel.ends){
  const l=boxes.original[e.i];
  assign(e,offset(e.side?l.to:l.from,e.dir,26),e.dir);
 }
 for(const p of boxes.list){
  const {fitted,ok}=matching(p);
  if(!ok||!p.fixed)return false;
  p.ends.forEach((e,i)=>{
   const {dir,offset:k}=fitted[i];
   assign(e,offset([p.x,p.y],dir,61,k),dir);
  });
 }
 const height=boxes.height+(!board.sheet&&boxes.list.some(p=>p.type==='u')?96:0);
 const candidate={...board,legs,height};
 for(const [i,l] of legs.entries()){
  const {from:a,to:b,dirs:[u,v]}=l;
  const start=offset(a,u,24),finish=offset(b,v,24);
  l.path=[a,start,finish,b];
  const straight=(a[0]===b[0]||a[1]===b[1])&&dir(a,b)===u&&dir(b,a)===v;
  const orig=boxes.original[i];
  // Retain the normal working lanes whenever the original bends line up.
  const mid=orig.path.slice(1,-1);
  const inline=(a,b,d)=>a&&b&&(a[0]===b[0]||a[1]===b[1])&&dir(a,b)===d&&Math.hypot(a[0]-b[0],a[1]-b[1])>=20;
  if(straight)l.path=[a,b];
  else if(inline(a,mid[0],u)&&inline(b,mid.at(-1),v))l.path=[a,...mid,b];
  else l.path=trace(candidate,i,[start]);
  if(!l.path)return false;
 }
 board.legs=legs;board.height=height;
 return true;
}
export function beginBoxes(job){
 job.boxes??=boxPlan(job.board);
 return !!job.boxes.list.length;
}
function diagram(type){
 const sockets=portsFor(type,0).map(({dir:d,offset:k})=>
  '<g transform="rotate('+d*90+' 22 22)"><rect x="'+(18+k*.35)+'" y="1" width="8" height="11" rx="2" fill="#919fa9"/><path d="M'+(18+k*.35)+' 5h8" stroke="#28343d" stroke-width="2"/></g>').join('');
 return '<svg viewBox="0 0 44 44" aria-hidden="true">'+sockets+'<circle cx="22" cy="22" r="12.5" fill="#72818f" stroke="#e1e6e8" stroke-width="2.4"/><path d="M16 19h2m8 6h2" stroke="#202930" stroke-linecap="round" stroke-width="3"/></svg>';
}
const deviceName=(s,p)=>s.alarm?s.device(p.ends[0].i):p.id===s.zone.mcp?'Call point':'Smoke';
export function boxControls(s,btn){
 const {index,list}=s.job.boxes,p=list[index],active=!!s.animation;
 const {ok,required,used}=matching(p);
 const point=deviceName(s,p);
 const choices=Object.entries(types).map(([type,label])=>btn('box-'+type,diagram(type)+label,'lbtype',active,'aria-pressed="'+(type===p.type)+'"')).join('');
 const rotate=(a,d,text)=>btn('box-'+a,d+' 90°','lsub',active,'aria-label="Rotate '+text+' 90 degrees"');
 const nav='<div class="lbtray">'+choices+'</div>';
 const desc=required[0]===required[1]?'Both entries at the top':(required.length>1?'Entries at the ':'Entry at the ')+required.map(d=>words[d]).join(' and ');
 const spare=used.filter(v=>!v).length;
 const f=s.feedback||{title:active?'Driving both screws':ok?'Glands aligned':desc,detail:active?'Securing the box to the board.':ok?desc+(spare?' · '+spare+' spare plugged':''):p.ends.length>used.length?'Choose a box with two entries.':'Turn the stuffing glands towards the yellow arrows.',ok:ok||null};
 const go=btn('box-fit',active?'Fixing…':'Fix box to board','lgo',!ok||active);
 const foot=btn('box-back',index?'‹ Previous':'‹ Layout','lsub',active)+rotate('left','↶','left')+rotate('right','↷','right');
 return {title:'Fit galvanised boxes',caption:point+' '+String(p.id).padStart(2,'0'),nav,go,foot,f,status:(index+1)+' / '+list.length};
}
export function boxCommand(s,key,stage,animate){
 const {boxes}=s.job;
 const p=boxes.list[boxes.index];
 s.feedback=null;
 if(key==='box-back'){
  if(!boxes.index){stage('place');return}
  boxes.list[--boxes.index].fixed=false;stage('boxes');return;
 }
 if(key==='box-fit'){
  if(matching(p).ok)animate('drive',boxes.index);
  return;
 }
 if(key==='box-left'||key==='box-right')p.turn=(p.turn+(key==='box-left'?3:1))%4;
 else if(Object.hasOwn(types,key.slice(4)))p.type=key.slice(4);
}
export function boxFinished(s,stage){
 const {boxes,board}=s.job;
 const point=boxes.list[boxes.index];
 point.fixed=true;
 if(boxes.index+1<boxes.list.length){boxes.index++;stage('boxes');return}
 if(!fitEntries(board,boxes)){
  point.fixed=false;
  s.feedback={title:'No clear route',detail:'Try a different box or go back and turn an earlier entry.',ok:false};
  return;
 }
 stage('bases');
}

// The galvanised boxes stay in place. Fit the matching backplate or
// detector base at each wired point, in the order the learner chooses.
export function baseLabel(s,p){
 const part=s.alarm||p.id===s.zone.mcp?'backplate':'base';
 return deviceName(s,p)+' '+String(p.id).padStart(2,'0')+' '+part;
}
export function baseControls(s,btn){
 const {list,mountOrder}=s.job.boxes;
 const active=s.animation,first=list.find(p=>!p.mounted);
 const current=active?list.find(p=>p.id===active.i):first;
 const nav='<div class="lcsections">'+list.map(p=>{
  const label=(p.mounted?'Fitted ':'Fit ')+baseLabel(s,p);
  return btn('base-'+p.id,'<i>'+(p.mounted?'✓':p.id)+'</i><span>'+deviceName(s,p)+'</span>',
   'lsub',!!active||p.mounted,'aria-label="'+label+'" title="'+label+'"');
 }).join('')+'</div>';
 const title=s.alarm?'Fit the backplates':'Fit the bases';
 const status=mountOrder.length+' / '+list.length+' fitted';
 const f={title:active?'Fitting '+baseLabel(s,current):'Tap a numbered box',
  detail:active?'Securing it to the box.':'Choose any point or fit the next one in order.'};
 const go=btn('base-next',active?'Fitting…':'Fit next →','lgo',!!active||!first);
 const foot=btn('base-back','‹ Change boxes','lsub',!!active||!!mountOrder.length,
  mountOrder.length?'title="Undo fitted bases before changing boxes"':'')+
  btn('undo','↶ Undo','lsub',!!active||!mountOrder.length);
 return {title,caption:s.alarm?'Backplates':'Device bases',nav,go,foot,f,status};
}
export function baseCommand(s,key,stage,animate){
 if(s.animation)return;
 const {board,boxes}=s.job,{list,mountOrder}=boxes;
 if(key==='undo'){
  const last=mountOrder.pop();
  if(last)last.mounted=false;
  return;
 }
 if(key==='base-back'&&!mountOrder.length){
  board.legs=boxes.original;
  board.height=boxes.height;
  boxes.index=list.length-1;
  list[boxes.index].fixed=false;
  stage('boxes');
  return;
 }
 const p=list.find(p=>!p.mounted&&(key==='base-next'||key==='base-'+p.id));
 if(p?.fixed)animate('base',p.id);
}
export function baseFinished(s,id,stage){
 const {list,mountOrder}=s.job.boxes,p=list.find(p=>p.id===id);
 if(s.mode!=='bases'||!p?.fixed||p.mounted)return;
 p.mounted=true;
 mountOrder.push(p);
 if(list.every(p=>p.mounted))stage('fix');
}
export function boxScene(gl,put,state){
 const {boxes}=state.job;
 const choosing=state.mode==='boxes',focus=boxes.list[boxes.index];
 const a=state.animation,drive=a?.kind==='drive';
 const t=drive?a.t*2:0,phase=Math.min(1,t>=1?t-1:t);
 const screw=t>=1?1:0;
 for(const e of boxes.panel.ends){
  const leg=boxes.original[e.i],[x,y]=e.side?leg.to:leg.from;
  addGland(gl,put,{x,y,dir:e.dir});
 }
 for(const p of boxes.list){
  const selected=choosing&&p===focus;
  if(!selected&&!p.fixed)continue;
  const {used,ok}=matching(p);
  const turns=p.fixed?[1,1]:selected&&drive?[screw?1:driverProgress(phase),screw?driverProgress(phase):0]:[0,0];
  addGalv(gl,put,{...p,used:ok?used:undefined,drive:turns});
 }
 if(!choosing)return null;
 const {x,y,type,turn}=focus;
 const turns=[screw?1:driverProgress(phase),screw?driverProgress(phase):0];
 const tip=screwPoints(type,turn,turns)[screw];
 return {x,y,tip:[x+tip[0],y+tip[1],tip[2]],phase};
}
export function boxOverlay(state,geo){
 const {project,scale,focus}=geo;
 if(!focus)return '';
 if(state.animation?.kind==='drive'){
  const [x,y]=project(focus.tip);
  return driverFrame(x,y,focus.phase,Math.max(.6,Math.min(1.6,scale*.52)),{centre:project([focus.x,focus.y,18]),scale,time:state.animation.t});
 }
 const b=state.job.boxes,p=b.list[b.index];
 const {required,ok}=matching(p);
 return required.map((d,i)=>{
  const [u,v]=offset([p.x,p.y],d,71,required[0]===required[1]?i?16:-16:0);
  const [x,y]=project([u,v,10]);
  return '<i class="lbpointer'+(ok?' lbready':'')+'" style="left:'+x+'px;top:'+y+'px;transform:translate(-50%,-50%) rotate('+90*d+'deg)" aria-hidden="true">↓</i>';
 }).join('');
}
