import {reframe,boardZoom} from './lab-gestures.mjs';
import {snipsFrame} from './lab-snips.mjs?findr_release=pair-11';
import {names} from './lab-intruder-circuit.mjs?findr_release=pair-11';


const bound=(n,a,b)=>Math.max(a,Math.min(n,b));
const pos=(x,y)=>'left:'+x+'px;top:'+y+'px';
const lens='<svg viewBox="0 0 18 18" aria-hidden="true"><circle cx="7.5" cy="7.5" r="5.6"/><path d="m12 12 4 4M5 7.5h5M7.5 5v5"/></svg>';
export function taskTitle(title,enabled,btn){
 return enabled?btn('focus-task',title+lens,'ltasktitle llabel',false,'aria-label="Zoom to current task"'):'<span class="llabel">'+title+'</span>';
}
const num=i=>String(i).padStart(2,'0');

// Advancing only paints a prompt. Frame it from the current projection
// when the user taps, including after a free pinch or pan.
export function boardTasks(stage,camera,draw){
 const canvas=stage.querySelector('canvas');
 let frame=0;
 function stop(){cancelAnimationFrame(frame);frame=0}
 function zoomTo(rect){
  if(!rect)return;
  stop();
  const c=canvas.getBoundingClientRect(),view=camera();
  const {width:w,height:h}=c;
  const start={...view,x:rect.x-w/2,y:rect.y-h/2},goal={};
  const area=rect.area??c;
  const zoom=bound(view.zoom*Math.min(area.width/rect.width,area.height/rect.height)*(rect.fit??.68),1,rect.maxZoom??boardZoom);
  reframe(goal,start,c,area.dx??0,area.dy??0,zoom);
  const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:310;
  const t0=performance.now();
  function glide(now){
   if(view!==camera())return;
   const u=duration?bound((now-t0)/duration,0,1):1;
   const f=u*u*(3-2*u);
   for(const k of ['zoom','dx','dy'])view[k]=start[k]+(goal[k]-start[k])*f;
   frame=u<1?requestAnimationFrame(glide):0;
   draw();
  }
  glide(t0);
 }
 function prompts(s,geo,z,mode,leg,hidden=false){
  if(s.wood&&s.animation?.kind==='strip')return snipsFrame(s,geo,canvas);
  if(!s.wood||hidden||!geo.facing||s.animation||s.coreDrag)return '';
  const {project,scale,frames,terminals}=geo;
  const {clientWidth:w,clientHeight:h}=canvas;
  const spots=new Map(),buttons=[];
  let html='';
  const label=i=>!i?'Panel':s.alarm?i===3?'Keypad':names[z.devices[i-1]]+' '+num(i):i===z.mcp?'MCP '+num(i):'SD '+num(i);
  const at=i=>s.alarm?i-1:i;
  function mark(i,rect,kind='',name=label(i)){
   if(!rect)return;
   const {x,y,width,height}=rect;
   const rw=Math.max(26,width+12),rh=Math.max(26,height+12);
   const off=x<4||x>w-4||y<5||y>h-5;
   const edge=off?' ledge':'';
   if((s.hints||kind==='ghost')&&!off&&rw<w*.92&&rh<h*.92)html+='<i aria-hidden="true" class="ltaskring '+kind+'" style="'+pos(x,y)+';width:'+rw+'px;height:'+rh+'px"></i>';
   if(kind==='ghost')return;
   spots.set(i,rect);
   buttons.push('<button type="button" class="ltask" data-board="focus-'+i+'" aria-label="Zoom to '+name+'">'+lens+name+'</button>');
  }
  geo.zoomTask=(i=spots.keys().next().value)=>zoomTo(spots.get(i));
  const run=s.selectedRun,job=s.job;
  if(mode==='bases'){
   const p=job.boxes.list.find(p=>!p.mounted);
   if(p)mark(p.id,frames?.[at(p.id)],'round');
  }else if(mode==='boxes'){
   const {list,index}=job.boxes;
   list.forEach(({x,y,id},k)=>{
    if(k<index)return;
    const [u,v]=project([x,y,18]),d=scale*(k===index?123:86);
    mark(id,{x:u,y:v,width:d,height:d},k===index?'round':'ghost');
   });
  }else if(['wire','detail','eol'].includes(mode)){
   const pair=mode==='eol'?[z.count]:s.alarm?[0,leg+1]:[leg,leg===z.count?0:leg+1];
   const picked=s.alarm?(z.first?.side==='p'?0:z.first?.side==='d'?leg+1:null):z.first?.[0];
   for(const i of pair){
    if(i===picked&&pair.length>1)continue;
    const rect=terminals?.[at(i)]??frames?.[at(i)];
    if(!i&&rect?.banks?.length)rect.banks.forEach((b,k)=>mark(-k,b,'',b.name));
    else mark(i,rect);
   }
  }else if(job&&['fix','clips','strip','terminate'].includes(mode)){
   const path=geo.runs[run];
   if(mode==='fix'){
    const leg=job.board.legs[run];
    if(leg){
     const [a,b]=project([...leg.from,4]),[c,d]=project([...leg.to,4]);
     spots.set(run,{x:(a+c)/2,y:(b+d)/2,width:Math.abs(c-a)+112*scale,height:Math.abs(b-d)+112*scale});
    }
    if(leg&&!job.paths[run]){
     const end=job.draft?!job.draft.reverse:false;
     const [x,y]=project([...(end?leg.to:leg.from),4]);
     if(x<6||x>w-6||y<6||y>h-6)mark(run,{x,y,width:132*scale,height:132*scale},'','Run '+(run+1));
    }
   }else if(path?.length){
    const xs=path.map(p=>p[0]),ys=path.map(p=>p[1]);
    const l=Math.min(...xs),r=Math.max(...xs),a=Math.min(...ys),b=Math.max(...ys);
    const pad=mode==='clips'?22:47;
    mark(run,{x:(l+r)/2,y:(a+b)/2,width:r-l+pad*scale,height:b-a+pad*scale},'run','Run '+(run+1));
   }
  }else if(mode==='heads'||mode==='test'||mode==='walk'||mode==='tamper'){
   let i;
   if(s.alarm)i=z.open!==null&&mode==='tamper'?z.open+1:[1,2].find(n=>!(mode==='walk'?z.walked:z.checked).has(n-1));
   else i=z.removed||z.fire||Array.from({length:z.count},(_,j)=>j+1).find(n=>!(mode==='heads'?z.heads:z.tested).has(n));
   if(i)mark(i,frames?.[at(i)],'round');
  }
  geo.zoomPair=()=>{
   const cable=mode==='wire'||mode==='detail'?(s.alarm?job.board.legs.findIndex(l=>l.device===leg):leg):run;
   const ids=s.alarm?[-1,job.board.legs[cable]?.device]:[cable,cable===z.count?0:cable+1];
   const both=ids.map(i=>terminals?.[i]??frames?.[i]).filter(Boolean);
   if(!both.length)return;
   const limits=(axis,size)=>[Math.min(...both.map(o=>o[axis]-o[size]/2)),Math.max(...both.map(o=>o[axis]+o[size]/2))];
   const [l,r]=limits('x','width'),[a,b]=limits('y','height');
   zoomTo({x:(l+r)/2,y:(a+b)/2,width:(r-l)*.8,height:(b-a)*.8});
  };
  // Dock navigation away from the screw heads, independent of hints.
  if(!['setup','place','study','detail','clips'].includes(mode)&&(s.alarm||!['wire','eol'].includes(mode)))
   buttons.push('<button type="button" class="ltask" data-board="show-hints" aria-pressed="'+!!s.hints+'">Hints</button>');
  return html+(buttons.length?'<div class="ltaskdock">'+buttons.join('')+'</div>':'');
 }
 stage.addEventListener('pointerdown',stop,true);
 stage.addEventListener('wheel',stop,true);
 return {prompts,zoomTo,stop,dispose(){
  stop();
  stage.removeEventListener('pointerdown',stop,true);
  stage.removeEventListener('wheel',stop,true);
 }};
}
