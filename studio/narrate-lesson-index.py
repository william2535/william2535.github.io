"""Create a tiny range index per course; no duplicate audio blobs are hosted.
The lesson range fetcher can verify each selected clip and reconstruct the
existing binary storage format. Full-course pack digest still binds the index."""
import argparse, hashlib, json, struct
from pathlib import Path
def sha(b):return hashlib.sha256(b).hexdigest()
def dump(a):return json.dumps(a,ensure_ascii=False,separators=(',',':')).encode()
def build(src,mapping,dest):
 dest.mkdir(parents=True,exist_ok=True)
 catalog=json.loads((src/'catalog.json').read_text());units=json.loads(mapping.read_text())
 assert set(catalog)==set(units)
 out={}
 for course,entry in catalog.items():
  b=(src/(course+'.bin')).read_bytes();assert sha(b)==entry['sha']
  n=struct.unpack('<I',b[:4])[0];h=json.loads(b[4:4+n]);base=4+n
  assert h['id']==course and base+h['offsets'][-1]==len(b) and len(h['index'])==entry['lines']
  data=units[course]['units'];assert set(h['index'])==set().union(*map(set,data.values())),course
  clips=[{'at':base+a,'bytes':z-a,'sha':sha(b[base+a:base+z])} for a,z in zip(h['offsets'],h['offsets'][1:])]
  info={'course':course,'sourceSha':entry['sha'],'sourceBytes':len(b),'clips':clips,'index':h['index'],'units':{}}
  for unit,keys in data.items():
   if unit=='shared':continue
   keys=sorted(set(keys)|set(data.get('shared',[])))
   used=sorted(set(i for k in keys for i in h['index'][k]))
   remap={i:j for j,i in enumerate(used)}
   idx={k:[remap[i] for i in h['index'][k]] for k in keys}
   offsets=[0]
   for i in used:offsets.append(offsets[-1]+clips[i]['bytes'])
   id=course+'--'+unit
   header=dump({'id':id,'index':idx,'offsets':offsets})
   digest=hashlib.sha256();prefix=struct.pack('<I',len(header))+header;digest.update(prefix)
   for i in used:
    c=clips[i];digest.update(b[c['at']:c['at']+c['bytes']])
   info['units'][unit]={'keys':keys,'id':id,'bytes':len(prefix)+offsets[-1],'sha':digest.hexdigest(),'lines':len(keys)}
  payload=dump(info);(dest/(course+'.json')).write_bytes(payload)
  out[course]={'sha':sha(payload),'bytes':len(payload),'sourceSha':entry['sha'],'units':{u:{k:v for k,v in t.items() if k!='keys'} for u,t in info['units'].items()}}
 (dest/'catalog.json').write_bytes(dump(out))
 print('Range indexes:',len(out),'courses',sum(len(x['units']) for x in out.values()),'lesson packs',sum(p.stat().st_size for p in dest.glob('*.json')),'bytes; no replicated MP3s.')
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('source',type=Path);p.add_argument('mapping',type=Path);p.add_argument('destination',type=Path);a=p.parse_args();build(a.source,a.mapping,a.destination)
