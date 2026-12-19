import {caseFiles} from './revision-case-data.mjs?findr_release=case-note-export';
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
 return '<div data-revision-file="'+id+'"><section class="bs-panel bs-workbook"><h2>'+esc(f.title)+'</h2><p>'+esc(f.brief)+'</p><p>Use only the fictional exhibits here. Don’t enter client or site information. Draft your reasoning before opening the worked answers. This checklist is for your own revision, not a marked assessment.</p><span id="revision-case-status" role="status">'+count+' / '+needed+' stages self-checked</span><p>Rank backup does not include case drafts. Save a readable copy here; it is not a restore file.</p><button type="button" class="secondary" data-case-export>Download my case notes</button><p data-case-export-status role="status"></p></section><section class="bs-panel bs-workbook"><h2>Job exhibits</h2>'+f.exhibits.map(e=>'<details class="bs-details"><summary>Exhibit '+e.id+' · '+esc(e.label)+'</summary><ul>'+e.lines.map(l=>'<li>'+esc(l)+'</li>').join('')+'</ul></details>').join('')+'</section>'+f.stages.map((s,i)=>{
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
export function caseExport(event){
 const button=event.target.closest('[data-case-export]');
 const root=button?.closest('[data-revision-file]');
 const id=root?.dataset.revisionFile,f=caseFiles[id];
 if(!f)return;
 const status=root.querySelector('[data-case-export-status]'),sections=[];
 f.stages.forEach((stage,i)=>{
  const answer=root.querySelector('[data-case-draft="'+i+'"]')?.value?.trim().slice(0,1400)??'';
  const marks=stage.checks.filter((_,j)=>root.querySelector('[data-case-check="'+i+':'+j+'"]')?.checked);
  if(answer||marks.length)sections.push([('Stage '+(i+1)+': '+stage.title),answer||'(No written draft)',...marks.map(m=>'Self-checked: '+m)].join('\n'));
 });
 if(!sections.length){status.textContent='Write a draft or mark a checklist point first.';return;}
 try{
  const url=URL.createObjectURL(new Blob([[f.title,'Personal revision copy · not a restore file',...sections].join('\n\n')+'\n'],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');
  a.href=url;a.download='findr-'+id+'-case-notes.txt';document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
  status.textContent='Case notes download started.';
 }catch{status.textContent='Could not start the download. You can copy your written drafts from the page.';}
}
