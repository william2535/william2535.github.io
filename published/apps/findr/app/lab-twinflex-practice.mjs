// Device exercise only. Fike 26-1834-02 pp. 2–3, 402-0006 / 402-0007.
// Deliberately separate from the cabinet controls and the panel emulator.
export function twinflexPractice(root){
 const names=['Lobby','Stores'];
 root.innerHTML=`<small>DEVICE PRACTICE · 402-0006</small>
  <h2>Find the end of the line</h2>
  <p>A simulated zone runs from the panel through the lobby to the stores. Set the EOL switches, then test and reset each call point.</p>
  <div class="tf-row">${names.map((name,i)=>`<div>
    <b>0${i+1} · ${name}</b>
    <button type="button" data-tf-switch="${i}" aria-pressed="false" aria-label="${name} end of line">EOL off</button>
    <button type="button" data-tf-test="${i}" aria-label="Press ${name} call point" disabled>Press</button>
    <button type="button" data-tf-key="${i}" aria-label="Reset ${name} with key" disabled>Reset key</button>
  </div>`).join('')}</div>
  <p role="status"></p>
  <footer><a href="https://my.fike.com/_fike_new_docs/02181c3b-6298-45dc-af80-9816716c3522.pdf#page=2" target="_blank" rel="noopener">Fike 26-1834-02 · pp. 2–3 ↗</a>
   <button type="button" data-tf-restart>Restart</button></footer>`;
 const enabled=[false,false],tested=new Set();
 let pressed=-1;
 const correct=()=>!enabled[0]&&enabled[1];
 function draw(){
  for(const i of [0,1]){
   const button=root.querySelector('[data-tf-switch="'+i+'"]');
   button.disabled=pressed!==-1;
   button.textContent=enabled[i]?'EOL on':'EOL off';
   button.setAttribute('aria-pressed',String(enabled[i]));
   const trigger=root.querySelector('[data-tf-test="'+i+'"]');
   trigger.disabled=!correct()||pressed!==-1;
   trigger.textContent=pressed===i?'Latched':tested.has(i)?'Tested ✓':'Press';
   root.querySelector('[data-tf-key="'+i+'"]').disabled=pressed!==i;
  }
  const done=correct()&&pressed===-1&&tested.size===2;
  root.dataset.complete=String(done);
  root.querySelector('[role=status]').textContent=enabled[0]?'The lobby point is followed by another device. Switch off its EOL signal.':
   !enabled[1]?'Enable EOL on the last call point.':
   pressed!==-1?names[pressed]+' latched. Use its reset key.':
   done?'Both call points tested and reset. Device practice complete.':
   tested.size?'One point reset. Test the other call point.':'EOL correct. Press either call point.';
 }
 root.onclick=event=>{
  const button=event.target.closest('button');
  if(!button||button.disabled)return;
  const d=button.dataset;
  if(d.tfRestart!==undefined){enabled.fill(false);pressed=-1;tested.clear()}
  if(d.tfSwitch!==undefined){
   const i=Number(d.tfSwitch);
   enabled[i]=!enabled[i];tested.clear();
  }
  if(d.tfTest!==undefined)pressed=Number(d.tfTest);
  if(d.tfKey!==undefined){tested.add(pressed);pressed=-1}
  draw();
 };
 draw();
}
