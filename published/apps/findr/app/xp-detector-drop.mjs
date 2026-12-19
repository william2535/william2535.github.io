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
export function detectorXp(draw){
 const r=draw(10000);
 if(r<3600)return 5+draw(36);
 if(r<6700)return 41+draw(60);
 if(r<8850)return 101+draw(100);
 if(r<9700)return 201+draw(150);
 if(r<9970)return 351+draw(200);
 if(r<9999)return 551+draw(449);
 return 1000;
}
export function detectorRoll(missed,draw){
 if(draw(100)>=detectorChance(missed))return {missed:oddsCount(missed)+1,drop:null};
 const values=Array.from({length:9},()=>detectorXp(draw));
 const keepN=4+draw(2),rows=values.map((_,i)=>i),keep=[];
 for(let i=0;i<keepN;i++)keep.push(rows.splice(draw(rows.length),1)[0]);
 return {missed:0,drop:{values,keep,total:keep.reduce((sum,i)=>sum+values[i],0)}};
}

const detector='<svg viewBox="0 0 64 51" aria-hidden="true" focusable="false"><ellipse cx="32" cy="42" rx="27" ry="7" fill="#0009"/><path d="M7 23c0-9 11-16 25-16s25 7 25 16v9c0 9-11 15-25 15S7 41 7 32z" fill="#a8adb5" stroke="#f4eac8" stroke-width="1.3"/><ellipse cx="32" cy="24" rx="25" ry="15" fill="#fff2d6"/><ellipse cx="32" cy="24" rx="18" ry="11" fill="#ded3bd" stroke="#7e7565"/><path d="M19 20l6 3m-5 5 6-3m3-8 1 5m5-5-1 5m7-2-4 3m4 5-6-2m-6 5 2-4" stroke="#67605a" stroke-width="1.4" stroke-linecap="round"/><circle cx="44" cy="30" r="2" fill="#f55945"/><ellipse cx="31" cy="23" rx="4" ry="2" fill="#f6ead4"/></svg>';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const fmt=n=>n.toLocaleString('en-GB');
const moveOrder=[6,7,8,5,4,3,0,1,2];

function installDetector(slot,amount){
 slot.dataset.sweepTile='';
 slot.removeAttribute('aria-hidden');
 if(amount===undefined){
  delete slot.dataset.detectorXp;
  slot.dataset.empty='';
  slot.setAttribute('aria-label','Empty');
  slot.replaceChildren();
  return slot;
 }
 delete slot.dataset.empty;
 slot.dataset.detectorXp=String(amount);
 slot.setAttribute('aria-label','Smoke detector, '+fmt(amount)+' XP');
 slot.innerHTML=detector+'<b>'+fmt(amount)+' XP</b>';
 return slot;
}

// The bonus uses the original nine slots and the original three clipped tracks.
// No overlay board, second payout or new RNG draw.
export async function showDetectorDrop(scope,drop,cue,fallback=[]){
 const rack=scope.querySelector('.findr-reels'),card=scope.querySelector('.findr-arcade__card'),original=scope.querySelector('.findr-sack__engineer');
 const row=rack?.querySelector('.findr-reels__row'),label=rack?.querySelector('.findr-reels__label');
 const reels=[...(rack?.querySelectorAll('[data-arcade-reel]')??[])],tracks=reels.map(reel=>reel.querySelector('.findr-reel__track'));
 const cells=drop.values.map((_,i)=>tracks[i%3]?.children[Math.floor(i/3)]);
 if(!rack||!card||!row||!original||cells.length!==9||cells.some(x=>!x)||document.hidden||!scope.isConnected)return;
 const alive=()=>scope.isConnected&&!document.hidden;
 const motion=!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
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
 rig.innerHTML='<line stroke="#ff747b" stroke-width="3" stroke-linecap="round"/><g><path d="M-9-2H9L6 9Q0 12-6 9Z" fill="#c73340" stroke="#ff9893"/><ellipse cy="-2" rx="9" ry="3" fill="#371921" stroke="#ffa49b"/></g>';
 const shaft=rig.querySelector('line'),tester=rig.querySelector('g');
 const pose=(x,y,tx,ty)=>{
  performer.style.transform='translate('+x+'px,'+y+'px)';
  shaft.setAttribute('x1',x+21);shaft.setAttribute('y1',y+29);
  shaft.setAttribute('x2',tx);shaft.setAttribute('y2',ty+5);
  tester.setAttribute('transform','translate('+tx+' '+ty+')');
 };
 let finished=false;
 try{
  if(motion){
   // Launch from the existing toolbag; hide the original only while its copy walks the machine.
   const home=original.getBoundingClientRect(),root=card.getBoundingClientRect();
   pose(home.left-root.left,home.top-root.top,home.left-root.left+10,home.top-root.top+10);
   card.append(rig,performer);card.dataset.detectorWalking='';
   performer.animate?.([{translate:'0 7px'},{translate:'0 -12px'},{translate:'0 0'}],{duration:240,easing:'ease-out'});
   await wait(140);
  }
  for(const i of moveOrder){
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
    const tile=slot.getBoundingClientRect(),root=card.getBoundingClientRect();
    const x=tile.left-root.left+tile.width/2,y=tile.top-root.top+tile.height*.43;
    pose(x+7,y+5,x-9,y+11);await wait(118);
    pose(x+9,y+4,x,y);await wait(42);if(!alive())return;
    cue('thump');row.animate?.([{translate:'0 0'},{translate:'-3px 1px'},{translate:'3px 0'},{translate:'0 0'}],{duration:125});
   }
   installDetector(slot,drop.values[i]);
   if(motion)await wait(76);
  }
  if(!alive())return;
  rack.dataset.detectorStage='spin';performer.remove();rig.remove();delete card.dataset.detectorWalking;
  const survive=new Set(drop.keep);
  const newTile=(col,r,amount)=>{
   const tile=cells[r*3+col].cloneNode(false);
   delete tile.dataset.face;
   return installDetector(tile,amount);
  };
  if(motion)cue('roll');
  await Promise.all(tracks.map(async(track,col)=>{
   const tiles=Array.from({length:3},(_,r)=>{const i=r*3+col;return newTile(col,r,survive.has(i)?drop.values[i]:undefined);});
   const height=track.firstElementChild.getBoundingClientRect().height;
   if(motion&&track.animate&&height>0){
    const strip=Array.from({length:9},(_,i)=>newTile(col,i%3,i%4===1?undefined:drop.values[(i+col*2)%9]));
    const offset=(track.children.length+strip.length)*height;
    track.append(...strip,...tiles);
    const ride=track.animate([{transform:'translateY(0)'},{transform:'translateY(-'+offset+'px)'}],{duration:430+95*col,easing:'cubic-bezier(.26,.02,.22,1)',fill:'forwards'});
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
