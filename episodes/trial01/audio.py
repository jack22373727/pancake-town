# trial01 audio: no voice (look trial). The owner's song + simple creepy SFX at the scene's events.
import numpy as np, json, wave, os
EP=os.environ['EP']; W=f'work/{EP}'
ev=json.load(open(f'{W}/events.json'))
SR=44100; DUR=float(ev['dur']); N=int(SR*DUR)
rng=np.random.default_rng(3)
sfx=np.zeros(N)
def add(buf,t,x,g=1.0):
    i=int(t*SR)
    if i<0: x=x[-i:]; i=0
    j=min(N,i+len(x))
    if i<N: buf[i:j]+=g*x[:j-i]
def whoosh(dur,k0=40,k1=4):
    n=int(dur*SR); x=rng.standard_normal(n); c=np.cumsum(x); k=np.linspace(k0,k1,n).astype(int)
    idx=np.arange(n); y=(c-c[np.maximum(0,idx-k)])/k
    return y*np.sin(np.pi*idx/n)
def sting():
    n=int(1.6*SR); t=np.arange(n)/SR; x=np.zeros(n)
    for f in (55,58.3,82.4,116.5,164.8): x+=np.sin(2*np.pi*f*t+np.sin(2*np.pi*0.3*t))
    hit=np.convolve(rng.standard_normal(n),np.ones(40)/40,'same')*np.exp(-t*6)*3
    return (x/5*np.exp(-t*1.6)+hit)*np.minimum(1,t/0.01)
def boom():
    n=int(1.2*SR); t=np.arange(n)/SR
    return np.sin(2*np.pi*np.cumsum(np.linspace(90,30,n))/SR)*np.exp(-t*3)*1.2+np.convolve(rng.standard_normal(n),np.ones(60)/60,'same')*np.exp(-t*8)*2
def gasp():
    n=int(0.45*SR); x=rng.standard_normal(n); x=x-np.convolve(x,np.ones(8)/8,'same'); t=np.arange(n)/SR; return x*np.sin(np.pi*t/0.45)**0.5*np.exp(-t*2)*0.7
def step():
    n=int(0.12*SR); t=np.arange(n)/SR; return np.sin(2*np.pi*np.cumsum(np.linspace(120,60,n))/SR)*np.exp(-t*40)+np.convolve(rng.standard_normal(n),np.ones(10)/10,'same')*np.exp(-t*60)
def cluck():
    y=np.zeros(int(0.5*SR))
    for k in range(3):
        n=int(0.07*SR); t=np.arange(n)/SR; c=np.sign(np.sin(2*np.pi*np.cumsum(np.linspace(900,520,n))/SR))*np.exp(-t*30)*0.5; j=int(k*0.14*SR); y[j:j+n]+=c
    return y
def chime():
    x=np.zeros(int(0.9*SR))
    for i,m in enumerate([84,88,91,96]):
        n=int(0.6*SR); t=np.arange(n)/SR; y=np.sin(2*np.pi*440*2**((m-69)/12)*t)*np.exp(-t*5); j=int(i*0.06*SR); x[j:j+n]+=y[:len(x)-j]
    return x*0.5
def creak(dur=0.9):
    n=int(dur*SR); t=np.arange(n)/SR; f=np.interp(t,[0,dur*0.5,dur],[300,420,280])*(1+0.08*np.sign(np.sin(2*np.pi*31*t)))
    return np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*0.25*np.sin(np.pi*t/dur)
def buzz(dur=1.7):
    n=int(dur*SR); t=np.arange(n)/SR; on=((np.sin(t*37)>0.55)|(np.sin(t*13.7)>0.8)).astype(float)
    return np.sign(np.sin(2*np.pi*120*t))*0.12*(1-on)+rng.standard_normal(n)*0.05*on
for t0 in ev['shots'][1:]: add(sfx,t0,whoosh(0.16,20,3),0.12)
for e in ev['events']:
    k=e['type']; t=e['t']
    if k=='sting': add(sfx,t,sting(),0.55)
    elif k=='boom': add(sfx,t,boom(),0.5)
    elif k=='gasp': add(sfx,t,gasp(),0.6)
    elif k=='steps':
        for i in range(9): add(sfx,t+i*0.27,step(),0.35)
    elif k=='chicken': add(sfx,t,cluck(),0.35)
    elif k=='chime': add(sfx,t,chime(),0.35)
    elif k=='creak': add(sfx,t,creak(),0.35)
    elif k=='flicker': add(sfx,t,buzz(),0.6)
def readwav(p):
    w=wave.open(p); sr=w.getframerate(); ch=w.getnchannels(); d=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768.0
    if ch==2: d=d.reshape(-1,2).mean(1)
    return np.interp(np.arange(0,len(d)*SR/sr)/SR*sr, np.arange(len(d)), d)
song=readwav('music/song_raw.wav')[:int(23.3*SR)]
XF=int(2.0*SR); trk=song.copy()
while len(trk)<N:
    r=np.linspace(0,1,XF); tail=trk[-XF:]*(1-r)+song[:XF]*r
    trk=np.concatenate([trk[:-XF],tail,song[XF:]])
trk=trk[:N]; trk/=np.sqrt((trk**2).mean())+1e-9
fade=np.ones(N); a,b=int((DUR-0.25)*SR),N; fade[a:b]=np.linspace(1,0,b-a)
mix=trk*0.11*fade+sfx
mix/=max(1.0,np.abs(mix).max()/0.95)
w=wave.open(f'{W}/soundtrack.wav','w'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix*32767).astype(np.int16).tobytes()); w.close()
print('ok',DUR)
