"""Merge only separately sampled retakes on identical .58 audio bytes.
Never replace rewritten speech, existing access clips, or changed Astra takes."""
from pathlib import Path
import json,gzip,hashlib,struct,subprocess,runpy,sys
from concurrent.futures import ThreadPoolExecutor
BASE=Path(__file__).resolve().parent
plan=json.loads((BASE/'merge-plan.json').read_text())
wanted={int(k):v for k,v in plan['replacementSha'].items()}
data=json.load(gzip.open(BASE/'input.json.gz'))
out=Path('merged58');out.mkdir(exist_ok=True)
cached=Path('stage3/astra/current')
root=Path('packs');cacheindex=Path('stage3/astra/lesson-index');work=out/'v1';idx=out/'lesson-index';work.mkdir(exist_ok=True);idx.mkdir(exist_ok=True)
sha=lambda b:hashlib.sha256(b).hexdigest()
def fetch(remote,loc,cache=None):
 if cache and cache.exists():return cache.read_bytes()
 subprocess.run(['curl','-fsSL','--retry','3','--max-time','150','https://raw.githubusercontent.com/william2535/william2535.github.io/'+plan['currentCommit']+'/published/apps/findr/narration/'+remote,'-o',str(loc)],check=True)
 b=loc.read_bytes();loc.unlink();return b
def unpack(raw):
 n=4+struct.unpack('<I',raw[:4])[0];h=json.loads(raw[4:n]);assert h['offsets'][-1]==len(raw)-n;return h,memoryview(raw)[n:]
def pack(h,buf):
 body=bytearray();offsets=[0]
 for b in buf:body.extend(b);offsets.append(len(body))
 h['offsets']=offsets;header=json.dumps(h,separators=(',',':')).encode();return struct.pack('<I',len(header))+header+body
def dump(x):return json.dumps(x,ensure_ascii=False,separators=(',',':')).encode()
cat=json.loads(fetch('v1/catalog.json',out/'old-catalog.json',cached/'catalog.json'))
ic=json.loads(fetch('lesson-index/catalog.json',out/'old-index.json'))
original_keys={};found={};changed={}
for k,c in data['courses'].items():
 ids=sorted({i for s in c['lines'].values() for i in s})
 if not set(ids)&set(wanted):continue
 raw=fetch('v1/'+k+'.bin',out/'raw.bin',cached/(k+'.bin'))
 assert sha(raw)==cat[k]['sha']
 h,b=unpack(raw);patch=Path('audited-stage3')/(k+'.bin')
 if not patch.exists():patch=root/(k+'.bin')
 nh,nb=unpack(patch.read_bytes())
 assert all(h['index'][key]==v for key,v in nh['index'].items())
 assert len(h['offsets'])>=len(nh['offsets'])==len(ids)+1
 seq=[b[x:y] for x,y in zip(h['offsets'],h['offsets'][1:])]
 for j,i in enumerate(ids):
  if i not in wanted:continue
  assert sha(seq[j])==plan['originalSha'][str(i)]
  clip=nb[nh['offsets'][j]:nh['offsets'][j+1]];assert sha(clip)==wanted[i]
  seq[j]=clip;assert found.setdefault(i,sha(clip))==sha(clip)
 old_index=h['index'].copy();old_len=len(seq)
 new=pack(h,seq);check,body=unpack(new)
 assert check['index']==old_index and len(check['offsets'])==old_len+1
 assert all(sha(body[x:y])==sha(seq[j]) for j,(x,y) in enumerate(zip(check['offsets'],check['offsets'][1:])))
 (work/(k+'.bin')).write_bytes(new)
 cat[k].update(sha=sha(new),bytes=len(new))
 info=json.loads(fetch('lesson-index/'+k+'.json',out/'raw-index.json',cacheindex/(k+'.json')))
 assert info['sourceSha']==ic[k]['sourceSha'] and info['index']==old_index
 # Reconstruct existing lesson index exactly; access keys from .58 stay included.
 clips=[{'at':4+struct.unpack('<I',new[:4])[0]+a,'bytes':z-a,'sha':sha(body[a:z])} for a,z in zip(check['offsets'],check['offsets'][1:])]
 info.update(sourceSha=sha(new),sourceBytes=len(new),clips=clips)
 for unit,item in info['units'].items():
  keys=item['keys'];used=sorted(set(i for key in keys for i in check['index'][key]));remap={i:j for j,i in enumerate(used)}
  ii={key:[remap[i] for i in check['index'][key]] for key in keys};offs=[0]
  for i in used:offs.append(offs[-1]+clips[i]['bytes'])
  header=dump({'id':item['id'],'index':ii,'offsets':offs});prefix=struct.pack('<I',len(header))+header
  digest=hashlib.sha256(prefix)
  for i in used:
   v=clips[i];digest.update(new[v['at']:v['at']+v['bytes']])
  item.update(bytes=len(prefix)+offs[-1],sha=digest.hexdigest(),lines=len(keys))
 payload=dump(info);(idx/(k+'.json')).write_bytes(payload)
 ic[k]={'sha':sha(payload),'bytes':len(payload),'sourceSha':sha(new),'units':{u:{k:v for k,v in t.items() if k!='keys'} for u,t in info['units'].items()}}
 changed[k]={'oldIndexKeys':len(old_index),'newKeys':len(old_index)-len(nh['index']),'clipCount':old_len,'sha':sha(new)}
 print(k,'preserved',len(old_index),'passages incl',changed[k]['newKeys'],'access passages')
assert found==wanted
(work/'catalog.json').write_text(json.dumps(cat,ensure_ascii=False,indent=1)+'\n')
(idx/'catalog.json').write_bytes(dump(ic))
(out/'merge-report.json').write_text(json.dumps({'retakes':found,'courses':changed,'base':plan['currentCommit'],'third':plan['thirdCommit']},indent=2)+'\n')
print('Merged',len(found),'sampled retakes over',len(changed),'courses; all Astra additions preserved')
