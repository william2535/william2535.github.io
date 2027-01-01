// Relay Works: disclosed linked four-logo bonus draw, plus weighted reel symbols.
// The complete outcome is settled before animation; no near-miss substitution after settlement.
import {advanceWalkPanel} from './xp-walk-bonus.mjs?findr_release=relay-works';
import {toast} from './rw-toast.mjs';
import {night} from './rw-night.mjs';
import {loop} from './rw-loop.mjs';
export const GAMES=Object.freeze({toast,night,loop});
export const STAKE=12, SERVICE_XP=40, FREE_SPINS=3;
export const SYMBOLS=['detector','bell','camera','key','panel','logo','service'];
export const CURRENT_WEIGHTS=[8,8,8,6,6,1,1];
export const LOGO=5,TOOL=6,BAG_CAP=60;
export const SCATTER_ODDS=1-(37/38)**15-15*(1/38)*(37/38)**14-105*(1/38)**2*(37/38)**13;
export const BONUS_ODDS=.0065; // 65 in 10,000, comparable to Classic baseline.
export function logoRun(grid){
 for(let row=0;row<3;row++)for(let start=0;start<2;start++){
  const cells=Array.from({length:4},(_,i)=>(start+i)*3+row);
  if(cells.every(i=>grid[i]===LOGO)){
   if(start===0&&grid[12+row]===LOGO)cells.push(12+row);return cells;
  }
 }
 return [];
}
// Presentation uses only already-landed columns. It cannot change the draw,
// hint at a hidden outcome, or keep a bonus round running after its free spins.
export function logoFocus(grid,i,version){
 if(version!==4||i<=0||i>=5)return {level:0,row:-1,run:0,delay:0};
 let best=0,row=-1;
 for(let r=0;r<3;r++){
  let count=0;
  for(let c=i-1;c>=0&&grid[c*3+r]===LOGO;c--)count++;
  if(count>best){best=count;row=r;}
 }
 if(!best)return {level:0,row:-1,run:0,delay:0};
 // Once alignment is impossible or already complete, use the short
 // cosmetic focus rather than drawing out a finished result.
 if(best>=4||best+5-i<4)return {level:1,row,run:best,delay:240};
 const level=Math.min(3,best);
 return {level,row,run:best,delay:[0,650,1050,1550][level]};
}
export function reelDelay(grid,i,version){return logoFocus(grid,i,version).delay;}

export const WEIGHTS=[4,4,4,3,3,1];
// Keep the original awards for any existing receipt and outstanding free spins.
export const PAYS=[[4,14,47],[6,16,58],[7,21,69],[10,30,107],[15,45,161]];
const originalPayouts=[[10,32,110],[13,38,135],[16,50,160],[24,70,250],[35,105,375]];
export const LINES=[[0,0,0,0,0],[1,1,1,1,1],[2,2,2,2,2],[0,1,2,1,0],[2,1,0,1,2],[0,0,1,2,2],[2,2,1,0,0],[1,0,1,0,1],[1,2,1,2,1],
 [0,1,1,1,0],[2,1,1,1,2],[1,1,0,1,1],[1,1,2,1,1],[0,1,0,1,0],[2,1,2,1,2],
 [1,0,0,0,1],[1,2,2,2,1],[0,2,1,2,0],[2,0,1,0,2],[1,0,2,0,1],[1,2,0,2,1]];
