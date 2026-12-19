import {PUBLISHED_PANELS} from './published-panel-emulators.mjs';

const REGULAR=new Set([
 ...PUBLISHED_PANELS.flatMap(p=>[p.id,p.mapId]),
 'galaxy-dimension','texecom-premier-elite','scantronic-ion','orisec-cp','menvier-mseries',
 'pyronix-enforcer','ade-accenta-optima','risco-lightsys2','hkc-quantum70',
 'nano','gent','c-tec-cfp-standard','kentec-sigma-cp','xfp-16','xfp-32','twinflexpro2','minerva-mx','minerva-mx2',
]);
export const isRegularArcadeEmulator=id=>REGULAR.has(id);
const aliases={
 'gent-nano':['nano'],'gent-vigilon':['gent'],'ctec-cfp':['c-tec-cfp-standard'],
 'ctec-xfp':['xfp-16','xfp-32'],'fike-twinflex':['twinflexpro2'],'minerva-mx':['minerva-mx','minerva-mx2'],
 'simplex-4100es':['simplex-4100es','simplex-4100es-colour'],
 'eaton-cf3000':['eaton-cf3000','cf3000'], 'kentec-taktis-view-devices':['kentec-taktis-view-devices','kentec-taktis'],
 'mxpro5-service':['mxpro5'],'gent-sentri-one-service':['gent-sentri-one'],
};
export function panelBadgeIds(courses,isEarned){
 const ids=new Set();
 for(const c of courses){
  if(!isEarned(c)||typeof c.trainerId!=='string')continue;
  const id=c.trainerId.replace(/^main:/,'');
  for(const key of aliases[id]??[id])ids.add(key);
 }
 return ids;
}
export const regularMatchBp=earned=>[...earned].some(isRegularArcadeEmulator)?500:150;
const oddsCount=n=>Number.isInteger(n)?Math.min(99,Math.max(0,n)):0;
export const detectorChance=missed=>1+oddsCount(missed);
const DETECTOR_RARES=[250000,500000];
export function detectorXp(draw){
 const r=draw(10000);
 if(r<3600)return 5+draw(36);
 if(r<6700)return 41+draw(60);
 if(r<8850)return 101+draw(100);
 if(r<9700)return 201+draw(150);
 if(r<9970)return 351+draw(200);
 if(r<9999)return 551+draw(449);
 const rare=draw(25);
 return rare===0?DETECTOR_RARES[1]:rare<=5?DETECTOR_RARES[0]:1000;
}
export function detectorRoll(missed,draw,reward=xp=>xp){
 if(draw(100)>=detectorChance(missed))return {missed:oddsCount(missed)+1,drop:null};
 const values=Array.from({length:9},()=>reward(detectorXp(draw)));
 const keepN=4+draw(2),rows=values.map((_,i)=>i),keep=[];
 for(let i=0;i<keepN;i++)keep.push(rows.splice(draw(rows.length),1)[0]);
 return {missed:0,drop:{values,keep,total:keep.reduce((sum,i)=>sum+values[i],0)}};
}

const detector='<svg viewBox="0 0 64 51" aria-hidden="true" focusable="false"><ellipse cx="32" cy="42" rx="27" ry="7" fill="#0009"/><path d="M7 23c0-9 11-16 25-16s25 7 25 16v9c0 9-11 15-25 15S7 41 7 32z" fill="#a8adb5" stroke="#f4eac8" stroke-width="1.3"/><ellipse cx="32" cy="24" rx="25" ry="15" fill="#fff2d6"/><ellipse cx="32" cy="24" rx="18" ry="11" fill="#ded3bd" stroke="#7e7565"/><path d="M19 20l6 3m-5 5 6-3m3-8 1 5m5-5-1 5m7-2-4 3m4 5-6-2m-6 5 2-4" stroke="#67605a" stroke-width="1.4" stroke-linecap="round"/><circle cx="44" cy="30" r="2" fill="#f55945"/><ellipse cx="31" cy="23" rx="4" ry="2" fill="#f6ead4"/></svg>';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const fmt=n=>n.toLocaleString('en-GB');
const moveOrder=[8,5,2,7,4,1,6,3,0];
let lastReelMs=0;
// Separate cosmetic timing, independent of the already-settled XP.
export function sweepReelMs(random=Math.random,previous=0){
 const ms=5000+Math.min(5000,Math.floor(random()*5001));
 return ms===previous?(ms===10000?9999:ms+1):ms;
}
// Variation is presentation-only: always smoke-test every pre-settled paying detector.
function chooseSweepTargets(keep,random=Math.random){
 const n=random();
 const count=n<.22?5:n<.60?6:n<.86?7:n<.98?8:9;
 const selected=new Set(keep),spare=moveOrder.filter(i=>!selected.has(i));
 while(selected.size<count&&spare.length){
  selected.add(spare.splice(Math.floor(random()*spare.length),1)[0]);
 }
 return moveOrder.filter(i=>selected.has(i));
}

