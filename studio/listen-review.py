"""Insert only manually reviewed listening candidates, identified by digest."""
from pathlib import Path
import json, gzip, hashlib, struct, runpy
def read(path):return json.loads(path.read_bytes())
def sha(b):return hashlib.sha256(b).hexdigest()
base=Path(__file__).resolve().parent
courses=json.load(gzip.open(base/'input.json.gz'))['courses']
spec=read(base/'reviewed.json')
bits={int(i):Path('reviewed/'+i+'.mp3').read_bytes() for i in spec}
assert bits and all(sha(b)==spec[str(i)] for i,b in bits.items())
out=Path('packs');idx=Path('lesson-index');catalog=read(out/'catalog.json')
mapping={};seen=set()
for name,c in courses.items():
 data=read(idx/(name+'.json'));mapping[name]={'units':{k:r['keys'] for k,r in data['units'].items()}}
 ids=sorted({i for line in c['lines'].values() for i in line})
 if not set(ids).intersection(bits):continue
 p=out/(name+'.bin');b=p.read_bytes();assert sha(b)==data['sourceSha']==catalog[name]['sha']
 start=4+int.from_bytes(b[:4],'little');h=json.loads(b[4:start]);off=h['offsets'];audio=bytearray();offsets=[0]
 for j,(a,z) in enumerate(zip(off,off[1:])):
  if j<len(ids) and ids[j] in bits:
   audio.extend(bits[ids[j]]);seen.add(ids[j])
  else:audio.extend(b[start+a:start+z])
  offsets.append(len(audio))
 h['offsets']=offsets;head=json.dumps(h,separators=(',',':')).encode()
 new=struct.pack('<I',len(head))+head+audio
 p.write_bytes(new);catalog[name].update(bytes=len(new),sha=sha(new))
assert seen==set(bits)
(out/'catalog.json').write_text(json.dumps(catalog,ensure_ascii=False,indent=1)+'\n')
Path('mapping.json').write_text(json.dumps(mapping))
runpy.run_path(str(base/'narrate-lesson-index.py'),run_name='reviewed')['build'](out,Path('mapping.json'),idx)
Path('review.json').write_text(json.dumps(sorted(seen)))
