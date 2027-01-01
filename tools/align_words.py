"""Free local word timing for an owner take (no ElevenLabs credits): forced alignment of the script text with pocketsphinx.
Setup: python3 -m venv /tmp/v && /tmp/v/bin/pip install pocketsphinx numpy
Usage (repo root): /tmp/v/bin/python tools/align_words.py epNN <length of part 1 inside take.mp3, seconds> ["name=PHONES" ...]
Reads episodes/epNN/script.md ("## Part 1" / "## Part 2") + voice/take.mp3, writes voice/words_raw.txt. Words printed as OOV need a name=PHONES entry.
"""
import re,sys,subprocess
EP=sys.argv[1]; D=f'episodes/{EP}/voice'
from pocketsphinx import Decoder
s=open(f'episodes/{EP}/script.md').read()
parts=[m[1] for m in re.finditer(r'## Part \d.*?\n(.*?)\n',s)]
disp=' '.join(parts).split()
raw=subprocess.run(['ffmpeg','-nostdin','-v','error','-i',f'{D}/take.mp3','-ac','1','-ar','16000','-f','s16le','-'],check=True,capture_output=True).stdout
def norm(w): return re.sub(r"[^a-z'-]",'',w.lower()).replace('-',' ')
d=Decoder(samprate=16000,lm=None,beam=1e-80,wbeam=1e-60,pbeam=1e-80)
for w,p in (a.split('=',1) for a in sys.argv[3:]):
    if d.lookup_word(w) is None: d.add_word(w,p,True)
for w in disp:
    for x in norm(w).split():
        if d.lookup_word(x) is None: print('OOV',x)
L1=float(sys.argv[2])
out=[]
cut=int(L1*16000)*2
for raw_,txt,off in ((raw[:cut],parts[0],0),(raw[cut:],parts[1],L1)):
    toks=[x for w in txt.split() for x in norm(w).split()]
    d.set_align_text(' '.join(toks)); d.start_utt(); d.process_raw(raw_,full_utt=True); d.end_utt()
    segs=[(re.sub(r'\(\d\)','',g.word),g.start_frame/100+off,(g.end_frame+1)/100+off) for g in d.seg() if g.word[0] not in '<[' ]
    assert [g[0] for g in segs]==toks,(segs,toks)
    i=0
    for w in txt.split():
        n=len(norm(w).split()); out.append((w,segs[i][1],segs[i+n-1][2])); i+=n
open(f'{D}/words_raw.txt','w').write('|'.join(f'{w} {a:.2f} {b:.2f}' for w,a,b in out))
print(len(out))
for i,(w,a,b) in enumerate(out): print(f'{i}:{w} {a:.2f}-{b:.2f}',end='; ')
