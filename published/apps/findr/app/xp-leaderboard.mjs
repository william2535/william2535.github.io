import {apiAddressing} from './deployment.mjs?findr_release=xp-board';
const KEY='findr:credits-board:edit-key:v1';
const MAX_SCORE=100001000000;
export const NICKNAME=/^[\p{L}\p{N}][\p{L}\p{M}\p{N}_ -]{0,23}$/u;
const keyShape=/^[a-f0-9]{64}$/;
const digits=new Intl.NumberFormat('en-GB');
const fmt=n=>digits.format(n)+' XP';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const scoreOK=n=>Number.isSafeInteger(n)&&n>=0&&n<=MAX_SCORE;
function cleanEntry(row){
 if(!row||typeof row.nickname!=='string'||!NICKNAME.test(row.nickname)||!scoreOK(row.xp)||!Number.isSafeInteger(row.place)||row.place<1)return null;
 return {nickname:row.nickname,xp:row.xp,place:row.place};
}
export function readBoardResponse(json){
 if(!json||!Array.isArray(json.entries))throw Error('The board returned an unexpected response.');
 return {entries:json.entries.slice(0,50).map(cleanEntry).filter(Boolean),mine:cleanEntry(json.mine)};
}
function getEditKey(){
 try{const token=localStorage.getItem(KEY);return keyShape.test(token??'')?token:null;}catch{return null;}
}
function usableKey(){
 const existing=getEditKey();
 if(existing)return existing;
 const raw=crypto.getRandomValues(new Uint8Array(32));
 const token=[...raw].map(n=>n.toString(16).padStart(2,'0')).join('');
 try{localStorage.setItem(KEY,token);if(getEditKey()!==token)throw Error();}
 catch{throw Error('This browser can’t keep your edit key. Nothing was shared.');}
 return token;
}
export function createCreditsBoard({app,balance,active,fetcher=globalThis.fetch}){
 let ticket=0,cancel=null,board=null,pending=false,nickname='',note='',error='',asking=false;
 function clean(){
  ticket++;cancel?.abort();cancel=null;board=null;pending=false;nickname='';note='';error='';asking=false;
 }
 function view(focus=''){
  if(!active())return;
  const xp=balance(),mine=board?.mine??null,rows=board?.entries??[];
  const position=mine?`<section class="credits-board-mine"><strong>#${digits.format(mine.place)}</strong><span>Your posted position · ${fmt(mine.xp)}<small>Updating your wallet doesn’t update the board until you choose to share again.</small></span></section>`:'';
  const top=rows.length?`<ol class="credits-board-rows" aria-label="Leaderboard positions">${rows.map(r=>`<li><span class="credits-board-place" aria-label="Position ${r.place}">${digits.format(r.place)}</span><span class="credits-board-name">${esc(r.nickname)}</span><strong>${fmt(r.xp)}</strong></li>`).join('')}</ol>`:
   `<p class="credits-board-empty">${pending&&!board?'Loading the community board…':error&&!board?'The board couldn’t load. Try Refresh when you’re back online.':'No posted scores yet.'}</p>`;
  app.innerHTML=`<section class="credits-board" aria-labelledby="credits-board-title">
   <nav aria-label="Credits leaderboard navigation"><a href="#training/@profile">Training Profile</a><a href="#training/@profile/arcade">XP Arcade</a></nav>
   <header class="credits-board-head"><div><small>FINDR · COMMUNITY</small><h1 id="credits-board-title">Credits leaderboard</h1><p>See who’s sitting on the most spendable XP.</p></div><div class="credits-board-wallet"><small>YOUR WALLET · PRIVATE</small><strong>${fmt(xp)}</strong></div></header>
   <div class="credits-board-grid">
   <section class="credits-board-list" aria-labelledby="credits-board-list-title"><div class="credits-board-list-head"><div><h2 id="credits-board-list-title">Top wallets</h2><p>Self-reported snapshots, not verified results.</p></div><button type="button" data-credits-board-action="refresh" ${pending?'disabled':''}>Refresh</button></div>
   ${position}${top}</section>
   <section class="credits-board-join" aria-labelledby="credits-board-join-title"><h2 id="credits-board-join-title">${mine?'Update your entry':'Join the board'}</h2>
   <p>Only your nickname and posted XP are public. Nothing is posted automatically. Use a nickname, not your real name.</p>
   <form data-credits-board-form><label for="credits-nick">Public nickname</label><input id="credits-nick" name="nickname" type="text" autocomplete="off" autocapitalize="off" maxlength="24" value="${esc(nickname||mine?.nickname||'')}" placeholder="e.g. Beep Patrol" required ${pending?'disabled':''}>
   <p class="credits-board-share">Post <strong>${fmt(xp)}</strong> · does not spend XP</p>
   <button type="submit" class="credits-board-primary" ${pending?'disabled':''}>${mine?'Update posted XP':'Publish my XP'}</button></form>
   ${mine||getEditKey()?`<div class="credits-board-remove">${asking?`<p>Remove your public entry? Your saved XP and rank stay on this device.</p><button type="button" data-credits-board-action="delete" ${pending?'disabled':''}>Remove public entry</button> <button type="button" data-credits-board-action="cancel" ${pending?'disabled':''}>Keep it</button>`:`<button type="button" data-credits-board-action="ask" ${pending?'disabled':''}>Remove my entry</button>`}</div>`:''}
   <p class="credits-board-small">No signup needed. Use this browser to edit or remove your entry. Entries expire 30 days after the last update.</p></section></div>
   <p class="credits-board-message" role="${error?'alert':'status'}">${esc(error||note)}</p>
  </section>`;
  if(focus) app.querySelector(focus)?.focus({preventScroll:true});
 }
 async function request(method,info={},focus=''){
  if(pending||!active())return;
  const next=++ticket;cancel?.abort();
  const controller=new AbortController();cancel=controller;
  const timer=setTimeout(()=>controller.abort(),9000);
  let key=null;
  try{
   key=method==='PUT'?usableKey():getEditKey();
   if(method==='DELETE'&&!key)throw Error('This browser doesn’t have an entry to remove.');
   pending=true;error='';note=method==='GET'?'Checking the board…':'Saving…';view();
   const headers={Accept:'application/json'};
   if(key) headers['X-Findr-Board-Key']=key;
   if(method==='PUT') headers['Content-Type']='application/json';
   const response=await fetcher(apiAddressing.endpoint('/api/credits-leaderboard'),{method,headers,credentials:'omit',cache:'no-store',signal:controller.signal,...(method==='PUT'?{body:JSON.stringify(info)}:{})});
   if(response.status===429)throw Error('Too many updates. Wait a few seconds, then try again.');
   if(!response.ok)throw Error(method==='GET'?'The community board is unavailable. Your wallet is unchanged.':'Couldn’t save the change. Your wallet is unchanged.');
   const data=readBoardResponse(await response.json());
   if(next!==ticket||!active())return;
   board=data;asking=false;nickname=data.mine?.nickname??(method==='DELETE'?'':nickname);
   note=method==='PUT'?'Your XP snapshot is now on the board.':method==='DELETE'?'Your entry was removed. Your wallet is unchanged.':'';
  }catch(e){
   if(next!==ticket||!active())return;
   error=e?.name==='AbortError'?'The board took too long to respond. Try Refresh.':e?.message||'The board is unavailable right now.';
  }finally{
   clearTimeout(timer);
   if(next===ticket&&active()){pending=false;cancel=null;view(focus);}
  }
 }
 function submit(e){
  if(!active()||!e.target.matches?.('[data-credits-board-form]'))return false;
  e.preventDefault();
  if(pending)return true;
  nickname=String(new FormData(e.target).get('nickname')??'').trim().normalize('NFC');
  const xp=balance();
  if(!NICKNAME.test(nickname)){error='Use 1–24 letters, numbers, spaces, hyphens or underscores.';view('#credits-nick');return true;}
  if(!scoreOK(xp)){error='Couldn’t read your spendable XP. Nothing was shared.';view();return true;}
  void request('PUT',{nickname,xp},'#credits-nick');return true;
 }
 function click(e){
  const b=e.target.closest?.('[data-credits-board-action]');
  if(!active()||!b||!app.contains(b))return false;
  e.preventDefault();
  if(pending)return true;
  const action=b.dataset.creditsBoardAction;
  if(action==='refresh'){void request('GET',{},'[data-credits-board-action=refresh]');return true;}
  if(action==='ask'){asking=true;error='';view('[data-credits-board-action=delete]');return true;}
  if(action==='cancel'){asking=false;view('[data-credits-board-action=ask]');return true;}
  if(action==='delete'&&asking){void request('DELETE',{},'#credits-nick');return true;}
  return true;
 }
 function enter(){clean();view();void request('GET');}
 return {enter,exit:clean,click,submit,view};
}
