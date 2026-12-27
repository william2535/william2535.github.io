"""Audit recorded FINDR phrases against their authored scripts. Keep the original
pack/index, same Supertonic M3 voice and exact text; only replace a take if a
fresh decoding and independent ASR demonstrate an improved transcription.
An ASR flag is not proof of a defect: unresolved clips are logged for review.
"""
import argparse, gzip, hashlib, io, json, math, os, re, runpy, struct, subprocess, unicodedata, zipfile
from pathlib import Path
from collections import Counter
from difflib import SequenceMatcher

BASE=Path(__file__).resolve().parent
INPUT=json.loads(gzip.decompress((BASE/'input.json.gz').read_bytes()))
PHRASES=INPUT['phrases']; COURSES=INPUT['courses']
ROOT=Path(os.environ.get('FINDR_PACKS','packs'))
SHARDS=10
TARGET=sorted(r["id"] for r in json.loads(Path("quality-report-stage2.json").read_text())["flagged"] if r["status"]=="review" and (not r["original"]["critical"] or r["original"]["repeated"] or r["original"]["missing"]>0 or r["original"]["extra"]>0))
assert len(TARGET)==1158
REV='3d3d5dee26484f91867d81cb899cfcf72b96be6c'
ASR_FILES={
 'config.json':'f3bc3821e9fc76a27bae538e11ae5b677dcdd352b4600429ce7951d398569aeb',
 'model.bin':'2a166925539a16005f14ff328359f9b9adb9dc4fb631bb3b227526862e93e2ef',
 'tokenizer.json':'929c5252409436dce1b38a75d1abbcb5e132d170d8e324e4e04ed915fa2d22df',
 'vocabulary.txt':'ff77588746d3a2595d32ab5b69ffd7b95ce2441ac57533cb66fc3eb575a115cf'
}
sha=lambda b:hashlib.sha256(b).hexdigest()
def inspect_packs():
 meta=json.loads((ROOT/'catalog.json').read_text())
 out={}
 for course,c in COURSES.items():
  raw=(ROOT/(course+'.bin')).read_bytes()
  assert len(raw)==meta[course]['bytes'] and sha(raw)==meta[course]['sha'],course
  base=4+struct.unpack('<I',raw[:4])[0];h=json.loads(raw[4:base]);ids=sorted({x for seq in c['lines'].values() for x in seq});lookup={x:n for n,x in enumerate(ids)}
  assert h['id']==course and h['index']=={key:[lookup[x] for x in seq] for key,seq in c['lines'].items()}
  assert h['offsets'][0]==0 and h['offsets'][-1]==len(raw)-base and len(h['offsets'])==len(ids)+1
  for i,x in enumerate(ids):
   start,end=base+h['offsets'][i],base+h['offsets'][i+1];assert end>start
   digest=sha(raw[start:end])
   if x in out:assert out[x][3]==digest,(course,x,'different shared clip')
   else:out[x]=(ROOT/(course+'.bin'),start,end,digest)
 assert set(out)==set(range(len(PHRASES)))
 return meta,out

def clip_bytes(inv,i):
 path,start,end,digest=inv[i]
 with path.open('rb') as f:f.seek(start);b=f.read(end-start)
 assert sha(b)==digest
 return b

def asr_model():
 from faster_whisper import WhisperModel
 root=Path(os.environ.get('FINDR_ASR_MODEL','.asr-model'))
 root.mkdir(exist_ok=True,parents=True)
 for name,digest in ASR_FILES.items():
  p=root/name
  if not p.exists() or sha(p.read_bytes())!=digest:
   subprocess.run(['curl','--proto','=https','-fsSL','--retry','3','--max-time','240','https://huggingface.co/Systran/faster-whisper-base.en/resolve/'+REV+'/'+name,'-o',str(p)],check=True)
  assert sha(p.read_bytes())==digest,name
 return WhisperModel(str(root.resolve()),device='cpu',compute_type='int8',cpu_threads=int(os.environ.get('FINDR_ASR_THREADS','3')))
