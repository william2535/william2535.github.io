"""Offline recording build. Run check, render 0..19, then join. No live service needed."""
from pathlib import Path
from hashlib import sha256
import gzip, json, sys, os, zipfile, subprocess, struct, re, time, math
BASE=Path(__file__).parent
catalog=json.loads(gzip.decompress((BASE/'input.json.gz').read_bytes()))
courses=catalog['courses']
phrases=catalog['phrases']
parts=20
# A second take is useful for short headings and model dropouts. Reuse
# verified long passages from the previous commit when available.
plan=BASE/'retakes.json'
retakes=set(json.loads(plan.read_text())) if plan.exists() else set()

model='supertonic-2'
revision='75e6727618a02f323c720cba9478152d4bc16ca4'
files={
 'onnx/duration_predictor.onnx':'6d556b3691165c364be91dc0bd894656b5949f5acd2750d8ec2f954010845011',
 'onnx/text_encoder.onnx':'dd5f535ed629f7df86071043e15f541ce1b2ab7f1bdbce4c7892b307bca79fa3',
 'onnx/tts.json':'ee531d9af9b80438a2ed703e22155ee6c83b12595ab22fd3bb6de94c7502fe96',
 'onnx/unicode_indexer.json':'b7662a73a0703f43b97c0f2e089f8e8325e26f5d841aca393b5a54c509c92df1',
 'onnx/vector_estimator.onnx':'105e9d66fd8756876b210a6b4aa03fc393b1eaca3a8dadcc8d9a3bc785c86a35',
 'onnx/vocoder.onnx':'19bd51f47a186069c752403518a40f7ea4c647455056d2511f7249691ecddf7c',
 'voice_styles/M3.json':'e8e77a56459e4dc8cdfeb88e6f778dc9a0adf22e1184414f4b0e82a5d1edbe72'
}
def check():
 assert len(courses)==40
 seen=set()
 for course,c in courses.items():
  assert re.fullmatch('[a-z0-9-]+',course)
  for digest,seq in c['lines'].items():
   assert len(digest)==32 and seq
   seen.update(seq)
 assert seen==set(range(len(phrases)))
 assert all(s and len(s)<300 for s in phrases)
 print(len(courses),'courses',len(phrases),'clips')
def assets():
 root=Path(os.environ.get('FINDR_STUDIO_MODEL','.model'))
 for name,h in files.items():
  p=root/name
  p.parent.mkdir(parents=True,exist_ok=True)
  for ref in (revision,'main',revision):
   if p.exists() and sha256(p.read_bytes()).hexdigest()==h:break
   subprocess.run(['curl','--proto','=https','--retry','3','-fsSL','--max-time','220',
    'https://huggingface.co/Supertone/'+model+'/resolve/'+ref+'/'+name,'-o',str(p)])
  assert sha256(p.read_bytes()).hexdigest()==h,name
 return root
def spoken(s):
 s=s.replace('§§','sections ').replace('|<<','go to the start')
 s=s.translate(str.maketrans({'=':' equals ','≤':' no more than ','°':' degrees ','‑':'-','−':' minus ','›':', then ','↑':' up ','↓':' down ','▏':'','☐':' unchecked ','☑':' checked ','▲':' up ','▼':' down ','◀':' left ','▶':' right ','▸':' next ','⟳':' refresh ','#':' hash ','§':' section ','+':' plus ','>':' right ','<':' left ','_':' blank '}))
 s=' '.join(s.split())
 if re.fullmatch(r'\d+\.?',s):s=s.strip('.')+'.'
 return s
