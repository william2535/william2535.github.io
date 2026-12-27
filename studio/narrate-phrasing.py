"""Rerecord difficult display values and multi-part references in the original M3 voice.
Input is the complete studio output, never the live learner cache."""
from pathlib import Path
import json,sys,struct,zipfile,re,runpy,unicodedata
from collections import Counter
from difflib import SequenceMatcher
base=Path(__file__).resolve().parent
s=runpy.run_path(str(base/'narrate-studio.py'),run_name='takes')
q=s['q'];sha=s['sha'];root=s['root']
manifest=json.loads((root/'catalog.json').read_text())
requests=json.loads((base/'phrasing.json').read_text())
ids=sorted(map(int,requests))
def inventory():
 files={}
 for name,c in q['COURSES'].items():
  raw=(root/(name+'.bin')).read_bytes()
  assert sha(raw)==manifest[name]['sha']
  start=4+int.from_bytes(raw[:4],'little');h=json.loads(raw[4:start]);off=h['offsets']
  unique=sorted({i for indices in c['lines'].values() for i in indices})
  assert h['id']==name and off[-1]+start==len(raw)
  for j,i in enumerate(unique):
   if i not in requests_by_id:continue
   d=sha(raw[start+off[j]:start+off[j+1]])
   assert files.setdefault(i,d)==d
 assert set(files)==set(ids)
 return files
requests_by_id={int(k):v for k,v in requests.items()}
# Compare the value, whether the recogniser returns "BS 5839", "B S 5 8 3 9"
# or speaks the digits. Preserve leading zeroes, negation and all digits.
def words(text):
 t=unicodedata.normalize('NFKC',text.lower()).replace('’',"'").replace("'","")
 t=re.sub(r'(?<=[a-z])(?=\d)|(?<=\d)(?=[a-z])',' ',t)
 t=re.sub(r'(\d+)\s+(st|nd|rd|th)\b',r'\1',t)
 t=re.sub(r'\b(b\.?\s*s\.?|e\.?\s*n\.?|c\s*c\s*t\s*v|l\s*c\s*d|p\s*i\s*r|p\s*s\s*u|u\s*t\s*c|d\s*v\s*r|n\s*v\s*r|a\s*r\s*c|s\s*s\s*a\s*i\s*b)\b',lambda m:re.sub('[^a-z]','',m[1]),t)
 t=re.sub(r'\b(user code|set up|input output|loop map|data log|hand back|set clock|free block)\b',lambda m:m[1].replace(' ',''),t)
 t=re.sub(r'(?<=\d)\.(?=\d)',' point ',t)
 t=re.sub(r'\b(\d+)\s*hundred\b',lambda m:m[1]+'00',t)
 t=re.sub(r'\b(\d+):(0\d|\d\d)\b',r'\1 \2',t)
 t=re.sub(r'\b(\d+)\s*%','\\1 percent',t)
 t=t.replace('metres','meters').replace('metre','meter').replace('signalling','signaling')
 w=re.findall('[a-z]+|[0-9]+',t);out=[];i=0
 ords='first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth thirteenth fourteenth fifteenth sixteenth seventeenth eighteenth nineteenth twentieth'.split()
 while i<len(w):
  v=w[i];i+=1
  if v in ords:v=str(ords.index(v)+1)
  elif v in q['TENS'][2:]:
   n=q['TENS'].index(v)*10
   if i<len(w) and w[i] in q['ONES'][1:10]:n+=q['ONES'].index(w[i]);i+=1
   v=str(n)
  elif v=='oh':v='0'
  elif v in q['ONES']:v=str(q['ONES'].index(v))
  if v.isdigit():out.extend(v)
  else:out.append(v)
 return out
def evaluate(ref,heard):
 a,b=smooth(ref),smooth(heard)
 protected=lambda seq:[v for v in seq if v.isdigit() or v in ['no','not','only','never','without','cannot','cant','wont','dont','isnt','mustnt','must','bs','en','off','on']]
 same=protected(a)==protected(b)
 edits=[(i,j,k,l) for tag,i,j,k,l in SequenceMatcher(None,a,b,autojunk=False).get_opcodes() if tag!='equal']
 distance=sum(max(j-i,l-k) for i,j,k,l in edits)
 sub=all(j-i==l-k for i,j,k,l in edits)
 echo=any(b.count(v)>a.count(v) for v in set(b) if b.count(v)>1 and not v.isdigit())
 return same and (not distance or (len(a)>=12 and distance==1 and sub and not echo)),distance
def smooth(phrase):
 # Compare spoken references as ordered digits, normalising spacing, UK
 # spelling and connectors that speech recognition automatically formats.
 x=phrase.lower().replace('’',"'")
 x=x.replace('colour','color').replace('centre','center').replace('labell','label').replace('organis','organiz').replace('annexe','annex')
 x=x.replace('kilohms','kilo ohms')
 x=re.sub(r'\b(?:the|a|an)\b', ' ',x)
 x=re.sub(r'\b(?:one|1) thousand\b','1000',x)
 x=re.sub(r'\b(?:eight|8) thousand\b','8000',x)
 x=re.sub(r'\b(?:five|5) hundred\b','500',x)
 x=re.sub(r'\b(\d{1,2})[ ]?(?:th|rd|st|nd)\b',r'\1',x)
 x=re.sub(r'(?<=\d)\.(?=\d{3}\b)','',x)
 x=re.sub(r"\b(?:ok|okay)\b","okay",x)
 for term in ['pir','psu','utc','pas','uk','es','dc','ac','bs','en','el','ex','eol','ip','id','dhcp','rtsp','cif','dd','clc','ts']:
  x=re.sub(r'(?<![a-z])'+r'[. ]*'.join(term)+r'(?![a-z])',term,x)
 return words(x)
