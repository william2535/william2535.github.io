"""Keep concurrent verified 0.47.57 retakes where the studio did not already
supply a checked replacement. Preserve the shared phrase IDs and access cues."""
from pathlib import Path
import json, hashlib, struct, runpy, gzip
def load(path):return json.loads(Path(path).read_bytes())
def digest(data):return hashlib.sha256(data).hexdigest()
def unpack(root,name,manifest):
 data=(root/(name+'.bin')).read_bytes()
 assert digest(data)==manifest[name]['sha']
 n=4+int.from_bytes(data[:4],'little')
 h=json.loads(data[4:n])
 assert h['id']==name and h['offsets'][-1]+n==len(data)
 return h,memoryview(data)[n:]
base=Path(__file__).resolve().parent
courses=json.load(gzip.open(base/'input.json.gz'))['courses']
root=Path('packs');other=Path('review/packs');index=Path('lesson-index')
manifest=load(root/'catalog.json');review=load(other/'catalog.json')
retakes=set(load('review/quality-report-stage2.json')['retakenIds'])
studio=set(load('studio-summary.json')['retakes'])
precise={r['id']:r['sha'] for r in load('precision-checks.json') if r['status']=='replaced'}
wanted=retakes-studio-set(precise)
assert len(retakes)==346 and len(studio)==1618 and set(courses)==set(manifest)==set(review)
found={};mapping={};all_ids={}
for name,c in courses.items():
 h,a=unpack(root,name,manifest);old,b=unpack(other,name,review)
 assert all(h['index'][k]==v for k,v in old['index'].items())
 ids=sorted({i for seq in c['lines'].values() for i in seq})
 assert len(ids)+1==len(old['offsets'])<=len(h['offsets'])
 info=load(index/(name+'.json'))
 assert info['sourceSha']==manifest[name]['sha']
 mapping[name]={'units':{u:data['keys'] for u,data in info['units'].items()}}
 audio=bytearray();offsets=[0]
 for j,(start,end) in enumerate(zip(h['offsets'],h['offsets'][1:])):
  clip=a[start:end]
  if j<len(ids):
   i=ids[j]
   if i in wanted:
    clip=b[old['offsets'][j]:old['offsets'][j+1]]
    found[i]=digest(clip)
   if i in precise:assert digest(clip)==precise[i]
   key=digest(clip);assert all_ids.setdefault(i,key)==key
  audio.extend(clip);offsets.append(len(audio))
 if set(ids)&wanted:
  h['offsets']=offsets;head=json.dumps(h,separators=(',',':')).encode()
  data=struct.pack('<I',len(head))+head+audio
  assert len(data)<96000000
  (root/(name+'.bin')).write_bytes(data)
  manifest[name].update(sha=digest(data),bytes=len(data))
assert set(found)==wanted and len(all_ids)==12998
(root/'catalog.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=1)+'\n')
Path('mapping.json').write_text(json.dumps(mapping))
runpy.run_path(str(base/'narrate-lesson-index.py'),run_name='reindex')['build'](root,Path('mapping.json'),index)
report=dict(precision=len(precise),overlap=len(retakes-wanted),added=len(wanted),total=len(retakes|studio|set(precise)),used=found)
print({k:v for k,v in report.items() if k!='used'})
Path('merged-summary.json').write_text(json.dumps(report))
