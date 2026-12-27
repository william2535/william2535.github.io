// A local-only training entry layer. These deliberately fictional codes select
// published practice roles; they are not manufacturer defaults or real logins.
export function practiceAccessChoices(roots){
 return roots.map((r,i)=>({id:r.id,label:r.label||r.role||r.id,code:String(8641+i)}));
}
export function newPracticeAccess(){return {locked:true,digits:'',notice:''};}
export function practiceAccessKey(gate,choices,key){
 if(!gate.locked)return {gate,role:null};
 if(/^\d$/.test(key))return {gate:{...gate,digits:(gate.digits+key).slice(0,4),notice:''},role:null};
 if(['back','backspace','change','left','reset-key'].includes(key))return {gate:{...gate,digits:key==='backspace'?gate.digits.slice(0,-1):'',notice:''},role:null};
 if(key==='enter'){
  const match=choices.find(x=>x.code===gate.digits);
  if(match)return {gate:{locked:false,digits:'',notice:''},role:match.id};
  return {gate:{...gate,digits:'',notice:'Invalid FINDR practice code. Try again.'},role:null};
 }
 return {gate:{...gate,notice:'Enter a fictional practice code, then confirm.'},role:null};
}
export function practiceAccessScreen(gate,confirm='Enter'){
 return {heading:'FINDR DEMO',lines:['Enter practice code',gate.digits?'•'.repeat(gate.digits.length):'----',gate.notice?'Try again':confirm+' to confirm'],note:'Fictional access only. No real codes or hardware connections.'};
}

export function reachablePracticeNodes(model,rootId){
 const seen=new Set();
 const visit=id=>{if(seen.has(id)||!model.nodes[id])return;seen.add(id);const n=model.nodes[id];for(const next of [...(n.children||[]),...(n.choices||[]).map(c=>c.nodeId||c.id)])visit(next);};
 for(const id of model.rootById[rootId]?.nodeIds||[])visit(id);return seen;
}