function installDetector(slot,amount){
 slot.dataset.sweepTile='';
 slot.removeAttribute('aria-hidden');
 if(amount===undefined){
  delete slot.dataset.detectorXp;
  delete slot.dataset.detectorTier;
  slot.dataset.empty='';
  slot.setAttribute('aria-label','Empty');
  slot.replaceChildren();
  return slot;
 }
 delete slot.dataset.empty;
 slot.dataset.detectorXp=String(amount);
 if(amount>=100000)slot.dataset.detectorTier=amount===DETECTOR_RARES[1]||amount===200000?'gold':'violet';
 else delete slot.dataset.detectorTier;
 slot.setAttribute('aria-label','Smoke detector, '+fmt(amount)+' XP');
 slot.innerHTML=detector+'<b>'+fmt(amount)+' XP</b>';
 return slot;
}

// The bonus uses the original nine slots and the original three clipped tracks.
// No overlay board, second payout or new RNG draw.
export async function showDetectorDrop(scope,drop,cue,fallback=[],speed=1,reward=xp=>xp){
 const delay=ms=>wait(ms/speed);
 const rack=scope.querySelector('.findr-reels'),card=scope.querySelector('.findr-arcade__card'),original=scope.querySelector('.findr-sack__engineer');
 const row=rack?.querySelector('.findr-reels__row'),label=rack?.querySelector('.findr-reels__label');
 const reels=[...(rack?.querySelectorAll('[data-arcade-reel]')??[])],tracks=reels.map(reel=>reel.querySelector('.findr-reel__track'));
 const cells=drop.values.map((_,i)=>tracks[i%3]?.children[Math.floor(i/3)]);
 if(!rack||!card||!row||!original||cells.length!==9||cells.some(x=>!x)||document.hidden||!scope.isConnected)return;
 const alive=()=>scope.isConnected&&!document.hidden;
 const motion=!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const targets=chooseSweepTargets(drop.keep),tested=new Set(targets);
 const previous=tracks.map(track=>track.innerHTML),beforeLabel=label?.textContent??'Centre row pays';
 const previousAria=rack.getAttribute('aria-label');
 rack.dataset.detectorStage='tap';
 const top=document.querySelector('body > .header')?.getBoundingClientRect().bottom??0,area=rack.getBoundingClientRect();
 if(area.top<top+8||area.bottom>innerHeight-8){
  const target=top+Math.max(8,(innerHeight-top-area.height)/2);
  globalThis.scrollBy({top:area.top-target,behavior:'instant'});
 }
 rack.setAttribute('aria-label','Smoke Pole Sweep on the three Arcade reels');
 if(label)label.textContent='Smoke Pole Sweep';
 const performer=original.cloneNode(true);
 performer.classList.remove('findr-sack__engineer');performer.classList.add('findr-detector-performer');
 performer.setAttribute('aria-hidden','true');
 performer.querySelector('[data-collector-pole]')?.setAttribute('visibility','hidden');
 const ns='http://www.w3.org/2000/svg',rig=document.createElementNS(ns,'svg');
 rig.classList.add('findr-detector-rig');rig.setAttribute('aria-hidden','true');
 rig.innerHTML=`<defs><radialGradient id="sweep-vapour"><stop offset=".35" stop-color="#eff6ff"/><stop offset=".75" stop-color="#bfd1df" stop-opacity=".89"/><stop offset="1" stop-color="#a9bac8" stop-opacity="0"/></radialGradient></defs>
 <line stroke="#271d23" stroke-width="7" stroke-linecap="round"/>
 <line stroke="#c44350" stroke-width="4" stroke-linecap="round"/>
 <line stroke="#ffadb0" stroke-width="2.4" stroke-linecap="round"/>
 <line stroke="#f5d6c3" stroke-width="1" stroke-linecap="round"/>
 <g data-tester><path d="M-11-2H11L7 10Q0 13-7 10Z" fill="#c73340" stroke="#ff9893"/><ellipse cy="-2" rx="11" ry="4" fill="#371921" stroke="#ffa49b"/><path d="M-6 2l2 5m7-5l-1 5" stroke="#ffd3b9" stroke-opacity=".67"/></g>
 <g data-smoke></g>`;
 const shafts=[...rig.querySelectorAll('line')],tester=rig.querySelector('[data-tester]'),smoke=rig.querySelector('[data-smoke]');
 const arm=performer.querySelector('[data-collector-arm]');
 const freeArm=document.createElementNS(ns,'path');
 freeArm.setAttribute('fill','none');freeArm.setAttribute('stroke','#cf875f');freeArm.setAttribute('stroke-width','6');freeArm.setAttribute('stroke-linecap','round');
 arm.after(freeArm);
 performer.querySelectorAll('path')[1].classList.add('findr-detector-stride');
 const size=()=>globalThis.innerHeight<520?48:65;
 let current;
 const pose=(x,y,tx,ty,wave=0,walk=false)=>{
  current=[x,y,tx,ty];
  const k=size()/100,handX=x+38*k,handY=y+57*k;
  performer.style.transform='translate('+x+'px,'+y+'px)';
  performer.classList.toggle('is-striding',walk);
  arm.setAttribute('d','M53 52 45 60 38 57');
  freeArm.setAttribute('d',wave?'M74 52 84 51 '+(88+wave*5)+' 36':'M74 52 79 65');
  const tipY=ty+8,len=Math.hypot(tx-handX,tipY-handY)||1;
  const ux=(tx-handX)/len,uy=(tipY-handY)/len;
  const point=d=>[handX+ux*d,handY+uy*d];
  const segment=(line,a,b)=>{
   const [x1,y1]=point(a),[x2,y2]=point(b);
   for(const [key,val] of Object.entries({x1,y1,x2,y2}))line.setAttribute(key,val);
  };
  segment(shafts[0],-10,len);segment(shafts[1],-9,Math.min(48,len));
  segment(shafts[2],Math.min(43,len),len);segment(shafts[3],Math.min(71,len),len);
  tester.setAttribute('transform','translate('+tx+' '+ty+') rotate('+((tx-handX)*.18).toFixed(1)+')');
 };
 const move=(dest,duration,walking=false)=>new Promise(resolve=>{
  const from=current.slice(),start=performance.now();
  function frame(now){
   if(!alive())return resolve();
   const t=Math.min(1,(now-start)*speed/duration),e=t*t*(3-2*t),n=from.map((v,i)=>v+(dest[i]-v)*e);
   const bob=walking?Math.abs(Math.sin(t*duration/79))*2.8:0;
   pose(n[0],n[1]-bob,n[2],n[3]-bob,0,walking&&t<1);
   if(t<1)requestAnimationFrame(frame);else resolve();
  }
  requestAnimationFrame(frame);
 });
 const standing=(x,y)=>[x,y,x+size()*.19,y+size()*.32];
 const bearing=()=>{
  const root=card.getBoundingClientRect(),box=row.getBoundingClientRect(),k=size();
  return {left:box.left-root.left+1,right:box.right-root.left-k-1,floor:box.bottom-root.top+(innerHeight<520?39:54),root};
 };
 const puff=(x,y,w,h)=>{
  smoke.setAttribute('transform','translate('+x+' '+y+')');
  const puffs=[[-.28,.02,.48,0],[.28,.00,.49,28],[0,.0,.63,58],[-.35,-.25,.42,95],[.32,-.32,.43,126],[-.07,-.55,.41,158],[.13,.22,.47,99]];
  for(const [dx,dy,s,delay] of puffs){
   const g=document.createElementNS(ns,'g'),c=document.createElementNS(ns,'ellipse');
   c.setAttribute('rx',w*s);c.setAttribute('ry',h*s*.92);c.setAttribute('fill','url(#sweep-vapour)');
   g.append(c);smoke.append(g);
   const a=g.animate([
    {opacity:0,transform:'translate(0px,7px) scale(.13)'},
    {opacity:.97,transform:`translate(${dx*w*.62}px,${dy*h*.34}px) scale(.87)`,offset:.28},
    {opacity:.90,transform:`translate(${dx*w}px,${dy*h*.76}px) scale(1.13)`,offset:.57},
    {opacity:0,transform:`translate(${dx*w*1.30}px,${dy*h-13}px) scale(1.31)`}
   ],{duration:595/speed,delay:delay/speed,fill:'both',easing:'ease-out'});
   void a.finished.then(()=>g.remove(),()=>g.remove());
  }
 };
 let finished=false;
 try{
  if(motion){
   const {left,right,floor}=bearing(),y=floor-size()*1.04;
   pose(...standing(left,y));
   card.append(rig,performer);card.dataset.detectorWalking='';
   await move(standing(right,y),1270,true);
   for(const wave of [1,-1,1,-1,1,0]){
    if(!alive())return;
    pose(...standing(right,y),wave);await delay(115);
   }
  }
  for(const i of targets){
   if(!alive())return;
   const slot=cells[i],face=slot.dataset.face??'';
   // If the base spin left a logo, jackpot or tool here, show an emulator face
   // in this same slot for the tester to hit. Ordinary emulator faces stay put.
   if(fallback[i]&&(!slot.querySelector('img')||/^(findr-|tool-)/.test(face))){
    const pic=document.createElement('img'),name=document.createElement('span');
    pic.src='./panels/'+encodeURIComponent(fallback[i].image);pic.alt='';name.textContent=fallback[i].title.split(' · ').at(-1);
    slot.replaceChildren(pic,name);
   }
   if(motion){
    const {left,right,floor,root}=bearing(),tile=slot.getBoundingClientRect();
    const x=tile.left-root.left+tile.width/2,y=tile.top-root.top+tile.height*.46;
    const actorX=Math.max(left,Math.min(right,x-size()*.18)),actorY=floor-size()*1.04;
    if(Math.abs(current[0]-actorX)>10)await move(standing(actorX,actorY),i===targets[0]?275:430,true);
    if(!alive())return;
    slot.dataset.testingTile='';
    await move([actorX,actorY,x,y+7],i===targets[0]?540:270);
    if(!alive())return;
    cue('spray');puff(x,y,tile.width*.75,tile.height*.91);
    await delay(268);if(!alive())return;
    installDetector(slot,drop.values[i]);
    await delay(340);
    delete slot.dataset.testingTile;
   }else installDetector(slot,drop.values[i]);
  }
  if(!alive())return;
  if(motion){
   const {left,floor}=bearing(),y=floor-size()*1.04;
   await move(standing(left,y),360);
   if(!alive())return;
  }
  rack.dataset.detectorStage='spin';performer.remove();rig.remove();delete card.dataset.detectorWalking;
  const survive=new Set(drop.keep);
  for(const [i,slot] of cells.entries())if(!tested.has(i))installDetector(slot,undefined);
  const newTile=(col,r,amount)=>{
   const tile=cells[r*3+col].cloneNode(false);
   delete tile.dataset.face;
   return installDetector(tile,amount);
  };
  // This is the separate bonus reel pass, not the base paid/free spin.
  const reelMs=motion?(lastReelMs=sweepReelMs(Math.random,lastReelMs)):0;
  if(motion){
   if(label)label.textContent='Reel preview · only stopped detectors count';
   cue('roll');
  }
  await Promise.all(tracks.map(async(track,col)=>{
   const tiles=Array.from({length:3},(_,r)=>{const i=r*3+col;return newTile(col,r,survive.has(i)?drop.values[i]:undefined);});
   const height=track.firstElementChild.getBoundingClientRect().height;
   if(motion&&track.animate&&height>0){
    const strip=Array.from({length:9},(_,i)=>{
     const index=(i+col*2)%9;
     // Showcase the rare tiers on the passing strip only, never in the settled draw.
     const amount=i===2?reward(DETECTOR_RARES[0]):i===5?reward(DETECTOR_RARES[1]):i%4===1||!tested.has(index)?undefined:drop.values[index];
     const preview=newTile(col,i%3,amount);
     preview.setAttribute('aria-hidden','true');
     return preview;
    });
    const offset=(track.children.length+strip.length)*height;
    track.append(...strip,...tiles);
    const ride=track.animate([{transform:'translateY(0)'},{transform:'translateY(-'+offset+'px)'}],{duration:reelMs-(2-col)*140,easing:'cubic-bezier(.24,.18,.70,.82)',fill:'forwards'});
    await ride.finished.catch(()=>{});ride.cancel();
   }
   track.replaceChildren(...tiles);
   reels[col].setAttribute('aria-label','Detector reel '+(col+1));
  }));
  if(!alive())return;
  finished=true;
  rack.dataset.detectorStage='settled';
  if(label)label.textContent='+'+fmt(drop.total)+' XP into the toolbag';
  cue('win');
 }finally{
  performer.remove();rig.remove();delete card.dataset.detectorWalking;
  if(!finished){
   tracks.forEach((track,i)=>{track.innerHTML=previous[i];});
   delete rack.dataset.detectorStage;
   if(label)label.textContent=beforeLabel;
   if(previousAria)rack.setAttribute('aria-label',previousAria);
  }
 }
}
