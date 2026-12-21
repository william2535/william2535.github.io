// One independent weighted draw per cell, column-major. No post-draw substitutions.
import {advanceWalkPanel} from './xp-walk-bonus.mjs?findr_release=relay-works';
export const STAKE=12, SERVICE_XP=40, FREE_SPINS=3;
export const SYMBOLS=['detector','bell','camera','key','panel','service'];
export const WEIGHTS=[4,4,4,3,3,1];
export const PAYS=[[10,32,110],[13,38,135],[16,50,160],[24,70,250],[35,105,375]];
export const LINES=[[0,0,0,0,0],[1,1,1,1,1],[2,2,2,2,2],[0,1,2,1,0],[2,1,0,1,2],[0,0,1,2,2],[2,2,1,0,0],[1,0,1,0,1],[1,2,1,2,1]];
export const CALLS=['active-fault','zone-check','isolations','device-address'];
const pool=WEIGHTS.flatMap((n,i)=>Array(n).fill(i));
export function evaluate(grid){
 const wins=[];
 LINES.forEach((rows,index)=>{
  const id=grid[rows[0]];
  if(!PAYS[id])return;
  let length=1;
  while(length<5&&grid[length*3+rows[length]]===id)length++;
  if(length>=3)wins.push({line:index+1,id,length,xp:PAYS[id][length-3]});
 });
 return {wins,paid:wins.reduce((sum,w)=>sum+w.xp,0),bonus:grid.filter(n=>n===5).length>=3};
}
export function validReceipt(r){
 if(!Number.isSafeInteger(r?.id)||r.id<=0||!Array.isArray(r.grid)||r.grid.length!==15||
    !Array.from(r.grid).every(n=>Number.isInteger(n)&&n>=0&&n<SYMBOLS.length))return false;
 const {bonus,paid}=evaluate(r.grid);
 if(bonus?(!CALLS.includes(r.call)||!['open','solved','missed','exited'].includes(r.status)):r.status!=='none')return false;
 // Older receipts, including calls in progress, carry no round fields.
 if(r.freeSpin===undefined&&r.freeSpins===undefined&&r.roundXP===undefined)return true;
 if(typeof r.freeSpin!=='boolean'||!Number.isSafeInteger(r.freeSpins)||
    !Number.isSafeInteger(r.roundXP)||r.roundXP<0)return false;
 if(!r.freeSpin)return r.roundXP===0&&r.freeSpins===(r.status==='solved'?FREE_SPINS:0);
 const used=FREE_SPINS-r.freeSpins;
 const earlier=r.roundXP-paid-(r.status==='solved'?SERVICE_XP:0);
 const ceiling=Math.max(...PAYS.map(row=>row[2]))*LINES.length+SERVICE_XP;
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
  const grid=Array.from({length:15},()=>pool[draw(pool.length)]);
  const {bonus,paid}=evaluate(grid);
  return {receipt:{id:seq,grid,freeSpin,freeSpins:freeSpin?previous.freeSpins-1:0,
   roundXP:freeSpin?previous.roundXP+paid:0,
   ...(bonus?{call:CALLS[draw(CALLS.length)],status:'open'}:{status:'none'})},delta:paid-cost};
 }
 if(previous?.status!=='open')throw Error('This call has already closed.');
 let status='exited';
 if(command.type!=='exit'){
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
