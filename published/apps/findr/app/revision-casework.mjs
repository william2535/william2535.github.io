import {caseFiles} from './revision-case-data.mjs';
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const key=id=>'findr:revision-casework:2026-12:v1:'+id;
const initial=id=>{
 const file=caseFiles[id],empty={drafts:{},checked:{}};
 if(!file)return empty;
 try{
  const data=JSON.parse(localStorage.getItem(key(id))??'{}');
  const drafts={},checked={};
  file.stages.forEach((s,i)=>{
   const v=data?.drafts?.[i];if(typeof v==='string')drafts[i]=v.slice(0,1400);
   s.checks.forEach((_,j)=>{if(data?.checked?.[i+':'+j]===true)checked[i+':'+j]=true;});
  });return {drafts,checked};
 }catch{return empty;}
};
const cleared=(stage,i,progress)=>Boolean(progress.drafts[i]?.trim())&&stage.checks.every((_,j)=>progress.checked[i+':'+j]);
export function caseEntry(href,id){
 const f=caseFiles[id],state=initial(id);
 const n=f.stages.filter((s,i)=>cleared(s,i,state)).length;
 return '<section class="bs-panel bs-recall"><span class="training-kicker">APPLIED REVISION</span><h2>'+esc(f.title)+'</h2><p>Read the evidence, write your decision, then check it against the worked reasoning. '+f.stages.length+' stages · '+n+' self-checked.</p><a class="primary" href="'+esc(href)+'">Open extended case file</a></section>';
}
export function renderCase(id,sourceLinks){
 const f=caseFiles[id],state=initial(id);
 const count=f.stages.filter((s,i)=>cleared(s,i,state)).length;
 const needed=f.stages.length;
 return '<div data-revision-file="'+id+'"><section class="bs-panel bs-workbook"><h2>'+esc(f.title)+'</h2><p>'+esc(f.brief)+'</p><p>Use only the fictional exhibits here. Don’t enter client or site information. Draft your reasoning before opening the worked answers. This checklist is for your own revision, not a marked assessment.</p><span id="revision-case-status" role="status">'+count+' / '+needed+' stages self-checked</span></section><section class="bs-panel bs-workbook"><h2>Job exhibits</h2>'+f.exhibits.map(e=>'<details class="bs-details"><summary>Exhibit '+e.id+' · '+esc(e.label)+'</summary><ul>'+e.lines.map(l=>'<li>'+esc(l)+'</li>').join('')+'</ul></details>').join('')+'</section>'+f.stages.map((s,i)=>{
  const exhibit=s.evidence.map(code=>f.exhibits.find(e=>e.id===code));
  return '<section class="bs-panel bs-workbook" aria-labelledby="case-stage-'+i+'"><span class="training-kicker">STAGE '+(i+1)+' / '+needed+'</span><h2 id="case-stage-'+i+'">'+esc(s.title)+'</h2><p>'+esc(s.task)+'</p><details class="bs-details"><summary>Reopen relevant exhibits ('+s.evidence.join(', ')+')</summary>'+exhibit.map(e=>'<h3>'+esc(e.id+' · '+e.label)+'</h3><ul>'+e.lines.map(l=>'<li>'+esc(l)+'</li>').join('')+'</ul>').join('')+'</details><label for="case-draft-'+i+'">Your decision for stage '+(i+1)+'</label><textarea class="case-draft" id="case-draft-'+i+'" data-case-draft="'+i+'" maxlength="1400" rows="4" placeholder="What was proved, what was not, and what happens next?">'+esc(state.drafts[i]??'')+'</textarea><details class="bs-details"><summary>Compare with worked reasoning</summary><p>'+esc(s.model)+'</p><fieldset class="case-checks"><legend>What did your answer include?</legend>'+s.checks.map((point,j)=>'<label><input type="checkbox" data-case-check="'+i+':'+j+'" '+(state.checked[i+':'+j]?'checked':'')+'>'+esc(point)+'</label>').join('')+'</fieldset>'+sourceLinks(s.refs)+'</details></section>';
 }).join('')+'</div>';
}
export function caseInput(event){
 const t=event.target.closest('textarea[data-case-draft],input[data-case-check]'),root=t?.closest('[data-revision-file]');
 if(!root)return;
 const id=root.dataset.revisionFile,f=caseFiles[id];
 if(!f)return;
 const state=initial(id);
 if(t.matches('textarea')){
  if(event.type!=='input')return;
  const i=Number(t.dataset.caseDraft);if(!f.stages[i])return;
  state.drafts[i]=t.value.slice(0,1400);
 }else{
  if(event.type!=='change')return;
  const [i,j]=t.dataset.caseCheck.split(':').map(Number);if(!f.stages[i]?.checks[j])return;
  state.checked[i+':'+j]=t.checked;
 }
 const marked=f.stages.filter((s,i)=>cleared(s,i,state)).length;
 const status=root.querySelector('#revision-case-status');
 let cached=true;try{localStorage.setItem(key(id),JSON.stringify(state));}catch{cached=false;}
 const msg=cached?marked+' / '+f.stages.length+' stages self-checked':'This browser could not save the draft or mark.';
 if(status&&status.textContent!==msg)status.textContent=msg;
}