def small_asr():
 from faster_whisper import WhisperModel
 root=Path(os.environ.get('FINDR_ASR_SMALL','.asr-small'))
 root.mkdir(exist_ok=True,parents=True)
 revision='d1d751a5f8271d482d14ca55d9e2deeebbae577f'
 files={**ASR_FILES,'config.json':'666a9605530ac1f61fa8177f3702b4dacec9966749e42610839fcc32661d5fae','model.bin':'62b2a45b05ee59acb4a5341b33ee35e041395d378d418a18acfe4c9e768ee37a'}
 for name,digest in files.items():
  p=root/name
  if not p.exists() or sha(p.read_bytes())!=digest:
   subprocess.run(['curl','--proto','=https','-fsSL','--retry','3','--max-time','360','https://huggingface.co/Systran/faster-whisper-small.en/resolve/'+revision+'/'+name,'-o',str(p)],check=True)
  assert sha(p.read_bytes())==digest,name
 return WhisperModel(str(root.resolve()),device='cpu',compute_type='int8',cpu_threads=int(os.environ.get('FINDR_ASR_THREADS','3')))

def decode(b):
 # PyAV is already a pinned transcriber dependency. Standard hosted
 # runners do not necessarily have an ffmpeg executable in PATH.
 import av,numpy as np
 samples=[]
 with av.open(io.BytesIO(b),mode='r',format='mp3') as container:
  resample=av.AudioResampler(format='fltp',layout='mono',rate=16000)
  for frame in container.decode(audio=0):
   samples.extend(f.to_ndarray().reshape(-1) for f in resample.resample(frame))
  samples.extend(f.to_ndarray().reshape(-1) for f in resample.resample(None))
 pcm=np.concatenate(samples) if samples else np.empty(0,dtype=np.float32)
 if not 0<len(pcm)<16000*180 or not np.isfinite(pcm).all():raise ValueError('Invalid audio')
 return pcm