def render(n):
 import numpy as np, lameenc
 from supertonic import TTS
 root=assets()
 t=TTS(model=model,model_dir=root,auto_download=False,intra_op_num_threads=1,inter_op_num_threads=1)
 style=t.get_voice_style(voice_name='M3')
 supported,unknown=t.model.text_processor.validate_text(''.join(sorted(set(''.join(map(spoken,phrases))))))
 assert supported,unknown
 sr=t.sample_rate
 def say(i):
  s=spoken(phrases[i])
  if re.fullmatch(r'\d+\.?',s):s=s.strip('.')+'.'
  # Uppercase screen labels are words, with abbreviations already spelled out.
  s=re.sub(r'\b[A-Z]{4,}\b',lambda m:m[0].capitalize(),s)
  if s=='What does thirteen A mean?':s='What does thirteen, A, mean?'
  short=len(s)<=40
  # Short standalone cues can have an overlong duration prediction. Test
  # audio activity through the entire take and retry at a tighter pace.
  speeds=[1.25,1.34,1.39,1.18,1.42] if short else [1.08,1.14]
  if len(s)<=19:speeds=[1.34,1.42,1.28,1.46,1.38]
  best=None
  for attempt,speed in enumerate(speeds):
   np.random.seed(i+47+(attempt+2)*100000)
   a,_=t.synthesize(s,style,total_steps=8+attempt%3,speed=speed,lang='en',silence_duration=.20)
   a=a.flatten()
   hit=np.flatnonzero(np.abs(a)>.003)
   if hit.size<=100 or not np.isfinite(a).all():continue
   stride=int(sr*.02)
   frames=np.max(np.abs(a[:len(a)//stride*stride].reshape(-1,stride)),axis=1)
   active=np.flatnonzero(frames>max(np.max(frames)*.022,.004))
   if not len(active):continue
   gap=.02*np.max(np.diff(active),initial=0)
   density=len(active)/(active[-1]-active[0]+1)
   penalty=gap+max(0,.78-density)
   if best is None or best[0]>penalty:best=penalty,a,hit
   if gap<=(.32 if short else .63) and density>=.65:break
  if best is None:raise ValueError('No audio at '+str(i)+' '+s[:50])
  _,a,hit=best
  # Avoid long pre-roll on slides. Preserve the ends of words and a natural pause.
  a=a[max(0,hit[0]-int(.032*sr)):hit[-1]+int(.125*sr)]
  peak=np.max(np.abs(a))
  rms=np.sqrt(np.mean(a*a))
  a*=min(.94/peak,.113/max(.0001,rms))
  ramp=np.linspace(0,1,min(len(a)//4,int(.005*sr)))
  a[:len(ramp)]*=ramp
  a[-len(ramp):]*=ramp[::-1]
  enc=lameenc.Encoder()
  enc.set_bit_rate(48);enc.set_in_sample_rate(sr);enc.set_channels(1)
  enc.set_quality(2);enc.silence()
  encoded=bytes(enc.encode(np.int16(a*32767).tobytes()))+bytes(enc.flush())
  assert encoded[0]==255 and len(encoded)>450
  return encoded
 Path('segments').mkdir(exist_ok=True)
 with zipfile.ZipFile('segments/'+str(n)+'.zip','w') as pack:
  t0=time.time()
  for k,i in enumerate(i for i in range(n,len(phrases),parts) if not retakes or i in retakes):
   pack.writestr(str(i),say(i))
   if k%50==0:print(k,'clips',round(time.time()-t0,2),'seconds')
def join():
 root=Path('packs')
 root.mkdir(exist_ok=True)
 allparts=[zipfile.ZipFile('segments/'+str(n)+'.zip') for n in range(parts)]
 total=0
 meta={}
 previous=json.loads((root/'catalog.json').read_text()) if retakes else {}
 for course,c in courses.items():
  ids=sorted({x for seq in c['lines'].values() for x in seq})
  convert={x:n for n,x in enumerate(ids)}
  index={key:[convert[x] for x in seq] for key,seq in c['lines'].items()}
  stream=bytearray()
  offsets=[0]
  if retakes:
   raw=(root/(course+'.bin')).read_bytes()
   assert previous[course]['sha']==sha256(raw).hexdigest()
   base=4+struct.unpack('<I',raw[:4])[0]
   old=json.loads(raw[4:base])
   assert old['index']==index and old['id']==course
   prev=old['offsets']
  for k,x in enumerate(ids):
   if not retakes or x in retakes:encoded=allparts[x%parts].read(str(x))
   else:encoded=raw[base+prev[k]:base+prev[k+1]]
   assert encoded[0]==255 and len(encoded)>450
   stream.extend(encoded);offsets.append(len(stream))
  head=json.dumps(dict(id=course,offsets=offsets,index=index),separators=(',',':')).encode()
  body=struct.pack('<I',len(head))+head+bytes(stream)
  assert len(body)<96000000
  (root/(course+'.bin')).write_bytes(body)
  meta[course]={'title':c['title'],'bytes':len(body),'sha':sha256(body).hexdigest(),'lines':len(index)}
  total+=len(body)
  print(course,len(ids),len(body))
 print('TOTAL',total)
 (root/'catalog.json').write_text(json.dumps(meta,ensure_ascii=False,indent=1)+'\n')
if __name__=='__main__':
 check()
 if sys.argv[1]=='render':render(int(sys.argv[2]))
 elif sys.argv[1]=='join':join()

