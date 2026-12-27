"""Reproduce the listening edits from the three M3 candidates in listen/.
Run from the phrasing output checkout with ffmpeg and Python 3.
Omit misread, extra option numbers. Read the displayed list in order."""
from pathlib import Path
import subprocess,array,sys,json,hashlib
def read(k):
 b=subprocess.check_output(['ffmpeg','-v','error','-i',f'listen/{k}.mp3','-ar','32000','-ac','1','-f','s16le','-'])
 return array.array('h',b)
def region(k,a,z):
 data=sources[k][round(a*32000):round(z*32000)]
 for i in range(100):
  data[i]=int(data[i]*i/100);data[-1-i]=int(data[-1-i]*i/100)
 return data.tobytes()
def gap(t):return bytes(round(32000*t)*2)
sources={k:read(k) for k in (8380,8543,12441)}
bs=region(12441,16.58,17.165)
bsen=bs+region(12441,23.84,24.174)
en=region(12441,23.84,24.244)
edits={
 8380:region(8380,0,19.76)+en+region(8380,20.201,23.46),
 8543:region(8543,0,5.68)+region(8543,7.39,14.09)+region(8543,15.8,20.83)+region(8543,22.4,25.95),
 12441:region(12441,0,5.17)+bs+region(12441,8.25,9.37)+region(12441,11.09,14.89)+bsen+region(12441,17.60,19.29)+region(12441,20.98,23.33)+gap(.22)+region(12441,23.82,26.73)}
out=Path('reviewed');out.mkdir(exist_ok=True);meta={}
for k,pcm in edits.items():
 b=subprocess.check_output(['ffmpeg','-v','error','-f','s16le','-ar','32000','-ac','1','-i','pipe:','-c:a','libmp3lame','-b:a','48k','-write_xing','0','-id3v2_version','0','-f','mp3','pipe:'],input=pcm)
 assert b[0]==255
 (out/f'{k}.mp3').write_bytes(b);meta[k]=hashlib.sha256(b).hexdigest()
Path('studio/reviewed.json').write_text(json.dumps(meta,indent=1)+'\n')