ONES='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS='zero ten twenty thirty forty fifty sixty seventy eighty ninety'.split()
NUMWORDS=set(ONES+TENS+['hundred','thousand'])
def number_words(t):
 n=int(t)
 if len(t)>1 and t.startswith('0') or n>9999:return ' '.join(ONES[int(c)] for c in t)
 if n<20:return ONES[n]
 if n<100:return TENS[n//10]+(' '+ONES[n%10] if n%10 else '')
 if n<1000:return ONES[n//100]+' hundred'+(' '+number_words(str(n%100)) if n%100 else '')
 return ONES[n//1000]+' thousand'+(' '+number_words(str(n%1000)) if n%1000 else '')

def speech_script(s):
 s=re.sub(r'(?<=\d)\s*[–—]\s*(?=\d)',' to ',s)
 s=re.sub(r'(?<!\d)(\d+)\.(\d+)(?!\d)',lambda m:number_words(m[1])+' point '+' '.join(ONES[int(c)] for c in m[2]),s)
 # Spell scores out for stable prosody: the previous M3 render omitted
 # "out of" and sometimes the first number between two digit strings.
 s=re.sub(r'\b(\d+)\s+out of\s+(\d+)\s+correct\b',lambda m:number_words(m[1])+' out of '+number_words(m[2])+' correct',s)
 return s

def words(text):
 text=speech_script(text)
 text=unicodedata.normalize('NFKC',text).lower().replace('’',"'").replace("'","")
 text=text.replace('vig il on','vigilon').replace('vigil on','vigilon').replace('visual on','vigilon')
 text=re.sub(r'\b(?:input output|in put out put)\b','io',text)
 text=re.sub(r'\bf\s+(one|two|three|four|[1-4])\b',lambda m:'f'+str(ONES.index(m[1])) if m[1] in ONES else 'f'+m[1],text)
 text=re.sub(r'(?<!\w)(?:c c t v|l c d|l e d|m c p|i o|p s u|e p a|f e s s|s s a i b|b s|e m l|e v c|r c d|p i r|z f p|x f p|n v r|d v r|a r c)(?!\w)',lambda m:m[0].replace(' ',''),text)
 text=re.sub(r'\bauthorized\b','authorised',text);text=re.sub(r'\btheater\b','theatre',text);text=re.sub(r'\bcolor\b','colour',text);text=re.sub(r'\bcanceled\b','cancelled',text);text=re.sub(r'\bstoreroom\b','store room',text)
 tokens=re.findall(r'[a-z0-9]+',text)
 return ' '.join(number_words(t) if t.isdigit() else t for t in tokens).split()
def edits(expected,heard):
 a,b=words(expected),words(heard)
 if not a:return 1.,0,0,0
 # Edit counts from aligned sequences; exact tokens and their multiplicity
 # matter, particularly numbers and negatives.
 sm=SequenceMatcher(None,a,b,autojunk=False);missing=extra=changed=0
 for op,i,j,k,l in sm.get_opcodes():
  if op=='delete':missing+=j-i
  if op=='insert':extra+=l-k
  if op=='replace':
   changed+=min(j-i,l-k);missing+=max(0,j-i-(l-k));extra+=max(0,l-k-(j-i))
 score=max(0.,1-(missing+extra+changed)/max(len(a),len(b),1))
 return score,missing,extra,changed

def critical(text):
 return [w for w in words(text) if any(c.isdigit() for c in w) or w in NUMWORDS or w in ('no','not','never','without','cannot','cant','wont','dont','isnt','mustnt')]

def repeated(expected,heard):
 a,b=words(expected),words(heard)
 for n in (1,2,3,4):
  ac=Counter(tuple(a[i:i+2*n]) for i in range(max(0,len(a)-2*n+1)) if a[i:i+n]==a[i+n:i+2*n])
  bc=Counter(tuple(b[i:i+2*n]) for i in range(max(0,len(b)-2*n+1)) if b[i:i+n]==b[i+n:i+2*n])
  if any(v>ac[k] for k,v in bc.items()):return True
 return False

def recognise(model,b,expected):
 pcm=decode(b)
 segs,_=model.transcribe(pcm,language='en',beam_size=5,condition_on_previous_text=False,temperature=0,vad_filter=False)
 heard=' '.join(s.text.strip() for s in segs)
 compared=heard
 for m in re.finditer(r'(?<![0-9])(?:[0-9] *){1,2}[:/](?: *[0-9]){1,2}(?:(?:[:/])(?: *[0-9]){1,4})?(?![0-9])',expected):
  exact=re.sub(r'[^0-9]','',m[0])
  if len(exact)>=3:compared=re.sub(r'(?<![0-9])'+re.escape(exact)+r'(?![0-9])',m[0],compared,count=1)
 score,missing,extra,changed=edits(expected,compared)
 count=len(words(expected));duration=len(pcm)/16000
 # Only treat implausibly fast phrases as acoustic risk, not natural pauses.
 fast=count>=3 and duration<count/4.5
 return dict(heard=heard,score=round(score,4),missing=missing,extra=extra,changed=changed,seconds=round(duration,4),fast=fast,critical=critical(expected)==critical(compared),repeated=repeated(expected,compared))

def suspect(r):
 return r['score']<.88 or r['fast'] or not r['critical'] or r['missing']>0 or r['extra']>0 or r['repeated']
def accept(old,new,expected):
 n=len(words(expected))
 # A short cue must be exact; longer passages can have a small ASR difference
 # but must not contain missing/extra words, suspect speed or worsened scores.
 floor=1 if n<=6 else .93
 return (new['score']>=floor and new['missing']==0 and new['extra']==0 and not new['fast']
         and new['critical'] and not new['repeated'] and (new['score']>=old['score']+.08 or new['score']==1 and (old['missing'] or old['extra'] or old['repeated']) or (old['fast'] or not old['critical']) and new['score']>=old['score']))
def create_speaker():
 import numpy as np,lameenc
 from supertonic import TTS
 legacy=runpy.run_path(str(BASE/'narrate-render.py'),run_name='findr_legacy_renderer')
 root=legacy['assets']()
 t=TTS(model='supertonic-2',model_dir=root,auto_download=False,intra_op_num_threads=2,inter_op_num_threads=1)
 style=t.get_voice_style(voice_name='M3')
 sr=t.sample_rate
 def expected(i):
  s=speech_script(legacy['spoken'](PHRASES[i]))
  s=re.sub(r'\b[A-Z]{4,}\b',lambda m:m[0].capitalize(),s)
  if s=='What does thirteen A mean?':s='What does thirteen, A, mean?'
  return s
 def render(i,attempt):
  s=expected(i)
  if not re.search(r'[.!?]$',s):s+='.'
  s=re.sub(r'\bin Active\b','in, Active',s)
  # Use a more natural pace, a longer denoising pass and retain quiet word
  # boundaries rather than truncating on an amplitude threshold.
  np.random.seed(887121+i+attempt*53117)
  # Articulate explicitly separated address digits, but preserve all words
  # and values. Try natural sentence breaks for long multi-sentence cues.
  s=re.sub(r'(?<![0-9])(?:[0-9] +)+[0-9](?![0-9])',lambda m:' '.join(ONES[int(x)] for x in m[0].split()),s)
  chunks=re.split(r'(?<=[!?;]) +|(?<=\.) +(?=[A-Z])|(?<=,) +(?![0-9])',s) if attempt%2 else [s]
  audio=[]
  for phrase in chunks:
   if not phrase.strip():continue
   wave,_=t.synthesize(phrase,style,total_steps=20+(attempt%3)*3,speed=[.96,.91,.87,1.01,.89][attempt],lang='en',silence_duration=.28)
   audio.append(np.asarray(wave).flatten())
  a=np.concatenate(audio) if audio else np.empty(0)
  if not a.size or not np.isfinite(a).all() or np.max(np.abs(a))<.008:raise ValueError('No speech')
  a=np.pad(a,(int(sr*.04),int(sr*.13)))
  # Preserve actual speech; remove only long near-zero end padding, retaining
  # at least a tenth of a second either side of any measured audio.
  nz=np.flatnonzero(np.abs(a)>.0003)
  if len(nz):a=a[max(0,nz[0]-int(sr*.10)):min(len(a),nz[-1]+int(sr*.15))]
  peak=np.max(np.abs(a));rms=np.sqrt(np.mean(a*a));a*=min(.94/peak,.113/max(.0001,rms))
  enc=lameenc.Encoder();enc.set_bit_rate(48);enc.set_in_sample_rate(sr);enc.set_channels(1);enc.set_quality(2);enc.silence()
  b=bytes(enc.encode(np.int16(a*32767).tobytes()))+bytes(enc.flush())
  assert b[0]==255 and len(b)>450
  return b
 return expected,render

def run(ids,out):
 _,inv=inspect_packs();model=small_asr();base_model=asr_model()
 # Use the same text normalisation as the original recorded script.
 legacy=runpy.run_path(str(BASE/'narrate-render.py'),run_name='findr_quality_text')
 def expected(i):
  s=speech_script(legacy['spoken'](PHRASES[i]));s=re.sub(r'\b[A-Z]{4,}\b',lambda m:m[0].capitalize(),s)
  return 'What does thirteen, A, mean?' if s=='What does thirteen A mean?' else s
 synth=None;rows=[]
 out=Path(out);out.parent.mkdir(parents=True,exist_ok=True)
 with zipfile.ZipFile(out,'w',compression=zipfile.ZIP_STORED) as z:
  for n,i in enumerate(ids):
   goal=expected(i);raw=clip_bytes(inv,i)
   baseline=recognise(model,raw,goal);base_old=recognise(base_model,raw,goal)
   row={'id':i,'original':baseline,'baseOriginal':base_old,'status':'matched' if not suspect(baseline) and not suspect(base_old) else 'review'}
   if row['status']=='review':
    row['expected']=goal
    if synth is None:synth=create_speaker()[1]
    candidates=[]
    for attempt in range(5 if len(words(goal))<=6 else 3):
     try:
      b=synth(i,attempt);r=recognise(model,b,goal)
      candidates.append(r)
      if accept(baseline,r,goal) or (not suspect(baseline) and not suspect(r)):
       base_new=recognise(base_model,b,goal)
       if (accept(base_old,base_new,goal) or (not suspect(base_old) and not suspect(base_new))) and (accept(baseline,r,goal) or accept(base_old,base_new,goal)):
        z.writestr(f'clips/{i}.mp3',b);row.update(status='retaken',replacement=r,baseReplacement=base_new,replacementSha=sha(b));break
     except Exception as exc:
      candidates.append({'error':str(exc)[:200]})
    row['candidates']=candidates
   rows.append(row)
   if n%25==0:print(f'{n+1}/{len(ids)}; {Counter(x["status"] for x in rows)}',flush=True)
  z.writestr('report.json',json.dumps(rows,ensure_ascii=False,separators=(',',':')))
 print('Completed',len(rows),dict(Counter(x['status'] for x in rows)),flush=True)

def assemble(directory):
 old,inv=inspect_packs();seen=set();patches={};rows=[]
 for p in sorted(Path(directory).glob('*.zip')):
  with zipfile.ZipFile(p) as z:
   for r in json.loads(z.read('report.json')):
    i=r['id'];assert i not in seen;seen.add(i);rows.append(r)
    if r['status']=='retaken':
     b=z.read(f'clips/{i}.mp3');assert sha(b)==r['replacementSha'] and (accept(r['original'],r['replacement'],r['expected']) or not suspect(r['original']) and not suspect(r['replacement'])) and (accept(r['baseOriginal'],r['baseReplacement'],r['expected']) or not suspect(r['baseOriginal']) and not suspect(r['baseReplacement']));patches[i]=b
 assert seen==set(TARGET),('Missing unresolved audit IDs',len(seen))
 result={}
 for course,c in COURSES.items():
  path=ROOT/(course+'.bin');raw=path.read_bytes();base=4+struct.unpack('<I',raw[:4])[0];h=json.loads(raw[4:base]);ids=sorted({i for seq in c['lines'].values() for i in seq})
  replaced=[i for i in ids if i in patches]
  if not replaced:result[course]=old[course];continue
  stream=bytearray();offsets=[0]
  for n,i in enumerate(ids):
   b=patches.get(i,raw[base+h['offsets'][n]:base+h['offsets'][n+1]])
   stream.extend(b);offsets.append(len(stream))
  head=json.dumps(dict(id=course,offsets=offsets,index=h['index']),separators=(',',':')).encode()
  body=struct.pack('<I',len(head))+head+bytes(stream);assert len(body)<96000000
  tmp=path.with_suffix('.new');tmp.write_bytes(body);tmp.replace(path)
  result[course]={'title':old[course]['title'],'bytes':len(body),'sha':sha(body),'lines':old[course]['lines']}
 (ROOT/'catalog.json').write_text(json.dumps(result,ensure_ascii=False,indent=1)+'\n')
 report={'counts':dict(Counter(r['status'] for r in rows)),'total':len(rows),'coursesChanged':sum(old[k]!=v for k,v in result.items()),'retakenIds':sorted(patches),'flagged':[r for r in rows if r['status']!='matched'],'note':'ASR-assisted review, not human certification. Uncertain original recordings were retained for further review.'}
 Path('quality-report-stage3.json').write_text(json.dumps(report,ensure_ascii=False,indent=1)+'\n')
 inspect_packs()
 print(json.dumps({k:v for k,v in report.items() if k not in ('flagged','retakenIds')},indent=1))

if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('mode',choices=['audit','pilot','join','check']);p.add_argument('args',nargs='*');a=p.parse_args()
 if a.mode=='check':_,inv=inspect_packs();print(len(inv),'unique clips verified')
 elif a.mode=='join':assemble(a.args[0])
 elif a.mode=='pilot':run(list(map(int,a.args)), 'quality/pilot.zip')
 else:
  shard=int(a.args[0]);assert 0<=shard<SHARDS;run(TARGET[shard::SHARDS],f'quality/{shard}.zip')
