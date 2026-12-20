# Episode audio: SFX (episode-specific, below) + voice clips + background song.
# Run from repo root:  EP=ep02 python3 episodes/ep01/audio.py   (after engine/render.mjs wrote work/EP/events.json)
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
# --- score (ep05): only light stingers; the song carries it ---
END=[e['t'] for e in ev['events'] if e['type']=='end'][0]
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
def chime():
    x=np.zeros(int(0.7*SR))
    for i,m in enumerate([84,88,91,96]):
        y=osc(mid(m),0.5,'sine',0.25); j=int(i*0.05*SR); x[j:j+len(y)]+=y[:len(x)-j]
    return x
def meow():
    n=int(0.45*SR); t=np.arange(n)/SR; f=np.interp(t,[0,0.15,0.45],[500,900,420])
    return (np.sin(2*np.pi*np.cumsum(f)/SR)+0.3*np.sin(4*np.pi*np.cumsum(f)/SR))*np.sin(np.pi*t/0.45)
def quack():
    n=int(0.22*SR); t=np.arange(n)/SR; f=np.interp(t,[0,0.22],[620,380])
    ph=2*np.pi*np.cumsum(f)/SR; return np.sign(np.sin(ph))*0.5*np.sin(np.pi*t/0.22)
def tweet(f=2600,dur=0.5):
    n=int(dur*SR); t=np.arange(n)/SR; return np.sin(2*np.pi*np.cumsum(f*(1+0.06*np.sign(np.sin(2*np.pi*28*t))))/SR)*np.minimum(1,(n-np.arange(n))/(0.05*SR))
def whoop(f0,f1,dur):
    n=int(dur*SR); t=np.arange(n)/SR; f=np.geomspace(f0,f1,n)
    x=np.sin(2*np.pi*np.cumsum(f)/SR)+0.3*np.sign(np.sin(2*np.pi*np.cumsum(f*0.5)/SR))
    return x*np.minimum(1,t/0.01)*np.minimum(1,(n-np.arange(n))/(0.06*SR))
def zip_(dur):
    n=int(dur*SR); x=np.zeros(n); k=0.0
    while k<dur: i=int(k*SR); m=min(n-i,200); x[i:i+m]+=rng.standard_normal(m)*np.exp(-np.arange(m)/40); k+=0.012
    return x
def crash():
    n=int(1.6*SR); x=rng.standard_normal(n); x=np.convolve(x,np.ones(6)/6,'same')*env(n,0.002,0.45)
    return x+0.9*splat(True)[:n] if False else x
def gasp():
    n=int(0.5*SR); x=np.convolve(rng.standard_normal(n),np.ones(30)/30,'same'); return x*np.sin(np.pi*np.arange(n)/n)**2*6
def smooch():
    n=int(0.25*SR); t=np.arange(n)/SR; f=np.interp(t,[0,0.08,0.25],[300,1400,900])
    return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*14)+np.convolve(rng.standard_normal(n),np.ones(8)/8,'same')*np.exp(-t*30)*0.6
def click():
    x=np.zeros(int(0.25*SR)); n=int(0.02*SR); x[:n]+=rng.standard_normal(n)*np.exp(-np.arange(n)/60); j=int(0.08*SR); x[j:j+n]+=rng.standard_normal(n)*np.exp(-np.arange(n)/50)*0.8
    return x
def cheer_(dur=1.4):
    n=int(dur*SR); x=np.convolve(rng.standard_normal(n),np.ones(18)/18,'same'); am=1+0.5*np.sin(2*np.pi*7*np.arange(n)/SR)
    return x*am*np.sin(np.pi*np.arange(n)/n)*4
for e in ev['events']:
    t=e['t']; ty=e['type']
    if ty=='float': add(sfx,t,whoop(220,900,0.6),0.12); add(sfx,t+0.05,chime(),0.06)
    elif ty=='kiss': add(sfx,t,smooch(),0.35)
    elif ty=='thud': add(sfx,t,kick(),0.9); add(sfx,t,splat(False),0.4)
    elif ty=='land': add(sfx,t,kick(),1.0); add(sfx,t,splat(True),0.5); add(sfx,t+0.05,boing(260,0.4),0.15)
    elif ty=='gasp': add(sfx,t,gasp(),0.3)
    elif ty=='clank':
        for i in range(3): add(sfx,t+i*0.09,osc(1800+200*i,0.2,'sq',0.05),0.05)
    elif ty=='ding': add(sfx,t,chime(),0.15)
    elif ty=='cheer': add(sfx,t,cheer_(),0.18)
    elif ty=='heart':
        for i,m in enumerate([76,79,84]): add(sfx,t+i*0.09,osc(mid(m),0.3,'sine',0.25),0.07)
    elif ty=='rocket': add(sfx,t,whoop(120,1100,e['d']),0.12); add(sfx,t,whoosh(1.0,40,4),0.5)
    elif ty=='birds':
        for i in range(4): add(sfx,t+i*0.13,tweet(2400+300*i,0.18),0.05)
    elif ty=='whoosh': add(sfx,t,whoosh(0.5,30,3),0.5)
    elif ty=='shutter': add(sfx,t,click(),0.6)
    elif ty=='end': add(sfx,t,kick(),0.9); add(sfx,t+0.25,boing(330,0.4),0.15)
for t0 in ev['shots'][1:]: add(sfx,t0,whoosh(0.16,20,3),0.1)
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
songfade=np.ones(N); a2,b2=int((DUR-0.7)*SR),int(DUR*SR); songfade[a2:b2]=np.linspace(1,0,b2-a2); songfade[b2:]=0
songfade[:int(0.3*SR)]=np.linspace(0,1,int(0.3*SR))
SONG_G=float(__import__('os').environ.get('SONG_G','0.38'))
mix=trk*vrms*SONG_G*sduck*songfade+sfx*np.clip(duck+0.3,0,1)+vo
fade=np.ones(N); fade[-int(0.25*SR):]=np.linspace(1,0,int(0.25*SR)); mix*=fade
mix=np.tanh(mix*1.15)*0.92
w=wave.open(f'{W}/soundtrack.wav','w'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix*32767).astype(np.int16).tobytes()); w.close()
print('ok')
