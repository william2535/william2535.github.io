// Keep this independent of the panel simulator. The standalone EPA documents
// import the same voice controller, but should never load a training library.
const plusId='field-gent-vigilon-plus-academy';
const panels=new Set([
 'cast-zfp','mxpro5-mx5404','cf3000','simplex-4100es-colour','taktis','sentri-one',
 'main-galaxy-dimension','main-texecom-premier-elite','main-scantronic-ion',
 'main-orisec-cp','main-menvier-mseries','main-pyronix-enforcer','main-ade-accenta-optima',
 'main-risco-lightsys2','main-hkc-quantum70','main-ctec-cfp','main-kentec-sigma-cp',
 'main-gent-nano','main-ctec-xfp','main-fike-twinflex','main-minerva-mx','main-gent-vigilon',
 'field-cast-zfp-diagnostics','field-cast-zfp-service','field-gent-vigilon-service',
 'field-simplex-color-system-info',plusId
]);
const subjects=['access','cctv','env','fire','security','intruder','combined','health'];
const epaFiles=new Map(subjects.map(subject=>{
 const name=subject==='health'?'advanced-fess-health-safety':'fess-practice-'+subject;
 return [name+'.html','epa-'+name];
}));
const standards=new Set(['','basics','fire','evacuation','lighting','intruder','video','doors','suppression','handover','assessment','revision','casework','sources']);
const schemePages=['','assessment','casework','sources'];
const schemes=new Map([
 ['bafe',new Set([...schemePages,'certification','modules','evidence','job-certificates','boundaries'])],
 ['ssaib',new Set([...schemePages,'scope','intruder','video-access','monitoring','fire-crossovers'])]
]);
const general=new Set(['general-eml','general-fire','general-cctv','general-intruder','general-access','general-extinguishers','general-network']);
const published=new Set([...panels,...general,'standards',...schemes.keys(),...epaFiles.values()]);

// A saved session is a deep copy, including when its edition is still current.
export function panelRecordingId(c,edition=c){
 if(!c||!edition||!panels.has(c.id)||c.id!==edition.id)return '';
 if(c.authorSupplied||c.libraryPackId||edition.authorSupplied||edition.libraryPackId)return '';
 if(c.version!==edition.version||(c.contentRevision||1)!==(edition.contentRevision||1))return '';
 return c.id;
}
export function recordingSlot(id){
 return published.has(id)?`<div data-recording-course="${id}"></div>`:'';
}

export function currentRecordingId(){
 const {hash='',pathname=''}=globalThis.location||{};
 const file=pathname.split('/').at(-1);
 if(epaFiles.has(file))return epaFiles.get(file);
 const [area,id,view='',...rest]=hash.split('/');
 if(area!=='#training'||!id||rest.length)return '';
 if(id==='@general')return general.has('general-'+view)?'general-'+view:'';
 if(id==='@standards')return standards.has(view)?'standards':'';
 if(id==='@schemes'){
  const [name,page='',...extra]=view.split('--');
  return !extra.length&&schemes.get(name)?.has(page)?name:'';
 }
 // The historical overview redirects to Plus, but /original and its saved
 // /session still open the older course with a different script.
 const panel=id==='field-gent-vigilon-plus-service'&&!view?plusId:id;
 if(!panels.has(panel)||!['','session','visit-1','visit-2','visit-3'].includes(view))return '';
 const root=globalThis.document?.querySelector?.('[data-recording-panel]');
 if(root?.dataset&&root.dataset.recordingPanel!==panel)return '';
 return panel;
}


export function currentLessonRecordingId(){
 const course=currentRecordingId(),el=Array.from(globalThis.document?.querySelectorAll?.('[data-recording-unit]')||[]).find(e=>!e.closest?.('[hidden]'));
 const unit=el?.getAttribute?.('data-recording-unit');
 return course&&unit&&/^[a-z0-9:-]+$/i.test(unit)?course+'--'+unit:'';
}
