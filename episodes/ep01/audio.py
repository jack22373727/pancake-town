# Episode audio: SFX (episode-specific, below) + voice clips + background song.
# Run from repo root:  EP=ep01 python3 episodes/ep01/audio.py   (after engine/render.mjs wrote work/EP/events.json)
import numpy as np, json, wave, os
EP=os.environ['EP']; W=f'work/{EP}'; V=f'episodes/{EP}/voice'
ev=json.load(open(f'{W}/events.json'))
SR=44100; DUR=float(ev['dur']); N=int(SR*DUR)
rng=np.random.default_rng(3)
mus=np.zeros(N); sfx=np.zeros(N); vo=np.zeros(N)
def env(n,a=0.005,d=0.2):
    t=np.arange(n)/SR; return np.minimum(1,t/a)*np.exp(-t/d)
def add(buf,t,x,g=1.0):
    i=int(t*SR); 
    if i<0: x=x[-i:]; i=0
    j=min(N,i+len(x))
    if i<N: buf[i:j]+=g*x[:j-i]
def osc(f,dur,kind='sq',d=0.2,a=0.004,vib=0):
    n=int(dur*SR); t=np.arange(n)/SR
    fr=f*(1+vib*np.sin(2*np.pi*5.5*t)); ph=2*np.pi*np.cumsum(fr)/SR
    w={'sq':np.sign(np.sin(ph))*0.6+0.4*np.sin(ph),'tri':2/np.pi*np.arcsin(np.sin(ph)),'sine':np.sin(ph),'saw':2*((ph/(2*np.pi))%1)-1}[kind]
    return w*env(n,a,d)
mid=lambda m:440*2**((m-69)/12)
def kick(): n=int(0.18*SR); return np.sin(2*np.pi*np.cumsum(np.linspace(160,42,n))/SR)*env(n,0.001,0.07)
def snare(): n=int(0.15*SR); return rng.standard_normal(n)*env(n,0.001,0.045)+0.4*osc(190,0.15,'tri',0.04)
def hat(): n=int(0.05*SR); return np.diff(np.concatenate([[0],rng.standard_normal(n)]))*env(n,0.001,0.012)
BPM=132; beat=60/BPM
prog=[[60,64,67],[57,60,64],[53,57,60],[55,59,62]]
mel=[76,79,81,79,76,74,72,74, 76,74,72,69,72,74,76,79, 81,79,76,74,72,74,76,72, 74,76,79,81,79,76,74,72]
def bouncy(t0,t1,gain=1.0,fast=False):
    k=0; bar=0; t=t0
    while t<t1-1e-6:
        ch=prog[bar%4]
        for b in range(4):
            tb=t+b*beat
            if tb>=t1: return
            add(mus,tb,osc(mid(ch[0]-24),beat*0.9,'tri',0.25),0.5*gain)
            add(mus,tb+beat/2,osc(mid(ch[0]-12),beat*0.45,'tri',0.12),0.25*gain)
            add(mus,tb,kick(),0.75*gain) if b%2==0 or fast else None
            if b%2==1: add(mus,tb,snare(),0.22*gain)
            add(mus,tb+beat/2,hat(),0.12*gain); add(mus,tb,hat(),0.07*gain)
            for nn in ch: add(mus,tb+beat/2,osc(mid(nn),beat*0.4,'sq',0.07),0.04*gain)
            for h in range(2):
                m=mel[k%len(mel)]; k+=1
                add(mus,tb+h*beat/2,osc(mid(m),beat*0.48,'sq',0.13),0.085*gain)
        t+=4*beat; bar+=1
def pad(t0,dur,notes,g=0.12,vib=0.006):
    for m in notes:
        for det in (1.0,1.004):
            x=osc(mid(m)*det,dur,'saw',dur*3,0.4,vib); x=np.convolve(x,np.ones(30)/30,'same')
            fade=np.minimum(1,(len(x)-np.arange(len(x)))/(0.3*SR)); add(mus,t0,x*fade,g/len(notes))
