"""Second listening pass. Keep the M3 speaker, use normal-speed takes and
grade words and rhythm together. Fail closed when updating a downloaded pack."""
from pathlib import Path
from collections import Counter
import zipfile, runpy, json, sys, struct, re, unicodedata

base=Path(__file__).resolve().parent
q=runpy.run_path(str(base/'narrate-quality.py'),run_name='studio_checks')
original=runpy.run_path(str(base/'narrate-render.py'),run_name='studio_original')
phrases=q['PHRASES']; sha=q['sha']; root=q['ROOT']
prior=json.loads(Path('quality-report.json').read_text())
rewrite={int(k):v for k,v in json.loads((base/'rewrites.json').read_text()).items()}
access=json.loads((base/'access.json').read_text())
extra={s:i+len(phrases) for i,s in enumerate(dict.fromkeys(s for lines in access.values() for s in lines))}
scripts={i:s for s,i in extra.items()}
def key(s):
 return sha(' '.join(unicodedata.normalize('NFC',s).split()).encode())[:32]

def plan(inv):
 ids=set(rewrite)|set(scripts)|{r['id'] for r in prior['flagged'] if r['status']=='review'}
 for i,p in enumerate(phrases):
  count=len(q['words'](p));duration=(inv[i][2]-inv[i][1])/6000
  if count>=3 and count*60/duration>181:ids.add(i)
 return sorted(ids)
def text(i):
 if i in scripts:return scripts[i]
 s=q['speech_script'](original['spoken'](rewrite.get(i,phrases[i])))
 return re.sub(r'\b[A-Z]{4,}\b',lambda m:m[0].capitalize(),s)
def speaker():
 import numpy as np,lameenc
 from supertonic import TTS
 t=TTS(model='supertonic-2',model_dir=original['assets'](),auto_download=False,intra_op_num_threads=2,inter_op_num_threads=1)
 style=t.get_voice_style(voice_name='M3')
 sr=t.sample_rate
 def render(i,n):
  s=text(i).replace('’',"'").strip()
  if not re.search(r'[.!?]$',s):s+='.'
  np.random.seed(620571+i+n*20000)
  tempo=[1.02,.98,1.07,1.,1.10,.96,1.04][n]
  a,_=t.synthesize(s,style,total_steps=12+2*(n%3),speed=tempo,lang='en',silence_duration=.28)
  a=np.asarray(a).reshape(-1)
  if not a.size or not np.isfinite(a).all() or np.max(np.abs(a))<.008:raise ValueError('Empty recording')
  # Remove only excessive digital silence. Protect soft fricatives at either end.
  nz=np.flatnonzero(np.abs(a)>.00022)
  a=a[max(0,nz[0]-int(sr*.09)):nz[-1]+1+int(sr*.12)]
  a*=min(.93/np.max(np.abs(a)),.112/max(.0001,np.sqrt(np.mean(a*a))))
  a=np.pad(a,(int(sr*.042),int(sr*.10)))
  enc=lameenc.Encoder();enc.set_bit_rate(48);enc.set_in_sample_rate(sr);enc.set_channels(1);enc.set_quality(2);enc.silence()
  data=bytes(enc.encode(np.int16(a*32767).tobytes()))+bytes(enc.flush())
  assert data[0]==255 and len(data)>450
  return data
 return render
def grade(r,s):
 count=len(q['words'](s));wpm=count*60/r['seconds']
 natural=count<4 or 85<=wpm<=181
 return natural and not r['repeated'] and not r['missing'] and not r['extra'] and r['critical'] and r['score']>=(1 if count<12 else .94)
def score(r,s):
 wpm=len(q['words'](s))*60/r['seconds']
 return r['score']-.2*(not r['critical'])-.25*r['repeated']-.1*(r['missing']+r['extra'])-.0007*abs(wpm-150)