export const oldRules=r=>!!r&&r.version===undefined;
export const oldRound=r=>oldRules(r)&&(r.freeSpins>0||r.status==='open');
export const payTable=old=>old?originalPayouts:PAYS;
export const CALLS=['active-fault','zone-check','isolations','device-address'];
const pool=WEIGHTS.flatMap((n,i)=>Array(n).fill(i));
const currentPool=CURRENT_WEIGHTS.flatMap((n,i)=>Array(n).fill(i));
export function evaluate(grid,old=false,version=4){
 const pays=payTable(old);
 const wins=[];
 (old?LINES.slice(0,9):LINES).forEach((rows,index)=>{
  const id=grid[rows[0]];
  if(!pays[id])return;
  let length=1;
  while(length<5&&grid[length*3+rows[length]]===id)length++;
  if(length>=3)wins.push({line:index+1,id,length,xp:pays[id][length-3]});
 });
 return {wins,paid:wins.reduce((sum,w)=>sum+w.xp,0),bonus:version===4&&!old?logoRun(grid).length>=4:grid.filter(n=>n===LOGO).length>=3};
}
// Replay the stored inputs rather than trusting a score from the UI.
export function replayGame({call,seed,moves}){
 if(!Object.hasOwn(GAMES,call)||!Number.isInteger(seed)||seed<0||seed>65535||
    !Array.isArray(moves)||moves.length>12)throw Error('Invalid bonus.');
 let state=GAMES[call].start(seed);
 for(const key of moves){
  if(state.outcome||typeof key!=='string'||key.length>8)throw Error('Invalid move.');
  state=GAMES[call].step(state,key);
 }
 return state;
}
export function validReceipt(r){
 if(!Number.isSafeInteger(r?.id)||r.id<=0||!Array.isArray(r.grid)||r.grid.length!==15||
    !Array.from(r.grid).every(n=>Number.isInteger(n)&&n>=0&&n<(r.version>=3?SYMBOLS.length:6)))return false;
 if(!oldRules(r)&&r.version!==2&&r.version!==3&&r.version!==4)return false;
 const {bonus,paid}=evaluate(r.grid,oldRules(r),r.version??0);
 if(r.version>=3){
  const caught=r.grid.filter(n=>n===TOOL).length;
  if(!Number.isSafeInteger(r.bag)||r.bag<0||r.bag>BAG_CAP||!Number.isSafeInteger(r.bagPaid)||r.bagPaid<0||r.bagPaid>BAG_CAP||r.caught!==caught||
     (bonus?r.bag!==0:r.bagPaid!==0)||(!bonus&&r.bag<Math.min(BAG_CAP,caught)))return false;
 }else if(r.bag!==undefined||r.bagPaid!==undefined||r.caught!==undefined)return false;
 if(bonus?!['open','solved','missed','exited'].includes(r.status):r.status!=='none'||r.call!==undefined)return false;
 if(bonus&&!CALLS.includes(r.call)){
  if(oldRules(r))return false;
  try{
   const {outcome}=replayGame(r);
   if(outcome?outcome!==r.status:!['open','exited'].includes(r.status))return false;
  }catch{return false;}
 }else if(r.moves!==undefined||r.seed!==undefined)return false;
 // Older receipts, including calls in progress, carry no round fields.
 if(r.freeSpin===undefined&&r.freeSpins===undefined&&r.roundXP===undefined)return oldRules(r);
 if(typeof r.freeSpin!=='boolean'||!Number.isSafeInteger(r.freeSpins)||
    !Number.isSafeInteger(r.roundXP)||r.roundXP<0)return false;
 if(!r.freeSpin)return r.roundXP===0&&r.freeSpins===(r.status==='solved'?FREE_SPINS:0);
 const used=FREE_SPINS-r.freeSpins;
 const earlier=r.roundXP-paid-(r.bagPaid??0)-(r.status==='solved'?SERVICE_XP:0);
 const ceiling=Math.max(...payTable(oldRules(r)).map(row=>row[2]))*(oldRules(r)?9:LINES.length)+SERVICE_XP+(r.version>=3?BAG_CAP:0);
 return used>=1&&used<=FREE_SPINS&&earlier>=0&&earlier<=(used-1)*ceiling;
}
// Run only in the settings read/write transaction. A second tab must match
// the previous receipt before it may spin or close an outstanding call.
export function settleRelay(previous,command,balance,seq,draw){
 if((previous?.id??0)!==command.id)throw Error('This cabinet changed. Reopen Relay Works.');
 if(command.type==='spin'){
  if(previous?.status==='open')throw Error('Finish the service call first.');
  // Only the saved receipt can authorise a free spin. Ignore UI stake flags.
  const freeSpin=previous?.freeSpins>0, cost=freeSpin?0:STAKE;
  if(balance<cost)throw Error('You need '+STAKE+' XP to spin.');
  // Outstanding rewards from older releases retain their original draw/payout rules.
  const version=freeSpin&&previous?.version!==4?previous?.version:4;
  const old=version===undefined, draws=version>=3?currentPool:pool;
  const weightedGrid=()=>Array.from({length:15},()=>draws[draw(draws.length)]);
  let grid;
  if(version===4){
   // Linked event is fixed at 0.65%. Construct the selected row first; normal
   // draws are conditional on no four-logo run. The displayed grid is the
   // actual single saved outcome, not a near-miss generated after settlement.
   const linked=draw(10000)<65;
   if(linked){
    const row=draw(3),start=draw(2);
    const reserved=new Set(Array.from({length:4},(_,i)=>(start+i)*3+row));
    grid=Array.from({length:15},(_,i)=>reserved.has(i)?LOGO:draws[draw(draws.length)]);
   }else{
    for(let attempt=0;attempt<32;attempt++){
     grid=weightedGrid();if(!logoRun(grid).length)break;
    }
    if(logoRun(grid).length)throw Error('Could not complete draw. No XP was spent.');
   }
  }else grid=weightedGrid();
  const {bonus,paid}=evaluate(grid,old,version??0);
  // Random challenge is recorded atomically. UI preferences cannot influence it.
  const game=bonus&&!old?[null,'toast','night','loop'][draw(4)]:null;
  const challenge=game?{call:game,seed:draw(65536),moves:[]}:bonus?{call:CALLS[draw(CALLS.length)]}:{};
  const caught=version>=3?grid.filter(n=>n===TOOL).length:0;
  const bank=Math.min(BAG_CAP,(previous?.bag??0)+caught);
  const bagPaid=version>=3&&bonus?bank:0;
  return {receipt:{id:seq,grid,...(old?{}:{version}),freeSpin,freeSpins:freeSpin?previous.freeSpins-1:0,
   roundXP:freeSpin?previous.roundXP+paid+bagPaid:0,
   ...(version>=3?{bag:bonus?0:bank,bagPaid,caught}:{}),
   ...challenge,status:bonus?'open':'none'},delta:paid+bagPaid-cost};
 }
 if(previous?.status!=='open')throw Error('This call has already closed.');
 let status='exited';
 if(command.type!=='exit'&&Object.hasOwn(GAMES,previous.call)){
  if(command.type!=='play')throw Error('Use the bonus controls.');
  previous={...previous,id:seq,moves:[...previous.moves,command.key]};
  const state=replayGame(previous);
  if(!state.outcome)return {receipt:previous,delta:0};
  status=state.outcome;
 }else if(command.type!=='exit'){
  if(command.type!=='answer'||!Array.isArray(command.keys))throw Error('Invalid call.');
  let state={screen:'home',cursor:0};
  for(const key of command.keys){
   if(state.success||state.incorrect||!['up','down','enter','back'].includes(key))throw Error('Invalid panel key.');
   state=advanceWalkPanel(state.screen,state.cursor,key,previous.call);
  }
  if(!state.success&&!state.incorrect)throw Error('Choose your answer on the panel.');
  status=state.success?'solved':'missed';
 }
 // A free spin can pay for a solved call, but cannot start another round.
 const delta=status==='solved'?SERVICE_XP:0,freeSpin=previous.freeSpin===true;
 return {receipt:{...previous,status,freeSpin,
  freeSpins:freeSpin?previous.freeSpins:status==='solved'?FREE_SPINS:0,
  roundXP:freeSpin?previous.roundXP+delta:0},delta};
}