# --- score ---
# 0-0.55 incoming whoosh is SFX; bouncy theme 0.6-4.9
bouncy(0.6,4.9)
pad(4.9,2.8,[45,48,52],0.5)                       # eerie: nobody has ever left
add(mus,4.9,kick(),0.9)
for i,m in enumerate([84,88,91,88,84,91]): add(mus,7.6+i*0.3,osc(mid(m),0.6,'sine',0.4),0.06)   # lullaby while asleep
add(mus,9.45,kick(),0.9); add(mus,9.45,osc(mid(36),1.0,'saw',0.5),0.18)   # shock hit
for i,m in enumerate([60,64,67,72]): add(mus,10.2+i*0.25,osc(mid(m),0.3,'sq',0.15),0.07)  # determined rise
add(mus,11.3,kick(),0.9); [add(mus,11.3,osc(mid(m),1.0,'sq',0.4),0.06) for m in (60,64,67,72)]
bouncy(12.6,18.6)
pad(18.6,3.0,[50,53,57],0.4,0.03)                 # mystery: same cloud
for i in range(12): add(mus,18.6+i*0.25,osc(mid([74,77][i%2]),0.2,'tri',0.1),0.05)
bouncy(21.6,31.4,1.0,True)
# build-up 31.4-41: pulsing bass rising, snare roll accelerating
t=31.4
while t<41.0:
    u=(t-31.4)/9.6; m=40+int(u*12)
    add(mus,t,osc(mid(m),0.12,'saw',0.08),0.22); add(mus,t,kick(),0.4 if int((t-31.4)/0.227)%2==0 else 0)
    t+=0.227
t=37.0
while t<41.0:
    add(mus,t,snare(),0.12+0.15*(t-37)/4); t+=max(0.05,0.25-(t-37)*0.055)
pad(31.4,9.6,[52,55,59],0.25,0.004)
# reveal BOOM + choir
add(mus,41.0,kick(),1.2); add(mus,41.0,osc(mid(28),3,'saw',1.2),0.35)
pad(41.0,6.0,[57,60,64,69],0.55,0.012); pad(41.0,6.0,[45],0.3)
# fork: rising alarm + roll
t=47.0
while t<48.6: add(mus,t,snare(),0.25); t+=0.07
sweep=np.sin(2*np.pi*np.cumsum(np.geomspace(200,1200,int(1.6*SR)))/SR); add(mus,47.0,sweep*np.linspace(0,1,len(sweep)),0.08)
add(mus,48.6,kick(),1.3); add(mus,48.6,osc(mid(33),1.0,'saw',0.5),0.4)
for i,(m,dt) in enumerate([(55,0.0),(54,0.28),(53,0.56)]): add(mus,48.95+dt,osc(mid(m),0.5 if i<2 else 1.0,'sq',0.4 if i==2 else 0.2),0.12)
# --- sfx ---
def splat(big=True):
    n=int((0.35 if big else 0.2)*SR); x=np.convolve(rng.standard_normal(n),np.ones(12)/12,'same')
    thump=np.sin(2*np.pi*np.cumsum(np.linspace(180,60,n))/SR)
    return (x*1.6+thump*0.8)*env(n,0.002,0.08 if big else 0.05)
def whistle(f0,f1,dur):
    n=int(dur*SR); f=np.geomspace(f0,f1,n)*(1+0.02*np.sin(2*np.pi*6*np.arange(n)/SR))
    return np.sin(2*np.pi*np.cumsum(f)/SR)*np.minimum(1,np.arange(n)/(0.03*SR))*np.minimum(1,(n-np.arange(n))/(0.05*SR))
def boing(f=220,dur=0.5):
    n=int(dur*SR); t=np.arange(n)/SR; f=f*(1+0.5*np.exp(-t*6)*np.sin(2*np.pi*18*t))
    return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*5)
def whoosh(dur,k0=40,k1=4):
    n=int(dur*SR); x=rng.standard_normal(n); c=np.cumsum(x); k=np.linspace(k0,k1,n).astype(int)
    idx=np.arange(n); y=(c-c[np.maximum(0,idx-k)])/k
    return y*np.sin(np.pi*idx/n)
def splash(): n=int(1.2*SR); return np.convolve(rng.standard_normal(n),np.ones(4)/4,'same')*env(n,0.003,0.35)
add(sfx,0.0,whoosh(0.55,60,3),0.5)
for e in ev['events']:
    if e['type']=='splat_big': add(sfx,e['t'],splat(True),0.6)
    elif e['type']=='splat': add(sfx,e['t'],splat(False),0.4)
    elif e['type']=='plop': add(sfx,e['t'],splat(False),0.18)