def install():
 import supertonic,numpy as np
 original=supertonic.TTS.synthesize
 def speak(self,script,voice,**kw):
  # Pause between independent choices without encoding silence or an
  # extra MP3 frame per sentence. Preserve the model's native sample rate.
  chunks=re.split(r'(?<=[.?!])\s+(?=[a-zA-Z0-9])',script)
  parts=[]
  for n,t in enumerate(chunks):
   if not t.strip():continue
   a,_=original(self,t,voice,**kw);parts.append(np.asarray(a).reshape(-1))
   if n+1<len(chunks):parts.append(np.zeros(int(self.sample_rate*.24)))
  return np.concatenate(parts),None
 supertonic.TTS.synthesize=speak
def run(shard):
 install()
 plan=ids[shard::20]
 s['speaker'].__globals__['text']=lambda i:requests_by_id[i]
 render=s['speaker']();model=q['asr_model']()
 Path('quality').mkdir(exist_ok=True)
 rows=[]
 with zipfile.ZipFile(f'quality/{shard}.zip','w') as z:
  for i in plan:
   line=requests_by_id[i];row={'id':i,'script':line,'status':'unchanged'}
   # Different seeds and pace from the previous pass.
   for take in ([0,3,6,5,2] if i in [1350,5160,8543,8380,11967,12441] else [0,1,3]):
    try:
     b=render(i,take);check=q['recognise'](model,b,line)
     ok,err=evaluate(line,check['heard'])
     count=len(q['words'](line));pace=60*count/check['seconds']
     if 'errors' not in row or err<row['errors']:
      row.update(errors=err,check=check)
      best=b
     if ok and (count<5 or 65<=pace<=190):
      row.update(status='replaced',check=check,errors=err,take=take,sha=sha(b))
      z.writestr(f'clip/{i}.mp3',b);break
    except Exception as e:print(i,str(e)[:120])
   if i in [1350,5160,8543,8380,11967,12441] and row['status']=='unchanged' and row.get('check'):
    z.writestr(f'listen/{i}.mp3',best)
   assert 'check' in row, i
   rows.append(row)
  z.writestr('report.json',json.dumps(rows,ensure_ascii=False))
 print(Counter(r['status'] for r in rows))
def join():
 inventory();rows={};bits={}
 for f in Path('quality').glob('*.zip'):
  with zipfile.ZipFile(f) as z:
   for r in json.loads(z.read('report.json')):
    i=r['id'];assert i not in rows and r['script']==requests_by_id[i]
    rows[i]=r
    if f'listen/{i}.mp3' in z.namelist():
     Path('listen').mkdir(exist_ok=True)
     Path(f'listen/{i}.mp3').write_bytes(z.read(f'listen/{i}.mp3'))
    if r['status']=='replaced':
     b=z.read(f'clip/{i}.mp3');assert sha(b)==r['sha'] and evaluate(r['script'],r['check']['heard'])[0]
     bits[i]=b
 assert set(rows)==set(ids)
 mapping={}
 for name,c in q['COURSES'].items():
  path=root/(name+'.bin');raw=path.read_bytes()
  start=4+int.from_bytes(raw[:4],'little');h=json.loads(raw[4:start]);off=h['offsets']
  unique=sorted({i for indices in c['lines'].values() for i in indices})
  originalIndex=json.loads((Path('lesson-index')/(name+'.json')).read_bytes())
  assert originalIndex['sourceSha']==sha(raw)
  mapping[name]={'units':{u:data['keys'] for u,data in originalIndex['units'].items()}}
  if not set(unique).intersection(bits):continue
  audio=bytearray();offsets=[0]
  for j,(a,b) in enumerate(zip(off,off[1:])):
   audio.extend(bits[unique[j]] if j<len(unique) and unique[j] in bits else raw[start+a:start+b]);offsets.append(len(audio))
  h['offsets']=offsets
  head=json.dumps(h,separators=(',',':')).encode()
  data=struct.pack('<I',len(head))+head+audio;assert len(data)<96000000
  path.write_bytes(data)
  manifest[name].update(sha=sha(data),bytes=len(data))
 (root/'catalog.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=1)+'\n')
 Path('mapping.json').write_text(json.dumps(mapping))
 runpy.run_path(str(base/'narrate-lesson-index.py'),run_name='phrasing_index')['build'](root,Path('mapping.json'),Path('lesson-index'))
 print('Updated',len(bits),'of',len(rows))
 Path('listen').mkdir(exist_ok=True)
 Path('listen/README.md').write_text('Unpublished listening candidates for flagged reference readings. All numbers must match the question.\n')
 Path('phrasing-checks.json').write_text(json.dumps([rows[i] for i in ids],ensure_ascii=False))
if __name__=='__main__':
 if sys.argv[1]=='check':print('Selected',len(inventory()))
 elif sys.argv[1]=='join':join()
 else:run(int(sys.argv[1]))
