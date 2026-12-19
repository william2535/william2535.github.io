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
/** Reel theatre only. The persisted spin receipt already contains the outcome. */
export async function showDetectorDrop(scope,drop,cue,fallback=[]){
 const rack=scope.querySelector('.findr-reels'),original=scope.querySelector('.findr-sack__engineer');
 if(!rack||!original||document.hidden||!scope.isConnected)return;
 const motion=!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const stage=document.createElement('div');
 stage.className='findr-detector-stage';stage.setAttribute('data-detector-stage','');
 stage.setAttribute('role','group');stage.setAttribute('aria-label','Smoke Pole Sweep');
 const heading=document.createElement('strong');heading.textContent='SMOKE POLE SWEEP';
 heading.className='findr-detector-title';
 const grid=document.createElement('div');grid.className='findr-detector-grid';
 const parts=[...rack.querySelectorAll('[data-arcade-reel]')].map(n=>[...n.querySelectorAll('.findr-reel__symbol')]);
 const cells=drop.values.map((amount,i)=>{
  const slot=document.createElement('div');slot.className='findr-detector-cell';
  const source=parts[i%3]?.[Math.floor(i/3)],img=source?.querySelector('img');
  if(img&&!/^(findr-|tool-)/.test(source.dataset.face??''))slot.append(img.cloneNode(true));
  else if(fallback[i]){const replacement=document.createElement('img');replacement.src='./panels/'+encodeURIComponent(fallback[i].image);replacement.alt='';slot.append(replacement);}
  else slot.textContent='FINDR';
  grid.append(slot);return slot;
 });
 const engineer=original.cloneNode(true);
 engineer.classList.remove('findr-sack__engineer');engineer.classList.add('findr-detector-engineer');
 const pole=engineer.querySelector('[data-collector-pole]');pole?.setAttribute('style','visibility:hidden');
 const ns='http://www.w3.org/2000/svg',rig=document.createElementNS(ns,'svg');
 rig.classList.add('findr-detector-rig');rig.setAttribute('aria-hidden','true');
 rig.innerHTML='<line stroke="#ff747b" stroke-width="3" stroke-linecap="round"/><g><path d="M-9-2H9L6 9Q0 12-6 9Z" fill="#c73340" stroke="#ff9893"/><ellipse cy="-2" rx="9" ry="3" fill="#371921" stroke="#ffa49b"/></g>';
 const shaft=rig.querySelector('line'),tester=rig.querySelector('g');
 const footer=document.createElement('span');footer.className='findr-detector-footer';footer.setAttribute('role','status');footer.textContent='The engineer is checking all nine panels…';
 stage.append(heading,grid,rig,engineer,footer);document.body.append(stage);
 const alive=()=>scope.isConnected&&!document.hidden;
 const install=(slot,amount)=>{slot.removeAttribute('data-empty');slot.dataset.detectorXp=String(amount);slot.innerHTML=detector+'<b>'+fmt(amount)+' XP</b>';};
 const pose=(x,y,contact=false)=>{
  engineer.style.transform='translate('+x+'px,'+y+'px)';
  shaft.setAttribute('x1',x+20);shaft.setAttribute('y1',y+27);
  shaft.setAttribute('x2',x-9);shaft.setAttribute('y2',y+(contact?-1:13));
  tester.setAttribute('transform','translate('+(x-9)+' '+(y+(contact?-8:6))+')');
 };
 try{
  const board=stage.getBoundingClientRect();
  if(motion){
   pose(board.width*.13,board.height-25);
   engineer.animate?.([{translate:'0 12px',opacity:0},{translate:'0 -14px',opacity:1},{translate:'0 0',opacity:1}],{duration:280,easing:'ease-out'});
   await wait(165);
  }
  for(const i of moveOrder){
   if(!alive())return;
   if(motion){
    const spot=cells[i].getBoundingClientRect(),root=stage.getBoundingClientRect();
    const x=spot.left-root.left+spot.width*.51+9,y=spot.top-root.top+spot.height*.42+10;
    pose(x+5,y+13);await wait(104);pose(x,y,true);await wait(45);
    cue('thump');grid.animate?.([{translate:'0 0'},{translate:'-3px 1px'},{translate:'3px 0'},{translate:'0 0'}],{duration:110});
   }
   install(cells[i],drop.values[i]);
   if(motion)await wait(100);
  }
  footer.textContent='Detector reels spinning…';
  engineer.hidden=true;rig.style.visibility='hidden';
  if(motion){
   const spin=grid.animate?.([{translate:'0 -10px',filter:'blur(0)'},{translate:'0 6px',filter:'blur(3px)'},{translate:'0 0',filter:'blur(0)'}],{duration:290,iterations:2,easing:'ease-in-out'});
   await spin?.finished.catch(()=>{});
  }
  if(!alive())return;
  const survivors=new Set(drop.keep);
  cells.forEach((slot,i)=>{if(!survivors.has(i)){delete slot.dataset.detectorXp;slot.dataset.empty='';slot.textContent='—';}});
  footer.textContent='+'+fmt(drop.total)+' XP into the toolbag';
  cue('win');
  await wait(motion?1000:350);
 }finally{stage.remove();}
}