for t0 in ev['shots'][1:]: add(sfx,t0,whoosh(0.18,20,3),0.12)
add(sfx,15.9,boing(160,0.3),0.2)
add(sfx,24.2,boing(260,0.6),0.5); add(sfx,24.3,whistle(400,1400,0.55),0.2); add(sfx,24.9,whistle(1400,300,0.5),0.2)
add(sfx,25.6,splat(True),0.4)
sl=whoosh(2.8,10,4); add(sfx,25.6,sl,0.3)
add(sfx,28.4,whistle(500,1600,0.7),0.2)
add(sfx,29.1,splash(),0.6); add(sfx,29.1,splat(True),0.4)
add(sfx,30.0,whistle(300,900,0.12),0.3); add(sfx,30.0,splash()[:int(0.5*SR)],0.3)
add(sfx,30.7,boing(400,0.25),0.15)
for i in range(14): add(sfx,34.0+i*0.3,splat(False)*0.5,0.12)   # climbing squishes
for i in range(8): add(sfx,36.0+i*0.33,splat(False)*0.5,0.08)
for s in ev['splats']:
    if 0<s['t']<41 and not s['room'] and rng.random()<0.5: add(sfx,s['t'],splat(False),0.07)
add(sfx,41.0,whoosh(1.2,30,3),0.5)
# giant rumble + chomp-ish sounds
add(sfx,43.4,whoosh(3.5,60,20),0.4)
# --- voice ---
def readwav(p):
    w=wave.open(p); sr=w.getframerate(); ch=w.getnchannels(); d=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768.0
    if ch==2: d=d.reshape(-1,2).mean(1)
    return np.interp(np.arange(0,len(d)*SR/sr)/SR*sr, np.arange(len(d)), d)
LEAD=json.load(open(f'{V}/lead.json'))
VO=[(v['id'],v['t']) for v in ev['vo']]
duck=np.ones(N)
for id_,t0 in VO:
    x=readwav(f'{V}/{id_}.wav'); x=x/np.abs(x).max(); t0=t0-LEAD.get(id_,0); add(vo,t0,x,0.95)
    duck[int((t0-0.1)*SR):int((t0+len(x)/SR+0.15)*SR)]=0.35
duck=np.convolve(duck,np.ones(2205)/2205,'same')
song=readwav('music/song_raw.wav')[:int(23.3*SR)]  # skip the louder last section
L=len(song); XF=int(2.0*SR); trk=song.copy()
while len(trk)<N:   # loop the song with a 1.5s crossfade
    r=np.linspace(0,1,XF); tail=trk[-XF:]*(1-r)+song[:XF]*r
    trk=np.concatenate([trk[:-XF],tail,song[XF:]])
F=np.fft.rfft(trk[:N]); fq=np.fft.rfftfreq(N,1/SR); F*=1/np.sqrt(1+(fq/4000)**4); trk=np.fft.irfft(F,N); trk/=np.sqrt((trk**2).mean())+1e-9
vrms=np.sqrt((vo[vo!=0]**2).mean())
sduck=np.ones(N)
for idx in np.where(np.abs(vo)>0)[0][::441]: pass
act=np.convolve((np.abs(vo)>0.003).astype(float),np.ones(int(0.25*SR)),'same')>0
sduck=np.where(act,0.35,1.0); sduck=np.convolve(sduck,np.ones(4410)/4410,'same')
songfade=np.ones(N); a2,b2=int(48.0*SR),int(48.6*SR); songfade[a2:b2]=np.linspace(1,0,b2-a2); songfade[b2:]=0
songfade[:int(0.3*SR)]=np.linspace(0,1,int(0.3*SR))
SONG_G=float(__import__('os').environ.get('SONG_G','0.38'))
mix=trk*vrms*SONG_G*sduck*songfade+sfx*np.clip(duck+0.3,0,1)+vo
a,b=int(48.6*SR),int(48.95*SR); mix[a:b]*=np.linspace(1,0.6,b-a)
fade=np.ones(N); fade[-int(0.6*SR):]=np.linspace(1,0,int(0.6*SR)); mix*=fade
mix=np.tanh(mix*1.15)*0.92
w=wave.open(f'{W}/soundtrack.wav','w'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix*32767).astype(np.int16).tobytes()); w.close()
print('ok')