def audit(shard):
 _,inv=q['inspect_packs']();ids=plan(inv)[shard::20];rows=[]
 print(len(ids),'scheduled')
 render=speaker();model=q['asr_model']()
 Path('quality').mkdir(exist_ok=True)
 with zipfile.ZipFile(f'quality/{shard}.zip','w') as z:
  for j,i in enumerate(ids):
   s=text(i);choices=[]
   for n in range(7 if i in scripts or i in [200,1781,4294,7470,7824,7825,9240] else 3 if i in rewrite else 2):
    try:
     b=render(i,n);r=q['recognise'](model,b,s)
     choices.append((score(r,s),n,r,b))
     if grade(r,s) and r['score']==1:break
    except Exception as e:print(i,str(e)[:160])
   row=dict(id=i,expected=s,status='retained')
   if choices:
    _,n,r,b=max(choices,key=lambda x:(grade(x[2],s),x[0]))
    row.update(attempt=n,check=r)
    if grade(r,s) or i in scripts:
     row.update(status=('new' if grade(r,s) else 'listen') if i in scripts else 'retaken',digest=sha(b))
     z.writestr(f'clips/{i}.mp3',b)
   assert i not in scripts or 'digest' in row,i
   rows.append(row)
   if j%25==0:print(j+1,Counter(r['status'] for r in rows))
  z.writestr('studio.json',json.dumps(rows,ensure_ascii=False))
def join():
 old,inv=q['inspect_packs']()
 seen=set();rows=[];patch={}
 for p in sorted(Path('quality').glob('*.zip')):
  with zipfile.ZipFile(p) as z:
   for r in json.loads(z.read('studio.json')):
    i=r['id'];assert i not in seen and r['expected']==text(i);seen.add(i);rows.append(r)
    if 'digest' in r:
     b=z.read(f'clips/{i}.mp3');assert sha(b)==r['digest'] and (i in scripts or grade(r['check'],text(i)))
     patch[i]=b
 assert seen==set(plan(inv)) and set(scripts)<=set(patch)
 cat={};mapping={};units=json.loads((base/'units.json').read_text())
 for course,c in q['COURSES'].items():
  path=root/(course+'.bin');raw=path.read_bytes();start=4+struct.unpack('<I',raw[:4])[0];h=json.loads(raw[4:start])
  ids=sorted({i for seq in c['lines'].values() for i in seq})
  clips=[patch[i] if i in patch else raw[start+h['offsets'][j]:start+h['offsets'][j+1]] for j,i in enumerate(ids)]
  keys=sorted(h['index']);added=[]
  for s in access.get(course,[]):
   k=key(s);assert k not in h['index']
   h['index'][k]=[len(clips)];clips.append(patch[extra[s]]);added.append(k)
  mapping[course]=dict(units={unit:[keys[i] for i in nums]+added for unit,nums in units[course].items()})
  offsets=[0]
  for b in clips:offsets.append(offsets[-1]+len(b))
  h['offsets']=offsets
  head=json.dumps(h,separators=(',',':')).encode()
  data=struct.pack('<I',len(head))+head+b''.join(clips);assert len(data)<96000000
  path.write_bytes(data)
  cat[course]=dict(title=old[course]['title'],bytes=len(data),sha=sha(data),lines=len(h['index']))
 (root/'catalog.json').write_text(json.dumps(cat,ensure_ascii=False,indent=1)+'\n')
 Path('mapping.json').write_text(json.dumps(mapping))
 runpy.run_path(str(base/'narrate-lesson-index.py'),run_name='studio_index')['build'](root,Path('mapping.json'),Path('lesson-index'))
 report={'counts':dict(Counter(r['status'] for r in rows)),'coursesChanged':sum(old[k]!=v for k,v in cat.items()),'reviewNew':[r for r in rows if r['status']=='listen'],'retakes':sorted(set(patch)-set(scripts))}
 print(json.dumps(report['counts']),report['coursesChanged'])
 Path('studio-summary.json').write_text(json.dumps(report,ensure_ascii=False))
 Path('studio-checks.json').write_text(json.dumps(sorted(rows,key=lambda r:r['id']),ensure_ascii=False))
if __name__=='__main__':
 if sys.argv[1]=='join':join()
 elif sys.argv[1]=='check':print(len(plan(q['inspect_packs']()[1])),'cues including',len(scripts),'new lines')
 else:audit(int(sys.argv[1]))
